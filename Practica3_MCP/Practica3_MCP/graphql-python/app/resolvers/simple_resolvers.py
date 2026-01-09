"""
Simple GraphQL resolvers
"""
import strawberry
from typing import List, Optional
from strawberry.types import Info
from sqlalchemy.orm import Session
from sqlalchemy import select
from .simple_schema import (
    Postulacion, Usuario, Vacante, Contrato, HojaVida, CategoriaTrabajo,
    PostulacionInput, PostulacionUpdateInput, SimpleFilter,
    EstadisticasVacante, MetricasUsuario, ResumenGeneral, PostulacionesPorEstado,
    TopVacantes, TopUsuarios, UsuarioCompleto, PostulacionesPorTipo
)
from ..models import (
    Usuario as UsuarioModel, 
    Vacante as VacanteModel, 
    Postulacion as PostulacionModel,
    Contrato as ContratoModel,
    HojaVida as HojaVidaModel,
    CategoriaTrabajo as CategoriaTrabajoModel
)


@strawberry.type
class Query:
    """Simple GraphQL queries that actually work"""
    
    @strawberry.field
    async def usuarios(self, info: Info, filtro: Optional[SimpleFilter] = None) -> List[Usuario]:
        """Get all users"""
        session: Session = info.context.session
        print(f"DEBUG usuarios: session = {session}")
        print(f"DEBUG usuarios: info.context = {info.context}")
        
        if not session:
            print("ERROR usuarios: No hay sesión disponible")
            return []
        
        try:
            print("DEBUG usuarios: Creando consulta...")
            stmt = select(UsuarioModel)
            print(f"DEBUG usuarios: Consulta creada: {stmt}")
            
            if filtro and filtro.limit:
                stmt = stmt.limit(filtro.limit)
                print(f"DEBUG usuarios: Aplicando límite: {filtro.limit}")
            if filtro and filtro.offset:
                stmt = stmt.offset(filtro.offset)
                print(f"DEBUG usuarios: Aplicando offset: {filtro.offset}")
            
            print("DEBUG usuarios: Ejecutando consulta...")
            result = session.execute(stmt)
            print(f"DEBUG usuarios: Resultado: {result}")
            
            usuarios = result.scalars().all()
            print(f"DEBUG usuarios: Usuarios obtenidos: {len(usuarios)}")
            
            # Imprimir algunos detalles de usuarios
            for i, u in enumerate(usuarios[:3]):  # Solo los primeros 3
                print(f"  Usuario {i}: {u.id_usuario} - {u.nombre}")
            
            resultado = [
                Usuario(
                    id_usuario=str(u.id_usuario),  # Convertir UUID a string
                    nombre=u.nombre,
                    edad=u.edad,
                    correo=u.correo,
                    rol=u.rol
                )
                for u in usuarios
            ]
            print(f"DEBUG usuarios: Resultado final: {len(resultado)} usuarios")
            return resultado
            
        except Exception as e:
            print(f"ERROR usuarios: {e}")
            import traceback
            traceback.print_exc()
            return []
    
    @strawberry.field
    async def usuario(self, info: Info, id_usuario: str) -> Optional[Usuario]:
        """Get single user by ID"""
        session: Session = info.context.session
        print(f"DEBUG: Buscando usuario con id_usuario: '{id_usuario}'")
        if not session:
            print("ERROR: No hay sesión disponible")
            return None
        
        try:
            stmt = select(UsuarioModel).where(UsuarioModel.id_usuario == id_usuario)
            print(f"DEBUG: SQL Query: {stmt}")
            result = session.execute(stmt)
            usuario = result.scalar_one_or_none()
            print(f"DEBUG: Usuario encontrado: {usuario}")
            
            if not usuario:
                print(f"DEBUG: No se encontró usuario con id '{id_usuario}'")
                # Let's check what users exist
                all_users_stmt = select(UsuarioModel)
                all_result = session.execute(all_users_stmt)
                all_users = all_result.scalars().all()
                print(f"DEBUG: Total usuarios en BD: {len(all_users)}")
                if all_users:
                    print(f"DEBUG: Primer usuario ID: '{all_users[0].id_usuario}' (tipo: {type(all_users[0].id_usuario)})")
                return None
            
            print(f"DEBUG: Usuario encontrado exitosamente: {usuario.nombre}")
            return Usuario(
                id_usuario=usuario.id_usuario,
                nombre=usuario.nombre,
                edad=usuario.edad,
                correo=usuario.correo,
                rol=usuario.rol
            )
        except Exception as e:
            print(f"ERROR getting usuario: {e}")
            import traceback
            traceback.print_exc()
            return None
    
    @strawberry.field
    async def vacantes(self, info: Info, filtro: Optional[SimpleFilter] = None) -> List[Vacante]:
        """Get all vacancies"""
        session: Session = info.context.session
        if not session:
            return []
        
        try:
            stmt = select(VacanteModel)
            if filtro and filtro.limit:
                stmt = stmt.limit(filtro.limit)
            if filtro and filtro.offset:
                stmt = stmt.offset(filtro.offset)
            
            result = session.execute(stmt)
            vacantes = result.scalars().all()
            
            return [
                Vacante(
                    id_vacante=v.id_vacante,
                    usuario_id=v.usuario_id,
                    descripcion=v.descripcion,
                    profesional=v.profesional,
                    hoja_vida_id=v.hoja_vida_id,
                    categoriaId=v.categoriaId
                )
                for v in vacantes
            ]
        except Exception as e:
            print(f"Error getting vacantes: {e}")
            return []
    
    @strawberry.field
    async def postulaciones(self, info: Info, filtro: Optional[SimpleFilter] = None) -> List[Postulacion]:
        """Get all postulations with related data"""
        session: Session = info.context.session
        if not session:
            return []
        
        try:
            stmt = select(PostulacionModel).join(UsuarioModel).join(VacanteModel)
            
            if filtro and filtro.estado:
                stmt = stmt.where(PostulacionModel.estado_postulacion == filtro.estado)
            if filtro and filtro.limit:
                stmt = stmt.limit(filtro.limit)
            if filtro and filtro.offset:
                stmt = stmt.offset(filtro.offset)
            
            result = session.execute(stmt)
            postulaciones = result.scalars().all()
            
            result_list = []
            for p in postulaciones:
                # Get related usuario
                usuario = None
                if p.usuario:
                    usuario = Usuario(
                        id_usuario=p.usuario.id_usuario,
                        nombre=p.usuario.nombre,
                        edad=p.usuario.edad,
                        correo=p.usuario.correo,
                        rol=p.usuario.rol
                    )
                
                # Get related vacante
                vacante = None
                if p.vacante:
                    vacante = Vacante(
                        id_vacante=p.vacante.id_vacante,
                        usuario_id=p.vacante.usuario_id,
                        descripcion=p.vacante.descripcion,
                        profesional=p.vacante.profesional,
                        hoja_vida_id=p.vacante.hoja_vida_id,
                        categoriaId=p.vacante.categoriaId
                    )
                
                # Get related contrato if exists
                contrato = None
                if p.contrato:
                    contrato = Contrato(
                        id_contrato=p.contrato.id_contrato,
                        fecha_inicio=str(p.contrato.fecha_inicio) if p.contrato.fecha_inicio else None,
                        fecha_final=str(p.contrato.fecha_final) if p.contrato.fecha_final else None
                    )
                
                result_list.append(Postulacion(
                    id_postulacion=p.id_postulacion,
                    estado_postulacion=p.estado_postulacion,
                    vacante_id=p.vacante_id,
                    usuario_id=p.usuario_id,
                    contratoIdContrato=p.contratoIdContrato,
                    usuario=usuario,
                    vacante=vacante,
                    contrato=contrato
                ))
            
            return result_list
        except Exception as e:
            print(f"Error getting postulaciones: {e}")
            return []
    
    @strawberry.field
    async def postulacion(self, info: Info, id_postulacion: str) -> Optional[Postulacion]:
        """Get single postulation by ID"""
        session: Session = info.context.session
        if not session:
            return None
        
        try:
            stmt = select(PostulacionModel).join(UsuarioModel).join(VacanteModel).where(
                PostulacionModel.id_postulacion == id_postulacion
            )
            result = session.execute(stmt)
            p = result.scalar_one_or_none()
            
            if not p:
                return None
            
            # Get related data
            usuario = Usuario(
                id_usuario=p.usuario.id_usuario,
                nombre=p.usuario.nombre,
                edad=p.usuario.edad,
                correo=p.usuario.correo,
                rol=p.usuario.rol
            ) if p.usuario else None
            
            vacante = Vacante(
                id_vacante=p.vacante.id_vacante,
                usuario_id=p.vacante.usuario_id,
                descripcion=p.vacante.descripcion,
                profesional=p.vacante.profesional,
                hoja_vida_id=p.vacante.hoja_vida_id,
                categoriaId=p.vacante.categoriaId
            ) if p.vacante else None
            
            contrato = Contrato(
                id_contrato=p.contrato.id_contrato,
                fecha_inicio=str(p.contrato.fecha_inicio) if p.contrato.fecha_inicio else None,
                fecha_final=str(p.contrato.fecha_final) if p.contrato.fecha_final else None
            ) if p.contrato else None
            
            return Postulacion(
                id_postulacion=p.id_postulacion,
                estado_postulacion=p.estado_postulacion,
                vacante_id=p.vacante_id,
                usuario_id=p.usuario_id,
                contratoIdContrato=p.contratoIdContrato,
                usuario=usuario,
                vacante=vacante,
                contrato=contrato
            )
        except Exception as e:
            print(f"Error getting postulacion: {e}")
            return None
    
    @strawberry.field
    async def postulaciones_por_usuario(self, info: Info, usuario_id: str) -> List[Postulacion]:
        """Get postulations by user ID"""
        session: Session = info.context.session
        if not session:
            print("ERROR: No session available")
            return []
        
        try:
            print(f"DEBUG: Buscando postulaciones para usuario_id: {usuario_id}")
            
            # Primero verificar si hay postulaciones
            stmt_count = select(PostulacionModel).where(PostulacionModel.usuario_id == usuario_id)
            count_result = session.execute(stmt_count)
            postulaciones_raw = count_result.scalars().all()
            print(f"DEBUG: Encontradas {len(postulaciones_raw)} postulaciones")
            
            if not postulaciones_raw:
                print("DEBUG: No se encontraron postulaciones para este usuario")
                return []
            
            # Ahora hacer la consulta con joins
            stmt = select(PostulacionModel).where(PostulacionModel.usuario_id == usuario_id)
            result = session.execute(stmt)
            postulaciones = result.scalars().all()
            
            result_list = []
            for p in postulaciones:
                print(f"DEBUG: Procesando postulación {p.id_postulacion}")
                
                # Get usuario separately
                usuario = None
                if p.usuario_id:
                    usuario_stmt = select(UsuarioModel).where(UsuarioModel.id_usuario == p.usuario_id)
                    usuario_result = session.execute(usuario_stmt)
                    usuario_obj = usuario_result.scalar_one_or_none()
                    if usuario_obj:
                        usuario = Usuario(
                            id_usuario=usuario_obj.id_usuario,
                            nombre=usuario_obj.nombre,
                            edad=usuario_obj.edad,
                            correo=usuario_obj.correo,
                            rol=usuario_obj.rol
                        )
                
                # Get vacante separately
                vacante = None
                if p.vacante_id:
                    vacante_stmt = select(VacanteModel).where(VacanteModel.id_vacante == p.vacante_id)
                    vacante_result = session.execute(vacante_stmt)
                    vacante_obj = vacante_result.scalar_one_or_none()
                    if vacante_obj:
                        vacante = Vacante(
                            id_vacante=vacante_obj.id_vacante,
                            usuario_id=vacante_obj.usuario_id,
                            descripcion=vacante_obj.descripcion,
                            profesional=vacante_obj.profesional,
                            hoja_vida_id=vacante_obj.hoja_vida_id,
                            categoriaId=vacante_obj.categoriaId
                        )
                
                result_list.append(Postulacion(
                    id_postulacion=p.id_postulacion,
                    estado_postulacion=p.estado_postulacion,
                    vacante_id=p.vacante_id,
                    usuario_id=p.usuario_id,
                    contratoIdContrato=p.contratoIdContrato,
                    usuario=usuario,
                    vacante=vacante
                ))
            
            print(f"DEBUG: Retornando {len(result_list)} postulaciones")
            return result_list
        except Exception as e:
            print(f"Error getting postulaciones por usuario: {e}")
            import traceback
            traceback.print_exc()
            return []

    # === CONSULTAS COMPLEJAS PARA ANALYTICS ===
    
    @strawberry.field
    async def estadisticas_vacante(self, info: Info, id_vacante: str) -> Optional[EstadisticasVacante]:
        """Obtener estadísticas detalladas de una vacante específica"""
        session: Session = info.context.session
        if not session:
            return None
        
        try:
            # Get vacante
            vacante_stmt = select(VacanteModel).where(VacanteModel.id_vacante == id_vacante)
            vacante_result = session.execute(vacante_stmt)
            vacante = vacante_result.scalar_one_or_none()
            
            if not vacante:
                return None
            
            # Count postulations by status
            postulaciones_stmt = select(PostulacionModel).where(PostulacionModel.vacante_id == id_vacante)
            postulaciones_result = session.execute(postulaciones_stmt)
            postulaciones = postulaciones_result.scalars().all()
            
            total = len(postulaciones)
            pendientes = len([p for p in postulaciones if p.estado_postulacion == 'pendiente'])
            aceptadas = len([p for p in postulaciones if p.estado_postulacion == 'aceptada'])
            rechazadas = len([p for p in postulaciones if p.estado_postulacion == 'rechazada'])
            
            # Get usuario creador
            usuario_creador = None
            if vacante.usuario_id:
                usuario_stmt = select(UsuarioModel).where(UsuarioModel.id_usuario == vacante.usuario_id)
                usuario_result = session.execute(usuario_stmt)
                usuario_obj = usuario_result.scalar_one_or_none()
                if usuario_obj:
                    usuario_creador = Usuario(
                        id_usuario=usuario_obj.id_usuario,
                        nombre=usuario_obj.nombre,
                        edad=usuario_obj.edad,
                        correo=usuario_obj.correo,
                        rol=usuario_obj.rol
                    )
            
            return EstadisticasVacante(
                id_vacante=vacante.id_vacante,
                descripcion=vacante.descripcion,
                total_postulaciones=total,
                postulaciones_pendientes=pendientes,
                postulaciones_aceptadas=aceptadas,
                postulaciones_rechazadas=rechazadas,
                usuario_creador=usuario_creador
            )
        except Exception as e:
            print(f"Error getting estadísticas de vacante: {e}")
            return None
    
    @strawberry.field
    async def metricas_usuario(self, info: Info, id_usuario: str) -> Optional[MetricasUsuario]:
        """Obtener métricas de actividad de un usuario"""
        session: Session = info.context.session
        if not session:
            return None
        
        try:
            # Get usuario
            usuario_stmt = select(UsuarioModel).where(UsuarioModel.id_usuario == id_usuario)
            usuario_result = session.execute(usuario_stmt)
            usuario = usuario_result.scalar_one_or_none()
            
            if not usuario:
                return None
            
            # Get postulaciones del usuario
            postulaciones_stmt = select(PostulacionModel).where(PostulacionModel.usuario_id == id_usuario)
            postulaciones_result = session.execute(postulaciones_stmt)
            postulaciones = postulaciones_result.scalars().all()
            
            total_postulaciones = len(postulaciones)
            exitosas = len([p for p in postulaciones if p.estado_postulacion == 'aceptada'])
            pendientes = len([p for p in postulaciones if p.estado_postulacion == 'pendiente'])
            tasa_exito = (exitosas / total_postulaciones * 100) if total_postulaciones > 0 else 0.0
            
            # Get vacantes creadas por el usuario
            vacantes_stmt = select(VacanteModel).where(VacanteModel.usuario_id == id_usuario)
            vacantes_result = session.execute(vacantes_stmt)
            vacantes_creadas = len(vacantes_result.scalars().all())
            
            return MetricasUsuario(
                id_usuario=usuario.id_usuario,
                nombre=usuario.nombre,
                total_postulaciones_enviadas=total_postulaciones,
                postulaciones_exitosas=exitosas,
                postulaciones_pendientes=pendientes,
                tasa_exito=round(tasa_exito, 2),
                vacantes_creadas=vacantes_creadas
            )
        except Exception as e:
            print(f"Error getting métricas de usuario: {e}")
            return None
    
    @strawberry.field
    async def resumen_general(self, info: Info) -> Optional[ResumenGeneral]:
        """Obtener resumen general del sistema (para admin)"""
        session: Session = info.context.session
        print("DEBUG: Iniciando resumen_general")
        if not session:
            print("ERROR: No hay sesión disponible")
            return None
        
        try:
            print("DEBUG: Contando usuarios...")
            # Contar usuarios, vacantes y postulaciones
            usuarios_result = session.execute(select(UsuarioModel))
            usuarios = usuarios_result.scalars().all()
            total_usuarios = len(usuarios)
            print(f"DEBUG: Total usuarios: {total_usuarios}")
            
            print("DEBUG: Contando vacantes...")
            vacantes_result = session.execute(select(VacanteModel))
            vacantes = vacantes_result.scalars().all()
            total_vacantes = len(vacantes)
            print(f"DEBUG: Total vacantes: {total_vacantes}")
            
            print("DEBUG: Contando postulaciones...")
            postulaciones_result = session.execute(select(PostulacionModel))
            postulaciones = postulaciones_result.scalars().all()
            total_postulaciones = len(postulaciones)
            print(f"DEBUG: Total postulaciones: {total_postulaciones}")
            
            print("DEBUG: Contando contratos...")
            contratos_result = session.execute(select(ContratoModel))
            contratos = contratos_result.scalars().all()
            total_contratos = len(contratos)
            print(f"DEBUG: Total contratos: {total_contratos}")
            
            # Usuarios activos (con al menos una postulación)
            usuarios_con_postulaciones = set(p.usuario_id for p in postulaciones)
            usuarios_activos = len(usuarios_con_postulaciones)
            print(f"DEBUG: Usuarios activos: {usuarios_activos}")
            
            # Vacantes activas (con al menos una postulación)
            vacantes_con_postulaciones = set(p.vacante_id for p in postulaciones)
            vacantes_activas = len(vacantes_con_postulaciones)
            print(f"DEBUG: Vacantes activas: {vacantes_activas}")
            
            # Postulaciones por estado
            estados_count = {}
            for p in postulaciones:
                estado = p.estado_postulacion
                estados_count[estado] = estados_count.get(estado, 0) + 1
            
            print(f"DEBUG: Estados count: {estados_count}")
            
            postulaciones_por_estado = [
                PostulacionesPorEstado(estado=estado, cantidad=cantidad)
                for estado, cantidad in estados_count.items()
            ]
            
            print("DEBUG: Creando ResumenGeneral...")
            resultado = ResumenGeneral(
                total_usuarios=total_usuarios,
                total_vacantes=total_vacantes,
                total_postulaciones=total_postulaciones,
                total_contratos=total_contratos,
                usuarios_activos=usuarios_activos,
                vacantes_activas=vacantes_activas,
                postulaciones_por_estado=postulaciones_por_estado
            )
            print("DEBUG: ResumenGeneral creado exitosamente")
            return resultado
        except Exception as e:
            print(f"ERROR en resumen_general: {e}")
            import traceback
            traceback.print_exc()
            return None
    
    @strawberry.field
    async def top_vacantes(self, info: Info, limit: int = 5) -> List[TopVacantes]:
        """Obtener las vacantes más populares (con más postulaciones)"""
        session: Session = info.context.session
        if not session:
            return []
        
        try:
            # Get all postulaciones and group by vacante_id
            postulaciones_result = session.execute(select(PostulacionModel))
            postulaciones = postulaciones_result.scalars().all()
            
            # Count by vacante
            vacante_counts = {}
            for p in postulaciones:
                vacante_counts[p.vacante_id] = vacante_counts.get(p.vacante_id, 0) + 1
            
            # Get top vacantes by count
            sorted_vacantes = sorted(vacante_counts.items(), key=lambda x: x[1], reverse=True)[:limit]
            
            result = []
            for vacante_id, count in sorted_vacantes:
                # Get vacante details
                vacante_stmt = select(VacanteModel).where(VacanteModel.id_vacante == vacante_id)
                vacante_result = session.execute(vacante_stmt)
                vacante_obj = vacante_result.scalar_one_or_none()
                
                if vacante_obj:
                    vacante = Vacante(
                        id_vacante=vacante_obj.id_vacante,
                        usuario_id=vacante_obj.usuario_id,
                        descripcion=vacante_obj.descripcion,
                        profesional=vacante_obj.profesional,
                        hoja_vida_id=vacante_obj.hoja_vida_id,
                        categoriaId=vacante_obj.categoriaId
                    )
                    
                    result.append(TopVacantes(
                        vacante=vacante,
                        total_postulaciones=count
                    ))
            
            return result
        except Exception as e:
            print(f"Error getting top vacantes: {e}")
            return []
    
    @strawberry.field
    async def top_usuarios(self, info: Info, limit: int = 5) -> List[TopUsuarios]:
        """Obtener los usuarios más activos (con más postulaciones)"""
        session: Session = info.context.session
        if not session:
            return []
        
        try:
            # Get all postulaciones and group by usuario_id
            postulaciones_result = session.execute(select(PostulacionModel))
            postulaciones = postulaciones_result.scalars().all()
            
            # Count by usuario
            usuario_counts = {}
            for p in postulaciones:
                usuario_counts[p.usuario_id] = usuario_counts.get(p.usuario_id, 0) + 1
            
            # Get top usuarios by count
            sorted_usuarios = sorted(usuario_counts.items(), key=lambda x: x[1], reverse=True)[:limit]
            
            result = []
            for usuario_id, count in sorted_usuarios:
                # Get usuario details
                usuario_stmt = select(UsuarioModel).where(UsuarioModel.id_usuario == usuario_id)
                usuario_result = session.execute(usuario_stmt)
                usuario_obj = usuario_result.scalar_one_or_none()
                
                if usuario_obj:
                    usuario = Usuario(
                        id_usuario=usuario_obj.id_usuario,
                        nombre=usuario_obj.nombre,
                        edad=usuario_obj.edad,
                        correo=usuario_obj.correo,
                        rol=usuario_obj.rol
                    )
                    
                    result.append(TopUsuarios(
                        usuario=usuario,
                        total_postulaciones=count
                    ))
            
            return result
        except Exception as e:
            print(f"Error getting top usuarios: {e}")
            return []

    @strawberry.field
    async def usuarios_completos(self, info: Info, limite: int = 10) -> List[UsuarioCompleto]:
        """Consulta compleja: usuarios con sus vacantes y postulaciones"""
        session: Session = info.context.session
        print(f"DEBUG usuarios_completos: Obteniendo {limite} usuarios completos")
        
        if not session:
            print("ERROR: No hay sesión disponible")
            return []
        
        try:
            # Obtener usuarios
            usuarios_result = session.execute(select(UsuarioModel).limit(limite))
            usuarios = usuarios_result.scalars().all()
            print(f"DEBUG: {len(usuarios)} usuarios encontrados")
            
            # Obtener todas las vacantes
            vacantes_result = session.execute(select(VacanteModel))
            vacantes = vacantes_result.scalars().all()
            
            # Obtener todas las postulaciones
            postulaciones_result = session.execute(select(PostulacionModel))
            postulaciones = postulaciones_result.scalars().all()
            
            # Crear diccionarios para búsqueda rápida
            vacantes_por_usuario = {}
            postulaciones_por_usuario = {}
            
            for vacante in vacantes:
                if vacante.usuario_id not in vacantes_por_usuario:
                    vacantes_por_usuario[vacante.usuario_id] = []
                vacantes_por_usuario[vacante.usuario_id].append(vacante)
            
            for postulacion in postulaciones:
                if postulacion.usuario_id not in postulaciones_por_usuario:
                    postulaciones_por_usuario[postulacion.usuario_id] = []
                postulaciones_por_usuario[postulacion.usuario_id].append(postulacion)
            
            resultado = []
            for usuario in usuarios:
                user_id = str(usuario.id_usuario)
                user_vacantes = vacantes_por_usuario.get(user_id, [])
                user_postulaciones = postulaciones_por_usuario.get(user_id, [])
                
                # Convertir a tipos GraphQL
                vacantes_gql = [
                    Vacante(
                        id_vacante=str(v.id_vacante),
                        usuario_id=v.usuario_id,
                        descripcion=v.descripcion,
                        profesional=v.profesional,
                        hoja_vida_id=v.hoja_vida_id,
                        categoriaId=v.categoriaId
                    ) for v in user_vacantes[:5]  # Solo las 5 más recientes
                ]
                
                postulaciones_gql = [
                    Postulacion(
                        id_postulacion=str(p.id_postulacion),
                        estado_postulacion=p.estado_postulacion,
                        vacante_id=p.vacante_id,
                        usuario_id=p.usuario_id,
                        contratoIdContrato=p.contratoIdContrato
                    ) for p in user_postulaciones[:5]  # Solo las 5 más recientes
                ]
                
                usuario_completo = UsuarioCompleto(
                    id_usuario=str(usuario.id_usuario),
                    nombre=usuario.nombre,
                    correo=usuario.correo,
                    rol=usuario.rol,
                    total_vacantes_creadas=len(user_vacantes),
                    total_postulaciones_enviadas=len(user_postulaciones),
                    vacantes_recientes=vacantes_gql,
                    postulaciones_recientes=postulaciones_gql
                )
                
                resultado.append(usuario_completo)
                
            print(f"DEBUG: {len(resultado)} usuarios completos procesados")
            return resultado
            
        except Exception as e:
            print(f"ERROR en usuarios_completos: {e}")
            import traceback
            traceback.print_exc()
            return []

    @strawberry.field
    async def postulaciones_por_tipo_trabajo(self, info: Info) -> List[PostulacionesPorTipo]:
        """Contar postulaciones por tipo de trabajo (backend vs frontend)"""
        session: Session = info.context.session
        print("DEBUG: Contando postulaciones por tipo de trabajo usando categoria_trabajo")
        
        if not session:
            print("ERROR: No hay sesión disponible")
            return []
        
        try:
            # Obtener todas las categorías de trabajo
            categorias_result = session.execute(select(CategoriaTrabajoModel))
            categorias = categorias_result.scalars().all()
            print(f"DEBUG: Encontradas {len(categorias)} categorías de trabajo")
            
            # Crear mapeo de categoria_id -> nombre
            categorias_map = {str(c.id): c.nombre.lower() for c in categorias}
            print("DEBUG: Categorías disponibles:", categorias_map)
            
            # Obtener todas las vacantes
            vacantes_result = session.execute(select(VacanteModel))
            vacantes = vacantes_result.scalars().all()
            print(f"DEBUG: Encontradas {len(vacantes)} vacantes")
            
            # Crear mapeo de vacante_id -> categoria_id
            vacantes_categoria_map = {}
            for v in vacantes:
                if v.categoriaId:  # Solo si la vacante tiene categoría
                    vacantes_categoria_map[str(v.id_vacante)] = str(v.categoriaId)
            
            print(f"DEBUG: {len(vacantes_categoria_map)} vacantes tienen categoría asignada")
            
            # Obtener todas las postulaciones
            postulaciones_result = session.execute(select(PostulacionModel))
            postulaciones = postulaciones_result.scalars().all()
            print(f"DEBUG: Encontradas {len(postulaciones)} postulaciones")
            
            # Contadores
            backend_usuarios = set()
            frontend_usuarios = set()
            backend_total = 0
            frontend_total = 0
            
            for postulacion in postulaciones:
                vacante_id = str(postulacion.vacante_id)
                categoria_id = vacantes_categoria_map.get(vacante_id)
                
                if categoria_id:
                    categoria_nombre = categorias_map.get(categoria_id, "").lower()
                    print(f"DEBUG: Postulación {postulacion.id_postulacion} -> Vacante {vacante_id} -> Categoría {categoria_nombre}")
                    
                    if 'backend' in categoria_nombre:
                        backend_total += 1
                        backend_usuarios.add(postulacion.usuario_id)
                    elif 'frontend' in categoria_nombre or 'fronted' in categoria_nombre:
                        frontend_total += 1
                        frontend_usuarios.add(postulacion.usuario_id)
                else:
                    print(f"DEBUG: Postulación {postulacion.id_postulacion} no tiene categoría asignada")
            
            resultado = [
                PostulacionesPorTipo(
                    tipo_trabajo="Backend",
                    total_postulaciones=backend_total,
                    total_usuarios_unicos=len(backend_usuarios)
                ),
                PostulacionesPorTipo(
                    tipo_trabajo="Frontend", 
                    total_postulaciones=frontend_total,
                    total_usuarios_unicos=len(frontend_usuarios)
                )
            ]
            
            print(f"DEBUG: Backend: {backend_total} postulaciones, {len(backend_usuarios)} usuarios únicos")
            print(f"DEBUG: Frontend: {frontend_total} postulaciones, {len(frontend_usuarios)} usuarios únicos")
            
            return resultado
            
        except Exception as e:
            print(f"ERROR en postulaciones_por_tipo_trabajo: {e}")
            import traceback
            traceback.print_exc()
            return []


