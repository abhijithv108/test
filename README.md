# TaskFlow — Task Management Application

A production-grade, responsive, multi-user **Task Management Application** built with **React (Vite)**, **Tailwind CSS**, **Zustand**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**. Users can securely register, log in with JWT authentication, create/update/delete their own tasks, filter/sort/search across tasks, track completion status with interactive charts, and toggle Light/Dark mode.

---

## Live Demo

| Service | URL |
| --- | --- |
| **Frontend (Vercel)** | _Add deployed URL here (e.g. `https://taskflow.vercel.app`)_ |
| **Backend API (Render)** | _Add deployed URL here (e.g. `https://taskflow-api.onrender.com/api`)_ |
| **Swagger Docs** | _Add deployed URL here (e.g. `https://taskflow-api.onrender.com/api-docs`)_ |

---

## Features

- **Multi-User Authentication (JWT + bcryptjs):** Registration, login, protected routes, persistent session verification on reload, and automatic `401` logout/redirect.
- **Strict Data Isolation:** Every task query, update, and deletion verifies ownership (`user_id === req.user.id`) so users can never view or modify another user's tasks.
- **Full Task CRUD:** Create, view, edit, quick status change, and delete tasks with a custom confirmation modal (no `window.confirm`).
- **Search, Filter, Sort & Pagination:** Debounced case-insensitive title search (regex-escaped), filter by status and priority, sort by creation date or due date (`asc`/`desc`), and server-side pagination.
- **Dashboard Analytics:** 4 KPI stat cards (Total, Pending, In Progress, Completed) plus dark-mode-aware **Recharts** visualizations (Status Donut Chart & Priority Bar Chart).
- **Overdue Indicators:** Subtle overdue badges for tasks past their due date that are not yet completed.
- **Modern Responsive UI:** Collapsible desktop sidebar, mobile slide-over drawer, responsive table/card layouts, toast notifications, and persisted Light/Dark mode.
- **Security & Secret Management:** Helmet headers, configured CORS allowlist, Zod request validation, centralized error handling (no stack/secret leaks), and optional **GCP Secret Manager** adapter (`USE_GCP_SECRETS=true`).
- **Interactive API Docs:** OpenAPI 3.0 Swagger UI at `/api-docs` and importable Postman collection in `docs/postman_collection.json`.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18 (Vite), Tailwind CSS, Zustand, React Router DOM v6, Axios, Lucide React, Recharts, React Hot Toast |
| **Backend** | Node.js, Express.js 4, MongoDB + Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, Zod, Helmet, CORS, Morgan, `dotenv` |
| **Secrets** | Local `.env` (default) + Google Cloud Secret Manager (`@google-cloud/secret-manager`) |
| **Docs & Tooling** | Swagger UI (`/api-docs`), Postman Collection v2.1, Git (conventional commits) |

---

## Folder Structure

