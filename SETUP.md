# Setup and Deployment Guide

## Quick Start (Local Development)

### Prerequisites
- Python 3.12+
- Node.js 22+
- PostgreSQL 16 (or Docker)

### 1. Configure Environment
```bash
cp .env.example backend/.env
```

For Docker Compose, copy the template to the repository root as `.env` instead;
Compose reads its substitution variables there.

Edit `backend/.env` and set at minimum:
- `GROQ_API_KEY` -- get free at https://console.groq.com
- `JWT_SECRET_KEY` -- run: `python -c "import secrets; print(secrets.token_hex(32))"`

### 2. Start with Docker (easiest)
```bash
docker-compose up --build
```
App available at: http://localhost:8080

### 3. Start manually
```bash
# Terminal 1: Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173 | API Docs: http://localhost:8000/docs

---

## Google OAuth Setup

1. Go to https://console.cloud.google.com
2. Create or select a project
3. Navigate to APIs and Services > Credentials
4. Click + Create Credentials > OAuth 2.0 Client ID
5. Application type: Web application
6. Add Authorized redirect URIs:
   - Local: `http://localhost:8000/api/auth/google/callback`
   - Production: `https://your-site.netlify.app/api/auth/google/callback`
7. Copy Client ID and Client Secret to your `.env`

---

## Netlify deployment

Netlify serves React and proxies API requests to a separate FastAPI container.
The root Dockerfile remains usable for a standalone deployment.

1. Provision PostgreSQL. Build the root Dockerfile on a Python container host
   with a public HTTPS endpoint. Set `DATABASE_URL`, a stable `JWT_SECRET_KEY`
   generated with `python -c "import secrets; print(secrets.token_hex(32))"`,
   `APP_ENV=production` and `COOKIE_SECURE=true`. The entrypoint runs migrations.
   Keep database credentials, signing keys and optional Groq and Google secrets
   on the backend. Verify `/api/health/ready` before connecting the frontend.
2. Import the GitHub repository into Netlify. Keep the root `netlify.toml`
   settings. Set the build variable `API_ORIGIN` to the backend HTTPS origin
   (for example `https://api.example.com`) without a path. Leave `VITE_API_URL`
   unset. Use a separate test backend for untrusted previews or disable them.
3. Set backend `FRONTEND_URL` and `CORS_ORIGINS` to the exact public Netlify
   origin. For Google login, register the Netlify site URL followed by
   `/api/auth/google/callback` in Google Cloud and as `GOOGLE_REDIRECT_URI`.
4. Deploy and check `/api/health/ready` through Netlify. Rebuild whenever the
   backend origin changes. The build writes proxy rules before the React
   fallback in `dist/_redirects`.

### Release verification

Before publishing, install `backend/requirements-dev.txt` and run the backend
tests, plus `npm run lint`, `npm run test`, and `npm run build` in `frontend`.
Review and commit the intended changes before deploying from GitHub; local
uncommitted changes are not included in GitHub deployments.

After deployment, check `/health`, refresh a nested frontend route, register a
test account, sign in, save and reload a profile, and request an analysis.
`/health` confirms the API process is running; it does not verify PostgreSQL.
Check deployment logs for database initialization errors if authentication or
profile persistence fails.

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | No | Enables the Groq-backed AI response; the app has a local fallback |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET_KEY` | Yes | Secret for JWT signing (min 32 chars) |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | No | OAuth callback URL |
| `FRONTEND_URL` | No | Frontend URL for OAuth redirects |
| `CORS_ORIGINS` | No | Comma-separated allowed origins |
| `APP_ENV` | No | Set to `production` outside Docker; the production Dockerfile already sets it |
| `COOKIE_SECURE` | No | Set to `true` outside Docker; the production Dockerfile already sets it |
