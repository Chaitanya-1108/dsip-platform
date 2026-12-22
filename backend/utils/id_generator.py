"""Analysis ID Generator and Record Persistence Helpers.
"""
import uuid
import json
from datetime import datetime, timezone
from backend.models.database import db, Analysis, ThreatIndicator, ActivityLog

def generate_analysis_id() -> str:
    """Generate standardized analysis ID per specification section 45."""
    random_part = uuid.uuid4().hex[:6].upper()
    return f"DSIP-2026-{random_part}"

def persist_analysis(result: dict, user_id=None, input_ref: str = "") -> dict:
    """Saves analysis result to database and assigns standardized ID."""
    analysis_id = generate_analysis_id()
    result['analysis_id'] = analysis_id

    # Format input reference
    clean_ref = str(input_ref)[:500] if input_ref else (
        result.get('url') or result.get('file_name') or result.get('message', '')[:80] or 'Direct Input'
    )

    try:
        record = Analysis(
            analysis_id=analysis_id,
            user_id=user_id,
            analysis_type=result.get('analysis_type', 'unknown'),
            input_reference=clean_ref,
            classification=result.get('classification', 'UNKNOWN'),
            risk_level=result.get('risk_level', 'LOW'),
            threat_score=result.get('threat_score', 0),
            confidence=result.get('confidence', 90.0),
            result_json=json.dumps(result),
            created_at=datetime.now(timezone.utc)
        )
        db.session.add(record)

        # Persist separate indicator records for fast relational lookup
        for ind in result.get('indicators', []):
            indicator_record = ThreatIndicator(
                analysis_id=analysis_id,
                title=ind.get('title', 'Unknown Indicator')[:200],
                severity=ind.get('severity', 'LOW'),
                description=ind.get('description', ''),
                source=ind.get('source', 'central_router')
            )
            db.session.add(indicator_record)

        # Log activity
        log = ActivityLog(
            user_id=user_id,
            action=f"ANALYSIS_{result.get('analysis_type', 'GENERIC').upper()}",
            analysis_id=analysis_id,
            safe_metadata=f"Risk: {result.get('risk_level')}, Score: {result.get('threat_score')}"
        )
        db.session.add(log)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"Database persistence warning: {e}")

    return result