```text
task-manager/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                 # Mongoose connection & graceful disconnect
│   │   │   ├── secrets.js            # .env / GCP Secret Manager loader
│   │   │   └── swagger.js            # OpenAPI 3.0.3 specification
│   │   ├── controllers/
│   │   │   ├── authController.js     # Register, login, profile handlers
│   │   │   └── taskController.js     # Scoped CRUD, filtering, stats aggregation
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # Reusable JWT Bearer verification
│   │   │   ├── errorMiddleware.js    # Centralized sanitized error handler
│   │   │   └── validateMiddleware.js # Zod request validation factory
│   │   ├── models/
│   │   │   ├── User.js               # User schema (bcrypt pre-save hook)
│   │   │   └── Task.js               # Task schema (indexed user_id + compounds)
│   │   ├── routes/
│   │   │   ├── authRoutes.js         # /api/auth/*
│   │   │   └── taskRoutes.js         # /api/tasks/* (protected)
│   │   ├── validators/
│   │   │   ├── authValidator.js      # Zod auth schemas
│   │   │   └── taskValidator.js      # Zod task schemas
│   │   └── app.js                    # Express app setup
│   ├── server.js                     # Entry point & graceful shutdown
│   ├── Dockerfile                    # Production Node 20 Alpine image
│   ├── .dockerignore
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── axiosClient.js        # Bearer token & 401 auto-logout interceptor
│   │   │   ├── authApi.js            # Auth API helpers
│   │   │   └── taskApi.js            # Task API helpers
│   │   ├── components/
│   │   │   ├── common/               # Badges, ConfirmModal, EmptyState, ThemeToggle
│   │   │   ├── layout/               # AppLayout, Sidebar, Navbar
│   │   │   ├── dashboard/            # StatCard, TaskCharts
│   │   │   └── tasks/                # TaskList, TaskModal
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Tasks.jsx
│   │   │   └── Profile.jsx
│   │   ├── store/
│   │   │   ├── useAuthStore.js
│   │   │   ├── useTaskStore.js
│   │   │   └── useThemeStore.js
│   │   ├── routes/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── Dockerfile                    # Multi-stage Vite build + Nginx SPA server
│   ├── nginx.conf                    # SPA fallback routing for Nginx
│   ├── vercel.json                   # SPA rewrite rules for Vercel
│   ├── .dockerignore
│   ├── .env.example
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── package.json
├── docs/
│   ├── API.md                        # Complete REST endpoint reference
│   ├── ARCHITECTURE.md               # System diagram, security & error handling
│   ├── STATE_MANAGEMENT.md           # Zustand design, state shapes & data flow
│   └── postman_collection.json       # Importable Postman v2.1 collection
├── docker-compose.yml                # Full stack (MongoDB + Backend + Frontend)
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** `>= 18.0.0` (LTS recommended) and **npm**
- **MongoDB** (either a local MongoDB server or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- **Git**

---

## Local Setup (Step-by-Step)

### 1. Clone the Repository
```bash
git clone <your-github-repo-url>
cd task-manager
```

### 2. Install Backend Dependencies & Configure `.env`
```bash
cd backend
npm install
cp .env.example .env
```
*(On Windows PowerShell: `Copy-Item .env.example .env`)*

Update `backend/.env` with your MongoDB connection string and a strong random `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Install Frontend Dependencies & Configure `.env`
```bash
cd ../frontend
npm install
cp .env.example .env
```
*(On Windows PowerShell: `Copy-Item .env.example .env`)*

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | Runtime mode (`development`, `production`, `test`) |
| `PORT` | No | `5000` | Port for the Express HTTP server |
| `CLIENT_URL` | No | `http://localhost:5173` | Allowed frontend origin(s) for CORS (`CLIENT_ORIGIN` is also supported; `http://localhost:5173` is always included) |
| `MONGO_URI` | Yes (local mode) | — | MongoDB connection URI (local or Atlas) |
| `JWT_SECRET` | Yes (local mode) | — | Secret key used to sign/verify JWT tokens (use 32+ random characters) |
| `JWT_EXPIRES_IN` | No | `7d` | Token lifetime (e.g., `1d`, `7d`) |
| `USE_GCP_SECRETS` | No | `false` | Set `true` to load `MONGO_URI` and `JWT_SECRET` from GCP Secret Manager |
| `GCP_PROJECT_ID` | If GCP enabled | — | Google Cloud project ID hosting the secrets |
| `GCP_MONGO_URI_SECRET` | No | `task-manager-mongo-uri` | Secret ID for `MONGO_URI` in GCP Secret Manager |
| `GCP_JWT_SECRET_NAME` | No | `task-manager-jwt-secret` | Secret ID for `JWT_SECRET` in GCP Secret Manager |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `http://localhost:5000/api` | Base URL for backend REST API (`VITE_API_BASE_URL` is also supported as a fallback) |
| `VITE_APP_NAME` | No | `TaskFlow` | Display name for the frontend app |

> **Never commit `.env` files or GCP service account JSON keys.** All sensitive files are excluded in `.gitignore`.

---

## Database Initialization

MongoDB is schemaless at the database level; **Mongoose automatically creates the collections and indexes** when the backend starts and writes the first document:

- **`users` collection:** unique index on `email`, hashed `password` (`bcryptjs`, 10 salt rounds).
- **`tasks` collection:** single-field index on `user_id` plus compound indexes on `{ user_id: 1, status: 1, priority: 1 }`, `{ user_id: 1, createdAt: -1 }`, and `{ user_id: 1, due_date: 1 }`.

To initialize locally with **MongoDB Atlas**:
1. Create a free M0 cluster and database user.
2. Add your IP address (or `0.0.0.0/0` for dev testing) under **Network Access**.
3. Copy the SRV connection string into `backend/.env` as `MONGO_URI`.

---

## Optional: GCP Secret Manager Setup

The backend includes a clean adapter in [`backend/src/config/secrets.js`](backend/src/config/secrets.js) so the app works locally without GCP credentials and uses Secret Manager in cloud production.

1. Enable the Secret Manager API:
   ```bash
   gcloud services enable secretmanager.googleapis.com
   ```
2. Create the required secrets:
   ```bash
   echo -n "mongodb+srv://<user>:<password>@<cluster>/taskmanager" | \
     gcloud secrets create task-manager-mongo-uri --data-file=-

   echo -n "<your-strong-random-jwt-secret>" | \
     gcloud secrets create task-manager-jwt-secret --data-file=-
   ```
