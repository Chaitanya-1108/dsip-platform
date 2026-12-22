"""Report Generation Service.
Generates structured JSON and professional PDF security reports using ReportLab.
"""
import os
import io
import json
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT

def generate_pdf_report(analysis_dict: dict) -> bytes:
    """Renders a PDF report from analysis dictionary adhering to specification section 68."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#0F172A'),
        alignment=TA_CENTER
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#64748B'),
        alignment=TA_CENTER
    )

    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#1E293B'),
        spaceBefore=10,
        spaceAfter=6
    )

    body_style = ParagraphStyle(
        'ReportBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#334155')
    )

    story = []

    # Header
    story.append(Paragraph("DIGITAL SAFETY INTELLIGENCE PLATFORM", title_style))
    story.append(Paragraph("COMPREHENSIVE THREAT EVALUATION REPORT", subtitle_style))
    story.append(Spacer(1, 12))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#2563EB'), spaceBefore=4, spaceAfter=14))

    # Meta Table
    analysis_id = analysis_dict.get('analysis_id', 'DSIP-UNKNOWN')
    analysis_type = str(analysis_dict.get('analysis_type', 'GENERAL')).upper()
    timestamp = analysis_dict.get('timestamp', 'N/A')
    risk_level = analysis_dict.get('risk_level', 'LOW')
    score = analysis_dict.get('threat_score', 0)
    classification = analysis_dict.get('classification', 'SAFE')

    risk_colors = {
        'LOW': colors.HexColor('#16A34A'),
        'MEDIUM': colors.HexColor('#D97706'),
        'HIGH': colors.HexColor('#EA580C'),
        'CRITICAL': colors.HexColor('#DC2626')
    }
    badge_color = risk_colors.get(risk_level, colors.HexColor('#64748B'))

    meta_data = [
        [
            Paragraph(f"<b>Analysis ID:</b> {analysis_id}", body_style),
            Paragraph(f"<b>Target Type:</b> {analysis_type}", body_style)
        ],
        [
            Paragraph(f"<b>Generated At:</b> {timestamp}", body_style),
            Paragraph(f"<b>Confidence:</b> {analysis_dict.get('confidence', 90)}%", body_style)
        ]
    ]
    meta_table = Table(meta_data, colWidths=[260, 270])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('PADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 14))

    # Executive Threat Score Card
    story.append(Paragraph("OVERALL THREAT ASSESSMENT", section_heading))
    score_data = [
        [
            Paragraph(f"<font size=11><b>Classification:</b></font><br/><font size=14 color='#0F172A'><b>{classification}</b></font>", body_style),
            Paragraph(f"<font size=11><b>Risk Level:</b></font><br/><font size=14 color='{badge_color.hexval()}'><b>{risk_level}</b></font>", body_style),
            Paragraph(f"<font size=11><b>Threat Score:</b></font><br/><font size=14 color='#0F172A'><b>{score} / 100</b></font>", body_style)
        ]
    ]
    score_table = Table(score_data, colWidths=[175, 175, 180])
    score_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F1F5F9')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#CBD5E1')),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('PADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(score_table)
    story.append(Spacer(1, 14))

    # Recommended Action Box
    action_text = analysis_dict.get('recommended_action', 'Follow standard cybersecurity vigilance guidelines.')
    rec_data = [[Paragraph(f"<b>SAFETY RECOMMENDATION:</b> {action_text}", body_style)]]
    rec_table = Table(rec_data, colWidths=[530])
    rec_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#FEF2F2') if score >= 50 else colors.HexColor('#F0FDF4')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#FCA5A5') if score >= 50 else colors.HexColor('#86EFAC')),
        ('PADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(rec_table)
    story.append(Spacer(1, 14))

    # Threat Indicators Table
    indicators = analysis_dict.get('indicators', [])
    story.append(Paragraph(f"DETECTED THREAT INDICATORS ({len(indicators)})", section_heading))
    if indicators:
        ind_data = [["#", "Severity", "Indicator", "Module Source", "Description"]]
        for i, ind in enumerate(indicators[:12], start=1):
            sev = ind.get('severity', 'LOW')
            ind_data.append([
                str(i),
                Paragraph(f"<b>{sev}</b>", body_style),
                Paragraph(ind.get('title', ''), body_style),
                ind.get('source', 'engine'),
                Paragraph(ind.get('description', ''), body_style)
            ])
        ind_table = Table(ind_data, colWidths=[20, 55, 140, 105, 210])
        ind_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#0F172A')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.white),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ('PADDING', (0,0), (-1,-1), 5),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#F8FAFC')])
        ]))
        story.append(ind_table)
    else:
        story.append(Paragraph("No negative threat indicators or malicious patterns were identified.", body_style))

    story.append(Spacer(1, 14))

    # Technical Information and Content Extraction Details
    story.append(Paragraph("EXTRACTED EVIDENCE & TECHNICAL DETAILS", section_heading))
    tech_lines = []

    if analysis_dict.get('ocr_text'):
        preview = analysis_dict['ocr_text'][:400].replace('\n', ' ')
        tech_lines.append(f"<b>Extracted Text Preview:</b> {preview}...")
    if analysis_dict.get('extracted_urls'):
        tech_lines.append(f"<b>Discovered URLs:</b> {', '.join(analysis_dict['extracted_urls'][:5])}")
    if analysis_dict.get('decoded_content'):
        tech_lines.append(f"<b>QR Payload:</b> {analysis_dict['decoded_content']}")
    if analysis_dict.get('payment'):
        p = analysis_dict['payment']
        tech_lines.append(f"<b>UPI Payment Payee:</b> {p.get('payee')} ({p.get('payment_address')}) | <b>Amount:</b> {p.get('amount') or 'Open-ended'}")
    if analysis_dict.get('total_pages'):
        tech_lines.append(f"<b>PDF Pages:</b> {analysis_dict.get('total_pages')} ({analysis_dict.get('document_type')})")

    if not tech_lines:
        tech_lines.append("Analysis completed across registered neural and lexical heuristic layers.")

    tech_data = [[Paragraph("<br/>".join(tech_lines), body_style)]]
    tech_table = Table(tech_data, colWidths=[530])
    tech_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('PADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(tech_table)

    # Footer notice
    story.append(Spacer(1, 20))
    story.append(Paragraph("Generated by Digital Safety Intelligence Platform (DSIP) • Enterprise Security Assessment", subtitle_style))

    doc.build(story)
    buffer.seek(0)
    return buffer.read()
