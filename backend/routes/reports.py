"""Report Export Routes (JSON and PDF Download).
"""
import io
import json
from flask import Blueprint, jsonify, send_file, Response
from backend.models.database import Analysis
from backend.services.report_service import generate_pdf_report

reports_bp = Blueprint('reports', __name__, url_prefix='/api/reports')

@reports_bp.route('/<analysis_id>/json', methods=['GET'])
def export_json_report(analysis_id):
    record = Analysis.query.filter_by(analysis_id=analysis_id).first()
    if not record:
        return jsonify({'success': False, 'error': 'Analysis record not found.'}), 404

    try:
        report_data = json.loads(record.result_json)
    except Exception:
        report_data = record.to_dict()

    return Response(
        json.dumps(report_data, indent=2),
        mimetype='application/json',
        headers={'Content-Disposition': f'attachment;filename={analysis_id}-report.json'}
    )

@reports_bp.route('/<analysis_id>/pdf', methods=['GET'])
def export_pdf_report(analysis_id):
    record = Analysis.query.filter_by(analysis_id=analysis_id).first()
    if not record:
        return jsonify({'success': False, 'error': 'Analysis record not found.'}), 404

    try:
        report_data = json.loads(record.result_json)
    except Exception:
        report_data = record.to_dict()

    # Ensure required report fields exist
    report_data['analysis_id'] = record.analysis_id
    report_data['analysis_type'] = record.analysis_type
    report_data['classification'] = record.classification
    report_data['risk_level'] = record.risk_level
    report_data['threat_score'] = record.threat_score
    report_data['confidence'] = record.confidence
    report_data['timestamp'] = record.created_at.isoformat() if record.created_at else 'N/A'

    try:
        pdf_bytes = generate_pdf_report(report_data)
        return send_file(
            io.BytesIO(pdf_bytes),
            mimetype='application/pdf',
            as_attachment=True,
            download_name=f"{analysis_id}-Security-Report.pdf"
        )
    except Exception as e:
        print(f"Error generating PDF: {e}")
        return jsonify({'success': False, 'error': 'Failed to generate PDF document.'}), 500
