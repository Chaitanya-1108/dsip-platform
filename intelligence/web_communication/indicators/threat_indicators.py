"""Threat Indicator Definitions and Formatting.
Provides standardized human-readable threat indicators across all intelligence modules.
"""
from typing import Dict, Any

def create_indicator(title: str, severity: str, description: str, source: str) -> Dict[str, Any]:
    """Build a standardized indicator object adhering to specification section 65."""
    valid_severities = {'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'}
    sev = severity.upper() if severity.upper() in valid_severities else 'MEDIUM'
    return {
        'title': title,
        'severity': sev,
        'description': description,
        'source': source
    }
