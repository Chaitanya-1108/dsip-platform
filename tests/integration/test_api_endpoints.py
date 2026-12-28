"""Integration Tests for Central Flask API Endpoints.
"""
import pytest
import io
import qrcode
from backend.app import create_app
from backend.models.database import db

@pytest.fixture
def client():
    app = create_app()
    app.config['TESTING'] = True
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
        yield client

def test_health_check_endpoint(client):
    res = client.get('/api/health')
    assert res.status_code == 200
    assert res.json['status'] == 'healthy'
    assert 'version' in res.json

def test_auth_registration_and_login(client):
    test_email = f"test_officer_{id(client)}@dsip.ai"
    # 1. Register
    reg_res = client.post('/api/auth/register', json={
        'name': 'Test Officer',
        'email': test_email,
        'password': 'SecurePassword2026!'
    })
    assert reg_res.status_code in (201, 409)

    # 2. Login
    login_res = client.post('/api/auth/login', json={
        'email': test_email,
        'password': 'SecurePassword2026!'
    })
    assert login_res.status_code == 200
    assert 'token' in login_res.json
    token = login_res.json['token']

    # 3. Authenticated me endpoint
    me_res = client.get('/api/auth/me', headers={'Authorization': f'Bearer {token}'})
    assert me_res.status_code == 200
    assert me_res.json['user']['email'] == test_email

def test_url_analysis_endpoint(client):
    res = client.post('/api/analyze/url', json={
        'url': 'http://192.168.1.1/login-verify-paypal.com/update'
    })
    assert res.status_code == 200
    data = res.json
    assert data['success'] is True
    assert data['threat_score'] >= 70
    assert 'analysis_id' in data

def test_message_analysis_endpoint(client):
    res = client.post('/api/analyze/message', json={
        'message': 'URGENT: Your account will be blocked within 2 hours. Submit your OTP immediately.'
    })
    assert res.status_code == 200
    data = res.json
    assert data['success'] is True
    assert data['threat_score'] >= 50
    assert 'analysis_id' in data

def test_qr_analysis_endpoint(client):
    # Generate in-memory QR image
    qr = qrcode.QRCode()
    qr.add_data('upi://pay?pa=test@upi&pn=TestStore&am=100')
    qr.make(fit=True)
    img = qr.make_image(fill_color='black', back_color='white')
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    buf.seek(0)

    res = client.post(
        '/api/analyze/qr',
        data={'file': (buf, 'test_qr.png')},
        content_type='multipart/form-data'
    )
    assert res.status_code == 200
    data = res.json
    assert data['success'] is True
    assert data['qr_detected'] is True

def test_dashboard_and_history_endpoints(client):
    # Dashboard
    dash_res = client.get('/api/dashboard')
    assert dash_res.status_code == 200
    assert 'summary' in dash_res.json
    assert 'risk_distribution' in dash_res.json

    # History
    hist_res = client.get('/api/history')
    assert hist_res.status_code == 200
    assert 'analyses' in hist_res.json
    if len(hist_res.json['analyses']) > 0:
        latest_id = hist_res.json['analyses'][0]['analysis_id']
        # PDF report download check
        pdf_res = client.get(f'/api/reports/{latest_id}/pdf')
        assert pdf_res.status_code == 200
        assert pdf_res.headers['Content-Type'] == 'application/pdf'

def test_admin_metrics_unauthorized_blocked(client):
    # Non-authenticated user should be blocked with 401
    res = client.get('/api/admin/metrics')
    assert res.status_code == 401
    assert res.json['success'] is False

    # Key alone without signed-in JWT must also be blocked with 401
    res_key_only = client.get('/api/admin/metrics', headers={'X-Admin-Key': 'DSIP-MASTER-ADMIN-2026'})
    assert res_key_only.status_code == 401
    assert res_key_only.json['success'] is False

def _get_auth_token(client):
    email = f"admin_check_{id(client)}@dsip.ai"
    client.post('/api/auth/register', json={
        'name': 'Admin Check',
        'email': email,
        'password': 'SecurePassword2026!'
    })
    login_res = client.post('/api/auth/login', json={
        'email': email,
        'password': 'SecurePassword2026!'
    })
    return login_res.json['token']

def test_admin_metrics_authorized_with_key(client):
    token = _get_auth_token(client)
    # Signed-in JWT alone without unlock key must be blocked with 403
    res_no_key = client.get('/api/admin/metrics', headers={'Authorization': f'Bearer {token}'})
    assert res_no_key.status_code == 403

    # Signed-in JWT + valid unlock key succeeds
    res = client.get('/api/admin/metrics', headers={
        'Authorization': f'Bearer {token}',
        'X-Admin-Key': 'DSIP-MASTER-ADMIN-2026'
    })
    assert res.status_code == 200
    data = res.json
    assert data['success'] is True
    assert 'model_performance' in data
    assert 'accuracy_pct' in data['model_performance']
    assert 'hyperparameters' in data
    assert 'subsystem_parameters' in data

def test_admin_diagnose_endpoint(client):
    token = _get_auth_token(client)
    res = client.post('/api/admin/diagnose',
        headers={
            'Authorization': f'Bearer {token}',
            'X-Admin-Key': 'DSIP-MASTER-ADMIN-2026'
        },
        json={'url': 'http://192.168.1.1/login-verify-paypal.com'}
    )
    assert res.status_code == 200
    data = res.json
    assert data['success'] is True
    assert data['extracted_features_count'] == 22
    assert len(data['feature_vector']) == 22
