"""
AquaHealth — Prediction Route
===============================
Defines the /api/v1/predict endpoint that accepts a fish image,
validates it, runs CNN inference, archives the image for Admin AI dataset
curation, saves the record to SQLite, and returns the diagnosis.
"""

import os
import uuid
import json
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Depends
from sqlalchemy.orm import Session

from app.database import get_db, BASE_DIR
from app.models.db_models import User, DetectionRecord
from app.models.schemas import PredictionResponse, ErrorResponse
from app.utils.image_processing import validate_image, preprocess_for_model
from app.services.inference import run_inference
from app.services.auth_service import get_current_user_optional


UPLOADS_DETECTIONS_DIR = os.path.join(BASE_DIR, "uploads", "detections")
os.makedirs(UPLOADS_DETECTIONS_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# Router setup
# ---------------------------------------------------------------------------

router = APIRouter(
    prefix="/api/v1",
    tags=["Prediction"],
)


# ---------------------------------------------------------------------------
# POST /api/v1/predict
# ---------------------------------------------------------------------------

@router.post(
    "/predict",
    response_model=PredictionResponse,
    summary="Analyze a fish image for Dropsy disease",
    description=(
        "Upload a JPEG, PNG, or WEBP image of a freshwater ornamental fish. "
        "The endpoint validates the image, runs it through the CNN model, "
        "archives the image for Admin dataset curation, records the detection "
        "in SQLite database, and returns a structured diagnosis."
    ),
    responses={
        422: {
            "model": ErrorResponse,
            "description": "Validation error — invalid image format, size, or corruption.",
        },
        500: {
            "model": ErrorResponse,
            "description": "Internal server error during inference.",
        },
    },
)
async def predict_dropsy(
    file: UploadFile = File(
        ...,
        description="Fish image file (JPEG, PNG, or WEBP, max 10 MB).",
    ),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
) -> PredictionResponse:
    """
    Pipeline:
      1. Validate the uploaded image (format, size, integrity).
      2. Preprocess the image for the CNN model.
      3. Run inference.
      4. Save uploaded image file to backend/uploads/detections/ for Admin review & dataset retraining.
      5. Save record to SQLite database (linked to user if logged in, or as guest).
      6. Return structured diagnosis.
    """

    # Step 1: Validate
    image_bytes = await validate_image(file)

    # Step 2: Preprocess
    preprocessed = preprocess_for_model(image_bytes)

    # Step 3: Inference
    result = await run_inference(preprocessed)

    # Step 4: Arsipkan gambar asli ke disk (untuk kurasi dataset Admin)
    stored_filename = None
    try:
        os.makedirs(UPLOADS_DETECTIONS_DIR, exist_ok=True)
        ext = os.path.splitext(file.filename or "")[1].lower()
        if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
            ext = ".jpg"
        stamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        stored_filename = f"fish_{stamp}_{uuid.uuid4().hex[:8]}{ext}"
        save_path = os.path.join(UPLOADS_DETECTIONS_DIR, stored_filename)
        with open(save_path, "wb") as f_out:
            f_out.write(image_bytes)
    except Exception as save_err:
        print(f"[AquaHealth Warning] Gagal mengarsipkan gambar: {save_err}")
        stored_filename = None

    # Step 5: Simpan ke SQLite Database
    try:
        new_record = DetectionRecord(
            user_id=current_user.id if current_user else None,
            image_filename=file.filename,
            stored_image_path=stored_filename,
            severity_level=result.severity_level,
            confidence_score=result.confidence_score,
            probabilities_json=json.dumps(result.probabilities or {}),
            symptoms_json=json.dumps(result.condition.symptoms_detected),
            recommendations_json=json.dumps(result.recommendations.treatment_steps),
        )
        db.add(new_record)
        db.commit()
        db.refresh(new_record)
        result.record_id = new_record.id
    except Exception as db_err:
        print(f"[AquaHealth Warning] Gagal menyimpan rekaman ke SQLite: {db_err}")

    return result
