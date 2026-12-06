"""
AquaHealth — SQLAlchemy Database Models
=======================================
Defines the schema for Users and Detection Records (Human-in-the-loop ready).
"""

import json
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=True)
    phone = Column(String(20), unique=True, index=True, nullable=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="user", nullable=False)  # "user" atau "admin"
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relasi satu ke banyak dengan riwayat diagnosa
    detections = relationship("DetectionRecord", back_populates="user", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "role": self.role,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class DetectionRecord(Base):
    __tablename__ = "detection_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Informasi Citra & Hasil Inferensi CNN
    image_filename = Column(String(255), nullable=True)
    stored_image_path = Column(String(255), nullable=True)  # Nama file tersimpan di backend/uploads/detections/
    severity_level = Column(String(50), nullable=False)  # "Sehat", "Ringan", "Sedang", "Berat"
    confidence_score = Column(Float, nullable=False)
    probabilities_json = Column(Text, nullable=True)     # JSON string 4 kelas Softmax
    symptoms_json = Column(Text, nullable=True)          # JSON string daftar gejala
    recommendations_json = Column(Text, nullable=True)   # JSON string resep & tips

    # Validasi Pakar / Admin (Human-in-the-Loop)
    expert_validated = Column(Boolean, default=False)
    expert_notes = Column(Text, nullable=True)
    corrected_severity = Column(String(50), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    # Relasi balik ke User
    user = relationship("User", back_populates="detections")

    def to_dict(self):
        def _parse_json(raw, default):
            if not raw:
                return default
            try:
                return json.loads(raw)
            except Exception:
                return default

        return {
            "id": self.id,
            "user_id": self.user_id,
            "user_name": self.user.name if self.user else "Tamu (Guest)",
            "image_filename": self.image_filename,
            "stored_image_path": self.stored_image_path,
            "image_url": f"/uploads/detections/{self.stored_image_path}" if self.stored_image_path else None,
            "severity_level": self.corrected_severity or self.severity_level,
            "original_severity": self.severity_level,
            "confidence_score": self.confidence_score,
            "probabilities": _parse_json(self.probabilities_json, {}),
            "symptoms": _parse_json(self.symptoms_json, []),
            "recommendations": _parse_json(self.recommendations_json, []),
            "expert_validated": self.expert_validated,
            "expert_notes": self.expert_notes,
            "corrected_severity": self.corrected_severity,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
