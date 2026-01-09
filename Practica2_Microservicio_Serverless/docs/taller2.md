# Taller 2 – Webhooks y Serverless

## Guía rápida
- **Objetivo**: validar la solución de webhooks con firma HMAC, reintentos, DLQ y replay manual.
- **Aplicaciones involucradas**: API Gateway, microservicios Postulación y Servicio, módulo compartido `libs/webhooks`, funciones Edge en Supabase y bot de Telegram.

## 1. Diseño y Arquitectura

### 1.0 Diagrama de Arquitectura

```mermaid
graph LR
    %% Nodos principales
    CLIENT[Cliente REST]
    GW[API Gateway :3000]
    RMQ[(RabbitMQ)]
    MS[Microservicios<br/>POST/SERV-MS]
    
    %% Webhooks
    WH[Webhooks Module<br/>Firma HMAC]
    BULL[Bull Queue<br/>Redis]
    PROC[Queue Processor<br/>Retry 6x]
    
    %% Supabase
    LOGGER[Edge: Logger<br/>Valida firma]
    NOTIFIER[Edge: Notifier<br/>Telegram]
    DB[(webhooks_db)]
    
    %% Externa
    TG[Telegram Chat]

    %% Flujo principal
    CLIENT -->|1. POST| GW
    GW -->|2. Comando| RMQ
    RMQ -->|3. Consume| MS
    MS -->|4. Evento| WH
    WH -->|5. Encola + HMAC| BULL
    BULL -->|6. Procesa| PROC
    PROC -->|7. HTTP POST| LOGGER
    PROC -->|7. HTTP POST| NOTIFIER
    LOGGER -->|8. Guarda| DB
    NOTIFIER -->|9. Query| DB
    NOTIFIER -->|10. Envía| TG

    %% DLQ
    PROC -.->|Fallo 6x<br/>Backoff exponencial| BULL
    GW -.->|Replay DLQ| BULL

    %% Estilos con texto negro
    classDef backend fill:#e1f5ff,stroke:#01579b,stroke-width:3px,color:#000
    classDef webhook fill:#fff3e0,stroke:#e65100,stroke-width:3px,color:#000
    classDef supabase fill:#e8f5e9,stroke:#1b5e20,stroke-width:3px,color:#000
    classDef external fill:#f3e5f5,stroke:#4a148c,stroke-width:3px,color:#000
    
    class GW,RMQ,MS backend
    class WH,BULL,PROC webhook
    class LOGGER,NOTIFIER,DB supabase
    class CLIENT,TG external
```

**Flujo simplificado:**
1. **Cliente → API Gateway:** Petición REST (POST /api/servicios)
2. **Gateway → RabbitMQ:** Publica comando en cola específica
3. **RabbitMQ → Microservicio:** Consume y procesa (Postulacion-MS o Servicio-MS)
4. **Microservicio → Webhooks:** Genera evento (postulacion.created, servicio.created)
5. **Event Publisher:** Firma payload con HMAC-SHA256 y encola en Bull
6. **Bull Queue:** Persiste job en Redis
7. **Queue Processor:** Lee jobs y distribuye a suscriptores
8. **HTTP POST:** Envía webhook a Edge Functions (logger + notifier)
9. **Logger:** Valida firma, idempotencia y almacena en webhooks_db
10. **Notifier:** Consulta evento y construye mensaje
11. **Telegram Bot:** Envía notificación al chat configurado

**Reintentos y DLQ:**
- Backoff exponencial: 1min → 5min → 30min → 2h → 12h
- Máximo 6 intentos antes de mover a Dead Letter Queue
- Replay manual via `POST /api/webhooks/dlq/replay` con token protegido

**Seguridad:**
- HMAC-SHA256 con secret compartido: `7b5717356deded1a15f9a119924900b3e5a050f4c0b3952a1268048c3dd0ba74`
- Timestamp validation (máx 300 segundos)
- Idempotency keys: `{entidad}-{uuid}-{evento}`

### 1.1 Eventos soportados
- `postulacion.created`
- `postulacion.updated`
- `servicio.created`
- `servicio.updated`

