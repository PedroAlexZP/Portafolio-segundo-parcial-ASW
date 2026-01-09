"""
WebSocket client for connecting to Go WebSocket server
Handles real-time data reception and connection management
"""
import asyncio
import json
import logging
from typing import Optional, Dict, Any, Callable
import websockets
from websockets.exceptions import ConnectionClosed, InvalidURI

logger = logging.getLogger(__name__)


class WebSocketClient:
    """WebSocket client for real-time data connection"""
    
    def __init__(self, uri: str):
        self.uri = uri
        self.websocket: Optional[websockets.WebSocketServerProtocol] = None
        self.is_connected = False
        self.data_handlers: Dict[str, Callable] = {}
        self.latest_data: Dict[str, Any] = {}
        
    async def connect(self) -> bool:
        """Establish WebSocket connection"""
        try:
            self.websocket = await websockets.connect(self.uri)
            self.is_connected = True
            logger.info(f"Connected to WebSocket at {self.uri}")
            return True
        except (ConnectionClosed, InvalidURI, Exception) as e:
            logger.error(f"Failed to connect to WebSocket: {e}")
            self.is_connected = False
            return False
    
    async def disconnect(self):
        """Close WebSocket connection"""
        if self.websocket:
            await self.websocket.close()
            self.is_connected = False
            logger.info("WebSocket connection closed")
    
    async def listen(self):
        """Listen for incoming WebSocket messages"""
        if not self.websocket:
            raise ConnectionError("WebSocket not connected")
            
        try:
            async for message in self.websocket:
                await self._handle_message(message)
        except ConnectionClosed:
            logger.warning("WebSocket connection closed unexpectedly")
            self.is_connected = False
        except Exception as e:
            logger.error(f"Error listening to WebSocket: {e}")
    
    async def _handle_message(self, message: str):
        """Process incoming WebSocket message"""
        try:
            data = json.loads(message)
            event_type = data.get('event')
            
            # Store latest data
            self.latest_data[event_type] = data
            
            # Call registered handlers
            if event_type in self.data_handlers:
                await self.data_handlers[event_type](data)
                
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse WebSocket message: {e}")
        except Exception as e:
            logger.error(f"Error handling WebSocket message: {e}")
    
    def register_handler(self, event_type: str, handler: Callable):
        """Register a handler for specific event types"""
        self.data_handlers[event_type] = handler
    
    def get_latest_data(self, event_type: str) -> Optional[Dict[str, Any]]:
        """Get the latest data for a specific event type"""
        return self.latest_data.get(event_type)
    
    async def send_message(self, message: Dict[str, Any]):
        """Send message to WebSocket server"""
        if not self.websocket or not self.is_connected:
            raise ConnectionError("WebSocket not connected")
            
        try:
            await self.websocket.send(json.dumps(message))
        except Exception as e:
            logger.error(f"Failed to send WebSocket message: {e}")
            raise