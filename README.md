# FixFlow: React Frontend + NestJS Backend (Assignment 4)

**Course:** CS-301 Full Stack Web Development, Fall 2026, Air University Islamabad
**Assignment:** Assignment-4 (CLO-3, GA-4)
**Student:** Roman Fatima (241878)

FixFlow is a campus maintenance system. Requesters report faults, the dispatcher assigns a technician who covers that category, the technician fixes it, and the requester confirms the repair and rates the work.

This assignment adds a **ReactJS frontend** with **components, state management and routing**, connected to the **NestJS + TypeORM backend from Assignment 3**, to make a fully working application.

```
FSWD_ASSIGNMENT_4/
├── backend/    NestJS REST API + SQLite (TypeORM), from Assignment 3 with small additions for the frontend
├── frontend/   React 19 + Vite + React Router + Axios
└── docs/       Screenshots
```

![Dispatcher overview](docs/screenshots/05-dispatcher-dashboard.jpg)

---

## 1. How to run

Requirements: **Node.js 18 or 20+** and **npm 9+**. No database server is needed: the backend uses an embedded SQLite file.

Open two terminals.

**Terminal 1: backend (port 3000)**

```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run start:dev
```

The API runs at `http://localhost:3000/api`. On first start it creates `data/fixflow.sqlite` and seeds the demo users, categories and two sample requests.

**Terminal 2: frontend (port 5173)**

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The Vite dev server forwards every `/api` call to the backend on port 3000.

From the root folder you can also run `npm run install:all`, then `npm run backend` and `npm run frontend` in two terminals.

### Demo accounts

Every account uses the password **`Password123`**. The login page also has one-click buttons for each account.

| Role | Email | Can do |
| --- | --- | --- |
| Dispatcher | `dispatcher@fixflow.edu` | See every request, assign technicians, manage categories, see technician workload |
| Technician | `tech.ali@fixflow.edu` | Electrical and IT Support jobs: start work, resolve with a note |
| Technician | `tech.hamza@fixflow.edu` | Plumbing and Furniture jobs |
| Technician | `tech.usman@fixflow.edu` | IT Support and Electrical jobs |
| Requester | `sarah.ahmed@fixflow.edu` | Report, edit, cancel, confirm, reopen, rate |
| Requester | `bilal.hassan@fixflow.edu` | Same as above |

New users can register from the app. Registration always creates a requester, as the backend requires.

### A full walkthrough

1. Sign in as **Dr. Sarah Ahmed**, click **Report an issue**, and create a request (e.g. category *IT Support*).
2. Sign out and sign in as the **Dispatcher**. Open the request and click **Assign technician**. Only technicians who cover that category and have a free slot can be picked.
3. Sign in as **Ali Khan**. Open the job, click **Start work**, then **Mark as resolved** and describe the fix.
4. Sign in as **Sarah** again. Click **Confirm it's fixed** (or **Still broken, reopen**), then **Rate the repair**.

The track at the top of every request shows each step and when it happened. The history lists who changed what.

---

## 2. What the frontend implements

### 2.1 Components

Small, reusable components, grouped by purpose (`frontend/src/components`):

| Folder | Components |
| --- | --- |
| `layout/` | `AppLayout` (sidebar, mobile menu, `<Outlet/>`), `PageHeader`, `Logo` |
| `routing/` | `ProtectedRoute` (sign-in and role guard), `GuestRoute` |
| `common/` | `StatusBadge`, `PriorityBadge`, `RoleBadge`, `Modal`, `FormField`, `Pagination`, `StarRating`, `Pipeline`, `SlotMeter`, `Spinner`, `ErrorBanner`, `EmptyState` |
| `requests/` | `RequestTable`, `RequestFilters`, `RequestForm` (shared by create and edit), `LifecycleTrack`, `StatusTimeline`, `RequestActions`, `ActionDialogs` (assign, resolve, reopen, feedback, confirm) |

Pages live in `frontend/src/pages`: `LoginPage`, `RegisterPage`, `DashboardPage` (separate requester, technician and dispatcher views), `RequestsPage`, `NewRequestPage`, `EditRequestPage`, `RequestDetailPage`, `TechniciansPage`, `CategoriesPage`, `NotAllowedPage`, `NotFoundPage`.

### 2.2 State management

Global state uses the **React Context API with `useReducer`**. Each store has a reducer, an action set and a custom hook:

| Store | File | Holds | Actions |
| --- | --- | --- | --- |
| Auth | `context/AuthContext.jsx` | signed-in user, `status` (`checking` / `authenticated` / `guest`), session-expired flag | `LOGIN_SUCCESS`, `RESTORE_SUCCESS`, `RESTORE_FAILED`, `SESSION_EXPIRED`, `LOGOUT` |
| Categories | `context/CategoriesContext.jsx` | category list shared by forms, filters and tables | `FETCH_START`, `FETCH_SUCCESS`, `FETCH_ERROR`, `UPSERT`, `RESET` |
| Toasts | `context/ToastContext.jsx` | on-screen notifications | `add`, `remove` |

Local and server state:

