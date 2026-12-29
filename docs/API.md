# REST API Reference

**Base URL (local):** `http://localhost:5000/api`  
**Interactive Swagger UI:** `http://localhost:5000/api-docs`  
**Raw OpenAPI JSON:** `http://localhost:5000/api-docs.json`  
**Postman Collection:** [`docs/postman_collection.json`](postman_collection.json)

Protected endpoints require the HTTP header:
```http
Authorization: Bearer <jwt_token>
```

---

## Health

### `GET /api/health`
Public liveness probe.

**Response `200 OK`:**
```json
{
  "success": true,
  "status": "ok",
  "timestamp": "2026-12-29T10:15:00.000Z"
}
```

---

## Authentication

### `POST /api/auth/register`
Creates a new user account, hashes password with `bcryptjs`, and issues a JWT.

**Request Body:**
```json
{
  "name": "Abhijith Kumar",
  "email": "abhijith@example.com",
  "password": "Password123",
  "confirmPassword": "Password123"
}
```
*(Note: `confirmPassword` is optional for direct API clients; when provided, it must match `password`.)*

**Response `201 Created`:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "<jwt_token>",
    "user": {
      "id": "6771234567890abcdef12345",
      "name": "Abhijith Kumar",
      "email": "abhijith@example.com",
      "createdAt": "2026-12-29T10:15:00.000Z",
      "updatedAt": "2026-12-29T10:15:00.000Z"
    }
  }
}
```

**Errors:** `400 Bad Request` (validation failure), `409 Conflict` (email already exists).

---

### `POST /api/auth/login`
Authenticates an existing user and returns a JWT + sanitized user object.

**Request Body:**
```json
{
  "email": "abhijith@example.com",
  "password": "Password123"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<jwt_token>",
    "user": {
      "id": "6771234567890abcdef12345",
      "name": "Abhijith Kumar",
      "email": "abhijith@example.com",
      "createdAt": "2026-12-29T10:15:00.000Z",
      "updatedAt": "2026-12-29T10:15:00.000Z"
    }
  }
}
```

**Errors:** `400 Bad Request`, `401 Unauthorized` (`"Invalid email or password."`).

---

### `GET /api/auth/profile` 🔒
Returns the currently authenticated user (never includes `password`).

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "6771234567890abcdef12345",
      "name": "Abhijith Kumar",
      "email": "abhijith@example.com",
      "createdAt": "2026-12-29T10:15:00.000Z"
    }
  }
}
```

**Errors:** `401 Unauthorized`.

---

## Tasks (All Protected 🔒)

### `POST /api/tasks`
Creates a task automatically scoped to `req.user.id`.

**Request Body:**
```json
{
  "title": "Finalize API documentation",
  "description": "Verify Swagger UI and Postman collection endpoints",
  "priority": "High",
  "status": "In Progress",
  "due_date": "2026-12-30T00:00:00.000Z"
}
```

| Field | Type | Required | Allowed / Constraints |
| --- | --- | --- | --- |
| `title` | string | Yes | 1–150 chars |
| `description` | string | No | max 2000 chars (default `""`) |
| `priority` | enum | No | `Low`, `Medium`, `High` (default `Medium`) |
| `status` | enum | No | `Pending`, `In Progress`, `Completed` (default `Pending`) |
| `due_date` | ISO string \| null | No | Valid date or `null` |

**Response `201 Created`:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "task": {
      "id": "6771234567890abcdef99999",
      "user_id": "6771234567890abcdef12345",
      "title": "Finalize API documentation",
      "description": "Verify Swagger UI and Postman collection endpoints",
      "priority": "High",
      "status": "In Progress",
      "due_date": "2026-12-30T00:00:00.000Z",
      "createdAt": "2026-12-29T10:16:00.000Z",
      "updatedAt": "2026-12-29T10:16:00.000Z"
    }
  }
}
```

---

### `GET /api/tasks`
Lists only the authenticated user's tasks with filtering, sorting, pagination, and overall dashboard summary counts.

**Query Parameters:**

| Param | Type | Default | Allowed |
| --- | --- | --- | --- |
| `search` | string | `""` | Case-insensitive title substring match |
| `status` | enum | — | `All`, `Pending`, `In Progress`, `Completed` |
| `priority` | enum | — | `All`, `Low`, `Medium`, `High` |
| `sortBy` | enum | `createdAt` | `createdAt`, `due_date` |
| `order` | enum | `desc` | `asc`, `desc` |
| `page` | integer | `1` | `>= 1` |
| `limit` | integer | `10` | `1`–`100` |

**Example:** `GET /api/tasks?search=api&status=In%20Progress&priority=High&sortBy=due_date&order=asc&page=1&limit=10`

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "6771234567890abcdef99999",
        "user_id": "6771234567890abcdef12345",
        "title": "Finalize API documentation",
        "description": "Verify Swagger UI and Postman collection endpoints",
        "priority": "High",
        "status": "In Progress",
        "due_date": "2026-12-30T00:00:00.000Z",
        "createdAt": "2026-12-29T10:16:00.000Z",
        "updatedAt": "2026-12-29T10:16:00.000Z"
      }
    ],
    "stats": {
      "total": 12,
      "pending": 4,
      "inProgress": 3,
      "completed": 5
    },
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalItems": 1,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

---

### `GET /api/tasks/:id`
Retrieves a single task belonging to the authenticated user.

**Response `200 OK`:** `{ "success": true, "data": { "task": { ... } } }`  
**Errors:** `400` (invalid ObjectId), `401` (unauthorized), `403` (belongs to another user), `404` (not found).

---

### `PUT /api/tasks/:id`
Updates one or more allowed fields (`title`, `description`, `priority`, `status`, `due_date`) on an owned task.

**Request Body:**
```json
{
  "status": "Completed",
  "priority": "Medium"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "task": { "...updated task..." }
  }
}
```

**Errors:** `400` (empty body / validation / invalid ID), `401`, `403`, `404`.

---

### `DELETE /api/tasks/:id`
Deletes a task belonging to the authenticated user.

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": {
    "deletedId": "6771234567890abcdef99999"
  }
}
```

**Errors:** `400`, `401`, `403`, `404`.

---

## Error Format

All errors return a uniform JSON payload without stack traces or internal secrets:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Task title is required"
    }
  ]
}
```
