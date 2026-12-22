"""Unit Tests for Web and URL Threat Intelligence.
"""
import pytest
from intelligence.web_communication.feature_engineering.url_features import (
    extract_url_features, features_to_vector
)
from intelligence.web_communication.detection.url_detector import analyze_url

def test_benign_url_analysis():
    url = "https://wikipedia.org/wiki/Computer_security"
    res = analyze_url(url)
    assert res['success'] is True
    assert res['classification'] in ('SAFE', 'LOW')
    assert res['threat_score'] <= 25
    assert res['risk_level'] == 'LOW'

def test_ip_based_phishing_url():
    url = "http://192.168.1.50/login-verify-paypal.com/update"
    res = analyze_url(url)
    assert res['success'] is True
    assert res['threat_score'] >= 70
    assert res['risk_level'] in ('HIGH', 'CRITICAL')
    # Must contain IP indicator
    assert any('IP' in ind['title'] for ind in res['indicators'])

def test_feature_extraction_accuracy():
    url = "http://secure.bank.login.phish-target.xyz/auth?user=test"
    feat = extract_url_features(url)
    assert feat['count_dots'] >= 3
    assert feat['has_suspicious_tld'] == 1
    assert feat['suspicious_keyword_count'] >= 2
    assert feat['is_https'] == 0

    vector = features_to_vector(feat)
    assert len(vector) == 22
