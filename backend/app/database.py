"""
AquaHealth — Database Configuration (SQLite + SQLAlchemy ORM)
=============================================================
Manages the connection to the SQLite database (aquahealth.db).
Using SQLAlchemy allows seamless scalability to PostgreSQL/MySQL if needed.
"""

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Path absolut ke aquahealth.db di folder root proyek
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "aquahealth.db")
DATABASE_URL = f"sqlite:///{DB_PATH}"

# Engine SQLite (check_same_thread=False diperlukan untuk async FastAPI)
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

# Sesi database
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class untuk ORM Models
Base = declarative_base()


def get_db():
    """Dependency generator untuk injeksi sesi database per request FastAPI."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
