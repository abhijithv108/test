# State Management Architecture (`Zustand`)

This document explains why **Zustand** was selected for client-side state management, how the three stores are structured, and how authentication persistence, `401` handling, and task filtering stay synchronized.

---

## Why Zustand Over Redux Toolkit or React Context?

| Criteria | Zustand (Chosen) | Redux Toolkit | React Context |
| --- | --- | --- | --- |
| **Boilerplate** | Minimal — single `create()` hook per domain | Moderate — slices, actions, reducers, `<Provider>` | Low setup, verbose for complex updates |
| **Re-render Performance** | Selector-based subscriptions (`useTaskStore(s => s.stats)`) avoid unnecessary re-renders | Selector-based (`useSelector`) | Any value change re-renders all consumers |
| **Bundle Footprint** | ~1 kB gzipped | Larger (`@reduxjs/toolkit` + `react-redux`) | Built-in (0 kB) |
| **Outside-React Access** | Direct `useAuthStore.getState()` / `useTaskStore.getState()` for Axios interceptors | Requires exporting `store` instance | Not directly accessible outside components |
| **Persistence** | Built-in `persist` middleware (`useThemeStore`) | Requires `redux-persist` | Manual `useEffect` + `localStorage` |
| **Interview Readability** | Very easy to trace async actions and state transitions | More indirection | Harder to scale async data + filters |

**Summary:** For a focused multi-user application with three clean domains (auth, tasks, theme), Zustand delivers Redux-grade predictability and selector performance with a fraction of the code and zero provider nesting.

---

## Store Architecture Diagram

```mermaid
flowchart TB
    subgraph UI["React Components & Pages"]
        Pages["Login / Register / Dashboard / Tasks / Profile"]
        Guard["ProtectedRoute"]
        ThemeBtn["ThemeToggle"]
    end

    subgraph Stores["Zustand Stores"]
        Auth["useAuthStore\n(user, token, isAuthenticated,\nisInitialized, loading, error)"]
        Task["useTaskStore\n(tasks, stats, filters,\npagination, loading, submitting, error)"]
        Theme["useThemeStore\n(isDark + persist middleware)"]
    end

    subgraph API["API Layer (Axios)"]
        Client["axiosClient\n(Bearer token + 401 handler)"]
        AuthAPI["authApi.js"]
        TaskAPI["taskApi.js"]
    end

    subgraph Storage["Browser Storage"]
        LS_Token[("localStorage\ntm_auth_token")]
        LS_Theme[("localStorage\ntm_theme_preference")]
    end

    Pages --> Auth
    Pages --> Task
    Guard --> Auth
    ThemeBtn --> Theme

    Auth --> AuthAPI
    Task --> TaskAPI
    AuthAPI --> Client
    TaskAPI --> Client

    Auth -. "setUnauthorizedHandler(logout)" .-> Client
    Auth -- "on logout: resetStore()" --> Task
    Auth <--> LS_Token
    Theme <--> LS_Theme
```

---

## State Shapes & Actions

### 1. `useAuthStore` (`frontend/src/store/useAuthStore.js`)

| Field | Type | Description |
| --- | --- | --- |
| `user` | `object \| null` | `{ id, name, email, createdAt }` from backend |
| `token` | `string \| null` | Active JWT token (persisted in `localStorage`) |
| `isAuthenticated` | `boolean` | `true` only after login/register or verified `/auth/profile` |
| `isInitialized` | `boolean` | Prevents `/login` flicker on hard refreshes while verifying token |
| `loading` | `boolean` | Active request flag for auth actions |
| `error` | `string \| null` | Normalized user-safe error message |

**Actions:**
- `register(payload)` — Calls `POST /api/auth/register`, persists JWT, updates user/auth state.
- `login(payload)` — Calls `POST /api/auth/login`, persists JWT, updates user/auth state.
- `logout()` — Removes JWT from `localStorage`, resets auth state, and calls `useTaskStore.getState().resetStore()` so a subsequent user never sees cached tasks.
- `fetchProfile()` — Calls `GET /api/auth/profile` to validate the stored token and refresh user details; clears token on `401`/`403`.
- `initializeAuth()` — Called once in `App.jsx` on mount; verifies existing token or marks `isInitialized: true` immediately.
- `clearError()` — Clears banner error state.

### 2. `useTaskStore` (`frontend/src/store/useTaskStore.js`)

