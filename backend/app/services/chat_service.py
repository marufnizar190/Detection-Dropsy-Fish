"""
AquaHealth — Layanan Chatbot Konsultasi AI (Hybrid: FreeLLMAPI + Gemini Fallback)
================================================================================
Menghubungkan user dengan asisten pakar kesehatan ikan air tawar (AquaBot).
1. Prioritas Utama: Menggunakan router FreeLLMAPI lokal (OpenAI-compatible)
2. Cadangan Otomatis: Jika FreeLLMAPI offline/timeout, langsung switch ke Google Gemini API resmi.
"""

import os
from typing import List, Dict, Optional
import httpx
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage

# Muat variabel lingkungan
load_dotenv()

FREELLMAPI_KEY = os.getenv("FREELLMAPI_KEY")
FREELLMAPI_BASE_URL = os.getenv("FREELLMAPI_BASE_URL", "http://127.0.0.1:31415/v1")
FREELLMAPI_MODEL = os.getenv("FREELLMAPI_MODEL", "auto")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Inisialisasi fallback model Gemini resmi
gemini_llm = None
if GEMINI_API_KEY:
    try:
        gemini_llm = ChatGoogleGenerativeAI(
            model="gemini-3.5-flash-lite",
            api_key=GEMINI_API_KEY,
            temperature=0.7,
        )
    except Exception as e:
        print(f"[AquaHealth Warning] Init Gemini fallback error: {e}")

SYSTEM_PROMPT = """Kamu adalah "AquaBot", seorang asisten dokter hewan dan pakar akuakultur spesialis ikan hias air tawar di platform AquaHealth.
Tugas utamamu adalah membantu penghobi ikan memahami kondisi kesehatan ikan mereka, khususnya terkait penyakit Sisik Nanas (Dropsy / Asites), kualitas air, dan pengobatan medis.

Pedoman Menjawab:
1. Bersikaplah ramah, empatik, profesional, dan solutif.
2. Gunakan Bahasa Indonesia yang jelas dan mudah dipahami oleh pemula.
3. Berikan saran praktis seperti dosis garam Epsom, takaran antibiotik (Kanamycin, Metronidazole), frekuensi ganti air, dan parameter air (amonia, nitrit, pH).
4. Jika hasil deteksi model CNN terlampir, selalu sesuaikan jawabanmu dengan tingkat keparahan tersebut (Sehat / Ringan / Sedang / Berat).
5. Format jawabanmu rapi dengan poin-poin tebal (bullet points) agar mudah dibaca di layar HP.
6. Ingatkan pengguna bahwa saran ini adalah panduan pendukung dan jika kondisi semakin kritis, disarankan berkonsultasi langsung dengan dokter hewan terdekat.
"""


def _build_context_text(detection_context: Optional[Dict]) -> str:
    if not detection_context:
        return ""
    severity = detection_context.get("severity_level", "Tidak diketahui")
    confidence = detection_context.get("confidence_score", 0)
    summary = detection_context.get("summary", "-")

    return (
        f"\n[INFORMASI KONTEKS DETEKSI CNN TERKINI]\n"
        f"- Hasil Diagnosa AI: Penyakit Sisik Nanas kategori {severity}\n"
        f"- Tingkat Keyakinan (Confidence): {confidence}%\n"
        f"- Ringkasan Fisik: {summary}\n"
        f"Gunakan informasi di atas sebagai acuan diagnosa ikan milik pengguna saat menjawab."
    )


async def _call_freellmapi(
    user_message: str,
    detection_context: Optional[Dict] = None,
    chat_history: Optional[List[Dict[str, str]]] = None,
) -> str:
    """Memanggil router lokal FreeLLMAPI melalui protokol HTTP OpenAI-compatible."""
    messages = []
    
    # 1. System Prompt + Konteks CNN
    sys_content = SYSTEM_PROMPT
    ctx = _build_context_text(detection_context)
    if ctx:
        sys_content += "\n" + ctx
    messages.append({"role": "system", "content": sys_content})

    # 2. Riwayat Obrolan
    if chat_history:
        for msg in chat_history:
            messages.append({"role": msg.get("role", "user"), "content": msg.get("content", "")})

    # 3. Pesan Terkini
    messages.append({"role": "user", "content": user_message})

    url = f"{FREELLMAPI_BASE_URL.rstrip('/')}/chat/completions"
    headers = {
        "Authorization": f"Bearer {FREELLMAPI_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": FREELLMAPI_MODEL,
        "messages": messages,
        "temperature": 0.7,
    }

    # Timeout 10 detik agar cepat beralih ke fallback jika FreeLLMAPI sedang macet
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.post(url, json=payload, headers=headers)
        response.raise_for_status()
        data = response.json()
        return data["choices"][0]["message"]["content"].strip()


async def _call_gemini_fallback(
    user_message: str,
    detection_context: Optional[Dict] = None,
    chat_history: Optional[List[Dict[str, str]]] = None,
) -> str:
    """Cadangan resmi menggunakan LangChain Google Gemini API."""
    if not gemini_llm:
        raise RuntimeError("Model cadangan Gemini belum terkonfigurasi.")

    messages = [SystemMessage(content=SYSTEM_PROMPT)]

    ctx = _build_context_text(detection_context)
    if ctx:
        messages.append(SystemMessage(content=ctx))

    if chat_history:
        for msg in chat_history:
            if msg.get("role") == "user":
                messages.append(HumanMessage(content=msg.get("content", "")))
            elif msg.get("role") == "assistant":
                messages.append(AIMessage(content=msg.get("content", "")))

    messages.append(HumanMessage(content=user_message))

    response = await gemini_llm.ainvoke(messages)
    if isinstance(response.content, list):
        text_parts = [
            b.get("text", "") if isinstance(b, dict) else getattr(b, "text", str(b))
            for b in response.content
        ]
        return "\n".join(text_parts).strip()
    return str(response.content).strip()


async def get_consultation_reply(
    user_message: str,
    detection_context: Optional[Dict] = None,
    chat_history: Optional[List[Dict[str, str]]] = None,
) -> str:
    """
    Logika Hybrid:
    1. Coba hubungi FreeLLMAPI lokal terlebih dahulu.
    2. Jika offline/gagal/timeout, otomatis dialihkan ke Gemini API resmi.
    """
    # Coba FreeLLMAPI terlebih dahulu jika key terpasang
    if FREELLMAPI_KEY and FREELLMAPI_BASE_URL:
        try:
            # print("[AquaHealth] Menghubungi FreeLLMAPI Router lokal...")
            reply = await _call_freellmapi(user_message, detection_context, chat_history)
            return reply
        except Exception as e:
            print(f"[AquaHealth Router Failover] FreeLLMAPI tidak merespon ({e}), beralih ke Gemini Cloud...")

    # Fallback ke Gemini resmi
    return await _call_gemini_fallback(user_message, detection_context, chat_history)
