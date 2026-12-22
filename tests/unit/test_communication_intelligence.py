"""Unit Tests for Communication Threat Intelligence.
"""
import pytest
from intelligence.web_communication.detection.message_detector import analyze_message
from intelligence.web_communication.preprocessing.text_preprocessor import extract_urls_from_text

def test_safe_message():
    text = "Good morning team, let us review the project deliverables at 2 PM."
    res = analyze_message(text)
    assert res['success'] is True
    assert res['classification'] == 'SAFE'
    assert res['risk_level'] == 'LOW'
    assert res['threat_score'] <= 25

def test_urgent_credential_harvesting_message():
    text = "URGENT: Your account is blocked. Immediately click http://192.168.1.1/login to enter your OTP code."
    res = analyze_message(text)
    assert res['success'] is True
    assert res['threat_score'] >= 75
    assert res['risk_level'] in ('HIGH', 'CRITICAL')
    assert len(res['extracted_content']['urls']) == 1
    # Check that urgency and credential indicators were registered
    assert any('Urgency' in ind['title'] for ind in res['indicators'])
    assert any('OTP' in ind['title'] or 'Credential' in ind['title'] for ind in res['indicators'])

def test_url_extraction_from_message():
    text = "Visit https://google.com and also check http://test.xyz/page for details."
    urls = extract_urls_from_text(text)
    assert len(urls) == 2
    assert "https://google.com" in urls
    assert "http://test.xyz/page" in urls
