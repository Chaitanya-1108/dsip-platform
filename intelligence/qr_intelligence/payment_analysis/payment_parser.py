"""UPI and Payment Payload Parsing Module.
"""
from urllib.parse import parse_qs, urlparse
from typing import Dict, Any, Optional

def parse_upi_payload(payload: str) -> Dict[str, Any]:
    """Parse UPI payment URI into structured dictionary."""
    data = payload.strip()
    # Normalize scheme
    if '?' in data:
        query_str = data.split('?', 1)[1]
    else:
        query_str = data

    params = parse_qs(query_str)
    
    def get_single(key: str) -> Optional[str]:
        val = params.get(key)
        return val[0].strip() if val else None

    pa = get_single('pa')  # Payee VPA
    pn = get_single('pn')  # Payee Name
    am = get_single('am')  # Amount
    cu = get_single('cu') or 'INR'  # Currency
    tn = get_single('tn')  # Transaction Note
    mc = get_single('mc')  # Merchant Code
    tr = get_single('tr')  # Transaction Ref
    url = get_single('url')  # Target URL

    return {
        'type': 'UPI',
        'raw_payload': payload,
        'payment_address': pa,
        'payee': pn,
        'amount': am,
        'currency': cu,
        'transaction_note': tn,
        'merchant_code': mc,
        'transaction_ref': tr,
        'url': url
    }
