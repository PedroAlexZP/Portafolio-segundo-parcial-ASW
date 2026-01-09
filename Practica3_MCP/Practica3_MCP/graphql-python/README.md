# GraphQL Service with WebSocket Integration

Servicio GraphQL que proporciona consultas complejas para el sistema de postulaciones laborales, integrándose con WebSocket para datos en tiempo real y API REST para datos complementarios.

# Requisitos
pip install -e .

# Como ejecutar el proyecto
python -m app.main

## Arquitectura por Capas

El servicio sigue el principio de responsabilidad única con una arquitectura de capas:

```
app/
├── websocket/          # Capa de WebSocket
│   ├── client.py      # Cliente WebSocket para datos en tiempo real
│   └── __init__.py
├── repositories/       # Capa de Repositorios  
│   ├── base.py        # Interfaz base de repositorio
│   ├── postulacion_repository.py  # Repositorio de postulaciones
│   └── __init__.py
├── services/          # Capa de Servicios (Lógica de Negocio)
│   ├── base.py        # Interfaz base de servicio
│   ├── postulacion_service.py     # Servicio de postulaciones
│   └── __init__.py
├── resolvers/         # Capa de Resolvers GraphQL
│   ├── schema.py      # Esquemas y tipos GraphQL
│   ├── postulacion_resolver.py    # Resolvers de postulaciones
│   └── __init__.py
├── config.py          # Configuración
├── main.py           # Punto de entrada principal
└── app.py            # Aplicación FastAPI
```

## Características Principales

### 1. **WebSocket Integration**
- Conecta con el servicio WebSocket Go (puerto 8081)
- Recibe datos en tiempo real de postulaciones
- Cache inteligente de datos WebSocket
- Manejo automático de reconexión

### 2. **Consultas GraphQL Complejas**
```graphql
# Obtener postulaciones de usuario con datos enriquecidos
query GetUserPostulations($usuarioId: String!) {
  postulationsByUser(usuarioId: $usuarioId) {
    idPostulacion
    estadoPostulacion
    fechaPostulacion
    usuario {
      nombre
      email
    }
    vacante {
      titulo
      descripcion
      salario
    }
    contrato {
      fechaCreacion
      terminos
    }
  }
}
```

### 3. **Integración con REST API**
- Enriquece datos WebSocket con información de la API REST
- Obtiene datos de usuarios, vacantes y contratos
- Manejo asíncrono de múltiples fuentes de datos

## Requisitos

- Python 3.11 o superior
- WebSocket Service (Go) ejecutándose en puerto 8081
- REST API (NestJS) ejecutándose en puerto 3000  
- Base de datos PostgreSQL (usa la misma instancia que `gestor-empleo`)

## Configuración

1. Crear un entorno virtual.
2. Instalar dependencias:
   ```powershell
   pip install -e .
   ```
3. Copiar `.env.example` a `.env` y actualizar las variables:
   ```env
   # WebSocket
   WEBSOCKET_URL=ws://localhost:8081/ws
   
   # REST API
   REST_API_URL=http://localhost:3000
   
   # Base de datos
   PY_GRAPHQL_DATABASE_URL=postgresql://user:pass@localhost/db
   
   # Servidor
   HOST=127.0.0.1
   PORT=8000
   ```

## Ejecución

### Desarrollo
```powershell
python -m app.main
```

### Producción
```powershell
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

## Endpoints

- **GraphQL Playground**: `http://localhost:8000/graphql`
- **Health Check**: `http://localhost:8000/health`
- **Root**: `http://localhost:8000/`

## Notas

- Solo se implementan consultas (`Query`) sin mutaciones.
- Los modelos SQLAlchemy reflejan el esquema actual de `gestor-empleo`; si se realizan cambios en TypeORM, sincronizar aquí.
- Las relaciones se resuelven bajo demanda para evitar sobrecarga de consultas.
