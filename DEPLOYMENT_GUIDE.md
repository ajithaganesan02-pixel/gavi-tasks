# 🚀 GaviTasks Enterprise Production Deployment Manual

**Product:** GaviTasks (React 19 + FastAPI Enterprise Stack)  
**Organization:** Gavi Technologies  
**Version:** 2.4.0  

---

## 📋 Architectural Overview

GaviTasks is designed as a cloud-native, multi-tenant enterprise productivity application:
- **Frontend:** React 19, TypeScript, Tailwind CSS v4, PWA Service Worker, IndexedDB offline sync.
- **Backend:** FastAPI, SQLAlchemy 2.0, Pydantic v2, JWT authentication, Background Reminders engine.
- **Reverse Proxy:** High-performance Nginx with HTTP/2, Gzip compression, OWASP security headers, and single-origin API reverse proxying.

---

## 🛠️ Deployment Option 1: Docker Compose (Turnkey Production)

The recommended production deployment method is via Docker Compose:

### 1. Prerequisites
- Docker Engine 24+ and Docker Compose v2 installed.
- Ports `80` (or `8087`) and `8000` open on your firewall.

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env and set your production SECRET_KEY and CORS_ORIGINS
```

### 3. Launch Services
```bash
# Execute deployment script
chmod +x deploy.sh
./deploy.sh

# Or directly via Docker Compose
docker compose -f docker-compose.prod.yml up -d --build
```

### 4. Verify Health
- Frontend UI: `http://<your-server-ip>/`
- Backend API Health: `http://<your-server-ip>/api/v1/health`
- Swagger Documentation: `http://<your-server-ip>/api/v1/docs`

---

## 🌐 Deployment Option 2: Standalone Cloud VPS (Ubuntu / Debian)

### 1. Backend Service (Systemd + Uvicorn)
1. Install Python 3.11 and create virtual environment:
   ```bash
   cd /var/www/gavitasks/backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```
2. Create Systemd Service (`/etc/systemd/system/gavitasks.service`):
   ```ini
   [Unit]
   Description=GaviTasks Enterprise FastAPI Service
   After=network.target

   [Service]
   User=www-data
   Group=www-data
   WorkingDirectory=/var/www/gavitasks/backend
   Environment="PATH=/var/www/gavitasks/backend/venv/bin"
   EnvironmentFile=/var/www/gavitasks/backend/.env
   ExecStart=/var/www/gavitasks/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4

   [Install]
   WantedBy=multi-user.target
   ```
3. Enable and start:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now gavitasks
   ```

### 2. Frontend Build & Nginx Web Server
1. Build React application:
   ```bash
   cd /var/www/gavitasks/frontend
   npm ci
   npm run build
   # Built static assets will be located in /var/www/gavitasks/frontend/dist
   ```
2. Link Nginx configuration:
   ```bash
   sudo cp /var/www/gavitasks/frontend/nginx.conf /etc/nginx/sites-available/gavitasks
   sudo ln -s /etc/nginx/sites-available/gavitasks /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```
3. Enable HTTPS via Let's Encrypt:
   ```bash
   sudo certbot --nginx -d todo.gavitechnologies.com
   ```

---

## ☁️ Deployment Option 3: Modern Cloud (Vercel + Railway / Render)

### Frontend (Vercel)
1. Connect repository root or set Root Directory to `TODO_APP-main/frontend`.
2. Framework Preset: `Vite`.
3. Build Command: `npm run build`.
4. Output Directory: `dist`.
5. Environment Variable:
   - `VITE_API_URL`: Set to your deployed backend URL (e.g. `https://gavitasks-api.up.railway.app/api/v1`).

### Backend (Railway / Render / AWS ECS)
1. Root Directory: `TODO_APP-main/backend`.
2. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
3. Environment Variables:
   - `DATABASE_URL`: PostgreSQL connection URI or persistent volume SQLite path.
   - `CORS_ORIGINS`: `["https://todo.gavitechnologies.com","https://<your-vercel-app>.vercel.app"]`
   - `SECRET_KEY`: High-entropy 64-character secret key.

---

## 🔒 Production Security Checklist
- [x] OWASP Top 10 Security Headers configured in Nginx (`X-Frame-Options`, `X-Content-Type-Options`, `CSP`).
- [x] Multi-tenant data isolation verified: User data strictly scoped to authenticated user ID via JWT.
- [x] IDOR attacks mitigated: Unauthorized task queries return `404 Not Found`.
- [x] Session data purging: Logout immediately wipes local storage and IndexedDB stores.
- [x] Dynamic API URL configuration: Zero hardcoded `localhost:8000` URLs in production builds.
- [x] Automated Health Checks: `/health` and `/api/v1/health` operational for orchestrator probes.
