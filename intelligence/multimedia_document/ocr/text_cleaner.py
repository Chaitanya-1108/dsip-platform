"""OCR Text Cleaning Module.
Cleans raw OCR artifacts while strictly preserving URLs, phone numbers, and security keywords.
"""
import re

def clean_ocr_text(raw_text: str) -> str:
    """Cleans noisy OCR output while preserving URLs and key patterns."""
    if not raw_text:
        return ""

    # Replace weird unicode quotes or bullet points
    text = raw_text.replace('“', '"').replace('”', '"').replace('‘', "'").replace('’', "'")
    text = text.replace('•', ' ').replace('—', '-').replace('–', '-')

    # Fix common OCR URL breaks (e.g. "http : //" or "https ://")
    text = re.sub(r'https?\s*:\s*/\s*/', lambda m: 'https://' if 's' in m.group(0).lower() else 'http://', text, flags=re.IGNORECASE)

    # Normalize excessive linebreaks and whitespace
    text = re.sub(r'\r\n', '\n', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r'[ \t]{2,}', ' ', text)

    return text.strip()
