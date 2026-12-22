# Deployment Guide — Digital Safety Intelligence Platform (DSIP)

This guide covers deploying **DSIP** for personal use / final-year project demonstration while keeping the built-in **SQLite** database (`database/dsip_platform.db`).

---

## 1. Pre-Deployment Checklist

Before pushing to GitHub or deploying:

1. **Verify secrets are ignored by Git**
   - `.gitignore` already excludes `.env`, `venv/`, `frontend/node_modules/`, `frontend/dist/`, `uploads/*`, and `reports/generated/*`.
   - `.env.example` **is** tracked on purpose (it only holds placeholders).
   - Check with:
     ```bash
     git status
     ```
     Make sure `.env` does **not** appear in the list of files to commit.

2. **Decide about your SQLite database (`database/dsip_platform.db`)**
   - Right now, `database/dsip_platform.db` is **not** ignored in `.gitignore`, so your seeded demo user (`demo@dsip.ai`) and sample scans travel with the repo.
   - If you have private user accounts inside it and don't want them on GitHub, uncomment `database/*.db` in `.gitignore` before pushing and run `python database/seed/seed_data.py` after deploying.

3. **Generate fresh secrets for hosting** (do not reuse local defaults online):
   ```bash
   python -c "import secrets; print(secrets.token_hex(32))"
   ```
   Run it twice: once for `SECRET_KEY` and once for `JWT_SECRET`.

---

## 2. Option A — Cloud Deployment (Recommended for Viva / Demo Link)

Deploy the **Backend (Flask + Docker)** on **Render** (or **Railway**) and the **Frontend (React + Vite)** on **Vercel** (or **Netlify**).

### Step A1: Deploy Backend on Render (using `Dockerfile`)
Using the included `Dockerfile` guarantees **Tesseract OCR** and **OpenCV** runtime libraries are installed automatically.

1. Push your project to a GitHub repository.
2. Go to Render → **New** → **Web Service** → connect your repo.
3. Configure:
   - **Runtime:** `Docker` (Render will auto-detect `Dockerfile` at the repo root)
   - **Root Directory:** *(leave blank)*
   - **Health Check Path:** `/api/health`
4. Add **Environment Variables** in Render:

   | Key | Value |
   | :--- | :--- |
   | `SECRET_KEY` | *(paste generated 64-char hex)* |
   | `JWT_SECRET` | *(paste second generated 64-char hex)* |
   | `ADMIN_MASTER_KEY` | *(your personal admin key, or `DSIP-MASTER-ADMIN-2026` if keeping the 1-click unlock button)* |
   | `CORS_ORIGINS` | `https://your-frontend.vercel.app` *(update right after Step A2)* |
   | `FLASK_DEBUG` | `false` |

5. **SQLite Persistence (Important):**
   - Free tiers use **ephemeral storage** — any newly registered users or scans reset whenever the container restarts or redeploys.
   - If you want new users and scans to persist permanently on Render, attach a **Persistent Disk** mounted at `/data` and set:
     ```env
     DATABASE_URL=sqlite:////data/dsip_platform.db
     ```
     Then run `python database/seed/seed_data.py` once from the Render Shell if you want the demo user and sample scans on the new disk.
6. Click **Create Web Service** and copy your backend URL, e.g.:
   `https://dsip-backend.onrender.com`
7. Test it in a browser:
   `https://dsip-backend.onrender.com/api/health` → should return `{"status": "healthy", ...}`.

> **Note for Railway users:** Railway also detects the root `Dockerfile` automatically. Set the same environment variables above, and optionally mount a **Volume** at `/data` with `DATABASE_URL=sqlite:////data/dsip_platform.db`.

---

### Step A2: Deploy Frontend on Vercel

1. Go to Vercel → **Add New** → **Project** → import the same GitHub repository.
2. Configure:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variable**:

   | Key | Value |
   | :--- | :--- |
   | `VITE_API_URL` | `https://dsip-backend.onrender.com/api` *(must include `/api`)* |

4. Click **Deploy** and copy your live frontend URL, e.g.:
   `https://dsip-platform.vercel.app`

---

### Step A3: Connect CORS

1. Go back to your Render/Railway backend → **Environment Variables**.
2. Set `CORS_ORIGINS` to your exact Vercel URL (no trailing slash):
   ```env
   CORS_ORIGINS=https://dsip-platform.vercel.app
   ```
   *(For multiple origins, separate with commas: `https://dsip-platform.vercel.app,http://localhost:5173`)*
3. Save / redeploy the backend service.

---

## 3. Option B — Self-Hosted with Docker (PC or VPS)

Run the backend container anywhere Docker is installed:

```bash
# Build the image
docker build -t dsip-backend .

# Run with your .env file and persist the database folder
docker run -d \
  --name dsip-backend \
  -p 5000:5000 \
  --env-file .env \
  -v "$(pwd)/database:/app/database" \
  dsip-backend
```

