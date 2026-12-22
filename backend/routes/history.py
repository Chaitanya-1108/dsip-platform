"""Analysis History Endpoints.
"""
from flask import Blueprint, request, jsonify
from backend.models.database import db, Analysis
from backend.middleware.auth_middleware import optional_token

history_bp = Blueprint('history', __name__, url_prefix='/api/history')

@history_bp.route('', methods=['GET'])
@optional_token
def list_history(current_user):
    scan_type = request.args.get('type')
    search = request.args.get('search')
    try:
        limit = max(1, min(int(request.args.get('limit', 50)), 100))
    except (TypeError, ValueError):
        return jsonify({'success': False, 'error': 'Invalid limit parameter; must be an integer.'}), 400

    query = Analysis.query

    # If logged in, filter by user; otherwise return recent public scans for demonstration
    if current_user:
        query = query.filter(db.or_(Analysis.user_id == current_user.id, Analysis.user_id.is_(None)))

    if scan_type and scan_type != 'all':
        query = query.filter_by(analysis_type=scan_type.lower())

    if search:
        query = query.filter(
            db.or_(
                Analysis.input_reference.ilike(f"%{search}%"),
                Analysis.analysis_id.ilike(f"%{search}%"),
                Analysis.classification.ilike(f"%{search}%")
            )
        )

    records = query.order_by(Analysis.created_at.desc()).limit(limit).all()
    return jsonify({
        'success': True,
        'count': len(records),
        'analyses': [r.to_dict() for r in records]
    })

@history_bp.route('/<analysis_id>', methods=['GET'])
def get_history_detail(analysis_id):
    record = Analysis.query.filter_by(analysis_id=analysis_id).first()
    if not record:
        return jsonify({'success': False, 'error': 'Analysis record not found.'}), 404
    return jsonify({
        'success': True,
        'analysis': record.to_dict()
    })

@history_bp.route('/<analysis_id>', methods=['DELETE'])
@optional_token
def delete_history_item(current_user, analysis_id):
    record = Analysis.query.filter_by(analysis_id=analysis_id).first()
    if not record:
        return jsonify({'success': False, 'error': 'Analysis record not found.'}), 404

    # Allow deletion if created anonymously or owned by the authenticated user
    if record.user_id is not None and (current_user is None or record.user_id != current_user.id):
        return jsonify({'success': False, 'error': 'Unauthorized to delete this record.'}), 403

    db.session.delete(record)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Record deleted successfully.'})
