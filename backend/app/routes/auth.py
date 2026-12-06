"""
AquaHealth — Authentication Route
=================================
Endpoints for registration, login, profile fetching, profile editing
(name, email, password), and forgot-password recovery.
"""

import re
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.db_models import User
from app.models.auth_schemas import (
    RegisterRequest,
    LoginRequest,
    UpdateProfileRequest,
    ForgotPasswordRequest,
    AuthResponse,
    UserProfile,
    GenericResponse,
)
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user_required,
)

router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"],
)


def _normalize_email(raw: Optional[str]) -> Optional[str]:
    if not raw or not raw.strip():
        return None
    clean = raw.lower().strip()
    if "@" not in clean or "." not in clean.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Format alamat email tidak valid.")
    return clean


def _normalize_phone(raw: Optional[str]) -> Optional[str]:
    if not raw or not raw.strip():
        return None
    digits = re.sub(r"[\s\-\.\(\)\+]", "", raw.strip())
    if not digits.isdigit():
        raise HTTPException(status_code=400, detail="Nomor telepon hanya boleh berisi angka.")
    if digits.startswith("62"):
        digits = "0" + digits[2:]
    if not digits.startswith("0") or len(digits) < 9 or len(digits) > 15:
        raise HTTPException(
            status_code=400,
            detail="Format nomor telepon tidak valid (contoh: 081234567890, 9-15 digit)."
        )
    return digits


def _find_user_by_identifier(db: Session, raw_identifier: str) -> Optional[User]:
    val = raw_identifier.strip()
    if "@" in val:
        return db.query(User).filter(User.email == val.lower()).first()
    digits = re.sub(r"[\s\-\.\(\)\+]", "", val)
    if digits.isdigit():
        if digits.startswith("62"):
            digits = "0" + digits[2:]
        return db.query(User).filter(User.phone == digits).first()
    return db.query(User).filter(User.email == val.lower()).first()


@router.post("/register", response_model=AuthResponse, summary="Pendaftaran Pengguna Baru")
def register_user(req: RegisterRequest, db: Session = Depends(get_db)):
    """Mendaftarkan akun baru menggunakan Email dan/atau Nomor Telepon (Role: user)."""
    clean_email = _normalize_email(req.email)
    clean_phone = _normalize_phone(req.phone)

    if not clean_email and not clean_phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Harap isi Email atau Nomor Telepon untuk mendaftar."
        )

    if clean_email and db.query(User).filter(User.email == clean_email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email sudah terdaftar. Silakan gunakan email lain atau masuk."
        )

    if clean_phone and db.query(User).filter(User.phone == clean_phone).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Nomor telepon sudah terdaftar. Silakan gunakan nomor lain atau masuk."
        )

    new_user = User(
        name=req.name.strip(),
        email=clean_email,
        phone=clean_phone,
        hashed_password=hash_password(req.password),
        role="user"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token({
        "sub": str(new_user.id),
        "email": new_user.email or new_user.phone,
        "role": new_user.role
    })

    return AuthResponse(
        success=True,
        message="Pendaftaran berhasil! Selamat datang di AquaHealth.",
        access_token=token,
        user=UserProfile.model_validate(new_user)
    )


@router.post("/login", response_model=AuthResponse, summary="Masuk / Login Pengguna")
def login_user(req: LoginRequest, db: Session = Depends(get_db)):
    """Autentikasi menggunakan Email atau Nomor Telepon + Password, mengembalikan token JWT."""
    raw_id = (req.identifier or req.email or "").strip()
    if not raw_id:
        raise HTTPException(status_code=400, detail="Masukkan Email atau Nomor Telepon.")

    user = _find_user_by_identifier(db, raw_id)
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email/No. Telepon atau password salah. Silakan periksa kembali."
        )

    token = create_access_token({
        "sub": str(user.id),
        "email": user.email or user.phone,
        "role": user.role
    })

    return AuthResponse(
        success=True,
        message=f"Selamat datang kembali, {user.name}!",
        access_token=token,
        user=UserProfile.model_validate(user)
    )


