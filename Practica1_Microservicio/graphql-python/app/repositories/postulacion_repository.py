"""
WebSocket data repository
Manages data received from WebSocket connections
"""
from typing import Any, Dict, List, Optional
from .base import BaseRepository
from ..websocket.client import WebSocketClient
import logging

logger = logging.getLogger(__name__)


class WebSocketRepository(BaseRepository):
    """Repository for WebSocket data management"""
    
    def __init__(self, websocket_client: WebSocketClient):
        self.websocket_client = websocket_client
        self.cache: Dict[str, List[Dict[str, Any]]] = {}
    
    async def find_all(self, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Find all postulations from WebSocket data"""
        event_type = filters.get('event_type', 'postulation') if filters else 'postulation'
        
        # Get data from WebSocket cache
        cached_data = self.cache.get(event_type, [])
        
        if not cached_data:
            # Try to get latest data from WebSocket client
            latest = self.websocket_client.get_latest_data(event_type)
            if latest:
                cached_data = [latest]
        
        # Apply filters if provided
        if filters and 'filters' in filters:
            return self._apply_filters(cached_data, filters['filters'])
        
        return cached_data
    
    async def find_by_id(self, id: str) -> Optional[Dict[str, Any]]:
        """Find postulation by ID from WebSocket data"""
        all_data = await self.find_all()
        
        for item in all_data:
            if item.get('id') == id or item.get('id_postulacion') == id:
                return item
        
        return None
    
    async def create(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Create new postulation via WebSocket"""
        try:
            message = {
                'action': 'create_postulation',
                'data': data
            }
            await self.websocket_client.send_message(message)
            return data
        except Exception as e:
            logger.error(f"Failed to create postulation via WebSocket: {e}")
            raise
    
    async def update(self, id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Update postulation via WebSocket"""
        try:
            message = {
                'action': 'update_postulation',
                'id': id,
                'data': data
            }
            await self.websocket_client.send_message(message)
            return {**data, 'id': id}
        except Exception as e:
            logger.error(f"Failed to update postulation via WebSocket: {e}")
            raise
    
    async def delete(self, id: str) -> bool:
        """Delete postulation via WebSocket"""
        try:
            message = {
                'action': 'delete_postulation',
                'id': id
            }
            await self.websocket_client.send_message(message)
            return True
        except Exception as e:
            logger.error(f"Failed to delete postulation via WebSocket: {e}")
            return False
    
    def cache_data(self, event_type: str, data: List[Dict[str, Any]]):
        """Cache data from WebSocket events"""
        self.cache[event_type] = data
    
    def add_to_cache(self, event_type: str, data: Dict[str, Any]):
        """Add single item to cache"""
        if event_type not in self.cache:
            self.cache[event_type] = []
        
        # Update existing or add new
        existing_index = None
        for i, item in enumerate(self.cache[event_type]):
            if item.get('id') == data.get('id'):
                existing_index = i
                break
        
        if existing_index is not None:
            self.cache[event_type][existing_index] = data
        else:
            self.cache[event_type].append(data)
    
    def _apply_filters(self, data: List[Dict[str, Any]], filters: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Apply filters to data"""
        filtered_data = data
        
        for key, value in filters.items():
            filtered_data = [
                item for item in filtered_data 
                if item.get(key) == value
            ]
        
        return filtered_data
    
    async def find_by_usuario_id(self, usuario_id: str) -> List[Dict[str, Any]]:
        """Find postulations by user ID"""
        return await self.find_all({'filters': {'usuario_id': usuario_id}})
    
    async def find_by_vacante_id(self, vacante_id: str) -> List[Dict[str, Any]]:
        """Find postulations by vacancy ID"""
        return await self.find_all({'filters': {'vacante_id': vacante_id}})
    
    async def find_by_estado(self, estado: str) -> List[Dict[str, Any]]:
        """Find postulations by status"""
        return await self.find_all({'filters': {'estado_postulacion': estado}})