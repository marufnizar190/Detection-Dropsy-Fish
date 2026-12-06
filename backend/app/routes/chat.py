"""
AquaHealth — Route Konsultasi AI (Chat Route)
==============================================
Endpoint /api/v1/chat untuk konsultasi interaktif dengan asisten
dokter ikan (AquaBot) menggunakan LangChain + Google Gemini.
"""

from fastapi import APIRouter, HTTPException
from app.models.schemas import ChatRequest, ChatResponse, ErrorResponse
from app.services.chat_service import get_consultation_reply

router = APIRouter(
    prefix="/api/v1",
    tags=["Konsultasi AI"],
)


@router.post(
    "/chat",
    response_model=ChatResponse,
    summary="Konsultasi kesehatan ikan dengan AquaBot AI",
    description="Mengirim pertanyaan dan konteks diagnosa CNN ke Google Gemini via LangChain.",
    responses={
        500: {"model": ErrorResponse, "description": "Gagal menghubungi layanan AI."},
    },
)
async def chat_consultation(payload: ChatRequest) -> ChatResponse:
    try:
        # Konversi chat_history ke format list of dict
        history_dicts = (
            [m.model_dump() for m in payload.chat_history]
            if payload.chat_history
            else []
        )

        reply = await get_consultation_reply(
            user_message=payload.message,
            detection_context=payload.detection_context,
            chat_history=history_dicts,
        )

        return ChatResponse(success=True, reply=reply)
    except Exception as e:
        print(f"[AquaHealth Chat Error]: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Gagal memproses pesan konsultasi: {str(e)}",
        )
