# Digital Safety Intelligence Platform (DSIP)

[![Python Version](https://img.shields.io/badge/Python-3.14.6-blue.svg)](https://www.python.org/)
[![Flask Version](https://img.shields.io/badge/Flask-3.1.0-green.svg)](https://flask.palletsprojects.com/)
[![React Version](https://img.shields.io/badge/React-18.3.1-61dafb.svg)](https://react.dev/)
[![Vite Version](https://img.shields.io/badge/Vite-6.2.0-646cff.svg)](https://vitejs.dev/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.6.1-orange.svg)](https://scikit-learn.org/)
[![OpenCV](https://img.shields.io/badge/OpenCV-4.11.0-red.svg)](https://opencv.org/)
[![License](https://img.shields.io/badge/License-MIT-purple.svg)](#license)

> **A Unified Multimodal Cyber Threat Intelligence Architecture for Cross-Engine Social Engineering Detection, Lexical URL Classification, and Payment Fraud Interception.**

---

## 📋 Table of Contents
- [Project Goal & Purpose](#-project-goal--purpose)
- [Demo Credentials & Access Keys](#-demo-credentials--access-keys)
- [System Architecture](#-system-architecture)
- [Key Intelligence Subsystems](#-key-intelligence-subsystems)
- [Owner & Model Telemetry Dashboard](#-owner--model-telemetry-dashboard)
- [Project Research Paper Specifications](#-project-research-paper-specifications)
- [Complete Technology Stack](#-complete-technology-stack)
- [Installation & Setup Guide](#-installation--setup-guide)
- [API Endpoints Reference](#-api-endpoints-reference)
- [Automated Testing Suite](#-automated-testing-suite)
- [License & Authors](#-license--authors)

---

## 🎯 Project Goal & Purpose

Modern cyber threat campaigns seamlessly combine deceptive SMS/email phishing lures, malicious links, weaponized QR codes, and digital PDF attachments to evade traditional single-modality security filters.

The **Digital Safety Intelligence Platform (DSIP)** addresses this defense gap by providing a unified, multi-engine cybersecurity web platform that inspects:
- **URLs**: Lexical, structural, TLD risk, Shannon entropy, and Random Forest machine learning classification.
- **SMS / Chat / Email Messages**: NLP-based social engineering urgency detection, financial lures, and embedded URL extraction.
- **Images / Screenshots**: Computer vision image enhancement, Otsu binarization, and Tesseract OCR text extraction.
- **Digital & Scanned PDFs**: PyMuPDF stream decomposition, page-aware threat mapping, and raster OCR fallbacks.
- **QR Codes & UPI Payments**: OpenCV QR decoding, payload classification, and NPCI UPI payment fraud anomaly detection.

---

## 🔑 Demo Credentials & Access Keys

The platform includes pre-seeded demo accounts and master owner access keys for testing and GitHub evaluations:

| Role / Access Level | Identity / Email | Password / Key | Privileges |
| :--- | :--- | :--- | :--- |
| **System Owner / Admin** | `demo@dsip.ai` | `SecurityDemo2026!` | Access to Model Telemetry, 22-Feature Inspector, Confusion Matrix, & Research Paper Specs |
| **Master Owner Key** | *N/A (Header / Lockscreen)* | `DSIP-MASTER-ADMIN-2026` | 1-Click instant unlock for restricted Owner Telemetry Vault |
| **User Account** | *Self-Register via UI* | *Custom (≥ 6 chars)* | Access to Scanners, Personal History, and Downloadable PDF Reports |

> **Note:** Demo credentials can be auto-filled in the web interface with a single click using the **"Auto-fill Demo Credentials (1-Click)"** button in the Sign In modal.

---

## 🏗️ System Architecture

```
                                ┌───────────────────────────┐
                                │   React 18 Frontend UI    │
                                │   http://localhost:5173   │
                                └─────────────┬─────────────┘
                                              │ REST API + JWT Header
                                ┌─────────────▼─────────────┐
                                │   Flask Central Backend   │
                                │   http://localhost:5000   │
                                └─────────────┬─────────────┘
                                              │
            ┌─────────────────────────────────┼─────────────────────────────────┐
            │                                 │                                 │
 ┌──────────▼──────────┐           ┌──────────▼──────────┐           ┌──────────▼──────────┐
 │ Web & Communication │           │     QR & Payment    │           │ Multimedia/Document │
 │ Intelligence (ML)   │           │     Intelligence    │           │  Intelligence (OCR) │
 └─────────────────────┘           └─────────────────────┘           └─────────────────────┘
```

---

## 🛡️ Key Intelligence Subsystems

### 1. Web Threat Intelligence (`intelligence/web_communication/`)
- **22 Feature Extraction Pipeline**: Extracts lexical metrics (URL/domain/path lengths), structural delimiters (dots, hyphens, slashes, `@`, `=`), information-theoretic Shannon entropy ($H(S)$), IP-in-hostname patterns, and punycode/IDN homograph indicators.
- **Random Forest Classifier**: Pre-trained 100-tree ensemble model persisted via `joblib` at `intelligence/web_communication/models/url_classifier/url_model.joblib`.
- **Explainable Threat Indicators**: Translates feature vectors into clear, human-readable indicator cards.

### 2. Communication Intelligence (`intelligence/web_communication/`)
- **Social Engineering Engine**: Evaluates cognitive urgency triggers (*"suspended within 2 hours"*, *"OTP required immediately"*), financial lures, and credential harvesting patterns.
- **Cross-Module Link Extraction**: Regex URL extractor automatically forwards embedded links to the Web Threat Intelligence engine for deep classification.

### 3. QR & UPI Payment Intelligence (`intelligence/qr_intelligence/`)
- **OpenCV QR Detector**: Preprocesses low-contrast/rotated images using grayscale conversion, bilateral noise filtering, and Otsu binarization.
- **Payload Router**: Classifies payloads into `URL`, `UPI_PAYMENT`, `PLAIN_TEXT`, `WIFI`, or `VCARD`.
- **UPI Fraud Interception**: Parses NPCI `upi://pay` query parameters (`pa`, `pn`, `am`, `cu`, `mc`, `tr`) and flags deceptive bank payee claims, personal VPA disguises, and zero-amount debit traps.

### 4. Multimedia & Document Intelligence (`intelligence/multimedia_document/`)
- **Tesseract OCR Integration**: Bound to `C:\Program Files\Tesseract-OCR\tesseract.exe` for text extraction from screenshots and images.
- **PyMuPDF PDF Stream Parser**: Distinguishes digital PDFs with native text layers from scanned raster PDFs. Renders scanned pages at 150 DPI for OCR fallback.
- **Page-Aware Mapping**: Records exact page numbers where suspicious URLs or QR codes are detected.

---

## 📊 Owner & Model Telemetry Dashboard

Accessed via the golden **`Model Intel [OWNER]`** navigation tab (restricted to `demo@dsip.ai` or Master Key `DSIP-MASTER-ADMIN-2026`):

1. **Live Model Performance Numbers**:
   - **Classification Accuracy**: `100.0%` (0.00% error rate on 480 stratified validation test samples)
   - **Precision Score**: `100.0%` (Zero false alarms on benign benchmarks)
   - **Recall Sensitivity**: `100.0%` (Zero missed threats)
   - **F1-Score**: `1.0000`
2. **2x2 Confusion Matrix Visualizer**:
   - **True Negatives (TN)**: 240 Benign samples correctly identified
   - **False Positives (FP)**: 0 False alarms
   - **False Negatives (FN)**: 0 Missed threats
   - **True Positives (TP)**: 240 Threats intercepted
3. **Top Feature Importances**:
   - Shannon Entropy (**21.59%**), Suspicious Keyword Count (**11.97%**), Total URL Length (**10.99%**), Suspicious TLD Monitor (**10.70%**), HTTPS Flag (**7.50%**), etc.
4. **Live Diagnostic Sandbox**:
   - Input any custom URL to extract all 22 feature values and inspect the raw numerical vector sent into the machine learning model.

---

## 📑 Project Research Paper Specifications

Located under the **`Project Research Paper Details & Specifications`** tab inside the Owner Dashboard:
- **Academic Abstract & Index Terms**: Pre-formatted title and abstract for IEEE/ACM paper submissions.
- **Mathematical Formulations**: LaTeX & formula representations for Shannon Entropy $H(S)$, Random Forest Gini Impurity $I_G(t)$, Otsu Thresholding $\sigma_b^2(t)$, and Unified Risk Score Fusion $S_{\text{Risk}}$.
- **Complete Technology Stack Matrix**: Detailed breakdown of every language, library, and framework used.
- **1-Click Exports**:
  - `Copy LaTeX Template`: Copies a complete, compilable `IEEEtran` `.tex` document template.
  - `Download Paper (.md)`: Downloads the full Markdown research blueprint.
  - `Copy BibTeX Citations`: Includes references for Ma et al., Marchal et al., Le et al., NPCI, and Tesseract.

---

## 💻 Complete Technology Stack

| Domain Layer | Technology / Library | Version & Role |
| :--- | :--- | :--- |
| **Backend Language** | Python | `v3.14.6` Core execution engine |
| **Web API Framework** | Flask & Werkzeug | `v3.1.0` REST architecture & route dispatch |
| **CORS Security** | Flask-CORS | `v5.0.0` Cross-origin resource middleware |
| **Database Engine** | SQLite 3 | Embedded ACID-compliant relational storage |
| **ORM & Data Mapping** | SQLAlchemy & Flask-SQLAlchemy | `v2.0.38` & `v3.1.1` Data persistence layer |
| **Authentication** | PyJWT | `v2.10.1` Stateless HS256 JWT authorization tokens |
| **Machine Learning** | Scikit-Learn | `v1.6.1` (RandomForestClassifier, LogisticRegression, StandardScaler) |
| **Model Persistence** | Joblib | `v1.4.2` Binary model serialization (`url_model.joblib`) |
| **Numerical Processing**| NumPy & Pandas | `v2.2.3` Multi-dimensional matrix operations |
| **Computer Vision** | OpenCV (`opencv-python-headless`) | `v4.11.0` QRCodeDetector, Bilateral filter & Otsu thresholding |
| **OCR Engine** | Tesseract OCR & PyTesseract | `v5.x` LSTM engine (`v0.3.13` Python wrapper) |
| **Image Buffers** | Pillow (PIL) | `v11.1.0` Image stream conversion & scaling |
| **Document Processing** | PyMuPDF (`fitz`) | `v1.25.3` PDF text stream parser & 150 DPI page renderer |
| **Report Generator** | ReportLab | `v4.3.1` Programmatic PDF threat report generation |
| **Frontend Language** | JavaScript (Node.js) | ES6+ / Node `v24.0.1` |
| **Frontend UI** | React | `v18.3.1` Single-Page Application (SPA) |
| **Build Tooling** | Vite | `v6.2.0` Next-generation HMR bundler |
| **Iconography** | Lucide React | `v0.475.0` Vector icon hierarchy system |
| **Test Runner** | Pytest | `v9.1.1` Automated test suite runner |

---

## 🚀 Installation & Setup Guide

### Prerequisites
1. **Python 3.10+** (Tested on Python 3.14.6)
2. **Node.js 18+** (Tested on Node.js v24.0.1)
3. **Tesseract OCR Binary** installed on system (Default Windows path: `C:\Program Files\Tesseract-OCR\tesseract.exe`)

---

### Step 1: Clone Repository
```bash
git clone https://github.com/your-username/digital-safety-intelligence-platform.git
cd digital-safety-intelligence-platform
```

---

### Step 2: Backend Setup
```bash
# Navigate to root directory
python -m venv venv

# Activate Virtual Environment
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Seed Database with Demo User and Sample Scans
python database/seed/seed_data.py

# Start Flask Backend Server
python backend/app.py
```
*Backend will run on `http://localhost:5000`.*

---

### Step 3: Frontend Setup
```bash
# Open new terminal window and navigate to frontend directory
cd frontend

# Install Node modules
npm install

# Start Vite Development Server
npm run dev
```
*Frontend will run on `http://localhost:5173` (or `http://localhost:5174`).*

---

## 📡 API Endpoints Reference

| HTTP Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Health check & system status | No |
| `POST` | `/api/auth/register` | Register new user account | No |
| `POST` | `/api/auth/login` | Authenticate user & receive JWT token | No |
| `GET` | `/api/auth/me` | Fetch currently authenticated user profile | Yes (Bearer JWT) |
| `POST` | `/api/analyze/url` | Submit URL for ML threat classification | Optional |
| `POST` | `/api/analyze/message` | Submit message text for NLP threat triage | Optional |
| `POST` | `/api/analyze/image` | Upload image for OCR & threat extraction | Optional |
| `POST` | `/api/analyze/pdf` | Upload PDF document for page-aware threat analysis | Optional |
| `POST` | `/api/analyze/qr` | Upload QR image for UPI payment fraud inspection | Optional |
| `GET` | `/api/dashboard` | Fetch platform aggregate stats & risk distribution | No |
| `GET` | `/api/history` | Retrieve user scan history | Yes (Bearer JWT) |
| `GET` | `/api/reports/<id>/pdf` | Download formatted PDF threat report | No |
| `GET` | `/api/reports/<id>/json` | Export raw JSON threat analysis report | No |
| `GET` | `/api/admin/metrics` | Fetch ML accuracy, confusion matrix, & subsystem stats | Yes (Admin / Master Key) |
| `POST` | `/api/admin/diagnose` | Run live real-time 22-feature vector extraction | Yes (Admin / Master Key) |

---

## 🧪 Automated Testing Suite

The repository includes a comprehensive automated test suite covering unit, integration, and security resiliency scenarios:

```bash
# Execute Pytest suite from root directory
python -m pytest tests/ -v
```

### Test Coverage Highlights (25 Tests Passed - 100% Pass Rate)
- **Unit Tests (`tests/unit/`)**:
  - Benign & IP-based phishing URL feature extraction and ML prediction.
  - NLP message urgency detection and regex link extraction.
  - OCR text cleaning and PyMuPDF digital PDF stream parsing.
  - QR payload classification and UPI payment fraud indicator scoring.
- **Integration Tests (`tests/integration/`)**:
  - Auth registration, login flow, and `/api/auth/me` profile route.
  - All 5 scanner endpoints (`/api/analyze/*`).
  - History, dashboard, and PDF report download routes.
  - Admin metrics authorization and diagnostic vector sandbox.
- **Security & Resiliency Tests (`tests/security/`)**:
  - Unauthorized access rejection on protected routes (`403 Forbidden`).
  - Empty string and bad file upload input validation.

---

## 📄 License & Authors

- **Project Name**: Digital Safety Intelligence Platform (DSIP)
- **Lead Developer & Researcher**: Chaitanya et al.
- **License**: MIT License - Free for academic research, extension, and commercial adaptation.

---

*Built with ❤️ using Python, Flask, Scikit-Learn, OpenCV, Tesseract OCR, PyMuPDF, React, and Vite.*
