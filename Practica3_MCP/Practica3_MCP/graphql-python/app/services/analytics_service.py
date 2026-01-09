"""
Analytics service for admin reporting and complex data aggregation
Handles comprehensive reporting, metrics calculation, and trend analysis
"""
import asyncio
import logging
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional
from collections import defaultdict
from .base import BaseService
from ..repositories.postulacion_repository import WebSocketRepository
import aiohttp

logger = logging.getLogger(__name__)


class AnalyticsService(BaseService):
    """Service for analytics, reporting and data aggregation"""
    
    def __init__(self, websocket_repository: WebSocketRepository, rest_api_url: str):
        self.websocket_repo = websocket_repository
        self.rest_api_url = rest_api_url
        self.cache_ttl = 300  # 5 minutes cache
        self._cache = {}
        self._cache_timestamps = {}
    
    async def get_all(self, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Get all data with filters - base implementation"""
        return await self.websocket_repo.find_all(filters)
    
    async def get_by_id(self, id: str) -> Optional[Dict[str, Any]]:
        """Get by ID - base implementation"""
        return await self.websocket_repo.find_by_id(id)
    
    async def create(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Create - base implementation"""
        return await self.websocket_repo.create(data)
    
    async def update(self, id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Update - base implementation"""
        return await self.websocket_repo.update(id, data)
    
    async def delete(self, id: str) -> bool:
        """Delete - base implementation"""
        return await self.websocket_repo.delete(id)
    
    # === ANALYTICS METHODS ===
    
    async def get_analytics_resumen(self, filtros: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Get comprehensive analytics summary"""
        cache_key = f"analytics_resumen_{hash(str(filtros))}"
        
        # Check cache
        if self._is_cache_valid(cache_key):
            return self._cache[cache_key]
        
        try:
            # Get base data
            postulaciones = await self.websocket_repo.find_all()
            usuarios_data = await self._fetch_usuarios_data()
            vacantes_data = await self._fetch_vacantes_data()
            contratos_data = await self._fetch_contratos_data()
            
            # Calculate metrics
            total_usuarios = len(usuarios_data) if usuarios_data else 0
            usuarios_activos = self._count_usuarios_activos(usuarios_data, postulaciones)
            
            total_vacantes = len(vacantes_data) if vacantes_data else 0
            vacantes_activas = self._count_vacantes_activas(vacantes_data)
            
            total_postulaciones = len(postulaciones)
            estados = self._group_by_estado(postulaciones)
            
            contratos_generados = len(contratos_data) if contratos_data else 0
            pdfs_generados = self._count_pdfs_generados(contratos_data)
            
            tasa_conversion = self._calculate_conversion_rate(postulaciones)
            
            resumen = {
                'total_usuarios': total_usuarios,
                'usuarios_activos': usuarios_activos,
                'total_vacantes': total_vacantes,
                'vacantes_activas': vacantes_activas,
                'total_postulaciones': total_postulaciones,
                'postulaciones_pendientes': estados.get('pending', 0),
                'postulaciones_confirmadas': estados.get('confirmed', 0),
                'postulaciones_rechazadas': estados.get('rejected', 0),
                'contratos_generados': contratos_generados,
                'pdfs_generados': pdfs_generados,
                'tasa_conversion_global': tasa_conversion
            }
            
            # Cache result
            self._cache[cache_key] = resumen
            self._cache_timestamps[cache_key] = datetime.now()
            
            return resumen
            
        except Exception as e:
            logger.error(f"Error getting analytics summary: {e}")
            return self._get_empty_analytics_resumen()
    
    async def get_reporte_usuario(self, usuario_id: str, incluir_intentos: bool = True) -> Dict[str, Any]:
        """Get detailed user activity report"""
        try:
            # Get user data
            usuario_data = await self._fetch_user_data(usuario_id)
            if not usuario_data:
                return None
                
            # Get user postulations
            postulaciones = await self.websocket_repo.find_by_usuario_id(usuario_id)
            
            # Enrich postulations with additional data
            postulaciones_enriquecidas = []
            for postulacion in postulaciones:
                enriched = await self._enrich_postulation_with_tracking(postulacion)
                postulaciones_enriquecidas.append(enriched)
            
            # Calculate analytics
            total_intentos = sum(p.get('numero_intentos', 1) for p in postulaciones_enriquecidas)
            primera_postulacion = self._get_primera_fecha(postulaciones_enriquecidas)
            ultima_actividad = self._get_ultima_actividad(postulaciones_enriquecidas)
            vacantes_preferidas = self._get_vacantes_preferidas(postulaciones_enriquecidas)
            tiempo_promedio = self._calculate_tiempo_promedio_respuesta(postulaciones_enriquecidas)
            dispositivos = self._get_dispositivos_utilizados(postulaciones_enriquecidas)
            
            # Add analytics to user data
            usuario_data.update({
                'total_postulaciones': len(postulaciones_enriquecidas),
                'postulaciones_exitosas': len([p for p in postulaciones_enriquecidas if p.get('estado_postulacion') == 'confirmed']),
                'tasa_exito': self._calculate_user_success_rate(postulaciones_enriquecidas)
            })
            
            return {
                'usuario': usuario_data,
                'historial_postulaciones': postulaciones_enriquecidas,
                'total_intentos': total_intentos,
                'primera_postulacion': primera_postulacion,
                'ultima_actividad': ultima_actividad,
                'vacantes_preferidas': vacantes_preferidas,
                'tiempo_promedio_respuesta': tiempo_promedio,
                'dispositivos_utilizados': dispositivos
            }
            
        except Exception as e:
            logger.error(f"Error getting user report for {usuario_id}: {e}")
            return None
    
    async def get_reporte_vacante(self, vacante_id: str) -> Dict[str, Any]:
        """Get detailed vacancy performance report"""
        try:
            # Get vacancy data
            vacante_data = await self._fetch_vacancy_data(vacante_id)
            if not vacante_data:
                return None
            
            # Get vacancy postulations
            postulaciones = await self.websocket_repo.find_by_vacante_id(vacante_id)
            
            # Enrich postulations
            postulaciones_enriquecidas = []
            for postulacion in postulaciones:
                enriched = await self._enrich_postulation_with_tracking(postulacion)
                postulaciones_enriquecidas.append(enriched)
            
            # Calculate metrics
            metricas_tiempo = self._calculate_metricas_tiempo(postulaciones_enriquecidas)
            distribucion_estados = self._calculate_distribucion_estados(postulaciones_enriquecidas)
            top_candidatos = await self._get_top_candidatos(postulaciones_enriquecidas)
            tendencia = self._calculate_tendencia_diaria(postulaciones_enriquecidas)
            
            # Add analytics to vacancy data
            vacante_data.update({
                'total_postulaciones': len(postulaciones_enriquecidas),
                'postulaciones_confirmadas': distribucion_estados['confirmadas'],
                'contratos_generados': len([p for p in postulaciones_enriquecidas if p.get('contrato_id_contrato')])
            })
            
            return {
                'vacante': vacante_data,
                'postulaciones': postulaciones_enriquecidas,
                'metricas_tiempo': metricas_tiempo,
                'distribucion_estados': distribucion_estados,
                'top_candidatos': top_candidatos,
                'tendencia_postulaciones': tendencia
            }
            
        except Exception as e:
            logger.error(f"Error getting vacancy report for {vacante_id}: {e}")
            return None
    
    async def get_reportes_contratos(self, filtros: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Get contract generation and PDF tracking reports"""
        try:
            # Get contracts data
            contratos_data = await self._fetch_contratos_data()
            if not contratos_data:
                return []
            
            reportes = []
            for contrato in contratos_data:
                # Get related postulation
                postulacion = await self._find_postulacion_by_contrato(contrato['id'])
                if not postulacion:
                    continue
                
                # Enrich postulation data
                postulacion_enriquecida = await self._enrich_postulation_with_tracking(postulacion)
                
                # Calculate PDF metrics
                pdf_metrics = await self._get_pdf_metrics(contrato['id'])
                
                reporte = {
                    'contrato': {
                        **contrato,
                        'pdf_generado': pdf_metrics.get('pdf_generado', False),
                        'fecha_pdf': pdf_metrics.get('fecha_pdf'),
                        'url_pdf': pdf_metrics.get('url_pdf'),
                        'tamano_archivo': pdf_metrics.get('tamano_archivo')
                    },
                    'postulacion': postulacion_enriquecida,
                    'tiempo_generacion': pdf_metrics.get('tiempo_generacion'),
                    'intentos_descarga': pdf_metrics.get('intentos_descarga', 0),
                    'fecha_ultima_descarga': pdf_metrics.get('fecha_ultima_descarga'),
                    'tamano_archivo_mb': pdf_metrics.get('tamano_archivo_mb'),
                    'errores_generacion': pdf_metrics.get('errores_generacion', [])
                }
                
                reportes.append(reporte)
            
            # Apply filters if provided
            if filtros:
                reportes = self._filter_reportes_contratos(reportes, filtros)
            
            return reportes
            
        except Exception as e:
            logger.error(f"Error getting contract reports: {e}")
            return []
    
    async def get_tendencias_periodo(self, periodo: str = "last_30_days") -> List[Dict[str, Any]]:
        """Get trend analysis for specified period"""
        try:
            # Calculate date range
            fecha_fin = datetime.now()
            if periodo == "last_7_days":
                fecha_inicio = fecha_fin - timedelta(days=7)
            elif periodo == "last_30_days":
                fecha_inicio = fecha_fin - timedelta(days=30)
            elif periodo == "last_90_days":
                fecha_inicio = fecha_fin - timedelta(days=90)
            else:
                fecha_inicio = fecha_fin - timedelta(days=30)
            
            # Get data for period
            postulaciones = await self.websocket_repo.find_all()
            
            # Filter by date range
            postulaciones_filtradas = self._filter_by_date_range(
                postulaciones, fecha_inicio, fecha_fin
            )
            
            # Group by day
            tendencias_por_dia = defaultdict(lambda: {
                'total_postulaciones': 0,
                'confirmaciones': 0,
                'rechazos': 0,
                'nuevos_usuarios': set()
            })
            
            for postulacion in postulaciones_filtradas:
                fecha_key = postulacion.get('fecha_postulacion', '')[:10]  # YYYY-MM-DD
                estado = postulacion.get('estado_postulacion', '')
                
                tendencias_por_dia[fecha_key]['total_postulaciones'] += 1
                
                if estado == 'confirmed':
                    tendencias_por_dia[fecha_key]['confirmaciones'] += 1
                elif estado == 'rejected':
                    tendencias_por_dia[fecha_key]['rechazos'] += 1
                
                # Track unique users
                usuario_id = postulacion.get('usuario_id')
                if usuario_id:
                    tendencias_por_dia[fecha_key]['nuevos_usuarios'].add(usuario_id)
            
            # Convert to list format
            tendencias = []
            for fecha, datos in sorted(tendencias_por_dia.items()):
                tendencias.append({
                    'fecha': fecha,
                    'total_postulaciones': datos['total_postulaciones'],
                    'confirmaciones': datos['confirmaciones'],
                    'rechazos': datos['rechazos'],
                    'nuevos_usuarios': len(datos['nuevos_usuarios'])
                })
            
            return tendencias
            
        except Exception as e:
            logger.error(f"Error getting trends for period {periodo}: {e}")
            return []
    
    # === HELPER METHODS ===
    
    async def _enrich_postulation_with_tracking(self, postulacion: Dict[str, Any]) -> Dict[str, Any]:
        """Enrich postulation with tracking and analytics data"""
        enriched = postulacion.copy()
        
        try:
            # Add tracking data (simulated for now)
            enriched['intentos'] = await self._get_postulacion_intentos(postulacion.get('id_postulacion'))
            enriched['numero_intentos'] = len(enriched['intentos'])
            enriched['tiempo_hasta_confirmacion'] = self._calculate_tiempo_confirmacion(postulacion)
            enriched['origen_postulacion'] = postulacion.get('origen', 'web')
            
            # Enrich with user, vacancy, and contract data
            if 'usuario_id' in postulacion:
                user_data = await self._fetch_user_data(postulacion['usuario_id'])
                enriched['usuario'] = user_data
            
            if 'vacante_id' in postulacion:
                vacancy_data = await self._fetch_vacancy_data(postulacion['vacante_id'])
                enriched['vacante'] = vacancy_data
            
            if 'contratoIdContrato' in postulacion and postulacion['contratoIdContrato']:
                contract_data = await self._fetch_contract_data(postulacion['contratoIdContrato'])
                if contract_data:
                    # Add PDF tracking info
                    pdf_info = await self._get_pdf_metrics(postulacion['contratoIdContrato'])
                    contract_data.update(pdf_info)
                enriched['contrato'] = contract_data
        
        except Exception as e:
            logger.warning(f"Failed to fully enrich postulation {postulacion.get('id_postulacion')}: {e}")
        
        return enriched
    
    async def _get_postulacion_intentos(self, postulacion_id: str) -> List[Dict[str, Any]]:
        """Get tracking attempts for a postulation (simulated)"""
        # This would typically come from a tracking/audit log
        return [
            {
                'id': f"{postulacion_id}_001",
                'fecha_intento': datetime.now().isoformat(),
                'estado_inicial': 'pending',
                'estado_final': 'confirmed',
                'notas': 'Postulación exitosa',
                'ip_origen': '192.168.1.100',
                'dispositivo': 'web_chrome'
            }
        ]
    
    def _is_cache_valid(self, cache_key: str) -> bool:
        """Check if cache entry is still valid"""
        if cache_key not in self._cache_timestamps:
            return False
        
        timestamp = self._cache_timestamps[cache_key]
        return (datetime.now() - timestamp).total_seconds() < self.cache_ttl
    
    def _get_empty_analytics_resumen(self) -> Dict[str, Any]:
        """Return empty analytics summary"""
        return {
            'total_usuarios': 0,
            'usuarios_activos': 0,
            'total_vacantes': 0,
            'vacantes_activas': 0,
            'total_postulaciones': 0,
            'postulaciones_pendientes': 0,
            'postulaciones_confirmadas': 0,
            'postulaciones_rechazadas': 0,
            'contratos_generados': 0,
            'pdfs_generados': 0,
            'tasa_conversion_global': 0.0
        }
    
    # === REST API INTEGRATION METHODS ===
    
    async def _fetch_usuarios_data(self) -> Optional[List[Dict[str, Any]]]:
        """Fetch users data from REST API"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.rest_api_url}/usuario") as response:
                    if response.status == 200:
                        return await response.json()
        except Exception as e:
            logger.error(f"Failed to fetch users data: {e}")
        return None
    
    async def _fetch_vacantes_data(self) -> Optional[List[Dict[str, Any]]]:
        """Fetch vacancies data from REST API"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.rest_api_url}/vacante") as response:
                    if response.status == 200:
                        return await response.json()
        except Exception as e:
            logger.error(f"Failed to fetch vacancies data: {e}")
        return None
    
    async def _fetch_contratos_data(self) -> Optional[List[Dict[str, Any]]]:
        """Fetch contracts data from REST API"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.rest_api_url}/contrato") as response:
                    if response.status == 200:
                        return await response.json()
        except Exception as e:
            logger.error(f"Failed to fetch contracts data: {e}")
        return None
    
    async def _fetch_user_data(self, usuario_id: str) -> Optional[Dict[str, Any]]:
        """Fetch user data from REST API"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.rest_api_url}/usuario/{usuario_id}") as response:
                    if response.status == 200:
                        return await response.json()
        except Exception as e:
            logger.error(f"Failed to fetch user {usuario_id}: {e}")
        return None
    
    async def _fetch_vacancy_data(self, vacante_id: str) -> Optional[Dict[str, Any]]:
        """Fetch vacancy data from REST API"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.rest_api_url}/vacante/{vacante_id}") as response:
                    if response.status == 200:
                        return await response.json()
        except Exception as e:
            logger.error(f"Failed to fetch vacancy {vacante_id}: {e}")
        return None
    
    async def _fetch_contract_data(self, contrato_id: str) -> Optional[Dict[str, Any]]:
        """Fetch contract data from REST API"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.rest_api_url}/contrato/{contrato_id}") as response:
                    if response.status == 200:
                        return await response.json()
        except Exception as e:
            logger.error(f"Failed to fetch contract {contrato_id}: {e}")
        return None
    
    async def _get_pdf_metrics(self, contrato_id: str) -> Dict[str, Any]:
        """Get PDF generation and tracking metrics"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.rest_api_url}/contrato/{contrato_id}/pdf-metrics") as response:
                    if response.status == 200:
                        return await response.json()
        except Exception as e:
            logger.debug(f"PDF metrics not available for contract {contrato_id}: {e}")
        
        # Return default metrics
        return {
            'pdf_generado': False,
            'fecha_pdf': None,
            'url_pdf': f"/contrato/{contrato_id}/pdf",
            'tamano_archivo': None,
            'tiempo_generacion': None,
            'intentos_descarga': 0,
            'fecha_ultima_descarga': None,
            'tamano_archivo_mb': None,
            'errores_generacion': []
        }
    
    # === CALCULATION HELPERS ===
    
    def _count_usuarios_activos(self, usuarios: List[Dict[str, Any]], postulaciones: List[Dict[str, Any]]) -> int:
        """Count active users (users with postulations in last 30 days)"""
        if not usuarios or not postulaciones:
            return 0
        
        fecha_limite = datetime.now() - timedelta(days=30)
        usuarios_activos = set()
        
        for postulacion in postulaciones:
            fecha_post = postulacion.get('fecha_postulacion', '')
            try:
                if fecha_post and datetime.fromisoformat(fecha_post.replace('Z', '+00:00')) > fecha_limite:
                    usuarios_activos.add(postulacion.get('usuario_id'))
            except (ValueError, TypeError):
                continue
        
        return len(usuarios_activos)
    
    def _count_vacantes_activas(self, vacantes: List[Dict[str, Any]]) -> int:
        """Count active vacancies"""
        if not vacantes:
            return 0
        
        return len([v for v in vacantes if v.get('estado', '').lower() == 'activa'])
    
    def _group_by_estado(self, postulaciones: List[Dict[str, Any]]) -> Dict[str, int]:
        """Group postulations by status"""
        estados = defaultdict(int)
        for postulacion in postulaciones:
            estado = postulacion.get('estado_postulacion', 'unknown')
            estados[estado] += 1
        return dict(estados)
    
    def _count_pdfs_generados(self, contratos: List[Dict[str, Any]]) -> int:
        """Count generated PDFs"""
        if not contratos:
            return 0
        
        # For now, assume all contracts have PDFs generated
        # This should be enhanced with actual PDF tracking
        return len(contratos)
    
    def _calculate_conversion_rate(self, postulaciones: List[Dict[str, Any]]) -> float:
        """Calculate global conversion rate"""
        if not postulaciones:
            return 0.0
        
        confirmadas = len([p for p in postulaciones if p.get('estado_postulacion') == 'confirmed'])
        return round((confirmadas / len(postulaciones)) * 100, 2)
    
    def _calculate_user_success_rate(self, postulaciones: List[Dict[str, Any]]) -> float:
        """Calculate user success rate"""
        if not postulaciones:
            return 0.0
        
        exitosas = len([p for p in postulaciones if p.get('estado_postulacion') == 'confirmed'])
        return round((exitosas / len(postulaciones)) * 100, 2)
    
    def _calculate_tiempo_confirmacion(self, postulacion: Dict[str, Any]) -> Optional[int]:
        """Calculate time until confirmation in minutes"""
        try:
            fecha_post = postulacion.get('fecha_postulacion')
            fecha_update = postulacion.get('fecha_ultima_actualizacion')
            
            if fecha_post and fecha_update and postulacion.get('estado_postulacion') == 'confirmed':
                inicio = datetime.fromisoformat(fecha_post.replace('Z', '+00:00'))
                fin = datetime.fromisoformat(fecha_update.replace('Z', '+00:00'))
                return int((fin - inicio).total_seconds() / 60)
        except (ValueError, TypeError, AttributeError):
            pass
        
        return None
    
    async def _find_postulacion_by_contrato(self, contrato_id: str) -> Optional[Dict[str, Any]]:
        """Find postulation by contract ID"""
        postulaciones = await self.websocket_repo.find_all()
        for postulacion in postulaciones:
            if postulacion.get('contratoIdContrato') == contrato_id:
                return postulacion
        return None
    
    # === ADDITIONAL HELPER METHODS ===
    
    def _get_primera_fecha(self, postulaciones: List[Dict[str, Any]]) -> Optional[str]:
        """Get first postulation date"""
        if not postulaciones:
            return None
        
        fechas = [p.get('fecha_postulacion') for p in postulaciones if p.get('fecha_postulacion')]
        return min(fechas) if fechas else None
    
    def _get_ultima_actividad(self, postulaciones: List[Dict[str, Any]]) -> Optional[str]:
        """Get last activity date"""
        if not postulaciones:
            return None
        
        fechas = []
        for p in postulaciones:
            if p.get('fecha_ultima_actualizacion'):
                fechas.append(p['fecha_ultima_actualizacion'])
            elif p.get('fecha_postulacion'):
                fechas.append(p['fecha_postulacion'])
        
        return max(fechas) if fechas else None
    
    def _get_vacantes_preferidas(self, postulaciones: List[Dict[str, Any]]) -> List[str]:
        """Get preferred vacancy categories"""
        from collections import Counter
        
        categorias = []
        for p in postulaciones:
            if 'vacante' in p and p['vacante']:
                categoria = p['vacante'].get('categoria_trabajo_id')
                if categoria:
                    categorias.append(categoria)
        
        # Return top 5 most common categories
        counter = Counter(categorias)
        return [cat for cat, _ in counter.most_common(5)]
    
    def _calculate_tiempo_promedio_respuesta(self, postulaciones: List[Dict[str, Any]]) -> Optional[float]:
        """Calculate average response time in hours"""
        tiempos = []
        
        for p in postulaciones:
            tiempo = self._calculate_tiempo_confirmacion(p)
            if tiempo:
                tiempos.append(tiempo / 60)  # Convert minutes to hours
        
        return sum(tiempos) / len(tiempos) if tiempos else None
    
    def _get_dispositivos_utilizados(self, postulaciones: List[Dict[str, Any]]) -> List[str]:
        """Get devices used for postulations"""
        dispositivos = set()
        
        for p in postulaciones:
            if 'intentos' in p:
                for intento in p['intentos']:
                    dispositivo = intento.get('dispositivo')
                    if dispositivo:
                        dispositivos.add(dispositivo)
            
            # Fallback to postulation level device info
            dispositivo = p.get('origen_postulacion', 'web')
            dispositivos.add(dispositivo)
        
        return list(dispositivos)
    
    def _calculate_metricas_tiempo(self, postulaciones: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Calculate time-based metrics"""
        from collections import defaultdict
        
        tiempos_confirmacion = []
        horas_actividad = defaultdict(int)
        dias_actividad = defaultdict(int)
        
        for p in postulaciones:
            # Time until confirmation
            tiempo_conf = self._calculate_tiempo_confirmacion(p)
            if tiempo_conf:
                tiempos_confirmacion.append(tiempo_conf)
            
            # Activity by hour and day
            fecha_str = p.get('fecha_postulacion', '')
            if fecha_str:
                try:
                    from datetime import datetime
                    fecha = datetime.fromisoformat(fecha_str.replace('Z', '+00:00'))
                    horas_actividad[fecha.hour] += 1
                    dias_actividad[fecha.strftime('%A')] += 1
                except (ValueError, TypeError):
                    pass
        
        pico_hora = max(horas_actividad.items(), key=lambda x: x[1])[0] if horas_actividad else None
        dia_mas_activo = max(dias_actividad.items(), key=lambda x: x[1])[0] if dias_actividad else None
        
        return {
            'tiempo_promedio_postulacion': None,
            'tiempo_promedio_confirmacion': sum(tiempos_confirmacion) / len(tiempos_confirmacion) if tiempos_confirmacion else None,
            'pico_actividad_hora': pico_hora,
            'dia_mas_activo': dia_mas_activo
        }
    
    def _calculate_distribucion_estados(self, postulaciones: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Calculate status distribution"""
        estados = self._group_by_estado(postulaciones)
        total = len(postulaciones)
        
        pendientes = estados.get('pending', 0)
        confirmadas = estados.get('confirmed', 0)
        rechazadas = estados.get('rejected', 0)
        canceladas = estados.get('cancelled', 0)
        
        porcentaje_exito = (confirmadas / total * 100) if total > 0 else 0.0
        porcentaje_abandono = (canceladas / total * 100) if total > 0 else 0.0
        
        return {
            'pendientes': pendientes,
            'confirmadas': confirmadas,
            'rechazadas': rechazadas,
            'canceladas': canceladas,
            'porcentaje_exito': round(porcentaje_exito, 2),
            'porcentaje_abandono': round(porcentaje_abandono, 2)
        }
    
    async def _get_top_candidatos(self, postulaciones: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Get top candidates based on success rate"""
        from collections import defaultdict
        
        user_stats = defaultdict(lambda: {'total': 0, 'exitosas': 0, 'usuario_data': None})
        
        for p in postulaciones:
            usuario_id = p.get('usuario_id')
            if usuario_id:
                user_stats[usuario_id]['total'] += 1
                if p.get('estado_postulacion') == 'confirmed':
                    user_stats[usuario_id]['exitosas'] += 1
                
                if 'usuario' in p and p['usuario']:
                    user_stats[usuario_id]['usuario_data'] = p['usuario']
        
        # Calculate success rates and sort
        candidates = []
        for usuario_id, stats in user_stats.items():
            if stats['usuario_data']:
                tasa_exito = (stats['exitosas'] / stats['total'] * 100) if stats['total'] > 0 else 0
                usuario_data = stats['usuario_data'].copy()
                usuario_data.update({
                    'total_postulaciones': stats['total'],
                    'postulaciones_exitosas': stats['exitosas'],
                    'tasa_exito': round(tasa_exito, 2)
                })
                candidates.append(usuario_data)
        
        # Sort by success rate and return top 10
        candidates.sort(key=lambda x: x.get('tasa_exito', 0), reverse=True)
        return candidates[:10]