"""Unit Tests for QR and UPI Payment Intelligence.
"""
import pytest
from intelligence.qr_intelligence.decoding.content_classifier import classify_qr_content
from intelligence.qr_intelligence.payment_analysis.payment_parser import parse_upi_payload
from intelligence.qr_intelligence.payment_analysis.payment_risk import evaluate_payment_risk
from intelligence.qr_intelligence.threat_analysis.qr_threat_analyzer import analyze_single_qr

def test_qr_content_classifier():
    assert classify_qr_content("https://example.com/login") == "URL"
    assert classify_qr_content("upi://pay?pa=merchant@upi&pn=Store") == "PAYMENT"
    assert classify_qr_content("WIFI:S:MyHome;T:WPA;P:secret;;") == "WIFI"
    assert classify_qr_content("BEGIN:VCARD\nFN:John Doe\nEND:VCARD") == "CONTACT"
    assert classify_qr_content("Just a plain text message") == "TEXT"

def test_upi_payload_parsing():
    raw = "upi://pay?pa=support@hdfcbank&pn=HDFC+Bank&am=500.00&cu=INR&tn=Invoice+992"
    parsed = parse_upi_payload(raw)
    assert parsed['payment_address'] == 'support@hdfcbank'
    assert parsed['payee'] == 'HDFC Bank'
    assert parsed['amount'] == '500.00'
    assert parsed['currency'] == 'INR'
    assert parsed['transaction_note'] == 'Invoice 992'

def test_fraudulent_upi_payment_indicators():
    # Personal VPA disguised as official lottery refund with 0 amount
    raw = "upi://pay?pa=scammer994@ybl&pn=Official+SBI+Lottery&am=0&tn=Claim+your+lottery+prize+money"
    parsed = parse_upi_payload(raw)
    score, indicators = evaluate_payment_risk(parsed)

    assert score >= 75
    assert any('Impersonation' in ind['title'] for ind in indicators)
    assert any('Scam Lure' in ind['title'] for ind in indicators)
    assert any('Zero Amount' in ind['title'] for ind in indicators)
