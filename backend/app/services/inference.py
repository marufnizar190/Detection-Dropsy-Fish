"""
AquaHealth — Layanan Inferensi CNN (MobileNetV2 dropsy_model_mobilenet.h5)
========================================================================
Menggunakan model Transfer Learning MobileNetV2 untuk mendeteksi
penyakit Sisik Nanas (Dropsy) multi-kelas: Berat, Sehat, Ringan, Sedang.
"""

import os
import asyncio
import numpy as np
import tensorflow as tf
from app.models.schemas import (
    PredictionResponse,
    ConditionDetail,
    Recommendations,
)

# ---------------------------------------------------------------------------
# Konfigurasi Model
# ---------------------------------------------------------------------------
MODEL_VERSION = "MobileNetV2-Dropsy-v2.0"
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL_PATH = os.path.join(BASE_DIR, "model_assets", "dropsy_model_mobilenet.h5")

# Urutan kelas sesuai generator Colab:
# {'Berat': 0, 'Foto ikan sehat': 1, 'Ringan': 2, 'Sedang': 3}
CLASS_LABELS = ["Berat", "Sehat", "Ringan", "Sedang"]

# Load model MobileNetV2
print(f"[AquaHealth] Memuat model MobileNetV2 dari: {MODEL_PATH} ...")
model = tf.keras.models.load_model(MODEL_PATH)
print("[AquaHealth] Model MobileNetV2 berhasil dimuat!")


# ---------------------------------------------------------------------------
# Basis Pengetahuan Diagnosis & Rekomendasi Medis
# ---------------------------------------------------------------------------

_CONDITION_DATA = {
    "Sehat": {
        "summary": (
            "Ikan terdeteksi dalam kondisi SEHAT dan tidak menunjukkan tanda klinis "
            "penyakit Sisik Nanas (Dropsy). Struktur sisik rata menempel pada tubuh, "
            "bentuk perut normal, dan tidak ada pembengkakan cairan abnormal."
        ),
        "symptoms": [
            "Sisik tertata rapi dan merekat rapat pada tubuh",
            "Bentuk rongga perut normal dan proporsional",
            "Mata jernih dan tidak menonjol keluar",
            "Sirip mengembang aktif",
            "Gerakan berenang lincah dan seimbang"
        ],
        "treatment_steps": [
            "Tidak memerlukan karantina atau obat-obatan.",
            "Lanjutkan perawatan rutin akuarium utama.",
            "Beri pakan bergizi seimbang dengan porsi terkontrol.",
            "Amati respon makan ikan saat pemberian pakan rutin."
        ],
        "prevention_tips": [
            "Lakukan siphon kotoran dan kuras air 20-30% seminggu sekali.",
            "Jaga kestabilan suhu air (26-28°C untuk mayoritas ikan tropis).",
            "Hindari pemberian pakan berlebih (overfeeding) yang memicu amonia.",
            "Pastikan sistem filtrasi bekerja optimal."
        ]
    },
    "Ringan": {
        "summary": (
            "Ikan terindikasi mengalami gejala AWAL penyakit Sisik Nanas (Dropsy). "
            "Terlihat pembengkakan ringan di bagian perut bawah, namun sisik belum "
            "merekah terbuka secara menyeluruh. Penanganan dini memberikan peluang kesembuhan tinggi."
        ),
        "symptoms": [
            "Pembengkakan perut ringan (tahap awal)",
            "Sisik sedikit meregang di area perut bawah",
            "Aktivitas renang sedikit berkurang",
            "Sirip sesekali menguncup (clamped fins)"
        ],
        "treatment_steps": [
            "Pindahkan ikan ke tangki karantina / hospital tank (10-20 liter).",
            "Berikan garam Epsom (Magnesium Sulfat) dosis 1 sendok teh per 5 liter air untuk mengurangi retensi cairan.",
            "Ganti air karantina 25% setiap hari dengan air yang sudah diendapkan/dideklorinasi.",
            "Beri pakan berprotein mudah cerna dalam porsi kecil dengan campuran ekstrak bawang putih.",
            "Pantau ketat perkembangan ikan selama 48 jam."
        ],
        "prevention_tips": [
            "Periksa kadar amonia dan nitrit akuarium utama (harus 0 ppm).",
            "Kurangi kepadatan populasi ikan dalam tangki utama.",
            "Cuci media filter menggunakan air kurasan akuarium, bukan air kran langsung."
        ]
    },
    "Sedang": {
        "summary": (
            "Ikan terindikasi mengalami penyakit Sisik Nanas tingkat SEDANG. "
            "Pembengkakan perut terlihat nyata dan sebagian sisik sudah mulai "
            "terangkat menyerupai kulit buah nanas. Diperlukan tindakan pengobatan intensif segera."
        ),
        "symptoms": [
            "Pembengkakan perut nyata (akumulasi cairan asites)",
            "Sisik mulai mencuat/berdiri (pineconing) di sebagian area tubuh",
            "Nafsu makan menurun drastis",
            "Ikan cenderung berdiam di dasar atau mengapung pasif di permukaan",
            "Insang tampak memucat"
        ],
        "treatment_steps": [
            "Segera karantina ikan di akuarium khusus tanpa dasar substrat.",
            "Berikan garam Epsom dosis 1 sendok makan per 20 liter air.",
            "Gunakan antibiotik spektrum luas khusus ikan (seperti Kanamycin / Kanaplex atau Oxytetracycline).",
            "Jika ikan masih mampu makan, berikan pakan medicated (campuran antibiotik oral).",
            "Ganti air karantina 30-50% setiap hari dan tambahkan kembali dosis obat sesuai anjuran.",
            "Pasang aerasi halus (air stone) untuk menjaga pasokan oksigen terlarut."
        ],
        "prevention_tips": [
            "Kuras 50% air akuarium utama untuk menurunkan populasi bakteri patogen.",
            "Selalu karantina ikan baru minimal 2 minggu sebelum disatukan.",
            "Hindari pakan hidup yang berpotensi membawa parasit atau bakteri."
        ]
    },
    "Berat": {
        "summary": (
            "Ikan berada pada kondisi Sisik Nanas stadium BERAT / PARAH. "
            "Seluruh sisik tubuh berdiri tegak menyerupai buah nanas, perut membengkak parah, "
            "dan kemungkinan besar telah terjadi gagal fungsi organ internal (ginjal/hati)."
        ),
        "symptoms": [
            "Sisik di seluruh tubuh berdiri tegak secara menyeluruh (full pineconing)",
            "Perut membesar ekstrem karena penumpukan cairan organ",
            "Mata menonjol keluar dari rongga (exophthalmia / popeye)",
            "Ikan lemas total dan menolak pakan sepenuhnya",
            "Bintik pendarahan halus di pangkal sirip atau bawah perut"
        ],
        "treatment_steps": [
            "Isolasi di tangki karantina dengan suhu hangat stabil (27-28°C via heater) dan aerasi cukup.",
            "Berikan terapi garam Epsom dosis penuh (1 sdm / 20 liter) untuk meringankan tekanan cairan.",
            "Gunakan kombinasi antibiotik kuat langsung ke air (misal: Kanamycin + Metronidazole).",
            "Puasakan ikan selama 24 jam pertama agar organ dalam tidak bekerja ekstra.",
            "Ganti air 50% setiap hari dengan air bersih yang suhunya sama persis.",
            "Jika dalam 5-7 hari tidak ada respon pemulihan dan ikan menderita berkepanjangan, pertimbangkan opsi eutanasia manusiawi."
        ],
        "prevention_tips": [
            "Sterilkan tangki utama dan periksa total sistem bio-filter.",
            "Jangan pernah mencampur ikan bergejala sakit ke akuarium komunitas.",
            "Bersihkan kotoran yang mengendap di dasar akuarium secara berkala."
        ]
    }
}


