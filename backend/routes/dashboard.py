"""Dashboard Metrics and Analytics Blueprint.
"""
from flask import Blueprint, jsonify
from sqlalchemy import func
from backend.models.database import db, Analysis

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api/dashboard')

@dashboard_bp.route('', methods=['GET'])
def get_dashboard_data():
    total_analyses = Analysis.query.count()
    threats_detected = Analysis.query.filter(Analysis.threat_score >= 26).count()
    safe_count = Analysis.query.filter(Analysis.threat_score <= 25).count()
    high_threats = Analysis.query.filter(Analysis.threat_score.between(51, 75)).count()
    critical_threats = Analysis.query.filter(Analysis.threat_score >= 76).count()

    # Risk level distribution
    risk_counts = {
        'LOW': Analysis.query.filter_by(risk_level='LOW').count(),
        'MEDIUM': Analysis.query.filter_by(risk_level='MEDIUM').count(),
        'HIGH': Analysis.query.filter_by(risk_level='HIGH').count(),
        'CRITICAL': Analysis.query.filter_by(risk_level='CRITICAL').count()
    }

    # Type breakdown
    type_counts = {
        'url': Analysis.query.filter_by(analysis_type='url').count(),
        'message': Analysis.query.filter_by(analysis_type='message').count(),
        'image': Analysis.query.filter_by(analysis_type='image').count(),
        'pdf': Analysis.query.filter_by(analysis_type='pdf').count(),
        'qr': Analysis.query.filter_by(analysis_type='qr').count()
    }

    recent_records = Analysis.query.order_by(Analysis.created_at.desc()).limit(8).all()

    return jsonify({
        'success': True,
        'summary': {
            'total_analyses': total_analyses,
            'threats_detected': threats_detected,
            'safe_inputs': safe_count,
            'high_risk_threats': high_threats,
            'critical_threats': critical_threats
        },
        'risk_distribution': risk_counts,
        'type_distribution': type_counts,
        'recent_analyses': [r.to_dict() for r in recent_records]
    })
