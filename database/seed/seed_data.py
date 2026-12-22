"""Database Seeding Script.
Initializes demo account and representative multi-module threat analyses.
"""
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

from werkzeug.security import generate_password_hash
from backend.app import create_app
from backend.models.database import db, User, Analysis, ThreatIndicator, ActivityLog
from backend.services.url_service import process_url_analysis
from backend.services.communication_service import process_message_analysis

def seed_database():
    app = create_app()
    with app.app_context():
        db.create_all()

        # Check if demo user exists
        demo_user = User.query.filter_by(email='demo@dsip.ai').first()
        if not demo_user:
            print("Creating demo user...")
            demo_user = User(
                name="Security Analyst",
                email="demo@dsip.ai",
                password_hash=generate_password_hash("SecurityDemo2026!")
            )
            db.session.add(demo_user)
            db.session.commit()
            print(f"Created demo user: demo@dsip.ai (ID: {demo_user.id})")

        # Check existing analyses
        if Analysis.query.count() < 3:
            print("Seeding sample threat analyses across modules...")

            # 1. Sample Phishing URL
            process_url_analysis("http://192.168.1.1/login-verify-paypal.com/update-security", user_id=demo_user.id)

            # 2. Sample Safe URL
            process_url_analysis("https://wikipedia.org/wiki/Cybersecurity", user_id=demo_user.id)

            # 3. Sample Urgent Phishing SMS
            process_message_analysis(
                "URGENT: Your State Bank account is suspended due to missing KYC. Click http://192.168.1.1/verify to enter your OTP immediately or account will be permanently blocked.",
                user_id=demo_user.id
            )

            # 4. Sample Safe Message
            process_message_analysis(
                "Hey Chaitanya, the team meeting has been rescheduled to 3 PM this Thursday in conference room B.",
                user_id=demo_user.id
            )

            print("Database seeded with sample threat records.")

if __name__ == '__main__':
    seed_database()
