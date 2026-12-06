# 🐟 AquaHealth — Detection Dropsy Fish

**Sistem Deteksi Dini Penyakit Sisik Nanas (*Dropsy*) pada Ikan Berbasis Convolutional Neural Network (CNN).**

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![TensorFlow](https://img.shields.io/badge/TensorFlow%2FKeras-CNN-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white)

---

## ✨ Fitur Utama

- **Deteksi Penyakit Dropsy (CNN)**: Unggah foto ikan untuk mendeteksi indikasi penyakit sisik nanas (*Dropsy*) secara cepat menggunakan model CNN (`MobileNet`).
- **Konsultasi / Chat**: Fitur tanya-jawab seputar kondisi ikan dan penanganan awal.
- **Autentikasi Pengguna**: Sistem registrasi dan login pengguna.
- **Panel Admin & Kurasi Dataset**: Pengelolaan pengguna dan kurasi arsip foto hasil deteksi.
- **API & Web Terintegrasi**: Backend FastAPI sekaligus menyajikan antarmuka web (`HTML/CSS/JS`) serta dokumentasi interaktif di `/docs` dan `/redoc`.

---

## 🛠️ Tech Stack

- **Backend**: Python, FastAPI, Uvicorn, Pydantic, Pillow, SQLite
- **Deep Learning**: TensorFlow / Keras (`.h5` / MobileNet)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript

---

## 📁 Struktur Proyek

```text
├── backend/
│   ├── app/
│   │   ├── models/          # Skema Pydantic & model SQLite
│   │   ├── routes/          # Endpoint auth, admin, prediction, chat
│   │   ├── services/        # Logika autentikasi, chat, dan inferensi CNN
│   │   ├── utils/           # Utilitas pemrosesan gambar
│   │   ├── database.py      # Koneksi database SQLite
│   │   ├── init_db.py       # Inisialisasi tabel database
│   │   └── main.py          # Entry point FastAPI & static frontend
│   ├── model_assets/        # Aset model CNN (.h5)
│   ├── uploads/             # Penyimpanan sementara gambar deteksi
│   └── requirements.txt     # Daftar dependensi Python
└── frontend/
    ├── assets/              # Aset gambar & ikon
    ├── css/                 # Stylesheet
    ├── js/                  # Script frontend
    └── index.html           # Halaman utama web
```

---

## 🚀 Cara Menjalankan (Local)

1. **Clone repository**
   ```bash
   git clone https://github.com/marufnizar190/Detection-Dropsy-Fish.git
   cd Detection-Dropsy-Fish
   ```

2. **Buat virtual environment & install dependensi**
   ```bash
   cd backend
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # Linux/macOS:
   # source venv/bin/activate

   pip install -r requirements.txt
   ```

3. **Jalankan server FastAPI**
   ```bash
   uvicorn app.main:app --reload
   ```

4. **Akses aplikasi**
   - Web App: `http://127.0.0.1:8000`
   - Swagger API Docs: `http://127.0.0.1:8000/docs`
   - ReDoc: `http://127.0.0.1:8000/redoc`

> **Catatan**: Model `dropsy_model_mobilenet.h5` sudah disertakan di `backend/model_assets/`. File `dropsy_model.h5` berukuran >100 MB sehingga tidak disertakan di repository GitHub.

---

## 👤 Author

**niend** ([@marufnizar190](https://github.com/marufnizar190)) — Informatics Student | Indonesia