### 1.2 Flujo general
1. El API Gateway recibe comandos REST y los publica en RabbitMQ.
2. Cada microservicio procesa el comando y persiste la entidad en su base local (PostgreSQL).
3. El módulo de webhooks en [gestor-empleo/libs/webhooks/src/webhook.module.ts](gestor-empleo/libs/webhooks/src/webhook.module.ts) genera eventos HMAC y los distribuye mediante Bull hacia las suscripciones activas.
4. Las Edge Functions ([logger](supabase/supabase/functions/webhook-event-logger/index.ts), [notifier](supabase/supabase/functions/webhook-external-notifier/index.ts) y [dlq-replay](supabase/supabase/functions/webhook-dlq-replay/index.ts)) validan la firma, almacenan el histórico y reenvían notificaciones a Telegram.
5. Los reintentos y la cola muerta se gestionan dentro de [gestor-empleo/libs/webhooks/src/processors/webhook-queue.processor.ts](gestor-empleo/libs/webhooks/src/processors/webhook-queue.processor.ts).

### 1.3 Repositorio
- La documentación vive en este archivo dentro de `docs/taller2.md`.
- El esquema SQL se encuentra en [database/webhooks/schema.sql](database/webhooks/schema.sql).

---

## 2. Configuración de Infraestructura

### 2.1 Pasos de aprovisionamiento
1. Crear el proyecto Supabase (`supabase init`).
2. Ejecutar [database/webhooks/schema.sql](database/webhooks/schema.sql) sobre la base dedicada `webhooks`.
3. Configurar el bot de Telegram y obtener `TELEGRAM_TOKEN` y `TELEGRAM_CHAT_ID`.
4. Inicializar las funciones Edge (`supabase/supabase/functions`).

Tablas configuradas:

> Captura pendiente: docs/images/supabase/webhook-events-empty.png

> Captura pendiente: docs/images/supabase/webhook-subscriptions.png

### 2.2 Variables y secretos
Todos los valores fueron registrados tanto en Supabase como en los `.env` locales.

| Variable | Valor |
| --- | --- |
| `WEBHOOK_SECRET` | `7b5717356deded1a15f9a119924900b3e5a050f4c0b3952a1268048c3dd0ba74` |
| `WEBHOOK_MAX_AGE_SECONDS` | `300` |
| `TELEGRAM_TOKEN` | `8411300578:AAFoKwZ5JNB0dV8Y2W5bFDCCsDvVfhTmvwY` |
| `TELEGRAM_CHAT_ID` | `6670573071` |
| `WEBHOOK_REPLAY_URL` | `http://localhost:3000/api/webhooks/dlq/replay` |
| `WEBHOOK_DLQ_TOKEN` | `f7645743ea4bb71907016467a04fec80` |
| `SUPABASE_URL` | `https://qrjoqwpfxkgdqghxhgus.supabase.co` |
| `SERVICE_ROLE_KEY_LOCAL` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyam9xd3BmeGtnZHFnaHhoZ3VzIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTk0MDU2MywiZXhwIjoyMDgxNTE2NTYzfQ.XCO-QCHtSsSfiGPKoarsY8XbHdsKm8qjaIgCPiOzBsA` |
| `REDIS_URL` | `redis://localhost:6379` |
| `WEBHOOK_DB_URL` | `postgresql://postgres:gIYr8qTv8I4TtVVW@db.qrjoqwpfxkgdqghxhgus.supabase.co:5432/postgres?sslmode=require` |
| `WEBHOOK_ENVIRONMENT` | `development` |

> Captura pendiente: docs/images/supabase/secrets-telegram.png

---

## 3. Funciones Edge en Supabase

