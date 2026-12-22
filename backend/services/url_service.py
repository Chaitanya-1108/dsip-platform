"""URL Intelligence Service Adapter.
"""
from intelligence.web_communication.detection.url_detector import analyze_url
from backend.utils.id_generator import persist_analysis

def process_url_analysis(raw_url: str, user_id=None) -> dict:
    """Validate, invoke URL detector, persist result, and return common response."""
    if not raw_url or not raw_url.strip():
        return {
            'success': False,
            'error': 'A valid URL must be provided for threat analysis.'
        }
    try:
        result = analyze_url(raw_url.strip())
        return persist_analysis(result, user_id=user_id, input_ref=raw_url.strip())
    except Exception as e:
        return {
            'success': False,
            'error': 'URL intelligence engine encountered an issue while processing request.'
        }
