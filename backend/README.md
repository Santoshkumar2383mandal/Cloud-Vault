# ☁️ CloudVault — Backend API

A strictly-typed Node.js REST API for cloud file storage, nested folder management, role-based sharing, file versioning, and administrative oversight.

---

## 🚀 Tech Stack

| | |
|---|---|
| **Runtime** | Node.js + TypeScript (strict mode) |
| **Framework** | Express.js `^4.18` |
| **ORM** | Prisma `^6` |
| **Database** | PostgreSQL |
| **Cache** | Redis (`ioredis`) |
| **Storage** | Cloudinary (signed direct uploads) |
| **Auth** | JWT access + refresh tokens, Google OAuth2 |
| **Validation** | `express-validator` (auth routes) · Zod + `validateRequest` middleware (all other routes) |
| **Email** | Nodemailer (SMTP) |
| **Containerization** | Docker + Docker Compose |

---

## 🏗️ Architecture

Strict **Controller → Service → Repository → Model** layering:

```
app/
├── admin/          # Dashboard analytics, user overview, admin file explorer
├── auth/           # JWT auth, Google OAuth, password reset via email
│   ├── auth.validator.ts    # express-validator rules for auth routes
│   └── auth.schemas.ts      # (future) Zod schemas
├── common/
│   ├── config/     # Zod-validated env, Cloudinary client
│   ├── middleware/ # JWT guard, RBAC, Zod validateRequest, rate limiters, error handler
│   ├── prisma.ts   # Singleton Prisma client
│   └── services/   # Permission resolution service (batched, N+1-free)
├── file-versions/  # Version history, text diffing, version restore
├── public-links/   # Signed ephemeral public share links
├── search/         # Cross-feature file/folder search with filters
├── sharing/        # Node-level VIEW/EDIT internal permissions
├── starred/        # Star/unstar nodes, list starred items
├── storage/        # File/folder CRUD, Cloudinary sync, breadcrumbs
└── trash/          # Soft-delete, restore, auto-purge
prisma/
└── schema.prisma   # DB schema (User, StorageNode, Share, PublicLink, FileVersion, etc.)
```

**Key principles:**
- Zero `any` — enforced by `tsconfig` strict mode
- Business logic lives exclusively in the service layer
- All API inputs validated at the **route layer** before reaching controllers
- Consistent middleware order: `validateRequest → authenticate → rateLimiter → controller`
- `AppError` → global error middleware → consistent JSON error responses
- Batched permission resolution — no N+1 queries

---

## 🔒 Security

- **JWT** — short-lived access tokens (7d) + refresh tokens (30d)
- **Google OAuth2** — Passport.js strategy
- **RBAC** — `USER` / `ADMIN` roles with route-level guards
- **Node permissions** — recursive ancestor traversal for inherited `VIEW`/`EDIT` rights
- **Password hashing** — `bcryptjs`
- **Signed Cloudinary uploads** — server generates signatures, client uploads directly
- **Rate limiting** — per-endpoint `express-rate-limit` limiters (auth, uploads, sharing, search, admin, trash, feeds, file versions, starred) + `globalApiLimiter` catch-all

---

## 🛡️ Validation Strategy

| Module | Library | Where Applied |
|---|---|---|
| Auth (signup, login, passwords) | `express-validator` | Route middleware |
| Storage, Sharing, Trash, Search, Starred, File Versions, Public Links | Zod (`validateRequest`) | Route middleware |

Middleware order for all non-auth routes:
```
validateRequest(zodSchema) → authenticate → rateLimiter → controller
```

---

## 🛠️ Getting Started

### 1. Environment
```bash
cp .env.example .env
```

Required variables:
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/cloudstorage"
PORT=8000
BASE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development

JWT_SECRET=your_secret
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRE=30d

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=you@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM=you@gmail.com

CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
CLOUDINARY_UPLOAD_FOLDER=cloudstorage
CLOUDINARY_UPLOAD_PRESET=your_preset
```

### 2. Local Development
```bash
npm install
npx prisma migrate dev      # Apply schema migrations
npx prisma generate         # Generate Prisma client
npm run dev                 # Starts ts-node-dev on PORT (default 8000)
```

### 3. Production Build
```bash
npm run build       # tsc → dist/
npm start           # node dist/index.js
```

### 4. Docker
```bash
docker compose up --build   # API + PostgreSQL + Redis
```

---

## 📋 Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start dev server with hot reload (ts-node-dev) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production build |
| `npx prisma migrate dev` | Apply DB migrations (dev) |
| `npx prisma migrate deploy` | Apply DB migrations (production) |
| `npx prisma studio` | Open Prisma visual DB browser |

---

## 🐳 Docker

`docker-compose.yml` includes:
- **API** service (multi-stage Dockerfile — builder + lean runner)
- **PostgreSQL** service with named volume
- **Redis** service

All services share an internal network. Environment variables are mapped from `.env`.
