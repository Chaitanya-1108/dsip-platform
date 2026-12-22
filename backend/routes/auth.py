"""Authentication Routes: Registration, Login, Current User, and Session Logout.
"""
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timezone

from backend.models.database import db, User, ActivityLog
from backend.middleware.auth_middleware import generate_token, token_required

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not name or not email or not password:
        return jsonify({'success': False, 'error': 'Name, email, and password are required.'}), 400

    if len(password) < 6:
        return jsonify({'success': False, 'error': 'Password must be at least 6 characters.'}), 400

    existing = User.query.filter_by(email=email).first()
    if existing:
        return jsonify({'success': False, 'error': 'An account with this email already exists.'}), 409

    pwd_hash = generate_password_hash(password)
    new_user = User(
        name=name,
        email=email,
        password_hash=pwd_hash,
        created_at=datetime.now(timezone.utc)
    )
    db.session.add(new_user)
    db.session.commit()

    token = generate_token(new_user.id, new_user.email)
    log = ActivityLog(user_id=new_user.id, action="USER_REGISTER", safe_metadata=f"Registered {email}")
    db.session.add(log)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Account created successfully.',
        'token': token,
        'user': new_user.to_dict()
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'success': False, 'error': 'Email and password are required.'}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({'success': False, 'error': 'Invalid email address or password.'}), 401

    token = generate_token(user.id, user.email)
    log = ActivityLog(user_id=user.id, action="USER_LOGIN")
    db.session.add(log)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Login successful.',
        'token': token,
        'user': user.to_dict()
    })

@auth_bp.route('/me', methods=['GET'])
@token_required
def me(current_user):
    return jsonify({
        'success': True,
        'user': current_user.to_dict()
    })

@auth_bp.route('/logout', methods=['POST'])
@token_required
def logout(current_user):
    log = ActivityLog(user_id=current_user.id, action="USER_LOGOUT")
    db.session.add(log)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Logged out successfully.'})
