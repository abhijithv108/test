# Task Management Application

A full-stack, responsive, multi-user **Task Management Application** built with React (Vite), Tailwind CSS, Zustand, Node.js, Express.js, and MongoDB (Mongoose).

> **Build Status:** Phase 1 complete — project structure and core configuration initialized. Backend API, frontend state management, UI/UX, and full documentation will be implemented in subsequent phases.

## Project Structure

```text
task-manager/
├── backend/
│   ├── src/
│   │   ├── config/          # Database, Secret Manager adapter, Swagger setup
│   │   ├── controllers/     # Auth and task route handlers
│   │   ├── middleware/      # JWT auth, Zod validation, error handling
│   │   ├── models/          # Mongoose schemas (User, Task)
│   │   ├── routes/          # Express route definitions
│   │   ├── validators/      # Zod request validation schemas
│   │   └── app.js           # Express app setup
│   ├── server.js            # Entry point (loads secrets, connects DB, starts server)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios client and API modules
│   │   ├── components/      # common/, layout/, dashboard/, tasks/
│   │   ├── pages/           # Login, Register, Dashboard, Tasks, Profile
│   │   ├── store/           # Zustand stores (auth, task, theme)
│   │   ├── routes/          # ProtectedRoute wrapper
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── STATE_MANAGEMENT.md
│   ├── ARCHITECTURE.md
│   ├── API.md
│   └── postman_collection.json
├── .gitignore
└── README.md
```

## Planned Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Zustand, React Router DOM, Axios, Lucide React, Recharts, React Hot Toast
- **Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs, Zod, Helmet, CORS, Morgan, dotenv
- **Secrets Management:** `.env` for local development + `@google-cloud/secret-manager` adapter when `USE_GCP_SECRETS=true`
- **API Docs:** Swagger UI (`/api-docs`) and Postman collection (`docs/postman_collection.json`)

_Full setup instructions, environment variable reference, database initialization, GCP Secret Manager guide, API overview, and screenshots will be completed in Phase 5._
