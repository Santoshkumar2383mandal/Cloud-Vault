# ☁️ CloudVault — Frontend

A modern, strictly-typed React 19 web application for cloud file management — featuring a drive explorer, sharing flows, file versioning, public links, search, starred items, trash management, and an admin dashboard.

---

## 🚀 Tech Stack

| | |
|---|---|
| **Framework** | React 19 + TypeScript (strict) |
| **Bundler** | Vite `^7` with manual chunk splitting |
| **Routing** | React Router v7 |
| **State & Data Fetching** | Redux Toolkit + RTK Query (single `baseApi` with `injectEndpoints`) |
| **UI Components** | Material UI v6 |
| **Styling** | MUI `styled()` + theme `styleOverrides` (no inline `sx` for repeated patterns) |
| **Forms** | React Hook Form + Zod resolvers — used on **every** form including single-field forms |
| **Dropdowns** | `react-select` — used consistently for all Select/dropdown inputs |
| **Notifications** | React Toastify |
| **HTTP** | Axios (via RTK Query `axiosBaseQuery`) |

---

## 📂 Project Structure

```
src/
├── components/
│   ├── admin/          # AdminDashboard, Sidebar, Toolbar, Table, Summary cards
│   ├── common/         # Shared styled components (GradientButton, ToolbarButton)
│   ├── file-versions/  # VersionList, VersionDiff, RestoreVersionButton
│   ├── public-links/   # CreatePublicLinkDialog, PublicLinksList, CopyButton
│   ├── search/         # SearchBar, SearchFilters, SearchResultsList
│   ├── sharing/        # ShareNodeDialog, SharedItemRow, SharePermissionSelect (react-select)
│   ├── storage/        # DriveExplorer, DriveToolbar, DriveNodeList, CreateFolder, RenameNodeButton
│   ├── trash/          # TrashList, TrashSearchForm (react-select dropdowns)
│   └── ui/             # Icons barrel, Loading spinner
├── hooks/
│   ├── useCloudinaryUpload.ts   # Client-side signed Cloudinary upload hook
│   └── useDebounceValue.ts      # Debounce hook for search inputs
├── layouts/            # AuthLayout, PublicLayout (shared page shells)
├── pages/              # drive-page, search-page, public-share-page, etc.
├── routes/             # Router config, ProtectedRoute, AdminProtectedRoute
├── services/
│   ├── baseApi.ts      # Single RTK Query createApi() with shared axiosBaseQuery
│   ├── storageApi.ts   # injectEndpoints → storage operations
│   ├── sharingApi.ts   # injectEndpoints → internal sharing
│   ├── fileVersionsApi.ts # injectEndpoints → file version history
│   ├── publicLinksApi.ts # injectEndpoints → public link management
│   ├── searchApi.ts    # injectEndpoints → file search
│   └── adminApi.ts     # injectEndpoints → admin endpoints
├── store/
│   ├── index.ts        # Single baseApi reducer + middleware
│   └── authSlice.ts    # User auth state
├── styles/
│   └── theme.tsx       # MUI theme (palette, typography, component overrides)
└── types/
    ├── auth.ts         # User, auth response types
    ├── common.ts       # ApiResponse, HttpMethod utility types
    └── storage.ts      # StorageNode, Share, PublicLink, FileVersion types
```

---

## 🎨 Design System

- **Theme**: Indigo (`#6366F1`) primary + violet (`#8B5CF6`) secondary
- **Fonts**: Inter (via MUI theme `fontFamily`)
- **Shared styled components** in `components/common/styled-buttons.tsx`:
  - `GradientButton` — indigo-to-violet gradient CTA button
  - `ToolbarButton` — outlined icon+label action button with disabled state
- Component-level `sx` is used only for layout spacing (`mt`, `mb`, `gap`, etc.) — visual styles live in `styled()` or theme overrides

---

## 📋 Forms & Dropdowns Standards

- **React Hook Form** is used on **every** form, including single-field dialogs (e.g. rename, create folder)
- **Zod** schemas are used as RHF resolvers for compile-time + runtime safety
- **`react-select`** is the standard for all dropdown/select components (`SharePermissionSelect`, `TrashSearchForm` filters, etc.)
  - Always mounted with `menuPortalTarget={document.body}` when inside dialogs to prevent z-index clipping

---

## 🛠️ Getting Started

### 1. Environment
```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:8000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id   # optional, for Google login button
```

### 2. Development
```bash
npm install
npm run dev       # http://localhost:5173
```

### 3. Production Build
```bash
npm run build     # tsc + vite build → dist/
npm run preview   # Preview production build locally
```

---

## 📋 Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Type-check + production bundle |
| `npm run preview` | Serve the production `dist/` locally |
| `npm run lint` | ESLint check |

---

## ⚡ Performance

The Vite build uses `manualChunks` to split the bundle into cacheable vendor chunks:

| Chunk | Contents |
|---|---|
| `vendor-react` | `react`, `react-dom` |
| `vendor-router` | `react-router-dom` |
| `vendor-mui` | `@mui/material`, `@emotion/*` |
| `vendor-mui-icons` | `@mui/icons-material` |
| `vendor-redux` | `@reduxjs/toolkit`, `react-redux` |
| `vendor-forms` | `react-hook-form`, `zod`, `@hookform/resolvers`, `react-select` |
| `vendor-utils` | `axios`, `react-toastify` |
| `index` | App source code |

Repeat visitors only re-download the `index` chunk on each deploy — all vendor chunks are long-lived browser cache hits.
