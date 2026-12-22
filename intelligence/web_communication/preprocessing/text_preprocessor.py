"""Text Preprocessing and Pattern Matching for Communication Threat Intelligence.
"""
import re
from typing import List, Dict, Any

URL_REGEX = re.compile(
    r'(?:(?:https?://|www\.)[^\s<>"]+|(?:\b[a-zA-Z0-9-]+\.(?:com|org|net|xyz|top|info|co|in|gov|io|edu|me|online|live)\b[^\s<>"]*))',
    re.IGNORECASE
)

PHONE_REGEX = re.compile(r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}')
EMAIL_REGEX = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b')

URGENCY_PATTERNS = [
    r'\b(?:immediately|urgent|right now|within \d+ (?:hours?|minutes?|days?)|act now|hurry)\b',
    r'\b(?:account (?:will be |is )(?:blocked|suspended|deactivated|closed|frozen))\b',
    r'\b(?:action required|last chance|final notice|immediate response)\b'
]

FINANCIAL_PATTERNS = [
    r'\b(?:won|winner|claim|congratulations|cashback|prize|lottery|jackpot|reward)\b',
    r'\b(?:credited|refund(?:ed)?|bonus|free gift|deposited|crypto payout)\b',
    r'(?:\$|₹|€|£)\s?\d+(?:,\d+)*(?:\.\d+)?'
]

CREDENTIAL_PATTERNS = [
    r'\b(?:otp|one-time password|pin|security code|verification code)\b',
    r'\b(?:verify your account|update (?:kyc|pan|details|profile|billing))\b',
    r'\b(?:enter (?:password|credentials|login details))\b',
    r'\b(?:click here to (?:verify|unblock|restore|claim))\b'
]

def clean_text(raw_text: str) -> str:
    """Normalize whitespace and strip unprintable characters while keeping symbols intact."""
    if not raw_text:
        return ""
    cleaned = re.sub(r'[\r\n\t]+', ' ', raw_text)
    cleaned = re.sub(r'\s{2,}', ' ', cleaned).strip()
    return cleaned

def extract_urls_from_text(text: str) -> List[str]:
    """Extract distinct URLs from message body."""
    if not text:
        return []
    matches = URL_REGEX.findall(text)
    unique_urls = []
    for m in matches:
        m_clean = m.rstrip('.,;!?:)')
        if m_clean and m_clean not in unique_urls:
            unique_urls.append(m_clean)
    return unique_urls

def extract_phones_and_emails(text: str) -> Dict[str, List[str]]:
    """Extract phone numbers and email addresses."""
    phones = PHONE_REGEX.findall(text)
    emails = EMAIL_REGEX.findall(text)
    return {
        'phones': list(set(phones)),
        'emails': list(set(emails))
    }