@strawberry.type
class Mutation:
    """Simple mutations"""
    
    @strawberry.mutation
    async def crear_postulacion(self, info: Info, input: PostulacionInput) -> Optional[Postulacion]:
        """Create a new postulation"""
        session: Session = info.context.session
        if not session:
            return None
        
        try:
            # Create new postulation
            nueva_postulacion = PostulacionModel(
                estado_postulacion=input.estado_postulacion,
                vacante_id=input.vacante_id,
                usuario_id=input.usuario_id
            )
            
            session.add(nueva_postulacion)
            session.commit()
            session.refresh(nueva_postulacion)
            
            return Postulacion(
                id_postulacion=nueva_postulacion.id_postulacion,
                estado_postulacion=nueva_postulacion.estado_postulacion,
                vacante_id=nueva_postulacion.vacante_id,
                usuario_id=nueva_postulacion.usuario_id
            )
        except Exception as e:
            session.rollback()
            print(f"Error creating postulacion: {e}")
            return None
    
    @strawberry.mutation
    async def actualizar_postulacion(self, info: Info, id_postulacion: str, input: PostulacionUpdateInput) -> Optional[Postulacion]:
        """Update a postulation"""
        session: Session = info.context.session
        if not session:
            return None
        
        try:
            stmt = select(PostulacionModel).where(PostulacionModel.id_postulacion == id_postulacion)
            result = session.execute(stmt)
            postulacion = result.scalar_one_or_none()
            
            if not postulacion:
                return None
            
            if input.estado_postulacion:
                postulacion.estado_postulacion = input.estado_postulacion
            
            session.commit()
            session.refresh(postulacion)
            
            return Postulacion(
                id_postulacion=postulacion.id_postulacion,
                estado_postulacion=postulacion.estado_postulacion,
                vacante_id=postulacion.vacante_id,
                usuario_id=postulacion.usuario_id,
                contratoIdContrato=postulacion.contratoIdContrato
            )
        except Exception as e:
            session.rollback()
            print(f"Error updating postulacion: {e}")
            return None