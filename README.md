# CloudVault — Cloud Storage Platform

CloudVault is a scalable, secure, and high-performance cloud storage solution. Built with strict TypeScript and a clean, layered architecture, it delivers a premium user experience inspired by industry leaders like Google Drive.

## Platform Highlights

- **Hierarchical Node Storage**: Infinite nested folder structures powered by a robust recursive SQL schema and CTE query optimization.
- **Enterprise-Grade Security**: JWT authentication strictly managed via `httpOnly` cookies to eliminate XSS vulnerability vectors, alongside bcrypt password hashing.
- **Granular Role-Based Access Control (RBAC)**: Fine-grained permissions (`OWNER`, `VIEW`, `EDIT`) with deep cascading inheritance across folder trees and batched query resolution.
- **Performance Optimized**: Frontend route lazy-loading (`React.lazy` + `Suspense`), Vite manual chunk splitting, and backend N+1 query prevention.
- **Public & Secure Sharing**: Generate time-limited, cryptographically signed public share links or securely invite registered users.
- **Direct-to-Cloud Uploads**: Client-side media uploading via signed Cloudinary presets, completely offloading bandwidth and buffering from the application server.
- **Comprehensive Admin Console**: Global file exploration, user management, and system-wide activity feeds.
- **Advanced Search & Intelligence**: Filename, MIME type, and ownership filtering with debounced querying.

---

## Architecture & Engineering Standards

CloudVault enforces strict architectural boundaries to guarantee maintainability and type safety across the monorepo.

### Backend: Clean Architecture
The Node.js/Express backend strictly adheres to a layered design:
**Router ➔ Controller ➔ Service ➔ Repository ➔ Database**

- **Type Safety Pipeline**: 100% strictly typed middleware. Every incoming request payload, query, and parameter is validated using **Zod** before hitting the controller (`validateRequest`).
- **Data Access Layer**: **Prisma ORM** manages PostgreSQL interactions, isolating complex raw SQL logic (like parent-child graph traversals) via Repositories.
- **Stateless & Scalable**: Fully stateless backend services; session management is handled solely via cryptographically verified JWTs.
- **Centralized Error Handling**: Unified standard API error responses ensuring clean logs and preventing stack-trace leaks in production environments.

### Frontend: Modern React Ecosystem
The React 19 frontend emphasizes performance, predictability, and a premium aesthetic.

- **State Management**: **Redux Toolkit** handles global UI state (like authentication), while **RTK Query** (`baseApi`) automates data fetching, polling, and intelligent cache invalidation.
- **Code Splitting**: Vite is configured with advanced manual chunk boundaries, and React Router lazily loads route boundaries to ensure blazing fast First Contentful Paint.
- **Type-Safe DTOs**: Frontend interfaces strictly mirror backend Data Transfer Objects (DTOs), eliminating undefined behaviors and `any` types.
- **Design System**: Built on top of **Material UI (MUI) v6**, heavily customized with React `styled()` components and central theme overrides to enforce consistent, non-inline styling.

---

## Technology Stack

### Backend Infrastructure
| Component | Technology |
|---|---|
| **Runtime** | Node.js + TypeScript (Strict) |
| **Framework** | Express.js |
| **Database** | PostgreSQL |
| **ORM** | Prisma 6 |
| **Validation** | Zod |
| **Authentication** | JWT (`httpOnly` cookies) + bcryptjs |
| **Blob Storage** | Cloudinary |

### Frontend Application
| Component | Technology |
|---|---|
| **Framework** | React 19 + TypeScript (Strict) |
| **Build Tool** | Vite |
| **Routing** | React Router v7 |
| **State & API** | Redux Toolkit + RTK Query |
| **UI Library** | Material UI (MUI) v6 |
| **Forms** | React Hook Form + Zod Resolvers |
| **Notifications**| React Toastify |

---

## Getting Started

### Prerequisites
- Node.js `≥ 18.x`
- PostgreSQL `≥ 14.x`
- Cloudinary Account (for blob storage)

### 1. Backend Setup

```bash
cd backend

# Configure your environment
cp .env.example .env
# Important: Set DATABASE_URL, JWT_SECRET, and CLOUDINARY credentials in .env

# Install dependencies
npm install

# Initialize database schema and generate Prisma client
npx prisma migrate dev

# Start the development server
npm run dev
# The API will be available at http://localhost:8000
```

### 2. Frontend Setup

```bash
cd frontend

# Configure your environment
cp .env.example .env
# Important: Ensure VITE_API_URL matches your backend URL (e.g., http://localhost:8000)

# Install dependencies
npm install

# Start the development server
npm run dev
# The application will be available at http://localhost:5173
```

### 3. Docker Quickstart (Full Stack)

You can run the entire platform (PostgreSQL, Redis, Node Backend, and React Frontend) using Docker Compose from the root directory.

```bash
# 1. Ensure you have copied the environment variables for the backend
cp backend/.env.example backend/.env
# Update backend/.env with your secrets

# 2. Build and start the entire stack
docker-compose up --build -d

# Services available at:
# Frontend: http://localhost:5173
# Backend: http://localhost:8000
```

---

## Security Posture

- **No `localStorage` Tokens**: Access and refresh tokens are managed exclusively via secure, `httpOnly`, `SameSite=Lax` cookies, neutralizing Cross-Site Scripting (XSS) payload attacks.
- **Strict CORS Policy**: Restricted origins matching and explicit credentials inclusion.
- **Input Sanitization**: Zero trust policy for client data; Zod schemas rigorously validate and strip excess payload data at the entry point middleware.
- **Parametrized Queries**: Prisma safely parameters all standard queries, and explicit `Prisma.join()` is utilized for array interpolations in recursive `$queryRaw` statements to prevent SQL injections.

---

## License
MIT License
