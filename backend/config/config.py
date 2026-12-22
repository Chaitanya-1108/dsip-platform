"""Central Configuration for DSIP Flask Backend.
"""
import os
from datetime import timedelta

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

def _load_dotenv(env_path: str):
    """Load key=value pairs from .env without overriding existing environment variables."""
    if not os.path.exists(env_path):
        return
    with open(env_path, 'r', encoding='utf-8') as f:
        for raw_line in f:
            line = raw_line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            key, value = line.split('=', 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value

_load_dotenv(os.path.join(BASE_DIR, '.env'))

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'dsip-super-secure-production-key-2026')
    JWT_SECRET = os.environ.get('JWT_SECRET', 'dsip-jwt-token-signing-secret-2026')
    JWT_EXPIRATION = timedelta(days=7)
    ADMIN_MASTER_KEY = os.environ.get('ADMIN_MASTER_KEY', 'DSIP-MASTER-ADMIN-2026')
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.environ.get('CORS_ORIGINS', '*').split(',')
        if origin.strip()
    ]

    # SQLite database path
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        'DATABASE_URL',
        f"sqlite:///{os.path.join(BASE_DIR, 'database', 'dsip_platform.db')}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
    REPORT_FOLDER = os.path.join(BASE_DIR, 'reports', 'generated')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB limit

    ALLOWED_IMAGE_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp', 'bmp'}
    ALLOWED_PDF_EXTENSIONS = {'pdf'}
    ALLOWED_EXTENSIONS = ALLOWED_IMAGE_EXTENSIONS | ALLOWED_PDF_EXTENSIONS
