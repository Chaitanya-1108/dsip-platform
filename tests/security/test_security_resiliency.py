"""Security and Resiliency Tests for DSIP.
Verifies protections against invalid input, malformed files, and unauthorized operations.
"""
import pytest
from backend.app import create_app

@pytest.fixture
def client():
    app = create_app()
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

def test_unauthorized_profile_access(client):
    res = client.get('/api/auth/me')
    assert res.status_code == 401
    assert res.json['success'] is False

def test_invalid_login_credentials(client):
    res = client.post('/api/auth/login', json={
        'email': 'nonexistent@dsip.ai',
        'password': 'WrongPassword123!'
    })
    assert res.status_code == 401
    assert res.json['success'] is False

def test_empty_url_validation(client):
    res = client.post('/api/analyze/url', json={'url': '   '})
    assert res.status_code == 400
    assert res.json['success'] is False

def test_empty_message_validation(client):
    res = client.post('/api/analyze/message', json={'message': ''})
    assert res.status_code == 400
    assert res.json['success'] is False

def test_missing_file_upload(client):
    res = client.post('/api/analyze/image', data={}, content_type='multipart/form-data')
    assert res.status_code == 400
    assert res.json['success'] is False
