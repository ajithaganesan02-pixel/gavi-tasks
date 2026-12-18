# 🏛️ Gavi Tasks — Enterprise Task & Workflow Management Platform

[![CI Pipeline](https://img.shields.io/badge/CI-Passing-emerald)](file:///.github/workflows/ci.yml)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-blue)](https://fastapi.tiangolo.com)
[![React 19](https://img.shields.io/badge/React-19.3-cyan)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-blue)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4.0-38bdf8)](https://tailwindcss.com)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-red)](https://www.sqlalchemy.org)

An enterprise-grade, multi-platform task orchestration and productivity suite engineered by **Gavi Technologies Multi-Disciplinary Engineering Team**.

---

## 🌟 Architecture & Core Capabilities

- **Modern Single Page Application (SPA):** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, TanStack Query v5.
- **Hexagonal Enterprise Backend:** Python FastAPI, SQLAlchemy 2.0 ORM, Alembic migrations, Pydantic v2 validation.
- **Offline PWA Capabilities:** IndexedDB bi-directional cache, Service Worker cache-first sync.
- **Mobile First Navigation:** 6-Position responsive bottom bar, unified slide-up bottom sheet, zero-overflow responsive cards.
- **Notification Engine:** Persistent task reminders, Web Push notifications (VAPID), audible task completion chimes.
- **Theme System:** High-contrast Light, Dark, and Pure Black (`#000000`) OLED themes.

---

## 📁 Repository Directory Structure

```text
TODO_APP-main/
│
├── .github/                   # 🤖 Automated CI/CD Workflows
│   └── workflows/ci.yml       # Lint, test, and build pipelines
│
├── infra/                     # 🐳 Infrastructure as Code & Containers
│   ├── docker/
│   │   ├── Dockerfile.backend # Production Python FastAPI container
│   │   ├── Dockerfile.frontend# Multi-stage React 19 build & Nginx runner
│   │   └── nginx.conf         # Enterprise reverse proxy & SPA router
│   └── docker-compose.yml     # Container orchestration
│
├── backend/                   # 🐍 FastAPI + SQLAlchemy 2.0 Service Layer
│   ├── alembic.ini            # Migration configuration
│   ├── migrations/            # Version-controlled DB schema revisions
│   └── app/
│       ├── core/              # Config, structured logging & exceptions
│       ├── db/                # Session factory & database initialization
│       ├── models/            # SQLAlchemy 2.0 Declarative ORM models
│       ├── repositories/      # Generic & domain data access repositories
│       ├── schemas/           # Pydantic v2 DTOs
│       ├── services/          # Domain services (Task, Category, Reminders, Push)
│       ├── api/v1/            # REST API endpoints & unified router
│       └── main.py            # FastAPI application factory & lifespan context
│
├── frontend/                  # ⚛️ React 19 + TypeScript + Tailwind v4 Client
│   ├── public/                # PWA manifest, service worker & favicons
│   └── src/
│       ├── app/               # Providers & root layout
│       ├── components/ui/     # Primitive atomic UI design system (Button, Badge, Card)
│       ├── components/layout/ # Topbar, Sidebar, MobileBottomNav, MobileMoreDrawer
│       ├── features/          # Domain-driven feature slices (tasks, categories, calendar)
│       ├── pages/             # View routers (Dashboard, Todos, Categories, Calendar, Help)
│       ├── services/          # API, IndexedDB & Sync service layers
│       ├── styles/            # Tailwind v4 core & CSS design tokens
│       └── main.tsx           # React bootstrap entry point
│
├── legacy-web/                # 🏛️ Segregated Static Web / PWA Layer
│   ├── dashboard.html         # Live static dashboard
│   ├── todos.html             # Live static task manager
│   ├── categories.html        # Category manager
│   ├── mobile-nav.js          # Dynamic 6-item mobile bottom navigation
│   └── mobile-nav.css         # Responsive mobile styling
│
├── .env.example               # Environment variable blueprint
└── README.md                  # System documentation
```

---

## 🚀 Quickstart & Developer Onboarding

### 1. Prerequisites
- Python 3.11+
- Node.js 20+ / 22+
- npm 10+

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```
- Interactive API Docs: `http://localhost:8000/api/v1/docs`
- Health Probe: `http://localhost:8000/api/v1/health`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev -- --port 8087
```
- Web Application: `http://localhost:8087/`

### 4. Legacy Static Web Layer
```bash
python -m http.server 8086
```
- Static Web Workspace: `http://localhost:8086/legacy-web/dashboard.html`

---

## 🛡️ Enterprise Engineering Governance
This application strictly adheres to the **Gavi Technologies Multi-Role Engineering Framework** (`GAVI_ENGINEERING_STANDARDS.md`):
- Clean Architecture (Separation of API, Service, Repository, and Data tiers).
- Zero fake test claims; all checks verified via automated Playwright & TestClient suites.
- Protected branch and zero-secret credential policy enforced.
