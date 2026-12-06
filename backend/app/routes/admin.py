"""
AquaHealth — Admin & User History Routes
========================================
Provides endpoints for:
  - Admin Dashboard metrics & statistics
  - Human-in-the-Loop diagnosis validation, correction & spam deletion
  - AI Dataset ZIP Export (organized into Sehat/Ringan/Sedang/Berat folders)
  - Full User Management CRUD (Create, Edit, Role Toggle, Reset Password, Delete)
  - Personal detection history for logged-in users
"""

import os
import io
import csv
import zipfile
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db, BASE_DIR
from app.models.db_models import User, DetectionRecord
from app.services.auth_service import (
    hash_password,
    get_current_user_required,
    get_current_admin_required,
)
from app.routes.auth import _normalize_email, _normalize_phone

UPLOADS_DETECTIONS_DIR = os.path.join(BASE_DIR, "uploads", "detections")

router = APIRouter(
    prefix="/api/v1",
    tags=["Admin & History"],
)


# ---------------------------------------------------------------------------
# Request Schemas
# ---------------------------------------------------------------------------

class ValidationRequest(BaseModel):
    is_agreed: bool
    expert_notes: Optional[str] = None
    corrected_severity: Optional[str] = None  # "Sehat", "Ringan", "Sedang", "Berat"


class AdminCreateUserRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: Optional[str] = Field(default=None, max_length=150)
    phone: Optional[str] = Field(default=None, max_length=20)
    password: str = Field(..., min_length=6, max_length=100)
    role: str = Field(default="user")  # "user" atau "admin"


class AdminUpdateUserRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    email: Optional[str] = Field(default=None, max_length=150)
    phone: Optional[str] = Field(default=None, max_length=20)
    role: Optional[str] = Field(default=None)
    new_password: Optional[str] = Field(default=None, min_length=6, max_length=100)


def _delete_detection_record(record: DetectionRecord, db: Session) -> None:
    """Menghapus rekaman deteksi beserta arsip foto fisiknya dari disk."""
    if record.stored_image_path:
        file_path = os.path.join(UPLOADS_DETECTIONS_DIR, record.stored_image_path)
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except Exception as e:
                print(f"[AquaHealth Warning] Gagal menghapus file foto: {e}")

    db.delete(record)
    db.commit()


# ---------------------------------------------------------------------------
# User History Endpoints
# ---------------------------------------------------------------------------

@router.get("/user/history", summary="Riwayat Diagnosa Pengguna Aktif")
def get_user_history(
    current_user: User = Depends(get_current_user_required),
    db: Session = Depends(get_db)
):
    """Mengambil riwayat pengujian citra yang tersimpan untuk pengguna yang sedang login."""
    records = (
        db.query(DetectionRecord)
        .filter(DetectionRecord.user_id == current_user.id)
        .order_by(DetectionRecord.created_at.desc())
        .limit(100)
        .all()
    )
    return {
        "success": True,
        "count": len(records),
        "data": [r.to_dict() for r in records]
    }


