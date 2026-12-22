"""Database Models for Digital Safety Intelligence Platform.
Defines users, analyses, threat indicators, reports, and activity audit logs.
"""
from datetime import datetime, timezone
import json
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), default='user')
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    analyses = db.relationship('Analysis', backref='user', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'role': self.role or 'user',
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Analysis(db.Model):
    __tablename__ = 'analyses'

    id = db.Column(db.Integer, primary_key=True)
    analysis_id = db.Column(db.String(32), unique=True, nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete="SET NULL"), nullable=True)
    analysis_type = db.Column(db.String(30), nullable=False, index=True)
    input_reference = db.Column(db.Text, nullable=False)
    classification = db.Column(db.String(50), nullable=False)
    risk_level = db.Column(db.String(20), nullable=False, index=True)
    threat_score = db.Column(db.Integer, nullable=False)
    confidence = db.Column(db.Float, default=90.0)
    result_json = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    indicators = db.relationship('ThreatIndicator', backref='analysis', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        try:
            full_result = json.loads(self.result_json)
        except Exception:
            full_result = {}

        return {
            'id': self.id,
            'analysis_id': self.analysis_id,
            'user_id': self.user_id,
            'analysis_type': self.analysis_type,
            'input_reference': self.input_reference,
            'classification': self.classification,
            'risk_level': self.risk_level,
            'threat_score': self.threat_score,
            'confidence': self.confidence,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'result': full_result
        }

class ThreatIndicator(db.Model):
    __tablename__ = 'threat_indicators'

    id = db.Column(db.Integer, primary_key=True)
    analysis_id = db.Column(db.String(32), db.ForeignKey('analyses.analysis_id', ondelete="CASCADE"), nullable=False, index=True)
    title = db.Column(db.String(200), nullable=False)
    severity = db.Column(db.String(20), nullable=False)
    description = db.Column(db.Text, nullable=False)
    source = db.Column(db.String(50), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'analysis_id': self.analysis_id,
            'title': self.title,
            'severity': self.severity,
            'description': self.description,
            'source': self.source
        }

class Report(db.Model):
    __tablename__ = 'reports'

    id = db.Column(db.Integer, primary_key=True)
    analysis_id = db.Column(db.String(32), db.ForeignKey('analyses.analysis_id', ondelete="CASCADE"), nullable=False, index=True)
    report_reference = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

class ActivityLog(db.Model):
    __tablename__ = 'activity_logs'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=True, index=True)
    action = db.Column(db.String(100), nullable=False)
    analysis_id = db.Column(db.String(32), nullable=True)
    timestamp = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    safe_metadata = db.Column(db.Text, nullable=True)
