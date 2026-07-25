import os
from sqlalchemy import create_engine, inspect
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import settings
from app.logger import logger

# Ensure SQLite directory exists if file-based SQLite database is configured
if settings.DATABASE_URL.startswith("sqlite:///"):
    db_path = settings.DATABASE_URL.replace("sqlite:///", "")
    if db_path and not db_path.startswith(":memory:"):
        db_dir = os.path.dirname(os.path.abspath(db_path))
        if db_dir:
            os.makedirs(db_dir, exist_ok=True)

# SQLite specific connect args
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}

# Create SQLAlchemy Engine
engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    echo=False
)

# Session Local Factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Declarative Base Model
Base = declarative_base()


def get_db():
    """
    FastAPI Dependency to yield a database session per request.
    Ensures connection is closed automatically after request completion.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """
    Initializes database tables defined in SQLAlchemy models.
    Automatically detects missing columns in development and synchronizes schema.
    """
    logger.info("Initializing database schema...")
    import app.models  # noqa: F401

    inspector = inspect(engine)

    # Auto-detect stale schema in users or audit_logs table
    recreate_needed = False
    if inspector.has_table("users"):
        user_cols = [c["name"] for c in inspector.get_columns("users")]
        if "card_status" not in user_cols or "password_hash" not in user_cols or "role" not in user_cols:
            recreate_needed = True

    if inspector.has_table("audit_logs"):
        audit_cols = [c["name"] for c in inspector.get_columns("audit_logs")]
        if "user_id" not in audit_cols or "intent" not in audit_cols:
            recreate_needed = True

    if recreate_needed:
        logger.warning("Detected stale database schema (missing RBAC or audit columns). Recreating database tables...")
        Base.metadata.drop_all(bind=engine)

    Base.metadata.create_all(bind=engine)
    logger.info("Database schema synchronized successfully.")

    # Seed default demo cardmember user & initial audit logs
    db = SessionLocal()
    try:
        from app.crud import seed_demo_user, seed_demo_audit_logs
        demo_user = seed_demo_user(db)
        seed_demo_audit_logs(db, demo_user.id)
    except Exception as e:
        logger.error(f"Error seeding demo data: {str(e)}")
    finally:
        db.close()
