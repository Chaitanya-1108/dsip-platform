"""Central Analysis Router and API Endpoints.
Routes inputs to the designated specialized intelligence service adapters.
"""
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename

from backend.middleware.auth_middleware import optional_token
from backend.services.url_service import process_url_analysis
from backend.services.communication_service import process_message_analysis
from backend.services.multimedia_service import process_image_analysis, process_pdf_analysis
from backend.services.qr_service import process_qr_analysis

analysis_bp = Blueprint('analysis', __name__, url_prefix='/api/analyze')

def _has_allowed_extension(filename: str, allowed_extensions: set) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions

@analysis_bp.route('/url', methods=['POST'])
@optional_token
def analyze_url_endpoint(current_user):
    data = request.get_json() or {}
    raw_url = data.get('url', '')
    user_id = current_user.id if current_user else None
    result = process_url_analysis(raw_url, user_id=user_id)
    status_code = 200 if result.get('success') else 400
    return jsonify(result), status_code

@analysis_bp.route('/message', methods=['POST'])
@optional_token
def analyze_message_endpoint(current_user):
    data = request.get_json() or {}
    raw_msg = data.get('message', '')
    user_id = current_user.id if current_user else None
    result = process_message_analysis(raw_msg, user_id=user_id)
    status_code = 200 if result.get('success') else 400
    return jsonify(result), status_code

@analysis_bp.route('/image', methods=['POST'])
@optional_token
def analyze_image_endpoint(current_user):
    if 'file' not in request.files:
        return jsonify({'success': False, 'error': 'No image file uploaded.'}), 400
    file = request.files['file']
    if not file or file.filename == '':
        return jsonify({'success': False, 'error': 'Empty file selected.'}), 400

    filename = secure_filename(file.filename)
    allowed_img = current_app.config.get('ALLOWED_IMAGE_EXTENSIONS', {'png', 'jpg', 'jpeg', 'webp', 'bmp'})
    if not _has_allowed_extension(filename, allowed_img):
        return jsonify({'success': False, 'error': f"Unsupported image format. Allowed: {', '.join(sorted(allowed_img))}."}), 400
    file_bytes = file.read()
    user_id = current_user.id if current_user else None
    result = process_image_analysis(file_bytes, filename=filename, user_id=user_id)
    status_code = 200 if result.get('success') else 400
    return jsonify(result), status_code

@analysis_bp.route('/pdf', methods=['POST'])
@optional_token
def analyze_pdf_endpoint(current_user):
    if 'file' not in request.files:
        return jsonify({'success': False, 'error': 'No PDF file uploaded.'}), 400
    file = request.files['file']
    if not file or file.filename == '':
        return jsonify({'success': False, 'error': 'Empty file selected.'}), 400

    filename = secure_filename(file.filename)
    allowed_pdf = current_app.config.get('ALLOWED_PDF_EXTENSIONS', {'pdf'})
    if not _has_allowed_extension(filename, allowed_pdf):
        return jsonify({'success': False, 'error': 'Invalid file type. Only PDF files are allowed.'}), 400
    file_bytes = file.read()
    user_id = current_user.id if current_user else None
    result = process_pdf_analysis(file_bytes, filename=filename, user_id=user_id)
    status_code = 200 if result.get('success') else 400
    return jsonify(result), status_code

@analysis_bp.route('/qr', methods=['POST'])
@optional_token
def analyze_qr_endpoint(current_user):
    if 'file' not in request.files:
        return jsonify({'success': False, 'error': 'No QR code image uploaded.'}), 400
    file = request.files['file']
    if not file or file.filename == '':
        return jsonify({'success': False, 'error': 'Empty file selected.'}), 400

    filename = secure_filename(file.filename)
    allowed_img = current_app.config.get('ALLOWED_IMAGE_EXTENSIONS', {'png', 'jpg', 'jpeg', 'webp', 'bmp'})
    if not _has_allowed_extension(filename, allowed_img):
        return jsonify({'success': False, 'error': f"Unsupported QR image format. Allowed: {', '.join(sorted(allowed_img))}."}), 400
    file_bytes = file.read()
    user_id = current_user.id if current_user else None
    result = process_qr_analysis(file_bytes, filename=filename, user_id=user_id)
    status_code = 200 if result.get('success') else 400
    return jsonify(result), status_code
