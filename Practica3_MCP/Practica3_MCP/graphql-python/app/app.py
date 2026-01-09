"""
Main FastAPI application with GraphQL integration
"""
import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from strawberry.fastapi import GraphQLRouter
import strawberry

from .websocket.client import WebSocketClient
from .repositories.postulacion_repository import WebSocketRepository
from .services.postulacion_service import PostulacionService
from .resolvers.postulacion_resolver import Query, Mutation
from .config import Settings

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Global instances
websocket_client = None
postulacion_service = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan management"""
    global websocket_client, postulacion_service
    
    # Load settings
    settings = Settings()
    
    # Initialize WebSocket client
    websocket_client = WebSocketClient(settings.websocket_url)
    
    # Initialize repository and service
    websocket_repo = WebSocketRepository(websocket_client)
    postulacion_service = PostulacionService(websocket_repo, settings.rest_api_url)
    
    # Connect to WebSocket
    connected = await websocket_client.connect()
    if connected:
        # Register data handlers
        websocket_client.register_handler('postulation', handle_postulation_event)
        websocket_client.register_handler('postulation_update', handle_postulation_update)
        
        # Start listening in background
        asyncio.create_task(websocket_client.listen())
        logger.info("WebSocket connection established")
    else:
        logger.error("Failed to connect to WebSocket")
    
    yield
    
    # Cleanup
    if websocket_client:
        await websocket_client.disconnect()


async def handle_postulation_event(data):
    """Handle postulation events from WebSocket"""
    logger.info(f"Received postulation event: {data.get('event', 'unknown')}")
    
    # Cache data in repository
    if postulacion_service:
        repo = postulacion_service.websocket_repo
        repo.add_to_cache('postulation', data)


async def handle_postulation_update(data):
    """Handle postulation update events from WebSocket"""
    logger.info(f"Received postulation update: {data.get('id', 'unknown')}")
    
    # Update cache in repository
    if postulacion_service:
        repo = postulacion_service.websocket_repo
        repo.add_to_cache('postulation', data)


def create_app() -> FastAPI:
    """Create and configure FastAPI application"""
    
    app = FastAPI(
        title="GraphQL Postulation Service",
        description="GraphQL service for complex postulation queries",
        version="1.0.0",
        lifespan=lifespan
    )
    
    # Create GraphQL schema
    schema = strawberry.Schema(
        query=Query(postulacion_service) if postulacion_service else Query,
        mutation=Mutation(postulacion_service) if postulacion_service else Mutation
    )
    
    # Add GraphQL router
    graphql_app = GraphQLRouter(schema)
    app.include_router(graphql_app, prefix="/graphql")
    
    @app.get("/")
    async def root():
        """Health check endpoint"""
        return {
            "message": "GraphQL Postulation Service",
            "status": "running",
            "websocket_connected": websocket_client.is_connected if websocket_client else False
        }
    
    @app.get("/health")
    async def health():
        """Detailed health check"""
        return {
            "status": "healthy",
            "websocket_connected": websocket_client.is_connected if websocket_client else False,
            "services": {
                "websocket": "connected" if websocket_client and websocket_client.is_connected else "disconnected",
                "postulation_service": "available" if postulacion_service else "unavailable"
            }
        }
    
    return app


# Create app instance
app = create_app()