3. Grant the runtime service account access:
   ```bash
   gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
     --member="serviceAccount:YOUR_SA@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
     --role="roles/secretmanager.secretAccessor"
   ```
4. Set environment variables in your deployment environment:
   ```env
   NODE_ENV=production
   USE_GCP_SECRETS=true
   GCP_PROJECT_ID=your-gcp-project-id
   GCP_MONGO_URI_SECRET=task-manager-mongo-uri
   GCP_JWT_SECRET_NAME=task-manager-jwt-secret
   ```
   In **non-production**, if GCP Secret Manager is unreachable and local `.env` values exist, the loader logs a warning and falls back to `.env`. In **production**, it fails fast to prevent running with stale or missing secrets.

---

## Running the Applications

Open two terminal windows:

### Terminal 1 — Backend API
```bash
cd backend
npm run dev      # Development with nodemon (or `npm start` for production)
```
- API base URL: `http://localhost:5000/api`
- Health check: `http://localhost:5000/api/health`
- Swagger UI: `http://localhost:5000/api-docs`

### Terminal 2 — Frontend App
```bash
cd frontend
npm run dev
```
- Web app URL: `http://localhost:5173`

*(Note for Windows PowerShell users: if `npm.ps1` is blocked by execution policy, use `npm.cmd` instead of `npm`.)*

### Production Build (Frontend)
```bash
cd frontend
npm run build    # Outputs optimized assets to frontend/dist/
npm run preview  # Preview the production bundle locally
```

---

## Docker Setup

Run the complete stack (MongoDB 7 + Express API + Nginx-served React frontend) with a single command using [`docker-compose.yml`](docker-compose.yml):

```bash
# Optionally export strong secrets or place them in a local .env (never commit it)
export JWT_SECRET="replace_with_a_strong_random_secret_min_32_chars"
docker compose up --build
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000/api`
- **Swagger UI:** `http://localhost:5000/api-docs`

To stop containers:
```bash
docker compose down
```

---

## Deployment (Render + Vercel)

### Backend on Render
1. Create a new **Web Service** pointing to this repository with **Root Directory:** `backend`.
2. **Build Command:** `npm install` | **Start Command:** `npm start`
3. Set environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://<your-vercel-domain>`.

### Frontend on Vercel
1. Import this repository with **Root Directory:** `frontend` (Vite preset auto-detected).
2. Set environment variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
3. [`frontend/vercel.json`](frontend/vercel.json) handles SPA rewrites so refreshing `/dashboard`, `/tasks`, or `/profile` never returns a 404.

---

## API Overview

Full request/response documentation is available in [`docs/API.md`](docs/API.md), interactively at **`/api-docs`**, and via [`docs/postman_collection.json`](docs/postman_collection.json).

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register user, hash password, return JWT + user |
| `POST` | `/api/auth/login` | Public | Authenticate credentials, return JWT + user |
| `GET` | `/api/auth/profile` | Bearer JWT | Return current authenticated user |
| `POST` | `/api/tasks` | Bearer JWT | Create task scoped to current user |
| `GET` | `/api/tasks` | Bearer JWT | List user's tasks (`search`, `status`, `priority`, `sortBy`, `order`, `page`, `limit`) + dashboard `stats` |
| `GET` | `/api/tasks/:id` | Bearer JWT | Get single task (ownership enforced) |
| `PUT` | `/api/tasks/:id` | Bearer JWT | Update task (ownership enforced) |
| `DELETE` | `/api/tasks/:id` | Bearer JWT | Delete task (ownership enforced) |

---

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System flow diagram, security design, and error handling strategy.
- [`docs/STATE_MANAGEMENT.md`](docs/STATE_MANAGEMENT.md) — Why Zustand, store architecture diagram, state shapes, auth persistence, and filter sync.
- [`docs/API.md`](docs/API.md) — Complete REST endpoint reference with sample requests & responses.
- [`docs/postman_collection.json`](docs/postman_collection.json) — Importable Postman collection with automatic token/taskId capture.

---

## Screenshots

Add screenshots of the running application before final submission:

| Screen | Preview |
| --- | --- |
| Login / Register (Light & Dark) | _Add screenshot here (`docs/screenshots/auth.png`)_ |
| Dashboard (KPI Cards & Charts) | _Add screenshot here (`docs/screenshots/dashboard.png`)_ |
| Task Management (Table, Filters & Modal) | _Add screenshot here (`docs/screenshots/tasks.png`)_ |
| Mobile Responsive View | _Add screenshot here (`docs/screenshots/mobile.png`)_ |

---

## License

MIT
