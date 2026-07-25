from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.logger import logger
from app.database import init_db, get_db
from app.api.v1.health import check_health, router as health_router
from app.api.v1.servicing import router as servicing_router
from app.api.v1.policy import router as policy_router
from app.api.v1.llm import router as llm_router
from app.api.v1.workflow import router as workflow_router
from app.api.v1.audit import router as audit_router
from app.api.v1.auth import router as auth_router
from app.api.v1.users import router as users_router
from app.api.v1.explain import router as explain_router
from app.api.v1.monitoring import router as monitoring_router

# Instantiate FastAPI Application
app = FastAPI(
    title=settings.APP_NAME,
    description="Enterprise AI Servicing & Risk Governance Backend for American Express Hackathon",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include v1 Routers
app.include_router(health_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(users_router, prefix="/api/v1")
app.include_router(servicing_router, prefix="/api/v1")
app.include_router(policy_router, prefix="/api/v1")
app.include_router(llm_router, prefix="/api/v1")
app.include_router(workflow_router, prefix="/api/v1")
app.include_router(audit_router, prefix="/api/v1")
app.include_router(explain_router, prefix="/api/v1")
app.include_router(monitoring_router, prefix="/api/v1")


@app.get("/health")
def root_health_check(db=Depends(get_db)):
    """
    Root level health check endpoint for container probes and external monitors.
    """
    return check_health(db)


@app.on_event("startup")
def on_startup():
    """
    Application startup handler: initializes logging & database connection.
    """
    logger.info(f"Starting {settings.APP_NAME} in {settings.APP_ENV} mode...")
    logger.info(f"Active LLM Provider: {settings.LLM_PROVIDER.upper()}")
    init_db()
    logger.info(f"{settings.APP_NAME} backend started successfully on port {settings.PORT}.")


@app.on_event("shutdown")
def on_shutdown():
    """
    Application shutdown handler.
    """
    logger.info(f"Shutting down {settings.APP_NAME} backend...")


@app.get("/")
def root():
    """
    Root endpoint redirecting info.
    """
    return {
        "message": f"Welcome to {settings.APP_NAME} API Engine",
        "health_check": "/api/v1/health",
        "documentation": "/docs"
    }
