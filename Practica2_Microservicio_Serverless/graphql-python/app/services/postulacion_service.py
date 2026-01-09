"""
Postulation service for complex business logic
Handles postulation-related operations and integrations
"""
import asyncio
import logging
from typing import Any, Dict, List, Optional
from .base import BaseService
from ..repositories.postulacion_repository import WebSocketRepository
import aiohttp

logger = logging.getLogger(__name__)


class PostulacionService(BaseService):
    """Service for postulation business logic and complex queries"""
    
    def __init__(self, websocket_repository: WebSocketRepository, rest_api_url: str):
        self.websocket_repo = websocket_repository
        self.rest_api_url = rest_api_url
    
    async def get_all(self, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Get all postulations with enriched data"""
        postulations = await self.websocket_repo.find_all(filters)
        
        # Enrich with additional data from REST API
        enriched_postulations = []
        for postulacion in postulations:
            enriched = await self._enrich_postulation_data(postulacion)
            enriched_postulations.append(enriched)
        
        return enriched_postulations
    
    async def get_by_id(self, id: str) -> Optional[Dict[str, Any]]:
        """Get postulation by ID with enriched data"""
        postulacion = await self.websocket_repo.find_by_id(id)
        
        if postulacion:
            return await self._enrich_postulation_data(postulacion)
        
        return None
    
    async def create(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Create new postulation with validation"""
        # Validate required fields
        required_fields = ['usuario_id', 'vacante_id']
        for field in required_fields:
            if field not in data:
                raise ValueError(f"Missing required field: {field}")
        
        # Create via WebSocket
        created = await self.websocket_repo.create(data)
        
        # Enrich and return
        return await self._enrich_postulation_data(created)
    
    async def update(self, id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Update postulation with business logic validation"""
        existing = await self.websocket_repo.find_by_id(id)
        
        if not existing:
            return None
        
        # Business logic validations
        if 'estado_postulacion' in data:
            if not self._is_valid_status_transition(
                existing.get('estado_postulacion'), 
                data['estado_postulacion']
            ):
                raise ValueError("Invalid status transition")
        
        # Update via WebSocket
        updated = await self.websocket_repo.update(id, data)
        
        if updated:
            return await self._enrich_postulation_data(updated)
        
        return None
    
    async def delete(self, id: str) -> bool:
        """Delete postulation with cleanup"""
        return await self.websocket_repo.delete(id)
    
    async def get_postulations_by_user(self, usuario_id: str) -> List[Dict[str, Any]]:
        """Get all postulations for a specific user"""
        postulations = await self.websocket_repo.find_by_usuario_id(usuario_id)
        
        enriched_postulations = []
        for postulacion in postulations:
            enriched = await self._enrich_postulation_data(postulacion)
            enriched_postulations.append(enriched)
        
        return enriched_postulations
    
    async def get_postulations_by_vacancy(self, vacante_id: str) -> List[Dict[str, Any]]:
        """Get all postulations for a specific vacancy"""
        postulations = await self.websocket_repo.find_by_vacante_id(vacante_id)
        
        enriched_postulations = []
        for postulacion in postulations:
            enriched = await self._enrich_postulation_data(postulacion)
            enriched_postulations.append(enriched)
        
        return enriched_postulations
    
    async def get_postulations_by_status(self, estado: str) -> List[Dict[str, Any]]:
        """Get postulations filtered by status"""
        postulations = await self.websocket_repo.find_by_estado(estado)
        
        enriched_postulations = []
        for postulacion in postulations:
            enriched = await self._enrich_postulation_data(postulacion)
            enriched_postulations.append(enriched)
        
        return enriched_postulations
    
    async def get_user_stats(self, usuario_id: str) -> Dict[str, Any]:
        """Get comprehensive stats for a user's postulations"""
        postulations = await self.websocket_repo.find_by_usuario_id(usuario_id)
        
        stats = {
            'total_postulations': len(postulations),
            'pending_count': 0,
            'confirmed_count': 0,
            'rejected_count': 0,
            'by_category': {},
            'recent_activity': []
        }
        
        for postulacion in postulations:
            estado = postulacion.get('estado_postulacion', 'pending')
            
            if estado == 'pending':
                stats['pending_count'] += 1
            elif estado == 'confirmed':
                stats['confirmed_count'] += 1
            elif estado == 'rejected':
                stats['rejected_count'] += 1
        
        return stats
    
    async def get_vacancy_stats(self, vacante_id: str) -> Dict[str, Any]:
        """Get comprehensive stats for a vacancy's postulations"""
        postulations = await self.websocket_repo.find_by_vacante_id(vacante_id)
        
        stats = {
            'total_applications': len(postulations),
            'pending_applications': 0,
            'confirmed_applications': 0,
            'rejected_applications': 0,
            'applicant_profiles': []
        }
        
        for postulacion in postulations:
            estado = postulacion.get('estado_postulacion', 'pending')
            
            if estado == 'pending':
                stats['pending_applications'] += 1
            elif estado == 'confirmed':
                stats['confirmed_applications'] += 1
            elif estado == 'rejected':
                stats['rejected_applications'] += 1
        
        return stats
    
    async def _enrich_postulation_data(self, postulacion: Dict[str, Any]) -> Dict[str, Any]:
        """Enrich postulation with additional data from REST API"""
        enriched = postulacion.copy()
        
        try:
            # Fetch user data
            if 'usuario_id' in postulacion:
                user_data = await self._fetch_user_data(postulacion['usuario_id'])
                enriched['usuario'] = user_data
            
            # Fetch vacancy data
            if 'vacante_id' in postulacion:
                vacancy_data = await self._fetch_vacancy_data(postulacion['vacante_id'])
                enriched['vacante'] = vacancy_data
            
            # Fetch contract data if exists
            if 'contratoIdContrato' in postulacion and postulacion['contratoIdContrato']:
                contract_data = await self._fetch_contract_data(postulacion['contratoIdContrato'])
                enriched['contrato'] = contract_data
        
        except Exception as e:
            logger.warning(f"Failed to enrich postulation data: {e}")
        
        return enriched
    
    async def _fetch_user_data(self, usuario_id: str) -> Optional[Dict[str, Any]]:
        """Fetch user data from REST API"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.rest_api_url}/usuario/{usuario_id}") as response:
                    if response.status == 200:
                        return await response.json()
        except Exception as e:
            logger.error(f"Failed to fetch user data: {e}")
        
        return None
    
    async def _fetch_vacancy_data(self, vacante_id: str) -> Optional[Dict[str, Any]]:
        """Fetch vacancy data from REST API"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.rest_api_url}/vacante/{vacante_id}") as response:
                    if response.status == 200:
                        return await response.json()
        except Exception as e:
            logger.error(f"Failed to fetch vacancy data: {e}")
        
        return None
    
    async def _fetch_contract_data(self, contrato_id: str) -> Optional[Dict[str, Any]]:
        """Fetch contract data from REST API"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.rest_api_url}/contrato/{contrato_id}") as response:
                    if response.status == 200:
                        return await response.json()
        except Exception as e:
            logger.error(f"Failed to fetch contract data: {e}")
        
        return None
    
    def _is_valid_status_transition(self, current_status: str, new_status: str) -> bool:
        """Validate status transitions based on business rules"""
        valid_transitions = {
            'pending': ['confirmed', 'rejected'],
            'confirmed': ['completed', 'cancelled'],
            'rejected': [],  # No transitions from rejected
            'completed': [],  # Final state
            'cancelled': []   # Final state
        }
        
        return new_status in valid_transitions.get(current_status, [])