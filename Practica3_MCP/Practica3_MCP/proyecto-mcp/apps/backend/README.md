# Backend reutilizado (gestor-empleo)

El backend exigido por el Taller 3 ya existe en este repositorio dentro de la carpeta `gestor-empleo/`. Incluye microservicios NestJS para `Servicio`, `Vacante` y `Postulacion`, conectados a SQLite/PostgreSQL y a RabbitMQ.

## Ubicación

```
proyecto-mcp/
  apps/
    backend/
      README.md  # (este archivo)
../../gestor-empleo/         # Código fuente real
```

## Puesto en marcha

1. Instalar dependencias:
   ```bash
   cd gestor-empleo
   pnpm install
   ```
2. Levantar la base y microservicios necesarios (por simplicidad se puede usar el modo monolito Nest incluido en `gestor-empleo/src`).
3. Arrancar el backend en `http://localhost:3002` (puerto requerido por el MCP Server) usando el script existente o añadiendo `PORT=3002` en `.env`.

## Entidades clave

- `Servicio`: Maestro. Campos principales `id_servicio`, `nombre`, `cliente_id`, `trabajador_id`, `estadoServicio`.
- `Vacante`: Movimiento ligado a postulaciones. Campos `id_vacante`, `usuario_id`, `descripcion`, `profesional`.
- `Postulacion`: une un `usuario` y una `vacante` e informa `estado_postulacion`.

Estas entidades y sus endpoints REST (`/servicio`, `/vacante`, `/postulacion`) serán consumidos por el MCP Server para exponer los Tools requeridos.
