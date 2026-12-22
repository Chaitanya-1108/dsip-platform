"""PDF & Document Threat Intelligence Engine.
Detects digital vs scanned PDFs, renders scanned pages for OCR,
performs page-aware URL and QR extraction, and combines multi-page threat signals.
"""
import io
import pymupdf as fitz
from datetime import datetime, timezone
from typing import Dict, Any, List

from intelligence.multimedia_document.ocr.ocr_engine import extract_text_from_image
from intelligence.multimedia_document.ocr.text_cleaner import clean_ocr_text
from intelligence.qr_intelligence.threat_analysis.qr_threat_analyzer import analyze_qr_image
from intelligence.web_communication.preprocessing.text_preprocessor import extract_urls_from_text
from intelligence.web_communication.detection.url_detector import analyze_url, calculate_threat_level
from intelligence.web_communication.detection.message_detector import analyze_message
from intelligence.web_communication.indicators.threat_indicators import create_indicator

def analyze_pdf_document(pdf_input, filename: str = "document.pdf") -> Dict[str, Any]:
    """Analyzes a PDF document from file path or bytes buffer."""
    try:
        if isinstance(pdf_input, str):
            doc = fitz.open(pdf_input)
        else:
            doc = fitz.open(stream=pdf_input, filetype="pdf")
    except Exception as e:
        return {
            "success": False,
            "error": f"Failed to open or parse PDF document: {str(e)}"
        }

    total_pages = len(doc)
    page_records = []
    all_extracted_text = []
    page_aware_urls: List[Dict[str, Any]] = []
    page_aware_qrs: List[Dict[str, Any]] = []
    is_scanned_document = True

    # Process up to 20 pages to protect performance
    max_pages = min(total_pages, 20)

    for page_idx in range(max_pages):
        page_num = page_idx + 1
        page = doc[page_idx]

        # 1. Digital text extraction
        digital_text = page.get_text("text").strip()
        page_text = digital_text

        # 2. If digital text is absent, render page for OCR
        page_is_scanned = False
        if len(digital_text) < 15:
            # Render page to image bytes
            pix = page.get_pixmap(dpi=150)
            img_bytes = pix.tobytes("png")
            ocr_text = extract_text_from_image(img_bytes)
            if ocr_text:
                page_text = clean_ocr_text(ocr_text)
                page_is_scanned = True
        else:
            is_scanned_document = False

        if page_text:
            all_extracted_text.append(f"--- Page {page_num} ---\n{page_text}")

        # 3. URL Extraction with Page Tracking
        urls_on_page = extract_urls_from_text(page_text)
        for u in urls_on_page:
            if not any(item['url'] == u for item in page_aware_urls):
                page_aware_urls.append({
                    'url': u,
                    'page': page_num
                })

        # 4. QR Detection on Page Pixmap
        pix = page.get_pixmap(dpi=150)
        qr_eval = analyze_qr_image(pix.tobytes("png"))
        if qr_eval.get('qr_detected'):
            for code in qr_eval.get('qr_codes', []):
                page_aware_qrs.append({
                    'page': page_num,
                    'content_type': code.get('content_type'),
                    'decoded_content': code.get('decoded_content'),
                    'threat_score': code.get('threat_score', 0),
                    'classification': code.get('classification'),
                    'indicators': code.get('indicators', [])
                })

        page_records.append({
            'page_number': page_num,
            'is_scanned': page_is_scanned,
            'text_length': len(page_text),
            'url_count': len(urls_on_page)
        })

    combined_text = "\n\n".join(all_extracted_text)

    # 5. Cross-Module Threat Assessment
    indicators: List[Dict[str, Any]] = []
    text_threat_score = 0
    text_analysis = None

    if combined_text:
        text_analysis = analyze_message(combined_text)
        text_threat_score = text_analysis.get('threat_score', 0)
        for ind in text_analysis.get('indicators', []):
            indicators.append(create_indicator(
                title=f"Document Text: {ind['title']}",
                severity=ind['severity'],
                description=ind['description'],
                source="document_analysis"
            ))

    # Analyze all page-aware URLs
    max_url_score = 0
    url_details = []
    for item in page_aware_urls:
        u_res = analyze_url(item['url'])
        url_details.append({
            'url': item['url'],
            'page': item['page'],
            'threat_score': u_res.get('threat_score', 0),
            'classification': u_res.get('classification', 'SAFE'),
            'risk_level': u_res.get('risk_level', 'LOW')
        })
        if u_res.get('threat_score', 0) > max_url_score:
            max_url_score = u_res.get('threat_score', 0)

        if u_res.get('threat_score', 0) >= 40:
            indicators.append(create_indicator(
                title=f"Suspicious URL on Page {item['page']}",
                severity=u_res.get('risk_level', 'MEDIUM'),
                description=f"Link '{item['url']}' classified as {u_res.get('classification')} (Score: {u_res.get('threat_score')}).",
                source="url_intelligence"
            ))

    # QR signals on pages
    max_qr_score = 0
    for q in page_aware_qrs:
        if q['threat_score'] > max_qr_score:
            max_qr_score = q['threat_score']
        if q['threat_score'] >= 40:
            indicators.append(create_indicator(
                title=f"High-Risk QR Code on Page {q['page']}",
                severity="HIGH",
                description=f"Payload type {q['content_type']} classified as {q['classification']} (Score: {q['threat_score']}).",
                source="qr_intelligence"
            ))

    # Combined Document Threat Score
    final_score = max(text_threat_score, max_url_score, max_qr_score)
    # If multiple vectors detected
    if sum(1 for s in [text_threat_score, max_url_score, max_qr_score] if s >= 40) >= 2:
        final_score = min(100, final_score + 15)

    risk_level = calculate_threat_level(final_score)

    if final_score <= 25:
        classification = "SAFE"
    elif final_score <= 50:
        classification = "SUSPICIOUS"
    elif max_url_score >= 76 or max_qr_score >= 76 or text_threat_score >= 76:
        classification = "PHISHING" if any('PHISHING' in ind['title'] or 'Credential' in ind['title'] for ind in indicators) else "MALICIOUS"
    else:
        classification = "SUSPICIOUS"

    return {
        "success": True,
        "analysis_type": "pdf",
        "file_name": filename,
        "total_pages": total_pages,
        "analyzed_pages": max_pages,
        "document_type": "SCANNED_PDF" if is_scanned_document else "DIGITAL_PDF",
        "classification": classification,
        "risk_level": risk_level,
        "threat_score": final_score,
        "confidence": 93.0,
        "indicators": indicators,
        "extracted_content": {
            "text_preview": combined_text[:1200] if combined_text else "",
            "page_urls": url_details,
            "page_qrs": page_aware_qrs
        },
        "page_summary": page_records,
        "recommended_action": (
            "Document content appears legitimate and safe." if risk_level == "LOW"
            else "Caution advised. Check links and verify sender before taking actions specified in document." if risk_level == "MEDIUM"
            else "High risk document. Contains fraudulent requests, dangerous links, or malicious QR codes."
        ),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
