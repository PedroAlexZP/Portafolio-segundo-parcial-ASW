# Proyecto MCP - Servicios y Vacantes

Este monorepo agrupa los artefactos solicitados para el Taller 3 (MCP + IA) utilizando las entidades `Servicio` (maestro) y `Vacante` (movimiento) del backend existente.

## Estructura

```
proyecto-mcp/
  apps/
    backend/        # Microservicio NestJS existente (gestor-empleo)
    mcp-server/     # Servidor MCP (Express + JSON-RPC 2.0)
    api-gateway/    # Gateway inteligente (NestJS + Gemini)
  README.md
```

> Nota: El backend ya está implementado en `gestor-empleo/` dentro de este repositorio. La carpeta `apps/backend` contiene la documentación para reutilizarlo sin duplicar código.

## Componentes

- **Backend (Puerto 3002)**: NestJS + TypeORM + SQLite/PostgreSQL con módulos `Servicio`, `Vacante` y `Postulacion`. Mantiene los CRUD y las reglas de negocio originales.
- **MCP Server (Puerto 3001)**: Express + JSON-RPC 2.0. Expone tres Tools (`buscar_servicio`, `validar_postulacion`, `crear_postulacion`) descritos con JSON Schema y reutiliza el backend REST.
- **API Gateway (Puerto 3000)**: NestJS + Gemini 2.0 Flash (Function Calling). Pregunta al MCP Server qué Tools existen, configura Gemini y ejecuta automáticamente las Tools que el modelo solicite.

## Requisitos Previos

- Node.js 20+
- pnpm o npm
- Cuenta de Google AI Studio para obtener `GEMINI_API_KEY`
- Backend ejecutándose en `http://localhost:3002` (ver `apps/backend/README.md`)

## Puesta en marcha

1. **Backend**
   ```bash
   cd gestor-empleo
   pnpm install
   pnpm start:dev   # asegúrate de exponer puerto 3002
   ```
2. **MCP Server**
   ```bash
   cd proyecto-mcp/apps/mcp-server
   cp .env.example .env
   pnpm install
   pnpm dev
   ```
3. **API Gateway**
   ```bash
   cd proyecto-mcp/apps/api-gateway
   cp .env.example .env   # agrega tu GEMINI_API_KEY
   pnpm install
   pnpm start:dev
   ```
4. Prueba rápida del flujo completo:
   ```bash
   curl -X POST http://localhost:3000/api/orchestrations \
     -H "Content-Type: application/json" \
     -d '{
       "mensajeUsuario": "Necesito saber si puedo postular al servicio 123 sobre la vacante 456",
       "usuarioId": "usuario-xyz"
     }'
   ```

Uso en Postman
Post: http://localhost:3000/api/orchestrations

Header -> Content-Type y en Value ponle Aplication/json
Body -> Raw y Json

formato de preguntas en el body:
    {
      "mensajeUsuario": "Busca todos los servicios que no tengan trabajador asignado",
      "usuarioId": "eb26ca0f-f12e-4cbf-a5c9-73b53f546f7a"
    }

Las terminales que tenia abierto eran: 

PS C:\Users\steve\Desktop\Portafolio2025\SegundoParcial\Practica3_MCP\gestor-empleo> pnpm start:servicio:dev

PS C:\Users\steve\Desktop\Portafolio2025\SegundoParcial\Practica3_MCP\gestor-empleo> pnpm start:dev

PS C:\Users\steve\Desktop\Portafolio2025\SegundoParcial\Practica3_MCP\proyecto-mcp\apps\mcp-server> pnpm dev

PS C:\Users\steve\Desktop\Portafolio2025\SegundoParcial\Practica3_MCP\proyecto-mcp\apps\api-gateway>ppnpm start:dev

## Variables de entorno clave

| Servicio | Variable | Descripción |
| --- | --- | --- |
| MCP Server | `PORT` | Puerto JSON-RPC (por defecto 3001) |
| MCP Server | `BACKEND_BASE_URL` | URL del backend Nest (`http://localhost:3002`) |
| MCP Server | `MAX_POSTULACIONES_PER_VACANTE` | Regla de negocio usada por el Tool de validación |
| API Gateway | `PORT` | Puerto HTTP del Gateway (3000) |
| API Gateway | `GEMINI_API_KEY` | Clave de Google AI Studio |
| API Gateway | `GEMINI_MODEL` | Modelo Gemini a utilizar (ej: `gemini-1.5-flash-002`) |
| API Gateway | `GEMINI_MAX_TOOL_RUNS` | Máximo de Tools consecutivas que el Gateway ejecutará antes de abortar |
| API Gateway | `MCP_SERVER_URL` | Endpoint JSON-RPC del MCP Server |

## Tools publicados por el MCP Server

| Tool | Descripción | Entrada esperada (JSON Schema resumido) | Salida |
| --- | --- | --- | --- |
| `buscar_servicio` | Lista servicios filtrando por `nombre`, `estadoServicio`, `clienteId` o si tiene trabajador asignado. | Objeto opcional con los filtros mencionados. | Total de coincidencias y los servicios que cumplen los filtros. |
| `validar_postulacion` | Valida si un servicio puede vincularse a una vacante (sin trabajador, estado vigente, cupo disponible). | `{ "servicioId": string, "vacanteId": string }` | Booleano `puedePostular`, detalle de reglas evaluadas y resúmenes de servicio/vacante. |
| `crear_postulacion` | Ejecuta la operación transaccional para registrar una postulación siempre que las reglas sigan vigentes. | `{ "servicioId": string, "vacanteId": string, "usuarioId": string, "estadoPostulacion"?: string }` | Indica si se creó (`ejecutado: true/false`), devuelve la postulación y los contextos evaluados. |

### Llamadas JSON-RPC de ejemplo

Listar Tools:

```bash
curl -X POST http://localhost:3001/jsonrpc \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":"tools","method":"tools.list"}'
```

Ejecutar `validar_postulacion`:

```bash
curl -X POST http://localhost:3001/jsonrpc \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools.call",
    "params": {
      "name": "validar_postulacion",
      "arguments": {
        "servicioId": "<uuid-servicio>",
        "vacanteId": "<uuid-vacante>"
      }
    }
  }'
```

## Flujo General

1. El usuario envía una solicitud en lenguaje natural al Gateway.
2. El Gateway obtiene los Tools publicados por el MCP Server y configura Gemini con Function Calling.
3. Gemini decide qué Tool ejecutar (por ejemplo, `buscar_servicio` seguido de `validar_postulacion` y `crear_postulacion`).
4. El Gateway invoca el MCP Server (JSON-RPC). Cada Tool llama al backend REST reutilizando la lógica existente.
5. El Gateway devuelve al usuario una respuesta consolidada con los resultados de las Tools y explica las acciones tomadas.

## Scripts útiles

- `pnpm --filter mcp-server dev` – inicia el MCP Server en modo watch.
- `pnpm --filter api-gateway start:dev` – levanta el Gateway NestJS en modo desarrollo.
- `pnpm --filter mcp-server build && pnpm --filter api-gateway build` – genera los artefactos listos para producción.
