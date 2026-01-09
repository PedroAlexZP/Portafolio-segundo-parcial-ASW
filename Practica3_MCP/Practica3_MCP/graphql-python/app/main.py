"""
Simple GraphQL service entry point - focused on working functionality
"""
from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from strawberry.fastapi import GraphQLRouter
from strawberry.fastapi.context import BaseContext
from app.routes.contracts import router as contracts_router
import strawberry


from .config import settings
from .db import SessionLocal
from .resolvers.simple_resolvers import Query, Mutation

logger = logging.getLogger("graphql-python")


class GraphQLContext(BaseContext):
    """Simple GraphQL context with database session"""
    def __init__(self):
        self.session = SessionLocal()
        print(f"DEBUG: Sesión creada: {self.session}")
    
    def close(self):
        if hasattr(self, 'session') and self.session:
            print("DEBUG: Cerrando sesión")
            self.session.close()


async def get_context() -> GraphQLContext:
    """Context getter function for GraphQL"""
    context = GraphQLContext()
    print(f"DEBUG: Contexto creado con sesión: {context.session}")
    return context


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Simple application lifespan management"""
    logger.info("Starting GraphQL service...")
    yield
    logger.info("Shutting down GraphQL service...")


def _configure_cors(app: FastAPI) -> None:
    """Configure CORS"""
    origins = settings.allowed_origins
    allow_all = "*" in origins
    local_regex = r"http://(localhost|127\.0\.0\.1):\d+"
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"] if allow_all else origins,
        allow_origin_regex=local_regex,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


def create_app() -> FastAPI:
    """Create FastAPI app with simple GraphQL"""
    app = FastAPI(
        title="Simple GraphQL for Job Management", 
        version="1.0.0", 
        debug=settings.debug,
        lifespan=lifespan
    )

    _configure_cors(app)

    # Create simple schema
    schema = strawberry.Schema(
        query=Query,
        mutation=Mutation
    )

    # Add GraphQL router
    graphql_router = GraphQLRouter(schema, context_getter=get_context)
    app.include_router(graphql_router, prefix="/graphql")

    app.include_router(contracts_router, prefix="/api")

    @app.get("/health", tags=["health"])
    def health_check():
        """Health check endpoint"""
        return {
            "status": "ok",
            "service": "GraphQL Job Management",
            "database": "connected"
        }

    @app.get("/", tags=["root"])
    def root():
        """Root endpoint"""
        return {
            "message": "Simple GraphQL Service for Job Management",
            "graphql_endpoint": "/graphql",
            "health": "/health"
        }

    logger.info("Simple GraphQL service ready")
    return app


app = create_app()


# Entry point for running the application
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
        log_level=settings.log_level.lower()
    )