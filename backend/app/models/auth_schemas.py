"""
AquaHealth — Pydantic Schemas for Authentication & User Management
==================================================================
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, description="Nama lengkap pengguna")
    email: Optional[str] = Field(default=None, max_length=150, description="Alamat email valid (opsional jika pakai No. HP)")
    phone: Optional[str] = Field(default=None, max_length=20, description="Nomor telepon / HP (opsional jika pakai Email)")
    password: str = Field(..., min_length=6, max_length=100, description="Password minimal 6 karakter")


class LoginRequest(BaseModel):
    identifier: Optional[str] = Field(default=None, min_length=3, max_length=150, description="Email atau Nomor Telepon")
    email: Optional[str] = Field(default=None, max_length=150, description="Alias kompatibilitas untuk Email")
    password: str = Field(..., description="Password pengguna")


class UpdateProfileRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    email: Optional[str] = Field(default=None, max_length=150)
    phone: Optional[str] = Field(default=None, max_length=20)
    current_password: Optional[str] = Field(default=None)
    new_password: Optional[str] = Field(default=None, min_length=6, max_length=100)


class ForgotPasswordRequest(BaseModel):
    identifier: Optional[str] = Field(default=None, min_length=3, max_length=150, description="Email atau No. Telepon terdaftar")
    email: Optional[str] = Field(default=None, max_length=150, description="Alias kompatibilitas untuk Email")
    name: str = Field(..., min_length=2, max_length=100, description="Nama lengkap terdaftar untuk verifikasi")
    new_password: str = Field(..., min_length=6, max_length=100, description="Kata sandi baru minimal 6 karakter")


class UserProfile(BaseModel):
    id: int
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    role: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AuthResponse(BaseModel):
    success: bool = True
    message: str
    access_token: str
    token_type: str = "bearer"
    user: UserProfile


class GenericResponse(BaseModel):
    success: bool = True
    message: str
