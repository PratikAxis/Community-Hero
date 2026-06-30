import os
import logging
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.exc import SQLAlchemyError
from dotenv import load_dotenv

import models
from routes import issues, auth, analytics

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler()]
)
logger = logging.getLogger("community-hero-api")

load_dotenv()

# Database setup
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./community_hero.db")

# Adjust check_same_thread only for SQLite
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
else:
    connect_args = {}

try:
    logger.info(f"Connecting to database: {DATABASE_URL.split('@')[-1] if '@' in DATABASE_URL else DATABASE_URL}")
    engine = create_engine(DATABASE_URL, connect_args=connect_args)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    # Automatically create tables (safe for both SQLite and PostgreSQL)
    models.Base.metadata.create_all(bind=engine)
except Exception as e:
    logger.error(f"Database initialization failed: {e}")
    # Don't crash immediately on startup so the app can start and return errors
    SessionLocal = None

app = FastAPI(
    title="Community Hero API",
    description="Production-ready backend API for the Community Hero civic platform",
    version="1.0.0"
)

# CORS setup: Load from env or use default localhost / wildcard in dev
cors_origins_raw = os.getenv("CORS_ORIGINS")
if cors_origins_raw:
    origins = [origin.strip() for origin in cors_origins_raw.split(",") if origin.strip()]
    logger.info(f"Configuring CORS with origins: {origins}")
else:
    origins = ["*"]
    logger.warning("CORS_ORIGINS not set. Defaulting to wildcard '*' (development mode).")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True if "*" not in origins else False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handlers
@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    logger.error(f"Database error occurred: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"detail": "Database service is temporarily unavailable. Please try again later."}
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception occurred: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected internal server error occurred. Our team has been notified."}
    )

# Include Routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(issues.router, prefix="/api/issues", tags=["issues"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["analytics"])

@app.get("/")
def read_root():
    return {"message": "Community Hero API is running"}
