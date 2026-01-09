# 📊 Documentación - GraphQL Admin Analytics

## 🎯 ¿Qué Hace Este Sistema?

Este servicio GraphQL está específicamente diseñado para **administradores** que necesitan analizar y monitorear el sistema de gestión de empleo. Su objetivo principal es proporcionar **analytics avanzados** y **reportes detallados** sobre postulaciones, contratos y comportamiento de usuarios.

### **Funcionalidades Principales**

✅ **Tracking de Intentos de Postulación**: Monitorea cuántas veces un usuario intentó postularse  
✅ **Análisis de Contratos y PDFs**: Seguimiento completo de generación y descarga de contratos  
✅ **Métricas en Tiempo Real**: Analytics actualizados automáticamente vía WebSocket  
✅ **Reportes de Usuario**: Historia completa de actividad por usuario  
✅ **Reportes de Vacante**: Performance y estadísticas de cada vacante  
✅ **Tendencias Temporales**: Análisis de patrones a lo largo del tiempo  
✅ **Dashboard de Métricas**: Resumen ejecutivo del sistema  

## 🚀 Cómo Iniciar el Servicio

### 1. **Instalación**
```bash
cd graphql-python
pip install -e .
```

### 2. **Configuración**
El archivo `.env` ya está configurado. Verificar que contenga:
```env
SUPABASE_URL="postgresql://..."        # Base de datos
WEBSOCKET_URL=ws://localhost:8080/ws   # WebSocket Go service
REST_API_URL=http://localhost:3000     # API NestJS
PORT=8000                              # Puerto del servicio
```

### 3. **Ejecutar**
```bash
python -m app.main
```

### 4. **Acceder al GraphQL Playground**
- **URL**: `http://127.0.0.1:8000/graphql`
- **Health Check**: `http://127.0.0.1:8000/health`

## 📊 Consultas GraphQL Disponibles

### 🎯 **1. Analytics Dashboard Principal**

```graphql
query DashboardAdmin {
  analyticsResumen(filtro: { periodo: "last_30_days" }) {
    totalUsuarios
    usuariosActivos
    totalVacantes
    vacantesActivas
    totalPostulaciones
    postulacionesPendientes
    postulacionesConfirmadas
    postulacionesRechazadas
    contratosGenerados
    pdfsGenerados
    tasaConversionGlobal
  }
}
```

**¿Para qué sirve?**  
Obtener un resumen ejecutivo completo del sistema para el dashboard principal del administrador.

### 🔍 **2. Análisis Detallado de Usuario**

```graphql
query AnalisisCompletoUsuario($usuarioId: String!) {
  reporteUsuario(usuarioId: $usuarioId, incluirIntentos: true) {
    usuario {
      id
      nombre
      email
      telefono
      fechaRegistro
      activo
    }
    historialPostulaciones {
      id
      estadoPostulacion
      fechaPostulacion
      totalIntentos          # ⭐ CLAVE: Cuántas veces intentó
      primerIntento
      ultimoIntento
      dispositivo
      origen
      contrato {
        id
        archivoPdf           # ⭐ CLAVE: PDF del contrato
        fechaGeneracion
        estado
        valorContrato
      }
    }
    totalIntentos            # Total de intentos del usuario
    primeraPostulacion
    ultimaActividad
    vacantesPreferidas
    tiempoPromedioRespuesta
    dispositivosUtilizados
  }
}
```

**Variables necesarias:**
```json
{
  "usuarioId": "uuid-del-usuario-aqui"
}
```

**¿Para qué sirve?**  
Ver el comportamiento completo de un usuario: cuántas veces intentó postularse, qué contratos generó, desde qué dispositivos, etc.

### 📈 **3. Performance de Vacante**

```graphql
query RendimientoVacante($vacanteId: String!) {
  reporteVacante(vacanteId: $vacanteId) {
    vacante {
      id
      titulo
      descripcion
      salarioMin
      salarioMax
      ubicacion
      fechaPublicacion
      activo
    }
    postulaciones {
      id
      estadoPostulacion
      totalIntentos
      fechaPostulacion
      usuario {
        nombre
        email
      }
      contrato {
        archivoPdf
        fechaGeneracion
      }
    }
    metricasTiempo {
      tiempoPromedioRespuesta
      tiempoMaximoRespuesta
      tiempoMinimoRespuesta
      medianaRespuesta
    }
    distribucionEstados {
      pendientes
      confirmadas
      rechazadas
      enProgreso
    }
    topCandidatos {
      id
      nombre
      email
    }
    tendenciaPostulaciones {
      fecha
      totalPostulaciones
      postulacionesExitosas
    }
  }
}
```

