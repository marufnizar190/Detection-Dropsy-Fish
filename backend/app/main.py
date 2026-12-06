"""
AquaHealth — FastAPI Application Entry Point
==============================================
Initializes the FastAPI app, configures CORS middleware,
registers routers, initializes SQLite database, and mounts Frontend.
"""

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from app.init_db import init_database
from app.routes.prediction import router as prediction_router
from app.routes.chat import router as chat_router
from app.routes.auth import router as auth_router
from app.routes.admin import router as admin_router

# Path folder frontend
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")

# ---------------------------------------------------------------------------
# App initialization & Database auto-creation
# ---------------------------------------------------------------------------

init_database()

app = FastAPI(
    title="AquaHealth API & Web",
    description="Sistem Deteksi Dini Penyakit Sisik Nanas (Dropsy) Berbasis CNN.",
    version="0.2.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ---------------------------------------------------------------------------
# CORS Configuration
# ---------------------------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Disable Caching for Frontend Assets during Development
# ---------------------------------------------------------------------------

@app.middleware("http")
async def disable_cache_for_static(request, call_next):
    response = await call_next(request)
    if not request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response

# ---------------------------------------------------------------------------
# Register API routers
# ---------------------------------------------------------------------------

app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(prediction_router)
app.include_router(chat_router)

# ---------------------------------------------------------------------------
# Health check endpoint
# ---------------------------------------------------------------------------

@app.get("/api/v1/health", tags=["System"])
async def health_check():
    return {
        "status": "healthy",
        "service": "AquaHealth API",
        "version": app.version,
    }

# ---------------------------------------------------------------------------
# Mount Frontend Static Assets & Serve Index
# ---------------------------------------------------------------------------

# Mount arsip foto deteksi untuk kurasi dataset Admin
UPLOADS_DIR = os.path.join(BASE_DIR, "backend", "uploads")
os.makedirs(os.path.join(UPLOADS_DIR, "detections"), exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

if os.path.exists(FRONTEND_DIR):
    css_dir = os.path.join(FRONTEND_DIR, "css")
    js_dir = os.path.join(FRONTEND_DIR, "js")
    assets_dir = os.path.join(FRONTEND_DIR, "assets")

    if os.path.exists(css_dir):
        app.mount("/css", StaticFiles(directory=css_dir), name="css")
    if os.path.exists(js_dir):
        app.mount("/js", StaticFiles(directory=js_dir), name="js")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/", tags=["Frontend"])
    async def serve_index():
        index_file = os.path.join(FRONTEND_DIR, "index.html")
        return FileResponse(index_file)
