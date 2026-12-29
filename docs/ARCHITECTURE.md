# System Architecture & Security Design

This document outlines the full-stack architecture, data isolation model, secrets management, and centralized error handling strategy for the Task Management Application.

---

## High-Level System Flow

```mermaid
flowchart LR
    Browser["React + Vite Client\n(Tailwind, Zustand, Recharts)"]
    API["Express.js REST API\n(Helmet, CORS, Morgan, Swagger)"]
    MW["Middleware Pipeline\n(authMiddleware, validateMiddleware)"]
    Ctrl["Controllers\n(authController, taskController)"]
    DB[("MongoDB / Atlas\n(Mongoose Models + Indexes)")]
    Secrets["Secrets Adapter\n(config/secrets.js)"]
    ENV[(".env\n(Local Dev)")]
    GCP["GCP Secret Manager\n(Production Optional)"]

    Browser -- "HTTPS/JSON + Bearer JWT" --> API
    API --> MW --> Ctrl --> DB
    API -. "Startup" .-> Secrets
    Secrets -- "USE_GCP_SECRETS=false" --> ENV
    Secrets -- "USE_GCP_SECRETS=true" --> GCP
```

---

## Backend Layer Responsibilities

| Layer | Directory | Responsibility |
| --- | --- | --- |
| **Entry Point** | `server.js` | Loads secrets, connects to MongoDB, starts HTTP server, handles `SIGINT`/`SIGTERM`/unhandled errors gracefully |
| **App Composition** | `src/app.js` | Configures Helmet, CORS allowlist, body limits (`100kb`), Morgan logging, `/api/health`, `/api-docs`, routes, and error handlers |
| **Config** | `src/config/` | `secrets.js` (`.env` / GCP Secret Manager), `db.js` (Mongoose connection), `swagger.js` (OpenAPI 3.0.3 spec) |
| **Routes** | `src/routes/` | Maps HTTP verbs & paths to validation, auth middleware, and controllers |
| **Middleware** | `src/middleware/` | Reusable JWT verification, Zod request validation, and centralized error formatting |
| **Validators** | `src/validators/` | Strict Zod schemas for auth payloads, task CRUD payloads, ObjectId params, and list query params |
| **Controllers** | `src/controllers/` | Business logic, ownership enforcement, safe sorting/filtering, and MongoDB aggregation |
| **Models** | `src/models/` | Mongoose schemas, bcrypt password hashing hook, `toJSON` transforms, and indexes |

---

## Database Schema & Indexing

### `users` Collection
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `_id` (`id` in JSON) | `ObjectId` | Auto-generated primary key |
| `name` | `String` | Required, trimmed, 2–100 chars |
| `email` | `String` | Required, unique, lowercase, trimmed, max 254 chars |
| `password` | `String` | Required, `select: false`, bcrypt hash (10 salt rounds) |
| `createdAt` / `updatedAt` | `Date` | Managed by Mongoose `timestamps` |

### `tasks` Collection
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `_id` (`id` in JSON) | `ObjectId` | Auto-generated primary key |
| `user_id` | `ObjectId` (ref `User`) | Required, **indexed** — enforces ownership |
| `title` | `String` | Required, trimmed, max 150 chars |
| `description` | `String` | Optional, default `""`, max 2000 chars |
| `priority` | `String` enum | `Low` \| `Medium` \| `High` (default `Medium`) |
| `status` | `String` enum | `Pending` \| `In Progress` \| `Completed` (default `Pending`) |
| `due_date` | `Date \| null` | Optional deadline |
| `createdAt` / `updatedAt` | `Date` | Managed by Mongoose `timestamps` |

**Indexes:**
- `{ user_id: 1 }` — fast per-user scoping
- `{ user_id: 1, status: 1, priority: 1 }` — fast filtering & dashboard `$group` aggregation
- `{ user_id: 1, createdAt: -1 }` — default chronological listing
- `{ user_id: 1, due_date: 1 }` — deadline sorting

---

## Security Design

