"""Communication & Message Threat Intelligence Engine.
Analyzes SMS, Email, and chat messages for phishing, scam lures, and social engineering.
Integrates directly with URL Threat Intelligence for all extracted hyperlinks.
"""
import re
from datetime import datetime, timezone
from typing import Dict, Any, List

from intelligence.web_communication.preprocessing.text_preprocessor import (
    clean_text, extract_urls_from_text, extract_phones_and_emails,
    URGENCY_PATTERNS, FINANCIAL_PATTERNS, CREDENTIAL_PATTERNS
)
from intelligence.web_communication.indicators.threat_indicators import create_indicator
from intelligence.web_communication.detection.url_detector import analyze_url, calculate_threat_level

def scan_regex_patterns(text: str, pattern_list: List[str]) -> List[str]:
    """Find all regex pattern matches in text."""
    matches = []
    for pat in pattern_list:
        found = re.findall(pat, text, re.IGNORECASE)
        if found:
            for item in found:
                if isinstance(item, str) and item.strip():
                    matches.append(item.strip())
    return list(set(matches))

def analyze_message(raw_message: str) -> Dict[str, Any]:
    """Analyze communication message and return comprehensive threat assessment."""
    cleaned = clean_text(raw_message)
    if not cleaned:
        return {
            "success": False,
            "error": "Empty or invalid message content provided."
        }

    # 1. Feature & Pattern Extraction
    urgency_matches = scan_regex_patterns(cleaned, URGENCY_PATTERNS)
    financial_matches = scan_regex_patterns(cleaned, FINANCIAL_PATTERNS)
    credential_matches = scan_regex_patterns(cleaned, CREDENTIAL_PATTERNS)
    extracted_contacts = extract_phones_and_emails(cleaned)
    raw_urls = extract_urls_from_text(cleaned)

    # 2. Indicators & NLP Threat Scoring
    indicators: List[Dict[str, Any]] = []
    nlp_risk_score = 0

    if urgency_matches:
        nlp_risk_score += min(35, len(urgency_matches) * 15)
        indicators.append(create_indicator(
            title="Urgency / Coercion Tactics Detected",
            severity="HIGH" if len(urgency_matches) >= 2 else "MEDIUM",
            description=f"Message uses artificial urgency to induce hasty action: {', '.join(urgency_matches[:3])}.",
            source="communication_intelligence"
        ))

    if financial_matches:
        nlp_risk_score += min(30, len(financial_matches) * 12)
        indicators.append(create_indicator(
            title="Financial Incentive / Prize Lure",
            severity="MEDIUM",
            description=f"Message references monetary rewards, prizes, or unexpected funds: {', '.join(financial_matches[:3])}.",
            source="communication_intelligence"
        ))

    if credential_matches:
        nlp_risk_score += min(45, len(credential_matches) * 20)
        indicators.append(create_indicator(
            title="Credential / OTP Harvesting Request",
            severity="CRITICAL" if any('otp' in m.lower() or 'password' in m.lower() for m in credential_matches) else "HIGH",
            description=f"Message requests sensitive verification or security codes: {', '.join(credential_matches[:3])}.",
            source="communication_intelligence"
        ))

    # 3. Cross-Module URL Integration
    url_results = []
    max_url_threat_score = 0
    for u in raw_urls:
        u_analysis = analyze_url(u)
        url_results.append(u_analysis)
        if u_analysis.get('threat_score', 0) > max_url_threat_score:
            max_url_threat_score = u_analysis.get('threat_score', 0)
        # Import indicators from high-risk URLs into message indicators
        if u_analysis.get('threat_score', 0) >= 50:
            for ind in u_analysis.get('indicators', []):
                indicators.append(create_indicator(
                    title=f"Embedded Link Alert: {ind['title']}",
                    severity=ind['severity'],
                    description=f"From extracted URL '{u}': {ind['description']}",
                    source="url_intelligence"
                ))

    # 4. Combined Threat Scoring
    if raw_urls:
        weighted = int(round((nlp_risk_score * 0.5) + (max_url_threat_score * 0.5)))
        combined_score = max(nlp_risk_score, weighted)
        # If credential/OTP manipulation combined with any external link
        if credential_matches and (max_url_threat_score >= 30 or nlp_risk_score >= 40):
            combined_score = max(combined_score, 76)
    else:
        combined_score = int(min(100, nlp_risk_score))

    risk_level = calculate_threat_level(combined_score)

    # Classification
    if combined_score <= 25:
        classification = "SAFE"
    elif combined_score <= 50:
        classification = "SUSPICIOUS"
    elif credential_matches or any(ind['severity'] in ('HIGH', 'CRITICAL') for ind in indicators):
        classification = "PHISHING"
    elif financial_matches and urgency_matches:
        classification = "SCAM"
    else:
        classification = "SUSPICIOUS"

    # Confidence metric
    confidence = round(min(98.0, 70.0 + (len(indicators) * 6.0)), 1)

    return {
        "success": True,
        "analysis_type": "message",
        "message": raw_message,
        "classification": classification,
        "risk_level": risk_level,
        "threat_score": combined_score,
        "confidence": confidence,
        "indicators": indicators,
        "extracted_content": {
            "urls": raw_urls,
            "emails": extracted_contacts['emails'],
            "phones": extracted_contacts['phones']
        },
        "url_analyses": url_results,
        "suspicious_patterns": {
            "urgency": urgency_matches,
            "financial": financial_matches,
            "credential_requests": credential_matches
        },
        "technical_details": {
            "nlp_score": nlp_risk_score,
            "max_url_score": max_url_threat_score,
            "url_count": len(raw_urls)
        },
        "recommended_action": (
            "Message appears legitimate and safe." if risk_level == "LOW"
            else "Caution advised. Verify sender identity through official channels." if risk_level == "MEDIUM"
            else "Do not click links or share OTPs/passwords. Likely fraudulent communication."
        ),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