**¿Para qué sirve?**  
Analizar qué tan exitosa es una vacante: cuántas postulaciones recibe, tiempo de respuesta, mejores candidatos.

### 📄 **4. Monitoreo de Contratos y PDFs**

```graphql
query MonitoreoContratos($filtro: FiltroReporte) {
  reportesContratos(filtro: $filtro) {
    contrato {
      id
      postulacionId
      fechaGeneracion
      archivoPdf
      estado
      terminos
      valorContrato
    }
    postulacion {
      id
      usuario {
        nombre
        email
      }
      vacante {
        titulo
        descripcion
      }
    }
    fechaGeneracionPdf
    tamanoArchivo
    descargas                # ⭐ CLAVE: Cuántas veces se descargó
    tiempoGeneracion
  }
}
```

**Con filtros opcionales:**
```json
{
  "filtro": {
    "fechaDesde": "2024-01-01T00:00:00Z",
    "fechaHasta": "2024-12-31T23:59:59Z",
    "estado": "confirmadas"
  }
}
```

**¿Para qué sirve?**  
Monitorear la generación de contratos, descargas de PDFs y detectar posibles problemas.

### 📊 **5. Tendencias y Patrones Temporales**

```graphql
query TendenciasSistema($periodo: String!) {
  tendenciasPeriodo(periodo: $periodo) {
    fecha
    totalPostulaciones
    postulacionesExitosas
    usuariosActivos
  }
  
  contratosRecientes(dias: 7) {
    contrato {
      id
      archivoPdf
      valorContrato
    }
    postulacion {
      usuario { nombre }
      vacante { titulo }
    }
    descargas
    fechaGeneracionPdf
  }
}
```

**Períodos disponibles:**
- `"last_7_days"`
- `"last_30_days"`
- `"last_90_days"`

### 🔎 **6. Búsquedas Específicas**

#### Postulaciones de un Usuario
```graphql
query PostulacionesUsuario($usuarioId: String!) {
  postulationsByUser(usuarioId: $usuarioId) {
    id
    estadoPostulacion
    fechaPostulacion
    totalIntentos
    primerIntento
    ultimoIntento
    dispositivo
    origen
    observaciones
    usuario {
      nombre
      email
    }
    vacante {
      titulo
      salarioMin
      salarioMax
    }
    contrato {
      archivoPdf
      valorContrato
    }
  }
}
```

#### Postulaciones de una Vacante
```graphql
query PostulacionesVacante($vacanteId: String!) {
  postulationsByVacancy(vacanteId: $vacanteId) {
    id
    estadoPostulacion
    totalIntentos
    fechaPostulacion
    usuario {
      nombre
      email
      telefono
    }
    contrato {
      archivoPdf
      fechaGeneracion
      estado
    }
  }
}
```
## 🎛️ Filtros y Variables

### **FiltroReporte**
```graphql
input FiltroReporte {
  fechaDesde: DateTime      # Filtrar desde esta fecha
  fechaHasta: DateTime      # Filtrar hasta esta fecha  
  estado: String           # "pending", "confirmadas", "rechazadas"
  usuarioId: String        # ID específico de usuario
  vacanteId: String        # ID específico de vacante
}
```

### **FiltroAnalyticas**
```graphql
input FiltroAnalyticas {
  periodo: String          # "last_7_days", "last_30_days", "last_90_days"
  categoria: String        # ID de categoría de trabajo
  incluirInactivos: Boolean # Incluir usuarios/vacantes inactivos
}
```

## 🎨 Casos de Uso Prácticos

### **Caso 1: Dashboard del Administrador**
```graphql
query DashboardCompleto {
  # Métricas generales
  analyticsResumen {
    totalUsuarios
    totalPostulaciones
    contratosGenerados
    tasaConversionGlobal
  }
  
  # Actividad reciente
  contratosRecientes(dias: 3) {
    contrato { archivoPdf }
    postulacion {
      usuario { nombre }
      vacante { titulo }
    }
  }
  
  # Tendencias
  tendenciasPeriodo(periodo: "last_7_days") {
    fecha
    totalPostulaciones
    postulacionesExitosas
  }
}
```