On **Windows PowerShell**, replace `$(pwd)` with `${PWD}`:
```powershell
docker run -d `
  --name dsip-backend `
  -p 5000:5000 `
  --env-file .env `
  -v "${PWD}/database:/app/database" `
  dsip-backend
```

For the frontend, build with your backend URL and serve `frontend/dist/`:
```bash
cd frontend
npm install
# Set VITE_API_URL before building (e.g. in frontend/.env)
npm run build
npm run preview
```

---

## 4. Option C — Local Production Run on Windows (Without Docker)

Use `waitress` instead of Flask's development server for your demo/presentation machine:

### Backend
```powershell
venv\Scripts\activate
pip install -r requirements.txt
waitress-serve --host=0.0.0.0 --port=5000 backend.app:app
```
> Make sure `.env` exists at the project root (already configured with `CORS_ORIGINS=http://localhost:5173,http://localhost:5174`). The backend loads `.env` automatically on startup.

### Frontend
```powershell
cd frontend
npm install
npm run build
npm run preview -- --port 5173
```
Open `http://localhost:5173` in your browser.

> **Windows OCR requirement:** Ensure Tesseract OCR is installed at `C:\Program Files\Tesseract-OCR\tesseract.exe` so Image and scanned PDF scanning work locally.

---

## 5. Environment Variables Reference

| Variable | Where | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `SECRET_KEY` | Backend | *(dev fallback)* | Flask session/app signing secret |
| `JWT_SECRET` | Backend | *(dev fallback)* | Signs/verifies user login JWT tokens |
| `ADMIN_MASTER_KEY` | Backend | `DSIP-MASTER-ADMIN-2026` | Unlocks `/api/admin/*` endpoints via `X-Admin-Key` |
| `CORS_ORIGINS` | Backend | `*` (`.env`: localhost 5173/5174) | Allowed frontend origins (comma-separated) |
| `FLASK_DEBUG` | Backend | `false` | Keep `false` outside local debugging |
| `PORT` | Backend | `5000` | Port the backend listens on |
| `DATABASE_URL` | Backend | `sqlite:///database/dsip_platform.db` | Optional override for persistent disk path |
| `VITE_API_URL` | Frontend (build-time) | `http://localhost:5000/api` | Backend REST API base URL (must end with `/api`) |

> **Important:** `VITE_API_URL` is baked into the frontend bundle during `npm run build`. If you change it later, trigger a **redeploy/rebuild** on Vercel/Netlify.

---

## 6. Post-Deployment Verification Checklist

Run through these checks once both services are live:

- [ ] `GET <backend-url>/api/health` returns `200 OK` with `"status": "healthy"`.
- [ ] Frontend loads with no CORS errors in Browser DevTools → Console.
- [ ] **Register** a brand-new user account and verify sign-in works.
- [ ] **Sign in** with demo credentials (`demo@dsip.ai` / `SecurityDemo2026!`) if seeded.
- [ ] **URL Scanner:** test a safe URL and a phishing-style URL (`http://192.168.1.1/login-verify-paypal.com/update-security`).
- [ ] **Message Scanner:** test a phishing SMS and verify threat indicators appear.
- [ ] **Image / PDF / QR Scanners:** upload a sample image, PDF, and QR code.
- [ ] **History & Reports:** open a scan and download its PDF report.
- [ ] **Model Intel [OWNER]:** unlock with your `ADMIN_MASTER_KEY` (or admin login) and verify metrics & diagnostic sandbox load.

---

## 7. Common Issues & Fixes

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **CORS error in browser** | `CORS_ORIGINS` doesn't match frontend URL | Set exact `https://...` URL (no trailing `/`) in backend env vars and redeploy. |
| **Frontend still calls `localhost:5000`** | `VITE_API_URL` missing or added after build | Set `VITE_API_URL=https://<backend>/api` in Vercel/Netlify and **redeploy**. |
| **Image / scanned PDF OCR returns empty text** | `tesseract-ocr` missing on host | Deploy using the included `Dockerfile` (already installs `tesseract-ocr`). |
| **Users/scans disappear after redeploy** | Ephemeral filesystem on free cloud tier | Attach a persistent disk/volume at `/data` and set `DATABASE_URL=sqlite:////data/dsip_platform.db`. |
| **Old login session stops working** | `JWT_SECRET` was changed | Log out and sign in again to get a new JWT signed with the new secret. |
| **First request is slow (30–60s)** | Free hosting service sleeps when idle | Normal on free tiers (e.g., Render Free); wake it by opening `/api/health` before your demo. |
| **Gunicorn worker `database is locked`** | Multiple processes writing to SQLite | Keep `--workers 1 --threads 4` (already configured in `Dockerfile` and `Procfile`). |
| **`AdminDashboard` 1-click unlock fails** | `ADMIN_MASTER_KEY` changed in backend | Enter your custom `ADMIN_MASTER_KEY` manually in the unlock input box. |