# ---------------------------------------------------------------------------
# Fungsi Inferensi Utama
# ---------------------------------------------------------------------------

def _predict_sync(preprocessed_image: np.ndarray):
    """Prediksi menggunakan model MobileNetV2."""
    raw_preds = model(preprocessed_image, training=False).numpy()
    return raw_preds[0]


async def run_inference(preprocessed_image: np.ndarray) -> PredictionResponse:
    """
    Menjalankan inferensi CNN MobileNetV2 secara asinkron (non-blocking).
    """
    # 1. Jalankan inferensi di worker thread
    probabilities = await asyncio.to_thread(_predict_sync, preprocessed_image)
    
    # 2. Indeks dan label kelas tertinggi
    predicted_idx = int(np.argmax(probabilities))
    predicted_class = CLASS_LABELS[predicted_idx]
    
    # 3. Hitung persentase confidence & sebaran probabilitas 4 kelas
    confidence = float(probabilities[predicted_idx]) * 100.0
    confidence = round(confidence, 1)
    confidence = max(0.0, min(100.0, confidence))

    prob_dict = {
        CLASS_LABELS[i]: round(float(probabilities[i]) * 100.0, 1)
        for i in range(len(CLASS_LABELS))
    }

    # 4. Ambil informasi diagnostik medis
    cond_info = _CONDITION_DATA.get(predicted_class, _CONDITION_DATA["Sedang"])

    return PredictionResponse(
        success=True,
        confidence_score=confidence,
        severity_level=predicted_class,
        probabilities=prob_dict,
        condition=ConditionDetail(
            summary=cond_info["summary"],
            symptoms_detected=cond_info["symptoms"],
        ),
        recommendations=Recommendations(
            treatment_steps=cond_info["treatment_steps"],
            prevention_tips=cond_info["prevention_tips"],
        ),
        model_version=MODEL_VERSION,
    )