### **Caso 2: Investigar Usuario Problemático**
```graphql
# Usuario con muchos intentos fallidos
query InvestigarUsuario($usuarioId: String!) {
  reporteUsuario(usuarioId: $usuarioId) {
    usuario { nombre, email }
    totalIntentos
    historialPostulaciones {
      estadoPostulacion
      totalIntentos      # Si es > 1, hubo problemas
      dispositivo
      origen
    }
  }
}
```

### **Caso 3: Auditoría de Contratos**
```graphql
query AuditoriaContratos {
  reportesContratos(filtro: { 
    fechaDesde: "2024-11-01T00:00:00Z"
  }) {
    contrato {
      id
      archivoPdf
      valorContrato
      estado
    }
    descargas          # Verificar si se descargó
    tamanoArchivo      # Verificar integridad
    tiempoGeneracion   # Performance
  }
}
```

### **Caso 4: Análisis de Rendimiento**
```graphql
query RendimientoSistema {
  # Las 5 vacantes más exitosas
  # (necesitarías hacer múltiples consultas por ID)
  
  # Tendencias generales
  tendenciasPeriodo(periodo: "last_30_days") {
    fecha
    totalPostulaciones
    postulacionesExitosas
    usuariosActivos
  }
  
  # Métricas globales
  analyticsResumen {
    tasaConversionGlobal
    contratosGenerados
    pdfsGenerados
  }
}
```

## 🔧 Mutaciones (Limitadas)

El sistema incluye algunas mutaciones básicas:

```graphql
# Crear postulación (para testing)
mutation CrearPostulacion($input: PostulacionInput!) {
  createPostulation(input: $input) {
    id
    estadoPostulacion
    totalIntentos
  }
}

# Actualizar postulación
mutation ActualizarPostulacion($id: String!, $input: PostulacionUpdateInput!) {
  updatePostulation(id: $id, input: $input) {
    id
    estadoPostulacion
    observaciones
  }
}
```

## 🛡️ Health Check y Debugging

### Verificar Estado del Servicio
```bash
curl http://127.0.0.1:8000/health
```

**Respuesta esperada:**
```json
{
  "status": "ok",
  "websocket_connected": true,
  "services": {
    "database": "connected",
    "websocket": "connected",
    "postulation_service": "available", 
    "analytics_service": "available"
  }
}
```

### Query de Introspección
```graphql
# Ver todos los tipos disponibles
query {
  __schema {
    types {
      name
      description
    }
  }
}
```

## 🌐 Arquitectura del Sistema

### **Flujo de Datos**

1. **WebSocket Go Service** (puerto 8080) → Eventos en tiempo real
2. **NestJS API** (puerto 3000) → Datos complementarios  
3. **Supabase Database** → Datos persistentes
4. **GraphQL Service** (puerto 8000) → Analytics y reportes

### **Integración**

```mermaid
graph LR
    A[Admin Dashboard] --> B[GraphQL Service]
    B --> C[Supabase DB]
    B --> D[WebSocket Service]
    B --> E[REST API]
    
    D --> F[Real-time Events]
    E --> G[User/Vacancy Data]
    C --> H[Historical Data]
```

## 📋 Lista de Verificación

Antes de usar el sistema, verificar:

- [ ] **NestJS API** ejecutándose en puerto 3000
- [ ] **WebSocket Go Service** ejecutándose en puerto 8080  
- [ ] **Supabase Database** configurada y accesible
- [ ] **Variables de entorno** configuradas en `.env`
- [ ] **Dependencias Python** instaladas (`pip install -e .`)

## 🎯 Objetivos del Sistema

Este GraphQL está diseñado específicamente para que un **administrador** pueda:

1. **Monitorear intentos de postulación** → Ver si los usuarios tienen problemas
2. **Rastrear contratos y PDFs** → Asegurar que se generen correctamente
3. **Analizar patrones de uso** → Identificar tendencias y problemas
4. **Generar reportes** → Para toma de decisiones
5. **Dashboard en tiempo real** → Métricas actualizadas automáticamente

¡El sistema está optimizado para consultas complejas de analytics y reportes administrativos!