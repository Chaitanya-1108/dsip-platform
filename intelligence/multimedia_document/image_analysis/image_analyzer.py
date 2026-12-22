"""Multimedia and Screenshot Threat Analysis Engine.
Integrates OCR text extraction, QR code detection, and cross-engine communication/URL intelligence.
"""
import os
from datetime import datetime, timezone
from typing import Dict, Any, List

from intelligence.multimedia_document.ocr.ocr_engine import extract_text_from_image
from intelligence.multimedia_document.ocr.text_cleaner import clean_ocr_text
from intelligence.qr_intelligence.threat_analysis.qr_threat_analyzer import analyze_qr_image
from intelligence.web_communication.detection.message_detector import analyze_message
from intelligence.web_communication.detection.url_detector import calculate_threat_level
from intelligence.web_communication.indicators.threat_indicators import create_indicator

def analyze_image_file(image_input, filename: str = "uploaded_image.png") -> Dict[str, Any]:
    """Complete image threat intelligence pipeline."""
    # 1. QR Code Analysis on Image
    qr_result = analyze_qr_image(image_input)

    # 2. OCR Text Extraction
    raw_ocr = extract_text_from_image(image_input)
    cleaned_ocr = clean_ocr_text(raw_ocr)

    indicators: List[Dict[str, Any]] = []
    detected_types = []
    extracted_urls = []
    text_analysis = None

    # 3. Analyze Extracted OCR Text through Communication Intelligence
    text_score = 0
    if cleaned_ocr:
        detected_types.append("text")
        text_analysis = analyze_message(cleaned_ocr)
        text_score = text_analysis.get('threat_score', 0)
        extracted_urls = text_analysis.get('extracted_content', {}).get('urls', [])

        for ind in text_analysis.get('indicators', []):
            indicators.append(create_indicator(
                title=f"OCR Text: {ind['title']}",
                severity=ind['severity'],
                description=ind['description'],
                source="multimedia_intelligence"
            ))

    # 4. Integrate QR Intelligence Results
    qr_score = 0
    if qr_result.get('qr_detected'):
        detected_types.append("qr_code")
        qr_score = qr_result.get('threat_score', 0)
        for ind in qr_result.get('indicators', []):
            indicators.append(create_indicator(
                title=f"Embedded QR: {ind['title']}",
                severity=ind['severity'],
                description=ind['description'],
                source="qr_intelligence"
            ))

    if extracted_urls:
        detected_types.append("url")

    # 5. Combined Threat Scoring
    combined_score = max(text_score, qr_score)
    # If both suspicious text and high-risk QR/URL are co-located in the image, elevate threat
    if text_score >= 35 and qr_score >= 40:
        combined_score = min(100, combined_score + 15)

    risk_level = calculate_threat_level(combined_score)

    # Classification
    if combined_score <= 25:
        classification = "SAFE"
    elif combined_score <= 50:
        classification = "SUSPICIOUS"
    elif qr_result.get('classification') in ("PHISHING", "FRAUDULENT_PAYMENT"):
        classification = qr_result['classification']
    elif text_analysis and text_analysis.get('classification') in ("PHISHING", "SCAM"):
        classification = text_analysis['classification']
    elif combined_score >= 76:
        classification = "HIGH_RISK_CONTENT"
    else:
        classification = "SUSPICIOUS"

    confidence = 92.0 if (cleaned_ocr or qr_result.get('qr_detected')) else 80.0

    return {
        "success": True,
        "analysis_type": "image",
        "file_name": filename,
        "classification": classification,
        "risk_level": risk_level,
        "threat_score": combined_score,
        "confidence": confidence,
        "detected_content": detected_types,
        "ocr_text": cleaned_ocr,
        "extracted_urls": extracted_urls,
        "qr_codes": qr_result.get('qr_codes', []),
        "qr_summary": {
            "detected": qr_result.get('qr_detected', False),
            "count": qr_result.get('qr_count', 0),
            "classification": qr_result.get('classification')
        },
        "indicators": indicators,
        "text_analysis": text_analysis,
        "recommended_action": (
            "No harmful patterns or unauthorized requests detected in image." if risk_level == "LOW"
            else "Caution advised. Verify content validity and avoid unverified contact." if risk_level == "MEDIUM"
            else "High risk screenshot/image. Do not scan embedded QR codes, click links, or provide information."
        ),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
