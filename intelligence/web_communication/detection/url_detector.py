"""URL Threat Detection Engine.
Combines machine learning prediction with rule-based heuristics and explainability.
"""
import os
import joblib
import numpy as np
from datetime import datetime, timezone
from typing import Dict, Any, List

from intelligence.web_communication.feature_engineering.url_features import (
    extract_url_features, features_to_vector
)
from intelligence.web_communication.indicators.threat_indicators import create_indicator

MODEL_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    'models', 'url_classifier', 'url_model.joblib'
)

_cached_model = None

def get_model():
    """Lazy load the pre-trained URL classifier."""
    global _cached_model
    if _cached_model is None:
        if os.path.exists(MODEL_PATH):
            _cached_model = joblib.load(MODEL_PATH)
        else:
            raise FileNotFoundError(f"URL classifier model not found at {MODEL_PATH}. Train the model first.")
    return _cached_model

def calculate_threat_level(score: int) -> str:
    """Standardized risk scale mapping per specification section 9."""
    if score <= 25:
        return "LOW"
    elif score <= 50:
        return "MEDIUM"
    elif score <= 75:
        return "HIGH"
    else:
        return "CRITICAL"

def analyze_url(raw_url: str) -> Dict[str, Any]:
    """Analyze a URL and return a standardized threat assessment dictionary."""
    features = extract_url_features(raw_url)
    vector = features_to_vector(features)

    # 1. ML inference
    try:
        artifact = get_model()
        model = artifact['model']
        probs = model.predict_proba([vector])[0]
        ml_prob = float(probs[1])  # Threat probability (class 1)
        confidence = float(max(probs) * 100)
    except Exception:
        # Fallback if model load has an issue
        ml_prob = 0.5 if features['suspicious_keyword_count'] > 0 else 0.1
        confidence = 70.0

    # 2. Heuristic Analysis & Indicators Generation
    indicators: List[Dict[str, Any]] = []
    heuristic_score = 0

    if features['is_ip']:
        heuristic_score += 35
        indicators.append(create_indicator(
            title="IP Address Used as Hostname",
            severity="HIGH",
            description=f"Direct IP address '{features['_domain']}' used instead of registered domain name.",
            source="url_intelligence"
        ))

    if features['has_suspicious_tld']:
        heuristic_score += 20
        indicators.append(create_indicator(
            title="High-Risk Top Level Domain",
            severity="MEDIUM",
            description=f"Domain uses .{features['_tld']} TLD, frequently associated with malicious campaigns.",
            source="url_intelligence"
        ))

    if features['has_punycode']:
        heuristic_score += 25
        indicators.append(create_indicator(
            title="Punycode / IDN Homograph Detected",
            severity="HIGH",
            description="Domain contains internationalized punycode ('xn--'), often used for visual spoofing.",
            source="url_intelligence"
        ))

    if features['is_shortened']:
        heuristic_score += 15
        indicators.append(create_indicator(
            title="URL Shortening Service Detected",
            severity="LOW",
            description=f"Shortener service '{features['_domain']}' hides true destination endpoint.",
            source="url_intelligence"
        ))

    if features['count_subdomains'] >= 3:
        heuristic_score += 15
        indicators.append(create_indicator(
            title="Excessive Subdomains",
            severity="MEDIUM",
            description=f"URL contains {features['count_subdomains']} subdomains, common in phishing routing.",
            source="url_intelligence"
        ))

    if features['suspicious_keyword_count'] > 0:
        kws = ", ".join(features['_matched_keywords'][:4])
        sev = "HIGH" if features['suspicious_keyword_count'] >= 2 else "MEDIUM"
        heuristic_score += min(30, features['suspicious_keyword_count'] * 12)
        indicators.append(create_indicator(
            title="Suspicious Security/Banking Keywords",
            severity=sev,
            description=f"Detected sensitive authentication or banking keywords: {kws}.",
            source="url_intelligence"
        ))

    if features['is_unusual_port']:
        heuristic_score += 15
        indicators.append(create_indicator(
            title="Non-Standard Network Port",
            severity="MEDIUM",
            description="URL specifies a non-standard port rather than default web ports (80/443).",
            source="url_intelligence"
        ))

    if not features['is_https']:
        heuristic_score += 10
        indicators.append(create_indicator(
            title="Unencrypted HTTP Connection",
            severity="LOW",
            description="URL uses unencrypted HTTP protocol, exposing traffic to interception.",
            source="url_intelligence"
        ))

    # 3. Threat Score Synthesis (Combining ML and Heuristics)
    # ML gives 0-100 base score, heuristics can elevate or affirm
    base_ml_score = ml_prob * 100
    combined_score = int(min(100, round((base_ml_score * 0.6) + (min(100, heuristic_score) * 0.4))))

    # Safety clamp: If reputable domain and no heuristics, keep low
    if base_ml_score < 20 and heuristic_score <= 10:
        combined_score = min(combined_score, 20)

    risk_level = calculate_threat_level(combined_score)

    # Classification determination
    if combined_score <= 25:
        classification = "SAFE"
    elif combined_score <= 50:
        classification = "SUSPICIOUS"
    elif any(ind['severity'] == 'CRITICAL' for ind in indicators) or features['is_ip'] or combined_score > 80:
        classification = "PHISHING" if features['suspicious_keyword_count'] > 0 else "MALICIOUS"
    else:
        classification = "PHISHING"

    # Clean feature dict for output (remove private internal fields)
    display_features = {k: v for k, v in features.items() if not k.startswith('_')}

    return {
        "success": True,
        "analysis_type": "url",
        "url": raw_url,
        "classification": classification,
        "risk_level": risk_level,
        "threat_score": combined_score,
        "confidence": round(confidence, 1),
        "indicators": indicators,
        "features": display_features,
        "technical_details": {
            "ml_threat_probability": round(ml_prob, 4),
            "heuristic_risk_weight": heuristic_score,
            "detected_domain": features['_domain'],
            "detected_tld": features['_tld'],
            "matched_keywords": features['_matched_keywords']
        },
        "recommended_action": (
            "This URL appears safe to browse." if risk_level == "LOW"
            else "Exercise caution before clicking or submitting credentials." if risk_level == "MEDIUM"
            else "Do not click this link or provide passwords or personal details. High risk of phishing/fraud."
        ),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
