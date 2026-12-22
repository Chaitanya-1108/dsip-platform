"""QR Intelligence Service Adapter.
"""
from intelligence.qr_intelligence.threat_analysis.qr_threat_analyzer import analyze_qr_image
from backend.utils.id_generator import persist_analysis

def process_qr_analysis(image_bytes: bytes, filename: str = "qr_upload.png", user_id=None) -> dict:
    """Validate, invoke QR threat analyzer, persist result, and return common response."""
    if not image_bytes or len(image_bytes) == 0:
        return {
            'success': False,
            'error': 'Valid image file is required for QR analysis.'
        }
    try:
        result = analyze_qr_image(image_bytes)
        return persist_analysis(result, user_id=user_id, input_ref=f"QR Image: {filename}")
    except Exception as e:
        return {
            'success': False,
            'error': 'QR intelligence engine encountered an issue while processing image.'
        }
