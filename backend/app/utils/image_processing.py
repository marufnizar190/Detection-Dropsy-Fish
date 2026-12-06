"""
AquaHealth — Image Processing Utilities
========================================
Handles image validation and preprocessing before inference.
Configured for: MobileNetV2 Input Shape (224, 224, 3), RGB,
Normalisasi resmi MobileNetV2 (tf.keras.applications.mobilenet_v2.preprocess_input [-1, 1]).
"""

from fastapi import UploadFile, HTTPException
from PIL import Image
import numpy as np
import io
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

# Maximum upload size in bytes (10 MB)
MAX_FILE_SIZE_BYTES: int = 10 * 1024 * 1024

# Accepted MIME types
ALLOWED_CONTENT_TYPES: set = {"image/jpeg", "image/png", "image/webp"}

# Target dimensions for MobileNetV2 (height, width)
MODEL_INPUT_SIZE: tuple = (224, 224)


# ---------------------------------------------------------------------------
# Public helpers
# ---------------------------------------------------------------------------

async def validate_image(file: UploadFile) -> bytes:
    """
    Validates the uploaded file:
      1. Checks MIME type against the allow-list.
      2. Reads bytes and enforces the size limit.
      3. Verifies the file is a valid, non-corrupted image via Pillow.

    Returns the raw image bytes on success.
    Raises HTTPException (422) on any validation failure.
    """

    # 1. MIME type check
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=422,
            detail=(
                f"Format gambar tidak didukung: '{file.content_type}'. "
                f"Format yang diterima: {', '.join(sorted(ALLOWED_CONTENT_TYPES))}."
            ),
        )

    # 2. Read & size check
    image_bytes = await file.read()
    if len(image_bytes) > MAX_FILE_SIZE_BYTES:
        size_mb = MAX_FILE_SIZE_BYTES / (1024 * 1024)
        raise HTTPException(
            status_code=422,
            detail=f"Ukuran file terlalu besar. Batas maksimum adalah {size_mb:.0f} MB.",
        )

    # 3. Integrity check
    try:
        img = Image.open(io.BytesIO(image_bytes))
        img.verify()
    except Exception:
        raise HTTPException(
            status_code=422,
            detail="File yang diunggah rusak atau bukan format gambar yang valid.",
        )

    return image_bytes


def preprocess_for_model(image_bytes: bytes) -> np.ndarray:
    """
    Memproses gambar persis sesuai alur training MobileNetV2 di Colab:
      1. Buka gambar dan pastikan format RGB.
      2. Resize ke ukuran (224, 224).
      3. Konversi ke numpy array float32.
      4. Normalisasi menggunakan skala [0, 1] (img / 255.0).
      5. Expand dimensi menjadi batch (1, 224, 224, 3).
    """
    img = Image.open(io.BytesIO(image_bytes))
    
    # 1. Pastikan RGB
    if img.mode != "RGB":
        img = img.convert("RGB")
        
    # 2. Resize ke (224, 224)
    img = img.resize(MODEL_INPUT_SIZE, Image.Resampling.BILINEAR)
    
    # 3. Konversi ke array float32
    img_array = np.array(img, dtype=np.float32)
    
    # 4. Normalisasi skala [0, 1] sesuai training di Google Colab (rescale=1./255)
    img_preprocessed = img_array / 255.0
    
    # 5. Expand dimensi batch (1, 224, 224, 3)
    img_batch = np.expand_dims(img_preprocessed, axis=0)
    
    return img_batch
