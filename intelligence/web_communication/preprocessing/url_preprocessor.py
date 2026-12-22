"""URL Preprocessing Module for Web Intelligence.
Handles URL normalization, validation, and component extraction.
"""
import re
from urllib.parse import urlparse, unquote

SHORTENER_DOMAINS = {
    'bit.ly', 'tinyurl.com', 'goo.gl', 'ow.ly', 't.co', 'is.gd',
    'buff.ly', 'adf.ly', 'bit.do', 'cutt.ly', 'rebrand.ly', 'rb.gy'
}

SUSPICIOUS_TLDS = {
    'top', 'xyz', 'tk', 'ml', 'ga', 'cf', 'gq', 'fit', 'buzz', 'work',
    'click', 'link', 'country', 'stream', 'download', 'racing', 'loan'
}

SUSPICIOUS_KEYWORDS = [
    'login', 'verify', 'account', 'banking', 'secure', 'update', 'confirm',
    'password', 'wallet', 'bonus', 'claim', 'free', 'gift', 'authenticate',
    'security', 'signin', 'support', 'billing', 'invoice', 'appleid', 'paypal',
    'recover', 'validation', 'alert', 'notification', 'suspended'
]

IP_PATTERN = re.compile(r'^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)(?::\d+)?$')

def normalize_url(raw_url: str) -> str:
    """Normalize raw URL string, ensure protocol, unquote characters."""
    if not raw_url:
        return ""
    url = raw_url.strip()
    if not re.match(r'^[a-zA-Z]+://', url):
        # Default to http:// for feature extraction if protocol is missing
        url = 'http://' + url
    return unquote(url)

def parse_url_components(raw_url: str) -> dict:
    """Extract standard URL components."""
    normalized = normalize_url(raw_url)
    try:
        parsed = urlparse(normalized)
        netloc = parsed.netloc.lower()
        # Strip port if any for domain calculations
        domain_without_port = netloc.split(':')[0] if ':' in netloc else netloc
        
        return {
            'original': raw_url,
            'normalized': normalized,
            'scheme': parsed.scheme.lower(),
            'netloc': netloc,
            'domain': domain_without_port,
            'path': parsed.path,
            'query': parsed.query,
            'fragment': parsed.fragment,
            'port': parsed.port,
            'valid': bool(netloc)
        }
    except Exception:
        return {
            'original': raw_url,
            'normalized': normalized,
            'scheme': '',
            'netloc': '',
            'domain': '',
            'path': '',
            'query': '',
            'fragment': '',
            'port': None,
            'valid': False
        }