1. **Password Hashing (`bcryptjs`):**
   - Passwords are never stored in plain text. A Mongoose `pre('save')` hook hashes modified passwords with `SALT_ROUNDS = 10`.
   - `password` has `select: false` so it is omitted from queries by default, and `toJSON()` always strips `password` and `__v`.
   - Login uses a single generic error (`"Invalid email or password."`) to prevent email/user enumeration.

2. **JWT Authentication:**
   - Tokens carry only `{ sub: userId }` (no PII or passwords in token payload) and expire after `JWT_EXPIRES_IN` (default `7d`).
   - `authMiddleware.js` verifies signature and expiration, confirms the referenced user still exists in MongoDB, and attaches sanitized `req.user`.
   - All `/api/tasks/*` routes mount `router.use(authMiddleware)`.

3. **Strict Per-User Ownership Enforcement:**
   - `POST /api/tasks` always assigns `user_id: req.user.id` from the verified token — never from `req.body`.
   - `GET /api/tasks` scopes both the list query and the `$group` stats aggregation to `{ user_id: new mongoose.Types.ObjectId(req.user.id) }`.
   - `GET / PUT / DELETE /api/tasks/:id` run `findOwnedTask(taskId, req.user.id)`: returns `404` if missing and `403` if owned by another user.
   - `PUT /api/tasks/:id` explicitly whitelists updatable fields (`title`, `description`, `priority`, `status`, `due_date`) so `user_id` cannot be reassigned (mass-assignment protection).

4. **Input Validation & Injection Prevention:**
   - Every endpoint validates `body`, `params`, and `query` via Zod (`validateMiddleware.js`), replacing `req[target]` with sanitized typed output.
   - Title search escapes regex metacharacters (`escapeRegex`) before constructing MongoDB `$regex`, preventing ReDoS and regex injection.
   - Sorting uses an explicit allowlist (`createdAt`, `due_date`).

5. **HTTP Hardening:**
   - `helmet()` sets secure HTTP response headers.
   - `cors()` enforces an origin allowlist from `CLIENT_ORIGIN` / `CLIENT_URL` (while permitting non-browser tools like Postman/curl with no `Origin` header).
   - Request body sizes are capped at `100kb`.

6. **Secrets Management (`config/secrets.js`):**
   - Local development reads from `.env` (git-ignored).
   - When `USE_GCP_SECRETS=true`, `@google-cloud/secret-manager` is lazy-loaded to fetch `MONGO_URI` and `JWT_SECRET` from GCP Secret Manager using Application Default Credentials.
   - Raw secret values and DB URIs are never printed in logs or error messages.
   - In non-production, unreachable GCP falls back to `.env` with a warning; in production, startup fails fast.

---

## Centralized Error Handling Strategy

All synchronous and asynchronous errors flow via `next(error)` into `errorHandler` in `backend/src/middleware/errorMiddleware.js`, returning a consistent JSON contract:

```json
{
  "success": false,
  "message": "Human-readable safe message",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address" }
  ]
}
```

| Error Source | HTTP Status | Sanitized Client Response |
| --- | --- | --- |
| `AppError` (operational) | Explicit (`400`, `401`, `403`, `404`, `409`, ...) | Controlled operational message + optional `errors[]` |
| `ZodError` | `400` | `"Validation failed"` with field-level `errors[]` |
| Mongoose `CastError` | `400` | `"Invalid identifier provided for field ..."` |
| Mongoose `ValidationError` | `400` | `"Validation failed"` with field-level `errors[]` |
| MongoDB duplicate key (`11000`) | `409` | `"A record with this <field> already exists."` |
| `JsonWebTokenError` | `401` | `"Invalid authentication token."` |
| `TokenExpiredError` | `401` | `"Authentication token has expired. Please log in again."` |
| Malformed JSON (`SyntaxError`) | `400` | `"Malformed JSON payload."` |
| Unhandled / unexpected error | `500` | `"An unexpected server error occurred."` (no stack trace or secrets leaked) |

`notFoundHandler` catches unmatched routes and forwards a clean `404 AppError`. Server-side logging records only `err.name` and `err.message` for `5xx` errors (never dumping request bodies, tokens, headers, or connection URIs).