- `hooks/useApi.js` is a reducer-based hook that loads data and tracks `loading`, `error` and `data`, with `reload()`. It ignores responses that arrive after a newer request.
- Forms keep their own state with `useState`, plus client-side validation (`utils/validation.js`) that mirrors the backend DTO rules.
- On the request list, the **URL query string is the state** for filters and page number (`useSearchParams`). Filtered views can be bookmarked, survive a reload and work with the back button.

The JWT is kept in `localStorage`. On reload, `AuthContext` calls `GET /api/auth/me` to restore the session. If the server rejects the token later, the Axios client signals `AuthContext` and the user is sent to the login page with a "session expired" message.

### 2.3 Routing (React Router v7)

| Path | Who | Page |
| --- | --- | --- |
| `/login`, `/register` | guests only | Sign in, create account |
| `/dashboard` | all roles | Role-specific overview |
| `/requests` | all roles | List with search, filters and pagination (the backend scopes results by role) |
| `/requests/new` | requester | Report an issue |
| `/requests/:id` | anyone allowed to see it | Detail, lifecycle track, history, actions |
| `/requests/:id/edit` | requester (own OPEN request) | Edit |
| `/technicians`, `/categories` | dispatcher | Workload, category management |
| `*` | | 404 page |

- `ProtectedRoute` sends signed-out users to `/login` and remembers the page they wanted. After an expired session, signing in returns them there. After an explicit sign-out, the next person starts on their own dashboard.
- A user with the wrong role sees a "not part of your role" page instead of the screen.

### 2.4 Frontend–backend connectivity

- `api/client.js` holds one **Axios instance** (`baseURL` from `VITE_API_URL`, default `/api`).
  - The **request interceptor** adds `Authorization: Bearer <token>`.
  - The **response interceptor** unwraps the backend's `{ success, data, requestId }` envelope. It turns error responses (`{ statusCode, message }`, including validation arrays) into an `ApiError` with a readable message, and ends the session on a 401.
- `api/fixflowApi.js` is a service layer with one function per endpoint: auth, categories, requests (create, list, get, update, cancel, assign, start, resolve, close, reopen, feedback) and dashboard.
- In development the **Vite proxy** forwards `/api` to `http://localhost:3000`. **CORS** is also enabled on the backend, so `VITE_API_URL=http://localhost:3000/api` works too.

Every business rule is still enforced by the backend: the 5-active-request limit, the 3-job technician limit, category matching and allowed status changes. The UI shows these rules before the user hits them. It disables full technicians and shows remaining slots, and it displays any server error inside the form or dialog that caused it.

---

## 3. Backend changes for Assignment 4

The Assignment 3 API is unchanged apart from these additions (all existing tests still pass):

| Change | Why |
| --- | --- |
| `app.enableCors(...)` in `main.ts` (origins configurable with `CORS_ORIGIN`) | Lets the React app call the API from the browser |
| `GET /api/auth/me` | Restores the signed-in user from a stored token after a page reload |
| `GET /api/categories/all` (dispatcher) | The categories page also lists deactivated categories so they can be re-activated |
| `GET /api/requests` items include `categoryName`, `requesterName`, `assignedTechnicianName` | Tables show names instead of IDs |
| `GET /api/requests/:id` includes `category`, `requester` and `actorName` on each history entry | The detail page and history show names |
| Password hashing uses `bcryptjs` (pure JavaScript) instead of `bcrypt` | `bcrypt` is a native module; new npm versions skip its build script, which crashes the server. `bcryptjs` installs anywhere with the same API |
| Tests use an in-memory database unless they name a `*test*` file | Previously `npm test` overwrote `data/fixflow.sqlite` and removed the demo accounts |

Backend tests: `cd backend && npm test` (7 tests, all passing).

---

## 4. Testing

Besides the backend test suite, the finished app was driven end to end in a real Chrome browser (Playwright), against both `npm run dev` and the production build. The run covered 29 steps with no console errors:

- route guards, redirect after sign-in, session restore on reload, expired-token handling, role-blocked pages, 404
- login and registration errors (client-side and server-side, including duplicate email)
- create (with validation), edit, cancel
- dispatcher assignment (only matching technicians listed), technician start and resolve (note validation), requester close, rating, reopen
- category create, duplicate-name error and deactivate; technicians page
- URL-based filters and debounced search
- mobile layout (390 px) with the slide-out menu

---

## 5. Screenshots

| | |
| --- | --- |
| ![Sign in](docs/screenshots/01-login.jpg) | ![Report an issue with validation](docs/screenshots/03-new-request-errors.jpg) |
| ![Assign technician](docs/screenshots/07-assign-dialog.jpg) | ![Technician overview](docs/screenshots/10-technician-dashboard.jpg) |
| ![Closed request with feedback](docs/screenshots/12-request-closed.jpg) | ![Mobile request detail](docs/screenshots/18-mobile-detail.jpg) |

---

## 6. Submission

The submission zip (`241878.zip`) contains `backend/` and `frontend/` with all `.js`, `.jsx`, `.ts` and `.css` source files and the config needed to run them. It excludes `node_modules`, build output and the local database. Run `npm install` in each folder as shown above.
