"""Unit Tests for Multimedia & Document Intelligence.
"""
import pytest
import io
from reportlab.pdfgen import canvas
from intelligence.multimedia_document.ocr.text_cleaner import clean_ocr_text
from intelligence.multimedia_document.pdf_analysis.pdf_analyzer import analyze_pdf_document

def test_ocr_text_cleaner():
    raw = "Visit  https : //secure-login.com/verify   for   account   update.\n\n\n\nCall +1-800-555-0199."
    cleaned = clean_ocr_text(raw)
    assert "https://secure-login.com/verify" in cleaned
    assert "Call +1-800-555-0199." in cleaned
    assert "\n\n\n\n" not in cleaned

def test_digital_pdf_analysis():
    buf = io.BytesIO()
    c = canvas.Canvas(buf)
    c.drawString(100, 700, "Official Report: All systems nominal.")
    c.drawString(100, 680, "Reference URL: https://google.com for more documentation.")
    c.showPage()
    c.save()
    buf.seek(0)

    res = analyze_pdf_document(buf.read(), filename="test_doc.pdf")
    assert res['success'] is True
    assert res['document_type'] == 'DIGITAL_PDF'
    assert res['total_pages'] == 1
    assert len(res['extracted_content']['page_urls']) == 1
    assert res['extracted_content']['page_urls'][0]['url'] == 'https://google.com'
