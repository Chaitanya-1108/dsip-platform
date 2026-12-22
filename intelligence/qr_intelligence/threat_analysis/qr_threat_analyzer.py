"""QR Threat Intelligence Orchestrator.
Combines QR detection, content classification, payment risk analysis,
and URL intelligence integration for complete QR safety assessments.
"""
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional

from intelligence.qr_intelligence.detection.qr_detector import decode_qr_codes
from intelligence.qr_intelligence.decoding.content_classifier import classify_qr_content
from intelligence.qr_intelligence.payment_analysis.payment_parser import parse_upi_payload
from intelligence.qr_intelligence.payment_analysis.payment_risk import evaluate_payment_risk
from intelligence.web_communication.detection.url_detector import (
    analyze_url, calculate_threat_level
)
from intelligence.web_communication.indicators.threat_indicators import create_indicator

def analyze_single_qr(payload: str, points: Optional[List] = None) -> Dict[str, Any]:
    """Analyzes a single decoded QR payload and returns specialized intelligence."""
    content_type = classify_qr_content(payload)
    indicators: List[Dict[str, Any]] = []
    threat_score = 0
    classification = "SAFE"
    extra_details = {}

    if content_type == "URL":
        # Direct integration with URL Intelligence engine
        url_res = analyze_url(payload)
        threat_score = url_res.get('threat_score', 0)
        classification = url_res.get('classification', 'SAFE')
        indicators.extend(url_res.get('indicators', []))
        extra_details['url_analysis'] = url_res

    elif content_type == "PAYMENT":
        # UPI / Payment risk evaluation
        parsed_payment = parse_upi_payload(payload)
        pay_score, pay_indicators = evaluate_payment_risk(parsed_payment)
        threat_score = pay_score
        indicators.extend(pay_indicators)
        extra_details['payment'] = parsed_payment

        # If payment URI includes a URL, analyze that as well
        if parsed_payment.get('url'):
            url_res = analyze_url(parsed_payment['url'])
            if url_res.get('threat_score', 0) > threat_score:
                threat_score = max(threat_score, url_res.get('threat_score', 0))
            indicators.extend(url_res.get('indicators', []))

        if threat_score <= 25:
            classification = "LEGITIMATE_PAYMENT"
        elif threat_score <= 50:
            classification = "SUSPICIOUS_PAYMENT"
        else:
            classification = "FRAUDULENT_PAYMENT"

    elif content_type == "WIFI":
        indicators.append(create_indicator(
            title="WiFi Auto-Configuration QR",
            severity="LOW",
            description="Payload configures wireless network connection parameters.",
            source="qr_intelligence"
        ))
        threat_score = 10
        classification = "SAFE"

    elif content_type == "CONTACT":
        indicators.append(create_indicator(
            title="Digital Contact / vCard Payload",
            severity="LOW",
            description="Payload contains digital contact card details.",
            source="qr_intelligence"
        ))
        threat_score = 5
        classification = "SAFE"

    else:
        # Plain text
        if len(payload) > 300:
            threat_score = 15
            indicators.append(create_indicator(
                title="Unusually Long Text Payload",
                severity="LOW",
                description=f"Decoded text contains {len(payload)} characters.",
                source="qr_intelligence"
            ))
        classification = "SAFE"

    risk_level = calculate_threat_level(threat_score)

    return {
        "content_type": content_type,
        "decoded_content": payload,
        "points": points or [],
        "classification": classification,
        "risk_level": risk_level,
        "threat_score": threat_score,
        "indicators": indicators,
        "details": extra_details
    }

def analyze_qr_image(image_input) -> Dict[str, Any]:
    """Complete QR analysis pipeline on image input (file path, bytes, or ndarray)."""
    detected_qrs = decode_qr_codes(image_input)

    if not detected_qrs:
        return {
            "success": True,
            "analysis_type": "qr",
            "qr_detected": False,
            "qr_count": 0,
            "classification": "NO_QR_DETECTED",
            "risk_level": "LOW",
            "threat_score": 0,
            "confidence": 95.0,
            "indicators": [
                create_indicator(
                    title="No QR Code Found",
                    severity="LOW",
                    description="The image was scanned but no valid QR patterns were recognized.",
                    source="qr_intelligence"
                )
            ],
            "qr_codes": [],
            "recommended_action": "Ensure the QR code is clearly visible, well-lit, and in focus.",
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

    # Process all detected QR codes
    analyzed_codes = []
    aggregated_indicators = []
    max_score = 0

    for item in detected_qrs:
        res = analyze_single_qr(item['payload'], item.get('points'))
        analyzed_codes.append(res)
        aggregated_indicators.extend(res['indicators'])
        if res['threat_score'] > max_score:
            max_score = res['threat_score']

    # Multi-QR escalation: if multiple QR codes are found with suspicious patterns
    if len(analyzed_codes) > 1:
        aggregated_indicators.insert(0, create_indicator(
            title=f"Multiple QR Codes Detected ({len(analyzed_codes)})",
            severity="MEDIUM" if max_score > 30 else "LOW",
            description=f"Image contains {len(analyzed_codes)} distinct QR codes.",
            source="qr_intelligence"
        ))

    overall_risk = calculate_threat_level(max_score)
    primary_code = analyzed_codes[0]

    return {
        "success": True,
        "analysis_type": "qr",
        "qr_detected": True,
        "qr_count": len(analyzed_codes),
        "content_type": primary_code['content_type'] if len(analyzed_codes) == 1 else "MULTIPLE",
        "decoded_content": primary_code['decoded_content'] if len(analyzed_codes) == 1 else None,
        "classification": primary_code['classification'] if len(analyzed_codes) == 1 else ("HIGH_RISK_MULTI_QR" if max_score >= 60 else "MULTI_QR"),
        "risk_level": overall_risk,
        "threat_score": max_score,
        "confidence": 95.0,
        "indicators": aggregated_indicators,
        "qr_codes": analyzed_codes,
        "payment": primary_code.get('details', {}).get('payment') if primary_code['content_type'] == 'PAYMENT' else None,
        "url_analysis": primary_code.get('details', {}).get('url_analysis') if primary_code['content_type'] == 'URL' else None,
        "recommended_action": (
            "QR code appears safe to use." if overall_risk == "LOW"
            else "Review payment and destination details carefully before proceeding." if overall_risk == "MEDIUM"
            else "Do not scan or approve this QR. Severe fraud or phishing risk detected."
        ),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
