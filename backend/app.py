"""Digital Safety Intelligence Platform - Central Flask Application.
"""
import os
import sys

# Ensure root directory is on Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from flask import Flask, jsonify
from flask_cors import CORS
from datetime import datetime, timezone

from backend.config.config import Config
from backend.models.database import db
from backend.routes.auth import auth_bp
from backend.routes.analysis import analysis_bp
from backend.routes.history import history_bp
from backend.routes.reports import reports_bp
from backend.routes.dashboard import dashboard_bp
from backend.routes.admin import admin_bp

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Enable CORS for frontend communication (set CORS_ORIGINS env var in deployment)
    CORS(app, resources={r"/api/*": {"origins": app.config.get('CORS_ORIGINS', ['*'])}})

    # Initialize Database
    db.init_app(app)

    # Register API blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(analysis_bp)
    app.register_blueprint(history_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(admin_bp)

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'platform': 'Digital Safety Intelligence Platform (DSIP)',
            'version': '1.0.0',
            'timestamp': datetime.now(timezone.utc).isoformat()
        })

    # Error handling matching Section 53
    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({'success': False, 'error': 'Bad Request: The submitted payload is invalid.'}), 400

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'success': False, 'error': 'Requested resource was not found.'}), 404

    @app.errorhandler(413)
    def payload_too_large(error):
        return jsonify({'success': False, 'error': 'File payload exceeds maximum allowed size (16 MB).'}), 413

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'success': False, 'error': 'Internal server error encountered while processing request.'}), 500

    with app.app_context():
        db.create_all()

    return app

app = create_app()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'false').lower() in ('1', 'true', 'yes')
    app.run(host='0.0.0.0', port=port, debug=debug)