@router.get("/me", response_model=UserProfile, summary="Profil Pengguna yang Sedang Login")
def get_me(current_user: User = Depends(get_current_user_required)):
    """Mengambil data profil pengguna aktif dari token JWT."""
    return UserProfile.model_validate(current_user)


@router.put("/profile", response_model=AuthResponse, summary="Perbarui Profil Pengguna (Nama, Email, No. HP, Sandi)")
def update_profile(
    req: UpdateProfileRequest,
    current_user: User = Depends(get_current_user_required),
    db: Session = Depends(get_db)
):
    """Memungkinkan pengguna mengganti nama, email, nomor telepon, dan/atau kata sandi."""
    # 1. Update Nama
    if req.name is not None and req.name.strip():
        current_user.name = req.name.strip()

    # 2. Update Email (opsional, cek bentrok)
    if req.email is not None:
        new_email = _normalize_email(req.email)
        if new_email != current_user.email:
            if new_email:
                conflict = db.query(User).filter(User.email == new_email, User.id != current_user.id).first()
                if conflict:
                    raise HTTPException(status_code=400, detail="Email tersebut sudah digunakan oleh akun lain.")
            current_user.email = new_email

    # 3. Update Phone (opsional, cek bentrok)
    if req.phone is not None:
        new_phone = _normalize_phone(req.phone)
        if new_phone != current_user.phone:
            if new_phone:
                conflict = db.query(User).filter(User.phone == new_phone, User.id != current_user.id).first()
                if conflict:
                    raise HTTPException(status_code=400, detail="Nomor telepon tersebut sudah digunakan oleh akun lain.")
            current_user.phone = new_phone

    if not current_user.email and not current_user.phone:
        raise HTTPException(status_code=400, detail="Akun harus memiliki minimal Email atau Nomor Telepon.")

    # 4. Update Password (wajib verifikasi sandi lama)
    if req.new_password:
        if not req.current_password:
            raise HTTPException(status_code=400, detail="Masukkan kata sandi saat ini untuk mengganti sandi baru.")
        if not verify_password(req.current_password, current_user.hashed_password):
            raise HTTPException(status_code=400, detail="Kata sandi saat ini salah.")
        current_user.hashed_password = hash_password(req.new_password)

    db.commit()
    db.refresh(current_user)

    new_token = create_access_token({
        "sub": str(current_user.id),
        "email": current_user.email or current_user.phone,
        "role": current_user.role
    })

    return AuthResponse(
        success=True,
        message="Profil akun berhasil diperbarui!",
        access_token=new_token,
        user=UserProfile.model_validate(current_user)
    )


@router.post("/forgot-password", response_model=GenericResponse, summary="Reset Kata Sandi (Lupa Sandi)")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Reset kata sandi mandiri dengan verifikasi kecocokan Email/No. Telepon + Nama Lengkap terdaftar.
    """
    raw_id = (req.identifier or req.email or "").strip()
    if not raw_id:
        raise HTTPException(status_code=400, detail="Masukkan Email atau Nomor Telepon terdaftar.")

    user = _find_user_by_identifier(db, raw_id)
    if not user:
        raise HTTPException(status_code=404, detail="Email atau Nomor Telepon tidak ditemukan dalam sistem.")

    # Verifikasi nama terdaftar (case-insensitive)
    if user.name.strip().lower() != req.name.strip().lower():
        raise HTTPException(
            status_code=400,
            detail="Nama lengkap tidak cocok dengan data akun terdaftar. Hubungi Admin jika butuh bantuan."
        )

    user.hashed_password = hash_password(req.new_password)
    db.commit()

    return GenericResponse(
        success=True,
        message="Kata sandi berhasil direset! Silakan masuk menggunakan kata sandi baru Anda."
    )
