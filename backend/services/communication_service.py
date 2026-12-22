"""Communication Intelligence Service Adapter.
"""
from intelligence.web_communication.detection.message_detector import analyze_message
from backend.utils.id_generator import persist_analysis

def process_message_analysis(raw_message: str, user_id=None) -> dict:
    """Validate, invoke message detector, persist result, and return common response."""
    if not raw_message or not raw_message.strip():
        return {
            'success': False,
            'error': 'Message content cannot be empty.'
        }
    try:
        result = analyze_message(raw_message.strip())
        if not result.get('success'):
            return result
        return persist_analysis(result, user_id=user_id, input_ref=raw_message.strip()[:80])
    except Exception as e:
        return {
            'success': False,
            'error': 'Communication threat engine encountered an issue while processing request.'
        }
