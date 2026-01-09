"""
Configuration settings for the GraphQL service
"""
from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from typing import List

from dotenv import load_dotenv
import pathlib

# Load environment variables from a local .env file when available.
# Get the path to the .env file relative to this config file
env_path = pathlib.Path(__file__).parent.parent / ".env"
load_dotenv(dotenv_path=env_path)


@dataclass(frozen=True)
class Settings:
    """Application settings"""
    
    # Original database settings
    database_url: str
    allowed_origins: List[str]
    debug: bool
    
    # WebSocket configuration
    websocket_url: str
    
    # REST API configuration
    rest_api_url: str
    
    # Server configuration
    host: str
    port: int
    
    # Logging configuration
    log_level: str
    
    # GraphQL configuration
    graphql_debug: bool
    graphql_playground: bool


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    # Original database configuration
    database_url = os.getenv("PY_GRAPHQL_DATABASE_URL") or os.getenv("SUPABASE_URL")
    if not database_url:
        raise RuntimeError(
            "Missing database URL. Set PY_GRAPHQL_DATABASE_URL or SUPABASE_URL in the environment."
        )

    raw_origins = os.getenv("PY_GRAPHQL_ALLOWED_ORIGINS", "*")
    origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
    if not origins:
        origins = ["*"]

    debug = os.getenv("PY_GRAPHQL_DEBUG", "false").lower() == "true"
    
    # New WebSocket and service configurations
    websocket_url = os.getenv("WEBSOCKET_URL", "ws://localhost:8081/ws")
    rest_api_url = os.getenv("REST_API_URL", "http://localhost:3000")
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "8000"))
    log_level = os.getenv("LOG_LEVEL", "INFO")
    graphql_debug = os.getenv("GRAPHQL_DEBUG", "true").lower() == "true"
    graphql_playground = os.getenv("GRAPHQL_PLAYGROUND", "true").lower() == "true"

    return Settings(
        database_url=database_url, 
        allowed_origins=origins, 
        debug=debug,
        websocket_url=websocket_url,
        rest_api_url=rest_api_url,
        host=host,
        port=port,
        log_level=log_level,
        graphql_debug=graphql_debug,
        graphql_playground=graphql_playground
    )


settings = get_settings()
