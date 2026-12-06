"""
AquaHealth — Pydantic Response & Request Schemas
=================================================
Defines the data contracts for the prediction API.
These schemas enforce validation and generate automatic OpenAPI docs.
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict


# ---------------------------------------------------------------------------
# Chat Consultation Schemas (LangChain + Gemini)
# ---------------------------------------------------------------------------

class ChatMessageItem(BaseModel):
    role: str = Field(..., description="'user' atau 'assistant'")
    content: str = Field(..., description="Pesan obrolan")


class ChatRequest(BaseModel):
    message: str = Field(..., description="Pertanyaan pengguna")
    detection_context: Optional[Dict] = Field(
        default=None,
        description="Data hasil diagnosa CNN terakhir (tingkat keparahan, skor, dsb)"
    )
    chat_history: Optional[List[ChatMessageItem]] = Field(
        default=[],
        description="Riwayat percakapan sebelumnya"
    )


class ChatResponse(BaseModel):
    success: bool = True
    reply: str = Field(..., description="Tanggapan pakar dari Gemini via LangChain")


# ---------------------------------------------------------------------------
# Response sub-models
# ---------------------------------------------------------------------------

class ConditionDetail(BaseModel):
    """Describes the physical symptoms detected in the fish."""
    summary: str = Field(
        ...,
        description="A brief, human-readable explanation of the detected condition.",
        json_schema_extra={"example": "The fish displays visible abdominal swelling and raised scales, "
                   "consistent with early-stage Dropsy (ascites)."}
    )
    symptoms_detected: List[str] = Field(
        ...,
        description="List of individual symptoms identified by the model.",
        json_schema_extra={"example": ["Abdominal swelling", "Raised (pinecone) scales", "Lethargy"]}
    )


class Recommendations(BaseModel):
    """Actionable treatment steps and prevention tips."""
    treatment_steps: List[str] = Field(
        ...,
        description="Ordered steps the owner should take immediately.",
        json_schema_extra={"example": [
            "Quarantine the affected fish in a hospital tank.",
            "Add 1 tablespoon of Epsom salt per 5 gallons of water.",
            "Administer antibacterial food (e.g., Kanamycin-based).",
            "Maintain pristine water quality — 0 ppm ammonia/nitrite.",
        ]}
    )
    prevention_tips: List[str] = Field(
        ...,
        description="Long-term care advice to prevent recurrence.",
        json_schema_extra={"example": [
            "Perform 25% water changes weekly.",
            "Avoid overfeeding — feed only what fish consume in 2 minutes.",
            "Quarantine new fish for 2 weeks before introducing to the main tank.",
        ]}
    )


# ---------------------------------------------------------------------------
# Main prediction response
# ---------------------------------------------------------------------------

class PredictionResponse(BaseModel):
    """
    The complete diagnosis payload returned by POST /api/v1/predict.
    """
    success: bool = Field(
        ...,
        description="Whether the analysis completed successfully."
    )
    confidence_score: float = Field(
        ...,
        ge=0.0, le=100.0,
        description="Model confidence as a percentage (0–100).",
        json_schema_extra={"example": 92.5}
    )
    severity_level: str = Field(
        ...,
        description="Severity classification: 'Mild', 'Moderate', or 'Severe'.",
        json_schema_extra={"example": "Moderate"}
    )
    probabilities: Optional[Dict[str, float]] = Field(
        default=None,
        description="Sebaran probabilitas Softmax untuk ke-4 kelas model",
        json_schema_extra={"example": {"Berat": 10.2, "Sedang": 25.5, "Ringan": 55.1, "Sehat": 9.2}}
    )
    record_id: Optional[int] = Field(
        default=None,
        description="ID unik rekaman di database SQLite (jika tersimpan)"
    )
    condition: ConditionDetail
    recommendations: Recommendations
    model_version: str = Field(
        ...,
        description="Version tag of the CNN model used for inference.",
        json_schema_extra={"example": "dummy-v0.1.0"}
    )


# ---------------------------------------------------------------------------
# Error response
# ---------------------------------------------------------------------------

class ErrorResponse(BaseModel):
    """Standard error envelope."""
    success: bool = Field(default=False)
    detail: str = Field(
        ...,
        description="Human-readable error message.",
        json_schema_extra={"example": "Invalid image format. Accepted: JPEG, PNG, WEBP."}
    )