| Field | Type | Description |
| --- | --- | --- |
| `tasks` | `Task[]` | Current page of tasks owned by the user |
| `stats` | `object` | `{ total, pending, inProgress, completed }` (computed server-side across all user tasks) |
| `filters` | `object` | `{ search, status, priority, sortBy, order, page, limit }` |
| `pagination` | `object` | `{ page, limit, totalItems, totalPages, hasNextPage, hasPrevPage }` |
| `loading` | `boolean` | Active fetch indicator (drives list skeleton) |
| `submitting` | `boolean` | Active create/update/delete indicator (drives modal spinner) |
| `error` | `string \| null` | Normalized error message |

**Actions:**
- `fetchTasks(overrideFilters?)` — Calls `GET /api/tasks` with cleaned params; uses a monotonically increasing `activeFetchId` counter to discard stale out-of-order responses during fast typing.
- `createTask(payload)` — Calls `POST /api/tasks`, then re-fetches so `stats` and pagination remain server-accurate.
- `updateTask(id, payload)` — Calls `PUT /api/tasks/:id`, then re-fetches so status counts and active filters remain consistent.
- `deleteTask(id)` — Calls `DELETE /api/tasks/:id`; if the deleted item was the sole item on a page `> 1`, automatically decrements `page` before re-fetching.
- `setFilter(keyOrObject, value?)` — Patches one or multiple filters and automatically resets `page` to `1` whenever any non-pagination filter changes.
- `resetFilters()` — Restores default filter values.
- `resetStore()` — Clears cached tasks/stats and increments `activeFetchId` (called on logout).

### 3. `useThemeStore` (`frontend/src/store/useThemeStore.js`)

| Field | Type | Description |
| --- | --- | --- |
| `isDark` | `boolean` | Current theme mode (hydrated from `localStorage` or OS preference) |

**Actions:**
- `toggleTheme()` — Flips `isDark`, toggles `dark` class on `document.documentElement`, and persists to `localStorage` (`tm_theme_preference`).
- `setDarkMode(value)` — Sets explicit theme value and applies class.
- `applyTheme()` — Ensures the DOM `<html>` class matches store state on mount.

---

## Data Flow Lifecycle

```mermaid
sequenceDiagram
    actor User
    participant Page as Tasks.jsx / Dashboard.jsx
    participant Store as useTaskStore
    participant API as taskApi / axiosClient
    participant Server as Express API + MongoDB

    User->>Page: Type search query / change filter
    Page->>Page: Debounce search (300ms)
    Page->>Store: setFilter('search', term) -> resets page to 1
    Page->>Store: fetchTasks(nextFilters)
    Store->>Store: Increment activeFetchId, set loading = true
    Store->>API: GET /api/tasks?search=...&page=1
    API->>API: Attach Authorization: Bearer <token>
    API->>Server: HTTP Request
    Server-->>API: 200 { tasks, stats, pagination } (or 401)
    alt 401 Unauthorized
        API->>API: Invoke unauthorizedHandler() -> logout() + clear tasks
        API-->>User: Redirect to /login
    else 200 OK & requestId matches activeFetchId
        API-->>Store: Parsed payload
        Store->>Store: Update tasks, stats, pagination, loading = false
        Store-->>Page: Re-render subscribed components
    end
```

---

## Auth Persistence & Avoiding Circular Imports

1. **Token-only persistence:** Only the JWT string (`tm_auth_token`) is persisted in `localStorage` — user profile details are *not* trusted from storage. On every app load, `initializeAuth()` verifies the token with `GET /api/auth/profile`.
2. **Dependency Inversion for `401` auto-logout:**
   - `axiosClient.js` does **not** import `useAuthStore.js` (which would create a circular dependency because `useAuthStore.js` imports `authApi.js` → `axiosClient.js`).
   - Instead, `axiosClient.js` exports `setUnauthorizedHandler(fn)`, and `useAuthStore.js` registers its `logout` action at module initialization.
   - Credential endpoints (`/auth/login`, `/auth/register`) are explicitly excluded from the auto-logout redirect so invalid login attempts display inline errors cleanly.

---

## Filter Synchronization & Race-Condition Safety

- **Single source of truth:** `filters` lives in `useTaskStore`, so both `Dashboard.jsx` and `Tasks.jsx` stay synchronized with query parameters sent to the backend.
- **Automatic page reset:** Filtering by `search`, `status`, or `priority` resets `page` back to `1` so users never land on an empty page after narrowing results.
- **Empty/`All` stripping:** `cleanTaskParams()` in `taskApi.js` removes empty strings and `'All'` sentinel values before sending query params so Zod validation on the backend receives clean input.
- **Out-of-order protection:** Fast typing triggers multiple requests; `activeFetchId` guarantees only the latest request updates store state.
