# TaskFlow — Modular ToDo App

> AFS × Reboot Tech Challenge | Summer LEAP 2026

A production-grade, fully containerized ToDo application with JWT authentication, built as a multi-tier system with independent Docker containers.

---

## Quick Start

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd todo-app

# 2. Create environment file
cp .env.example .env
# Edit .env — change passwords and JWT_SECRET

# 3. Launch everything
docker compose up --build

# App is live at:
#   Frontend  → http://localhost:3000
#   Backend   → http://localhost:5000
#   DB        → localhost:5432
```

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Docker Network                    │
│                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌────────┐ │
│  │   Frontend   │───▶│   Backend    │───▶│  DB    │ │
│  │  React+Vite  │    │ Express+Node │    │Postgres│ │
│  │  Nginx:3000  │    │   Port:5000  │    │ :5432  │ │
│  └──────────────┘    └──────────────┘    └────────┘ │
└─────────────────────────────────────────────────────┘
```

Three isolated containers communicate via a private Docker bridge network (`todo_network`). The frontend never talks to the database — all data flows through the backend API.

### Technology Choices

| Layer    | Technology           | Reason                                              |
|----------|----------------------|-----------------------------------------------------|
| Frontend | React 18 + Vite      | Fast HMR, modern bundling, broad ecosystem          |
| Styling  | Tailwind CSS         | Utility-first, zero runtime CSS-in-JS overhead      |
| Backend  | Node.js + Express    | Lightweight, non-blocking I/O, huge npm ecosystem   |
| Validation | Zod               | Schema-first validation with TypeScript-ready types |
| Database | PostgreSQL 16        | ACID-compliant, relational, UUID support            |
| Auth     | JWT (jsonwebtoken)   | Stateless, scalable, no server-side session storage |
| Passwords | bcrypt (12 rounds) | Industry standard, adaptive cost factor             |
| Proxy    | Nginx                | Static asset serving + API reverse proxy            |

---

## Authentication Approach

The app uses **stateless JWT authentication**:

1. User registers or logs in → backend validates credentials, hashes password with bcrypt (12 rounds)
2. On success, a signed JWT is returned (7-day expiry, configurable)
3. Frontend stores the token in `localStorage` and attaches it as `Authorization: Bearer <token>` on every API request
4. Backend middleware (`authenticate.js`) verifies the JWT signature and attaches the decoded user to `req.user`
5. All todo routes are protected — requests without a valid token receive `401 Unauthorized`

Security hardening applied:
- Constant-time bcrypt comparison prevents timing attacks on login
- Helmet.js sets secure HTTP headers
- Rate limiting on auth endpoints (20 req / 15 min)
- Input validation and sanitization via Zod schemas
- Passwords never logged or returned in API responses
- Non-root user inside Docker containers

---

## Database Schema

```sql
users
  id          UUID  PRIMARY KEY  (gen_random_uuid)
  name        VARCHAR(100)
  email       VARCHAR(255)  UNIQUE
  password    TEXT           -- bcrypt hash
  created_at  TIMESTAMPTZ
  updated_at  TIMESTAMPTZ    -- auto-updated via trigger

todos
  id          UUID  PRIMARY KEY
  user_id     UUID  → users.id  ON DELETE CASCADE
  title       VARCHAR(255)
  description TEXT
  completed   BOOLEAN  DEFAULT false
  priority    ENUM('low','medium','high')  DEFAULT 'medium'
  due_date    DATE
  created_at  TIMESTAMPTZ
  updated_at  TIMESTAMPTZ    -- auto-updated via trigger
```

Indexes on `users.email`, `todos.user_id`, `todos.completed`, `todos.priority` for fast filtered queries.

---

## API Reference

### Auth
| Method | Endpoint          | Auth | Description       |
|--------|-------------------|------|-------------------|
| POST   | `/api/auth/register` | —  | Create account    |
| POST   | `/api/auth/login`    | —  | Login, get token  |
| GET    | `/api/auth/me`       | ✓  | Get current user  |

### Todos
| Method | Endpoint                 | Description         |
|--------|--------------------------|---------------------|
| GET    | `/api/todos`             | List todos (filterable: `?completed=true&priority=high&sort=due_date`) |
| GET    | `/api/todos/:id`         | Get single todo     |
| POST   | `/api/todos`             | Create todo         |
| PATCH  | `/api/todos/:id`         | Update todo         |
| PATCH  | `/api/todos/:id/toggle`  | Toggle completed    |
| DELETE | `/api/todos/:id`         | Delete todo         |

---

## Environment Variables

| Variable       | Default                  | Description                     |
|----------------|--------------------------|---------------------------------|
| `DB_NAME`      | `todoapp`                | PostgreSQL database name        |
| `DB_USER`      | `todouser`               | PostgreSQL username             |
| `DB_PASSWORD`  | —                        | PostgreSQL password (**change**)|
| `JWT_SECRET`   | —                        | JWT signing secret (**change**) |
| `JWT_EXPIRES_IN` | `7d`                   | Token expiry                    |
| `CORS_ORIGIN`  | `http://localhost:3000`  | Allowed frontend origin         |

---

## Project Structure

```
todo-app/
├── docker-compose.yml
├── .env.example
├── database/
│   └── init.sql              # Schema + triggers
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── index.js           # App entry, middleware setup
│       ├── config/database.js # pg Pool
│       ├── middleware/
│       │   ├── auth.js        # JWT verification
│       │   ├── validate.js    # Zod schemas + factory
│       │   └── errorHandler.js
│       ├── controllers/
│       │   ├── authController.js
│       │   └── todoController.js
│       └── routes/
│           ├── auth.js
│           └── todos.js
└── frontend/
    ├── Dockerfile
    ├── nginx.conf             # SPA routing + API proxy
    ├── package.json
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css          # Tailwind + custom components
        ├── context/AuthContext.jsx
        ├── services/api.js    # Axios instance + interceptors
        └── components/
            ├── Auth/{Login,Register}.jsx
            ├── Todo/{TodoList,TodoItem,TodoForm}.jsx
            └── Layout/{Navbar,ProtectedRoute}.jsx
```

---

## Development (without Docker)

```bash
# Backend
cd backend
cp .env.example .env   # set DB_HOST=localhost
npm install
npm run dev            # nodemon hot-reload on :5000

# Frontend
cd frontend
npm install
npm run dev            # Vite dev server on :3000 (proxies /api → :5000)
```
