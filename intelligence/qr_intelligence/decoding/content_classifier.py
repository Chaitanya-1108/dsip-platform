"""QR Content Classifier Module.
Identifies the type of payload encoded in a QR code.
"""
import re
from urllib.parse import urlparse

UPI_SCHEME_PATTERN = re.compile(r'^upi://pay\?', re.IGNORECASE)
WIFI_PATTERN = re.compile(r'^WIFI:S:', re.IGNORECASE)
VCARD_PATTERN = re.compile(r'^(?:BEGIN:VCARD|MECARD:)', re.IGNORECASE)
URL_SCHEME_PATTERN = re.compile(r'^(?:https?|ftp)://', re.IGNORECASE)
DOMAIN_PATTERN = re.compile(r'^[a-zA-Z0-9-]+\.(?:com|org|net|xyz|top|io|in|co|gov|edu)[/\w.-]*$', re.IGNORECASE)

def classify_qr_content(raw_data: str) -> str:
    """Classifies QR payload into: PAYMENT, URL, WIFI, CONTACT, or TEXT."""
    if not raw_data or not raw_data.strip():
        return "EMPTY"
    data = raw_data.strip()

    if UPI_SCHEME_PATTERN.match(data) or 'pa=' in data and 'pn=' in data:
        return "PAYMENT"
    if WIFI_PATTERN.match(data):
        return "WIFI"
    if VCARD_PATTERN.match(data):
        return "CONTACT"
    if URL_SCHEME_PATTERN.match(data) or DOMAIN_PATTERN.match(data):
        return "URL"
    return "TEXT"
