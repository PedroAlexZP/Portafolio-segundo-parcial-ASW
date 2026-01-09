"""
Simple GraphQL schema
"""

import strawberry
from typing import List, Optional
from datetime import datetime


@strawberry.type
class Usuario:
    """User type matching real database"""
    id_usuario: str
    nombre: str
    edad: Optional[int] = None
    correo: str
    rol: bool


@strawberry.type
class Vacante:
    """Vacancy type matching real database"""
    id_vacante: str
    usuario_id: Optional[str] = None
    descripcion: str
    profesional: bool
    hoja_vida_id: Optional[str] = None
    categoriaId: Optional[str] = None


@strawberry.type
class Contrato:
    """Contract type matching real database"""
    id_contrato: str
    fecha_inicio: Optional[str] = None
    fecha_final: Optional[str] = None
    
    @strawberry.field
    def pdf_url(self) -> str:
        return f"/api/contracts/{self.id_contrato}/pdf"


@strawberry.type
class Postulacion:
    """Postulation type matching real database"""
    id_postulacion: str
    estado_postulacion: str
    vacante_id: str
    usuario_id: str
    contratoIdContrato: Optional[str] = None
    
    # Related objects (resolved when needed)
    usuario: Optional[Usuario] = None
    vacante: Optional[Vacante] = None
    contrato: Optional[Contrato] = None


@strawberry.type
class HojaVida:
    """Resume type matching real database"""
    id_hojaVida: str
    usuario_id: str
    experiencia: str
    descripcion: str
    habilidades: str
    categoria_trabajo_id: str


@strawberry.type
class CategoriaTrabajo:
    """Work category type"""
    id: str
    nombre: str
    descripcion: str




# === SIMPLE INPUT TYPES ===

@strawberry.input
class PostulacionInput:
    """Input for creating postulations"""
    usuario_id: str
    vacante_id: str
    estado_postulacion: str = "pendiente"


@strawberry.input
class PostulacionUpdateInput:
    """Input for updating postulations"""
    estado_postulacion: Optional[str] = None


@strawberry.input
class SimpleFilter:
    """Simple filter for basic queries"""
    limit: Optional[int] = 10
    offset: Optional[int] = 0
    estado: Optional[str] = None


# === TIPOS PARA ANALYTICS Y CONSULTAS COMPLEJAS ===

@strawberry.type
class EstadisticasVacante:
    """Estadísticas de una vacante específica"""
    id_vacante: str
    descripcion: str
    total_postulaciones: int
    postulaciones_pendientes: int
    postulaciones_aceptadas: int
    postulaciones_rechazadas: int
    usuario_creador: Optional[Usuario] = None


@strawberry.type
class MetricasUsuario:
    """Métricas de actividad de un usuario"""
    id_usuario: str
    nombre: str
    total_postulaciones_enviadas: int
    postulaciones_exitosas: int
    postulaciones_pendientes: int
    tasa_exito: float
    vacantes_creadas: int
    

@strawberry.type
class ResumenGeneral:
    """Resumen general del sistema para admin"""
    total_usuarios: int
    total_vacantes: int
    total_postulaciones: int
    total_contratos: int
    usuarios_activos: int  # usuarios con al menos una postulación
    vacantes_activas: int  # vacantes con al menos una postulación
    postulaciones_por_estado: List["PostulacionesPorEstado"]
    

@strawberry.type
class PostulacionesPorEstado:
    """Conteo de postulaciones agrupadas por estado"""
    estado: str
    cantidad: int
    

@strawberry.type
class TopVacantes:
    """Vacantes más populares (con más postulaciones)"""
    vacante: Vacante
    total_postulaciones: int
    

@strawberry.type
class TopUsuarios:
    """Usuarios más activos"""
    usuario: Usuario
    total_postulaciones: int


# === TIPOS PARA LAS NUEVAS CONSULTAS ===

@strawberry.type
class UsuarioCompleto:
    """Usuario con sus vacantes y postulaciones incluidas"""
    id_usuario: str
    nombre: str
    correo: str
    rol: bool
    total_vacantes_creadas: int
    total_postulaciones_enviadas: int
    vacantes_recientes: List[Vacante]
    postulaciones_recientes: List[Postulacion]


@strawberry.type 
class PostulacionesPorTipo:
    """Contador de postulaciones por tipo de trabajo"""
    tipo_trabajo: str
    total_postulaciones: int
    total_usuarios_unicos: int