| Función | Propósito | Código |
| --- | --- | --- |
| `webhook-event-logger` | Valida firma, idempotencia y almacena eventos | [supabase/supabase/functions/webhook-event-logger/index.ts](supabase/supabase/functions/webhook-event-logger/index.ts) |
| `webhook-external-notifier` | Envía notificación a Telegram y marca metadatos | [supabase/supabase/functions/webhook-external-notifier/index.ts](supabase/supabase/functions/webhook-external-notifier/index.ts) |
| `webhook-dlq-replay` | Reejecuta entregas fallidas desde Supabase hacia el Gateway | [supabase/supabase/functions/webhook-dlq-replay/index.ts](supabase/supabase/functions/webhook-dlq-replay/index.ts) |

Despliegue estándar:
```bash
npx supabase@latest functions deploy <funcion> --project-ref qrjoqwpfxkgdqghxhgus --workdir supabase
npx supabase@latest functions list --project-ref qrjoqwpfxkgdqghxhgus --workdir supabase
```

> Captura pendiente: docs/images/supabase/edge-functions-deployed.png

---

## 4. Integración de Microservicios

| Componente | Descripción |
| --- | --- |
| Módulo compartido | [gestor-empleo/libs/webhooks/src](gestor-empleo/libs/webhooks/src) encerra entidades, colas Bull, firmas y replay. |
| Postulación | Configuración en [gestor-empleo/apps/postulacion-ms/src/app.module.ts](gestor-empleo/apps/postulacion-ms/src/app.module.ts) y lógica de publishing en [gestor-empleo/apps/postulacion-ms/src/application/services/postulacion-command.service.ts](gestor-empleo/apps/postulacion-ms/src/application/services/postulacion-command.service.ts). |
| Servicio | Se integra vía [gestor-empleo/apps/servicio-ms/src/app.module.ts](gestor-empleo/apps/servicio-ms/src/app.module.ts); la publicación de eventos ocurre en [gestor-empleo/apps/servicio-ms/src/application/services/servicio-command.service.ts](gestor-empleo/apps/servicio-ms/src/application/services/servicio-command.service.ts). |
| API Gateway | Exposición del endpoint protegido en [gestor-empleo/apps/api-gateway/src/modules/webhook/webhook.controller.ts](gestor-empleo/apps/api-gateway/src/modules/webhook/webhook.controller.ts). |
| Retrys y DLQ | Política en [gestor-empleo/libs/webhooks/src/processors/webhook-queue.processor.ts](gestor-empleo/libs/webhooks/src/processors/webhook-queue.processor.ts); replay central en [gestor-empleo/libs/webhooks/src/services/webhook-replay.service.ts](gestor-empleo/libs/webhooks/src/services/webhook-replay.service.ts). |

- Backoff aplicado: 1 min → 5 min → 30 min → 2 h → 12 h. Después del sexto intento, la entrega se envía a la Dead Letter Queue.
- El mensaje `webhooks.replay-from-dlq` permite reinsertar la entrega con el intento inmediatamente siguiente.

> Captura pendiente: docs/images/microservicios/services-running.png

---

## 5. Escenarios de Prueba

### 5.1 Happy Path
- Crear servicio/postulación via Gateway.
- Verificar logs de salida, inserciones en `webhook_events` y `webhook_deliveries`, más el mensaje en Telegram.

![Notificaciones en Telegram](images/chatbot/Screenshot%202025-12-17%20233103.png)

![Mensaje desde PowerShell](images/chatbot/Screenshot%202025-12-17%20235009.png)

### 5.2 Firma inválida
```powershell
$payload = '{"event":"test.invalid","id":"evt_invalid","idempotency_key":"invalid-123","timestamp":"2025-12-18T04:40:00Z"}'
$signature = 'sha256=deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef'
$timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
Invoke-RestMethod -Uri 'https://qrjoqwpfxkgdqghxhgus.supabase.co/functions/v1/webhook-event-logger' -Method Post -Headers @{ 'Content-Type'='application/json'; 'X-Webhook-Signature'=$signature; 'X-Webhook-Timestamp'=$timestamp } -Body $payload
```
- Resultado: HTTP 401 `Invalid signature`

![Firma inválida rechazada](images/firma_falsa/Screenshot%202025-12-17%20235757.png)

