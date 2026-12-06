"""
AquaHealth — Database Initializer & Seed Script
===============================================
Creates tables, applies safe column migrations, ensures uploads folder exists,
and seeds default Admin and User accounts if they do not exist.
"""

import os
from sqlalchemy import text
from app.database import engine, Base, SessionLocal, BASE_DIR
from app.models.db_models import User, DetectionRecord
from app.services.auth_service import hash_password


UPLOADS_DETECTIONS_DIR = os.path.join(BASE_DIR, "uploads", "detections")


def init_database():
    """Membuat tabel, migrasi kolom ringan, dan mengisi akun awal."""
    print("[AquaHealth DB] Menginisialisasi tabel database...")
    os.makedirs(UPLOADS_DETECTIONS_DIR, exist_ok=True)
    Base.metadata.create_all(bind=engine)

    # Migrasi aman: pastikan kolom stored_image_path tersedia pada detection_records
    # dan kolom phone + email nullable tersedia pada tabel users
    with engine.connect() as conn:
        cols = [row[1] for row in conn.execute(text("PRAGMA table_info(detection_records)")).fetchall()]
        if "stored_image_path" not in cols:
            conn.execute(text("ALTER TABLE detection_records ADD COLUMN stored_image_path VARCHAR(255)"))
            conn.commit()
            print("[AquaHealth DB] Migrasi kolom stored_image_path berhasil ditambahkan.")

        user_info = conn.execute(text("PRAGMA table_info(users)")).fetchall()
        user_cols = {row[1]: row for row in user_info}
        email_notnull = user_cols.get("email", (None, None, None, 1))[3] == 1
        if "phone" not in user_cols or email_notnull:
            conn.execute(text("PRAGMA foreign_keys=OFF"))
            conn.execute(text("""
                CREATE TABLE users_new (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name VARCHAR(100) NOT NULL,
                    email VARCHAR(150) UNIQUE,
                    phone VARCHAR(20) UNIQUE,
                    hashed_password VARCHAR(255) NOT NULL,
                    role VARCHAR(20) NOT NULL DEFAULT 'user',
                    created_at DATETIME
                )
            """))
            has_phone = "phone" in user_cols
            phone_expr = "phone" if has_phone else "NULL"
            conn.execute(text(f"""
                INSERT INTO users_new (id, name, email, phone, hashed_password, role, created_at)
                SELECT id, name, email, {phone_expr}, hashed_password, role, created_at FROM users
            """))
            conn.execute(text("DROP TABLE users"))
            conn.execute(text("ALTER TABLE users_new RENAME TO users"))
            conn.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS ix_users_email ON users (email)"))
            conn.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS ix_users_phone ON users (phone)"))
            conn.execute(text("PRAGMA foreign_keys=ON"))
            conn.commit()
            print("[AquaHealth DB] Migrasi tabel users (email opsional + kolom phone) berhasil.")

    db = SessionLocal()
    try:
        # Cek dan seed akun Admin
        admin = db.query(User).filter(User.email == "admin@aquahealth.id").first()
        if not admin:
            admin = User(
                name="Administrator Pakar",
                email="admin@aquahealth.id",
                hashed_password=hash_password("admin123"),
                role="admin"
            )
            db.add(admin)
            print("[AquaHealth DB] Akun Admin default dibuat: admin@aquahealth.id / admin123")

        # Cek dan seed akun Pengguna Member
        user = db.query(User).filter(User.email == "user@aquahealth.id").first()
        if not user:
            user = User(
                name="Budi Santoso (Member)",
                email="user@aquahealth.id",
                hashed_password=hash_password("user123"),
                role="user"
            )
            db.add(user)
            print("[AquaHealth DB] Akun Pengguna default dibuat: user@aquahealth.id / user123")

        db.commit()
        print("[AquaHealth DB] Inisialisasi database selesai!")
    finally:
        db.close()


if __name__ == "__main__":
    init_database()
