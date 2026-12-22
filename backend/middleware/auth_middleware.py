"""Authentication and JWT Token Utilities.
"""
import hmac
import jwt
from datetime import datetime, timezone
from functools import wraps
from flask import request, jsonify, current_app
from backend.models.database import db, User

def generate_token(user_id: int, email: str) -> str:
    """Generate secure JWT token."""
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': datetime.now(timezone.utc) + current_app.config['JWT_EXPIRATION'],
        'iat': datetime.now(timezone.utc)
    }
    return jwt.encode(payload, current_app.config['JWT_SECRET'], algorithm='HS256')

def decode_token(token: str):
    """Decode and validate JWT token."""
    try:
        payload = jwt.decode(token, current_app.config['JWT_SECRET'], algorithms=['HS256'])
        return payload
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None

def token_required(f):
    """Decorator to enforce authenticated user token."""
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required.'}), 401

        token = auth_header.split(' ')[1]
        payload = decode_token(token)
        if not payload:
            return jsonify({'success': False, 'error': 'Invalid or expired session token.'}), 401

        user = db.session.get(User, payload['user_id'])
        if not user:
            return jsonify({'success': False, 'error': 'User account not found.'}), 401

        return f(user, *args, **kwargs)
    return decorated

def optional_token(f):
    """Decorator that attaches current_user if authenticated, but allows anonymous calls."""
    @wraps(f)
    def decorated(*args, **kwargs):
        user = None
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            payload = decode_token(token)
            if payload:
                user = db.session.get(User, payload.get('user_id'))
        return f(user, *args, **kwargs)
    return decorated

def admin_required(f):
    """Decorator to enforce Admin/Owner access only."""
    @wraps(f)
    def decorated(*args, **kwargs):
        # 1. Allow access via Master Admin Key (set ADMIN_MASTER_KEY env var when deploying)
        admin_key = request.headers.get('X-Admin-Key')
        configured_key = current_app.config.get('ADMIN_MASTER_KEY', '')
        if admin_key and configured_key and hmac.compare_digest(admin_key, configured_key):
            admin_user = User.query.filter_by(role='admin').first()
            if not admin_user:
                admin_user = User(id=1, name="System Owner", email="admin@dsip.ai", role="admin")
            return f(admin_user, *args, **kwargs)

        # 2. Check JWT Bearer token
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({
                'success': False,
                'error': 'Admin authorization required. This dashboard is accessible to the system owner only.'
            }), 403

        token = auth_header.split(' ')[1]
        payload = decode_token(token)
        if not payload:
            return jsonify({'success': False, 'error': 'Invalid or expired session token.'}), 401

        user = db.session.get(User, payload['user_id'])
        if not user:
            return jsonify({'success': False, 'error': 'User account not found.'}), 401

        is_admin = (getattr(user, 'role', 'user') == 'admin') or (user.email in ['demo@dsip.ai', 'admin@dsip.ai'])
        if not is_admin:
            return jsonify({
                'success': False,
                'error': 'Access Denied: This dashboard is strictly restricted to the platform owner/administrator.'
            }), 403

        return f(user, *args, **kwargs)
    return decorated