@router.delete("/user/history/{detection_id}", summary="Hapus Riwayat Milik Sendiri (Member)")
def delete_user_history(
    detection_id: int,
    current_user: User = Depends(get_current_user_required),
    db: Session = Depends(get_db)
):
    """Memungkinkan Member menghapus satu item riwayat deteksi miliknya sendiri."""
    record = db.query(DetectionRecord).filter(DetectionRecord.id == detection_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Riwayat pemeriksaan tidak ditemukan.")
    if record.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Anda tidak memiliki izin menghapus riwayat akun lain.")

    _delete_detection_record(record, db)
    return {"success": True, "message": f"Riwayat #AH-{detection_id} berhasil dihapus."}


# ---------------------------------------------------------------------------
# Admin Dashboard & Statistics
# ---------------------------------------------------------------------------

@router.get("/admin/stats", summary="Statistik Dashboard Admin")
def get_admin_stats(
    admin: User = Depends(get_current_admin_required),
    db: Session = Depends(get_db)
):
    """Ringkasan statistik untuk dashboard admin."""
    total_detections = db.query(DetectionRecord).count()
    total_users = db.query(User).filter(User.role == "user").count()
    archived_images = db.query(DetectionRecord).filter(DetectionRecord.stored_image_path.isnot(None)).count()

    severity_counts = {"Sehat": 0, "Ringan": 0, "Sedang": 0, "Berat": 0}
    all_records = db.query(DetectionRecord).all()
    for r in all_records:
        final_label = r.corrected_severity or r.severity_level
        if final_label in severity_counts:
            severity_counts[final_label] += 1

    validated_count = db.query(DetectionRecord).filter(DetectionRecord.expert_validated == True).count()

    return {
        "success": True,
        "stats": {
            "total_detections": total_detections,
            "total_users": total_users,
            "validated_count": validated_count,
            "archived_images": archived_images,
            "severity_distribution": severity_counts
        }
    }


@router.get("/admin/detections", summary="Daftar Seluruh Riwayat Pengujian (Admin)")
def get_all_detections(
    skip: int = 0,
    limit: int = 150,
    admin: User = Depends(get_current_admin_required),
    db: Session = Depends(get_db)
):
    """Melihat seluruh riwayat deteksi pengguna beserta URL foto untuk kurasi dataset AI."""
    records = (
        db.query(DetectionRecord)
        .order_by(DetectionRecord.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return {
        "success": True,
        "total": db.query(DetectionRecord).count(),
        "data": [r.to_dict() for r in records]
    }


@router.post("/admin/detections/{detection_id}/validate", summary="Validasi / Koreksi Hasil AI")
def validate_detection(
    detection_id: int,
    req: ValidationRequest,
    admin: User = Depends(get_current_admin_required),
    db: Session = Depends(get_db)
):
    """Pakar/Admin memvalidasi atau mengoreksi hasil klasifikasi AI."""
    record = db.query(DetectionRecord).filter(DetectionRecord.id == detection_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Data pemeriksaan tidak ditemukan.")

    record.expert_validated = True
    record.expert_notes = req.expert_notes or ("Hasil diagnosa AI disetujui oleh pakar." if req.is_agreed else "Hasil dikoreksi oleh pakar.")
    if not req.is_agreed and req.corrected_severity:
        record.corrected_severity = req.corrected_severity

    db.commit()
    db.refresh(record)

    return {
        "success": True,
        "message": "Validasi pakar berhasil disimpan.",
        "record": record.to_dict()
    }


@router.delete("/admin/detections/{detection_id}", summary="Hapus Rekaman / Foto Spam (Admin)")
def delete_detection(
    detection_id: int,
    admin: User = Depends(get_current_admin_required),
    db: Session = Depends(get_db)
):
    """Menghapus rekaman deteksi yang tidak valid/spam beserta file fotonya agar dataset AI tetap bersih."""
    record = db.query(DetectionRecord).filter(DetectionRecord.id == detection_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Data pemeriksaan tidak ditemukan.")

    _delete_detection_record(record, db)
    return {"success": True, "message": f"Rekaman #{detection_id} berhasil dihapus."}


@router.get("/admin/dataset/export-zip", summary="Unduh Dataset Foto untuk Retraining AI (.ZIP)")
def export_dataset_zip(
    validated_only: bool = Query(default=False, description="Jika true, hanya unduh foto yang sudah divalidasi pakar"),
    admin: User = Depends(get_current_admin_required),
    db: Session = Depends(get_db)
):
    """
    Mengemas seluruh foto yang diunggah pengguna ke dalam arsip ZIP
    yang otomatis dikelompokkan ke dalam folder kelas (Sehat/Ringan/Sedang/Berat)
    siap langsung diunggah ke Google Colab untuk pelatihan ulang MobileNetV2.
    """
    query = db.query(DetectionRecord).filter(DetectionRecord.stored_image_path.isnot(None))
    if validated_only:
        query = query.filter(DetectionRecord.expert_validated == True)

    records = query.order_by(DetectionRecord.created_at.desc()).all()

    zip_buffer = io.BytesIO()
    added_count = 0

    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        for r in records:
            file_path = os.path.join(UPLOADS_DETECTIONS_DIR, r.stored_image_path)
            if os.path.exists(file_path):
                label_folder = r.corrected_severity or r.severity_level or "Lainnya"
                arcname = f"dataset_aquahealth/{label_folder}/rec{r.id}_{r.stored_image_path}"
                zf.write(file_path, arcname=arcname)
                added_count += 1

    if added_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Belum ada arsip foto fisik yang siap diunduh. Unggah foto baru setelah pembaruan ini agar tersimpan ke dataset."
        )

    zip_buffer.seek(0)
    stamp = datetime.utcnow().strftime("%Y%m%d_%H%M")
    filename = f"aquahealth_dataset_{'tervalidasi' if validated_only else 'semua'}_{stamp}.zip"

    return StreamingResponse(
        zip_buffer,
        media_type="application/zip",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


@router.get("/admin/detections/export-csv", summary="Ekspor Rekapitulasi Pengujian ke CSV / Excel (Admin)")
def export_detections_csv(
    admin: User = Depends(get_current_admin_required),
    db: Session = Depends(get_db)
):
    """Mengekspor seluruh riwayat pemeriksaan ke format CSV (UTF-8 BOM, siap buka di Microsoft Excel)."""
    records = db.query(DetectionRecord).order_by(DetectionRecord.created_at.desc()).all()

    output = io.StringIO()
    output.write("\ufeff")  # UTF-8 BOM agar Excel otomatis mengenali encoding & karakter rapi
    writer = csv.writer(output)
    writer.writerow([
        "ID",
        "Waktu (UTC)",
        "Pengguna",
        "Nama File Citra",
        "Diagnosa Akhir",
        "Prediksi Asli CNN",
        "Keyakinan (%)",
        "Status Dataset",
        "Catatan",
    ])

    for r in records:
        writer.writerow([
            f"#AH-{r.id}",
            r.created_at.strftime("%Y-%m-%d %H:%M:%S") if r.created_at else "-",
            r.user.name if r.user else "Tamu (Guest)",
            r.image_filename or "-",
            r.corrected_severity or r.severity_level,
            r.severity_level,
            f"{r.confidence_score:.1f}",
            "Terkurasi Pakar" if r.expert_validated else "Otomatis CNN",
            r.expert_notes or "-",
        ])

    csv_bytes = io.BytesIO(output.getvalue().encode("utf-8"))
    stamp = datetime.utcnow().strftime("%Y%m%d_%H%M")
    filename = f"aquahealth_rekap_pemeriksaan_{stamp}.csv"

    return StreamingResponse(
        csv_bytes,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


# ---------------------------------------------------------------------------
# Admin User Management (Full CRUD)
# ---------------------------------------------------------------------------

@router.get("/admin/users", summary="Daftar Pengguna Terdaftar (Admin)")
def get_all_users(
    admin: User = Depends(get_current_admin_required),
    db: Session = Depends(get_db)
):
    """Mengambil daftar seluruh pengguna terdaftar beserta total pengujiannya."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    counts = dict(
        db.query(DetectionRecord.user_id, func.count(DetectionRecord.id))
        .group_by(DetectionRecord.user_id)
        .all()
    )
    result = []
    for u in users:
        d = u.to_dict()
        d["detection_count"] = counts.get(u.id, 0)
        result.append(d)
    return {"success": True, "data": result}


@router.post("/admin/users", summary="Tambah Pengguna / Admin Baru (Admin)")
def admin_create_user(
    req: AdminCreateUserRequest,
    admin: User = Depends(get_current_admin_required),
    db: Session = Depends(get_db)
):
    """Admin membuat akun Member atau Admin baru secara langsung."""
    clean_email = _normalize_email(req.email)
    clean_phone = _normalize_phone(req.phone)

    if not clean_email and not clean_phone:
        raise HTTPException(status_code=400, detail="Harap isi minimal Email atau Nomor Telepon.")
    if req.role not in {"user", "admin"}:
        raise HTTPException(status_code=400, detail="Role harus 'user' atau 'admin'.")

    if clean_email and db.query(User).filter(User.email == clean_email).first():
        raise HTTPException(status_code=400, detail="Email sudah terdaftar di database.")
    if clean_phone and db.query(User).filter(User.phone == clean_phone).first():
        raise HTTPException(status_code=400, detail="Nomor telepon sudah terdaftar di database.")

    new_user = User(
        name=req.name.strip(),
        email=clean_email,
        phone=clean_phone,
        hashed_password=hash_password(req.password),
        role=req.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"success": True, "message": f"Akun {new_user.name} berhasil ditambahkan.", "user": new_user.to_dict()}


@router.put("/admin/users/{user_id}", summary="Edit Data / Role / Reset Sandi Pengguna (Admin)")
def admin_update_user(
    user_id: int,
    req: AdminUpdateUserRequest,
    admin: User = Depends(get_current_admin_required),
    db: Session = Depends(get_db)
):
    """Admin mengubah nama, email, nomor telepon, role, atau mereset password pengguna."""
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Pengguna tidak ditemukan.")

    if req.name is not None and req.name.strip():
        target.name = req.name.strip()

    if req.email is not None:
        new_email = _normalize_email(req.email)
        if new_email != target.email:
            if new_email:
                conflict = db.query(User).filter(User.email == new_email, User.id != target.id).first()
                if conflict:
                    raise HTTPException(status_code=400, detail="Email tersebut sudah digunakan akun lain.")
            target.email = new_email

    if req.phone is not None:
        new_phone = _normalize_phone(req.phone)
        if new_phone != target.phone:
            if new_phone:
                conflict = db.query(User).filter(User.phone == new_phone, User.id != target.id).first()
                if conflict:
                    raise HTTPException(status_code=400, detail="Nomor telepon tersebut sudah digunakan akun lain.")
            target.phone = new_phone

    if not target.email and not target.phone:
        raise HTTPException(status_code=400, detail="Akun harus memiliki minimal Email atau Nomor Telepon.")

    if req.role is not None:
        if req.role not in {"user", "admin"}:
            raise HTTPException(status_code=400, detail="Role harus 'user' atau 'admin'.")
        if target.id == admin.id and req.role != "admin":
            raise HTTPException(status_code=400, detail="Anda tidak dapat menurunkan role akun Admin Anda sendiri.")
        target.role = req.role

    if req.new_password:
        target.hashed_password = hash_password(req.new_password)

    db.commit()
    db.refresh(target)
    return {"success": True, "message": f"Data akun {target.name} berhasil diperbarui.", "user": target.to_dict()}


@router.delete("/admin/users/{user_id}", summary="Hapus Pengguna (Admin)")
def admin_delete_user(
    user_id: int,
    admin: User = Depends(get_current_admin_required),
    db: Session = Depends(get_db)
):
    """Admin menghapus akun member yang rusuh/tidak diinginkan."""
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Anda tidak dapat menghapus akun Admin yang sedang Anda gunakan.")

    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Pengguna tidak ditemukan.")

    name = target.name
    db.delete(target)
    db.commit()
    return {"success": True, "message": f"Akun '{name}' berhasil dihapus dari sistem."}
