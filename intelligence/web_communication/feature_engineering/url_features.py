"""URL and Domain Feature Extraction for Machine Learning & Heuristic Analysis.
"""
import math
import re
from typing import Dict, Any, List
from intelligence.web_communication.preprocessing.url_preprocessor import (
    parse_url_components, SHORTENER_DOMAINS, SUSPICIOUS_TLDS,
    SUSPICIOUS_KEYWORDS, IP_PATTERN
)

FEATURE_NAMES = [
    'length_url',
    'length_domain',
    'length_path',
    'count_dots',
    'count_hyphens',
    'count_underscores',
    'count_slashes',
    'count_question',
    'count_equal',
    'count_at',
    'count_percent',
    'count_digits',
    'count_letters',
    'count_subdomains',
    'is_ip',
    'is_shortened',
    'has_suspicious_tld',
    'suspicious_keyword_count',
    'is_unusual_port',
    'entropy',
    'is_https',
    'has_punycode'
]

def calculate_shannon_entropy(text: str) -> float:
    """Calculate Shannon entropy of a string."""
    if not text:
        return 0.0
    freq: Dict[str, int] = {}
    for char in text:
        freq[char] = freq.get(char, 0) + 1
    entropy = 0.0
    length = len(text)
    for count in freq.values():
        p = count / length
        entropy -= p * math.log2(p)
    return round(entropy, 4)

def extract_url_features(raw_url: str) -> Dict[str, Any]:
    """Extract full dictionary of numerical and categorical features from raw URL."""
    components = parse_url_components(raw_url)
    norm = components['normalized']
    domain = components['domain']
    path = components['path']
    scheme = components['scheme']
    port = components['port']

    # Domain breakdown
    domain_parts = domain.split('.')
    tld = domain_parts[-1] if len(domain_parts) > 1 else ''
    num_subdomains = max(0, len(domain_parts) - 2)

    # IP detection
    is_ip = 1 if IP_PATTERN.match(domain) else 0

    # Shortener detection
    is_shortened = 1 if domain in SHORTENER_DOMAINS else 0

    # Suspicious TLD
    has_suspicious_tld = 1 if tld in SUSPICIOUS_TLDS else 0

    # Punycode / IDN
    has_punycode = 1 if 'xn--' in domain else 0

    # Suspicious keywords match count
    lower_norm = norm.lower()
    keyword_matches = [kw for kw in SUSPICIOUS_KEYWORDS if kw in lower_norm]
    suspicious_keyword_count = len(keyword_matches)

    # Unusual port
    is_unusual_port = 0
    if port and port not in (80, 443, 8080):
        is_unusual_port = 1

    features = {
        'length_url': len(norm),
        'length_domain': len(domain),
        'length_path': len(path),
        'count_dots': norm.count('.'),
        'count_hyphens': norm.count('-'),
        'count_underscores': norm.count('_'),
        'count_slashes': norm.count('/'),
        'count_question': norm.count('?'),
        'count_equal': norm.count('='),
        'count_at': norm.count('@'),
        'count_percent': norm.count('%'),
        'count_digits': sum(c.isdigit() for c in norm),
        'count_letters': sum(c.isalpha() for c in norm),
        'count_subdomains': num_subdomains,
        'is_ip': is_ip,
        'is_shortened': is_shortened,
        'has_suspicious_tld': has_suspicious_tld,
        'suspicious_keyword_count': suspicious_keyword_count,
        'is_unusual_port': is_unusual_port,
        'entropy': calculate_shannon_entropy(norm),
        'is_https': 1 if scheme == 'https' else 0,
        'has_punycode': has_punycode,
        # Metadata helper fields
        '_tld': tld,
        '_matched_keywords': keyword_matches,
        '_domain': domain,
        '_scheme': scheme
    }
    return features

def features_to_vector(features: Dict[str, Any]) -> List[float]:
    """Convert features dictionary to ordered numerical vector for ML model input."""
    return [float(features[name]) for name in FEATURE_NAMES]