### 5.3 Idempotencia
```powershell
$payload = '{"event":"servicio.test","id":"evt_idempotente","idempotency_key":"idempotency-demo-001","timestamp":"2025-12-18T04:50:00Z","data":{"mensaje":"demo"},"metadata":{"source":"manual","environment":"development","correlation_id":"demo-001"}}'
$secret  = '7b5717356deded1a15f9a119924900b3e5a050f4c0b3952a1268048c3dd0ba74'
$hmac = [System.Security.Cryptography.HMACSHA256]::new([Text.Encoding]::UTF8.GetBytes($secret))
$signatureBytes = $hmac.ComputeHash([Text.Encoding]::UTF8.GetBytes($payload))
$signature = 'sha256=' + ([BitConverter]::ToString($signatureBytes).Replace('-','').ToLower())
$timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$apiKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyam9xd3BmeGtnZHFnaHhoZ3VzIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTk0MDU2MywiZXhwIjoyMDgxNTE2NTYzfQ.XCO-QCHtSsSfiGPKoarsY8XbHdsKm8qjaIgCPiOzBsA'
1..3 | ForEach-Object {
   Invoke-RestMethod -Uri 'https://qrjoqwpfxkgdqghxhgus.supabase.co/functions/v1/webhook-event-logger' -Method Post -Headers @{
      'Content-Type'='application/json';
      'X-Webhook-Signature'=$signature;
      'X-Webhook-Timestamp'="$timestamp";
      'apikey'=$apiKey;
      'Authorization'="Bearer $apiKey"
   } -Body $payload
}
```
- Resultado: primer envío `processed=true`; posteriores marcados como duplicados.

![Tabla webhook_events con registro único](images/idempotencia/Screenshot%202025-12-18%20001055.png)

### 5.4 Escenario de retry → DLQ
- Se modificó la suscripción `id=2` para apuntar a `http://localhost:9999/unreachable` y se ajustó el backoff a 1 s (`jsonb_build_object('max_attempts',6,'backoff_type','exponential','initial_delay_ms',1000)`).
- Petición de prueba:
```powershell
$body = @{ nombre = 'Prueba Retry 2'; clienteId = '22222222-2222-2222-2222-222222222222'; estadoServicio = 'pendiente' } | ConvertTo-Json
Invoke-RestMethod -Uri 'http://localhost:3000/api/servicios' -Method Post -Body $body -ContentType 'application/json'
```
- Resultado: la suscripción 3 entrega `success` al primer intento; la suscripción 2 genera intentos fallidos hasta alcanzar el máximo y mover la entrega a la DLQ (`webhook_deliveries` muestra `error_message` con `dlqJobId`).

### 5.5 Replay desde DLQ (Entrega 137)
- Preparación: se restauró la URL de la suscripción 2 al logger y se verificó que el `delivery_id=137` mantenía el `dlqJobId` en `error_message`.
- Reejecución:
```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/api/webhooks/dlq/replay' -Method Post -Headers @{ 'Content-Type' = 'application/json'; 'x-dlq-token' = 'f7645743ea4bb71907016467a04fec80' } -Body '{"deliveryId":137}'
```
- Respuesta inmediata:

![Replay confirmado](images/dlq/image.png)

- Validación posterior (cinco segundos después):
```powershell
Start-Sleep -Seconds 5; docker exec -it webhooks_db psql -U webhooks_user -d webhooks -c "SELECT id, subscription_id, attempt_number, status, status_code, error_message FROM webhook_deliveries WHERE event_id = '5beb8f18-bb4c-4a45-8d1d-807073571186' ORDER BY attempt_number;"
```
- Evidencia de éxito:

![Historial de intentos](images/dlq/image-1766046294874.png)

- El registro `id=146` (`attempt_number=8`, `status=success`, `status_code=200`) confirma que la entrega salió de DLQ y alcanzó al suscriptor.

---

## 6. Referencias
- Esquema SQL: [database/webhooks/schema.sql]
- VIDEO: https://drive.google.com/file/d/1b2tsZLmOzpSiySNp_FPA-L_GhjFUROid/view?usp=sharing
