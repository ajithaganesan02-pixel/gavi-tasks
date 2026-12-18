import asyncio
from contextlib import asynccontextmanager

import app.models  # noqa: F401
from app.api.v1.router import api_router
from app.core.config import settings
from app.core.exceptions import AppException, app_exception_handler
from app.core.logging import logger
from app.db.session import Base, engine
from app.services.reminder_service import reminder_background_worker
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure tables exist and start background reminder worker
    logger.info("Initializing GaviTasks Enterprise API...")
    Base.metadata.create_all(bind=engine)
    worker_task = asyncio.create_task(reminder_background_worker(interval_seconds=30))
    yield
    # Shutdown: Cancel worker
    logger.info("Shutting down GaviTasks Enterprise API...")
    worker_task.cancel()
    try:
        await worker_task
    except asyncio.CancelledError:
        pass


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    lifespan=lifespan,
)

# Exception handlers
app.add_exception_handler(AppException, app_exception_handler)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/")
def root():
    return {
        "message": "GaviTasks Enterprise API is operational",
        "docs": f"{settings.API_V1_STR}/docs",
        "version": settings.VERSION,
    }


@app.get("/health")
def root_health():
    return {
        "status": "healthy",
        "service": "GaviTasks Enterprise API",
        "version": settings.VERSION,
    }
