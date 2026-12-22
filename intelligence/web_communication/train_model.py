"""Model Training and Evaluation Pipeline for URL Threat Classification.
Trains and evaluates baseline classifiers and persists the best performing model.
"""
import os
import json
import random
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

from intelligence.web_communication.feature_engineering.url_features import (
    FEATURE_NAMES, extract_url_features, features_to_vector
)

MODEL_DIR = os.path.join(os.path.dirname(__file__), 'models', 'url_classifier')

def generate_training_dataset():
    """Generates a diverse dataset of benign, phishing, and malicious URLs."""
    random.seed(42)
    urls = []
    labels = []  # 0: Benign (SAFE), 1: Threat (PHISHING/MALICIOUS)

    # Benign base templates
    benign_domains = [
        'google.com', 'github.com', 'wikipedia.org', 'amazon.com', 'microsoft.com',
        'apple.com', 'cloudflare.com', 'mozilla.org', 'stackoverflow.com', 'medium.com',
        'nytimes.com', 'cnn.com', 'bbc.co.uk', 'gov.in', 'mit.edu', 'stanford.edu',
        'nih.gov', 'who.int', 'linkedin.com', 'dropbox.com', 'slack.com', 'stripe.com',
        'salesforce.com', 'adobe.com', 'zoom.us', 'spotify.com', 'reddit.com', 'netflix.com'
    ]
    benign_paths = [
        '', '/', '/about', '/contact', '/docs/v1/guide', '/search?q=machine+learning',
        '/products/electronics?category=laptops&sort=price_asc', '/wiki/Cybersecurity',
        '/article/2026/08/new-technologies-advancement', '/dashboard/overview',
        '/help/center/faq', '/pricing?currency=USD', '/blog/release-notes-v2'
    ]

    for d in benign_domains:
        for p in benign_paths:
            scheme = 'https://' if random.random() > 0.1 else 'http://'
            sub = 'www.' if random.random() > 0.4 else ('app.' if random.random() > 0.8 else '')
            urls.append(f"{scheme}{sub}{d}{p}")
            labels.append(0)

    # Phishing / Malicious templates
    phish_targets = ['paypal', 'apple-id', 'chase-security', 'wellsfargo-login', 'netflix-billing',
                     'bankofamerica-verify', 'microsoft-support', 'google-auth', 'binance-wallet',
                     'amazon-rewards', 'facebook-security-check', 'instagram-verify-badge']
    sketchy_tlds = ['xyz', 'top', 'tk', 'ml', 'ga', 'cf', 'buzz', 'fit', 'click', 'work', 'link']
    sketchy_paths = [
        '/verify-account?token=89432894238', '/login.php?redirect=billing&action=update',
        '/security/suspension/appeal.html', '/wallet/connect-phrase?id=38291',
        '/confirm-identity/upload.jsp?user_id=8923', '/urgent/account-locked.asp',
        '/bonus/claim-free-prize.html?prize_code=9942', '/session/restore?otp_required=true'
    ]

    for target in phish_targets:
        for tld in sketchy_tlds:
            for p in sketchy_paths[:5]:
                # Multi-subdomain pattern
                sub = f"secure-{target}.verification" if random.random() > 0.5 else target
                urls.append(f"http://{sub}.service-{random.randint(10, 99)}.{tld}{p}")
                labels.append(1)

    # IP address based threats
    ip_samples = [
        f"http://{random.randint(100, 220)}.{random.randint(1, 250)}.{random.randint(1, 250)}.{random.randint(1, 250)}:8080/login/update-bank-info.php"
        for _ in range(80)
    ]
    for u in ip_samples:
        urls.append(u)
        labels.append(1)

    # URL Shortener threats hiding phishing paths
    shorteners = ['bit.ly', 'tinyurl.com', 'cutt.ly', 'rb.gy']
    for s in shorteners:
        for _ in range(30):
            urls.append(f"https://{s}/{random.randint(100000, 999999)}?login_verify=urgent")
            labels.append(1)

    # High-entropy algorithmic domains (DGA / malware C2)
    for _ in range(100):
        random_str = "".join(random.choices("abcdefghijklmnopqrstuvwxyz0123456789", k=24))
        urls.append(f"http://{random_str}.xyz/payload.exe?download=true")
        labels.append(1)

    # Additional benign samples for class balance
    for i in range(len(labels) - 2 * len(benign_domains) * len(benign_paths)):
        domain = f"site{i}.org"
        urls.append(f"https://{domain}/info?page={i}")
        labels.append(0)

    return urls, labels

def train_and_save_model():
    """Extract features, train classifier, evaluate, and save artifacts."""
    print("Generating training dataset...")
    urls, labels = generate_training_dataset()
    print(f"Total samples: {len(urls)} (Benign: {labels.count(0)}, Threat: {labels.count(1)})")

    print("Extracting features...")
    X = []
    for u in urls:
        feat = extract_url_features(u)
        vec = features_to_vector(feat)
        X.append(vec)

    X = np.array(X)
    y = np.array(labels)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    print("Training Random Forest Classifier...")
    rf_model = RandomForestClassifier(n_estimators=100, random_state=42, max_depth=12)
    rf_model.fit(X_train, y_train)

    y_pred = rf_model.predict(X_test)
    y_prob = rf_model.predict_proba(X_test)[:, 1]

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred).tolist()

    print(f"Model Evaluation: Accuracy={acc:.4f}, Precision={prec:.4f}, Recall={rec:.4f}, F1={f1:.4f}")

    # Feature importances
    importances = dict(zip(FEATURE_NAMES, [round(float(v), 4) for v in rf_model.feature_importances_]))
    sorted_importances = sorted(importances.items(), key=lambda item: item[1], reverse=True)

    metrics = {
        'model_type': 'RandomForestClassifier',
        'accuracy': round(acc, 4),
        'precision': round(prec, 4),
        'recall': round(rec, 4),
        'f1_score': round(f1, 4),
        'confusion_matrix': cm,
        'feature_names': FEATURE_NAMES,
        'top_feature_importances': sorted_importances[:10]
    }

    os.makedirs(MODEL_DIR, exist_ok=True)
    model_artifact = {
        'model': rf_model,
        'scaler': scaler,
        'feature_names': FEATURE_NAMES,
        'metrics': metrics
    }

    model_path = os.path.join(MODEL_DIR, 'url_model.joblib')
    metrics_path = os.path.join(MODEL_DIR, 'model_metrics.json')

    joblib.dump(model_artifact, model_path)
    with open(metrics_path, 'w') as f:
        json.dump(metrics, f, indent=2)

    print(f"Model successfully saved to: {model_path}")
    print(f"Metrics saved to: {metrics_path}")
    return metrics

if __name__ == '__main__':
    train_and_save_model()
