"""Multimedia and Document Intelligence Service Adapter.
"""
from intelligence.multimedia_document.image_analysis.image_analyzer import analyze_image_file
from intelligence.multimedia_document.pdf_analysis.pdf_analyzer import analyze_pdf_document
from backend.utils.id_generator import persist_analysis

def process_image_analysis(image_bytes: bytes, filename: str = "upload.png", user_id=None) -> dict:
    """Validate and analyze image/screenshot input."""
    if not image_bytes or len(image_bytes) == 0:
        return {
            'success': False,
            'error': 'Image file cannot be empty.'
        }
    try:
        result = analyze_image_file(image_bytes, filename=filename)
        return persist_analysis(result, user_id=user_id, input_ref=f"Image: {filename}")
    except Exception as e:
        return {
            'success': False,
            'error': 'Multimedia intelligence engine encountered an issue while processing image.'
        }

def process_pdf_analysis(pdf_bytes: bytes, filename: str = "document.pdf", user_id=None) -> dict:
    """Validate and analyze PDF document input."""
    if not pdf_bytes or len(pdf_bytes) == 0:
        return {
            'success': False,
            'error': 'PDF document cannot be empty.'
        }
    try:
        result = analyze_pdf_document(pdf_bytes, filename=filename)
        if not result.get('success'):
            return result
        return persist_analysis(result, user_id=user_id, input_ref=f"PDF: {filename}")
    except Exception as e:
        return {
            'success': False,
            'error': 'Document intelligence engine encountered an issue while analyzing PDF.'
        }
