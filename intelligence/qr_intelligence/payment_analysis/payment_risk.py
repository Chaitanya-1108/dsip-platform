"""Payment Risk and Fraud Indicators Engine.
Analyzes parsed payment payloads for deceptive payee information, scam transaction notes,
and reverse-charge / debit authorization manipulation.
"""
import re
from typing import Dict, Any, List, Tuple
from intelligence.web_communication.indicators.threat_indicators import create_indicator

VPA_REGEX = re.compile(r'^[a-zA-Z0-9.\-_]{2,100}@[a-zA-Z]{2,50}$')

FRAUD_KEYWORDS = [
    'lottery', 'refund', 'cashback', 'prize', 'winner', 'bonus',
    'kyc', 'electricity', 'bill pending', 'gift', 'reward', 'blocked',
    'instant credit', 'crypto', 'support desk', 'official sbi', 'hdfc help'
]

def evaluate_payment_risk(payment_data: Dict[str, Any]) -> Tuple[int, List[Dict[str, Any]]]:
    """Evaluates payment data and returns a threat score delta and list of indicators."""
    pa = payment_data.get('payment_address') or ''
    pn = payment_data.get('payee') or ''
    tn = payment_data.get('transaction_note') or ''
    am = payment_data.get('amount')
    url = payment_data.get('url')

    indicators: List[Dict[str, Any]] = []
    risk_score = 0

    # 1. VPA Syntax & Integrity
    if not pa:
        risk_score += 40
        indicators.append(create_indicator(
            title="Missing Payee Virtual Address (VPA)",
            severity="HIGH",
            description="Payment QR code does not contain a recipient VPA.",
            source="payment_analysis"
        ))
    elif not VPA_REGEX.match(pa):
        risk_score += 35
        indicators.append(create_indicator(
            title="Malformed Payee Virtual Address",
            severity="HIGH",
            description=f"VPA '{pa}' has invalid characters or non-standard format.",
            source="payment_analysis"
        ))

    # 2. Deceptive Transaction Note / Lure
    note_lower = (tn or '').lower()
    matched_lures = [kw for kw in FRAUD_KEYWORDS if kw in note_lower]
    if matched_lures:
        risk_score += 35
        indicators.append(create_indicator(
            title="Scam Lure in Transaction Note",
            severity="CRITICAL" if any(k in ('lottery', 'prize', 'refund', 'blocked') for k in matched_lures) else "HIGH",
            description=f"Transaction note contains known scam trigger terms: {', '.join(matched_lures)}.",
            source="payment_analysis"
        ))

    # 3. Payee Impersonation vs Individual VPA
    pn_lower = (pn or '').lower()
    official_claims = ['official', 'support', 'bank', 'care', 'department', 'gov', 'utility', 'electricity']
    has_official_claim = any(c in pn_lower for c in official_claims)
    # Personal handles like ...@ybl, ...@okaxis with typical phone/name prefixes
    is_personal_vpa_structure = bool(re.match(r'^[a-zA-Z0-9]{6,25}@', pa))
    if has_official_claim and is_personal_vpa_structure and not any(k in pa.lower() for k in ['merchant', 'corp', 'bill']):
        risk_score += 30
        indicators.append(create_indicator(
            title="Suspected Enterprise / Bank Impersonation",
            severity="HIGH",
            description=f"Payee name '{pn}' claims institutional identity, but recipient VPA '{pa}' appears to be an individual account.",
            source="payment_analysis"
        ))

    # 4. Open-ended Amount (Receive Money Scam)
    # Attackers send QR saying "Scan to receive payment", but scanning a QR always DEBITS user's account
    if not am or am == '0' or am == '0.00':
        risk_score += 20
        indicators.append(create_indicator(
            title="Unspecified / Zero Amount (Debit Trap Alert)",
            severity="MEDIUM",
            description="QR does not fix an amount. Remember: scanning a UPI QR code will always PAY money from your account, never receive money.",
            source="payment_analysis"
        ))

    # 5. External Embedded URL
    if url:
        risk_score += 15
        indicators.append(create_indicator(
            title="Payment QR Contains External Web Hook",
            severity="MEDIUM",
            description=f"QR contains auxiliary redirect URL: {url}.",
            source="payment_analysis"
        ))

    return min(100, risk_score), indicators
