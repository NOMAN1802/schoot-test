## Test School – Frontend

React + TypeScript + Vite app for the Test School platform. It connects to an Express backend that handles authentication, assessments, questions, and certificates.

### Tech Stack

- React 18, TypeScript, Vite
- Redux Toolkit + RTK Query, redux-persist
- Tailwind CSS, shadcn/ui components

### Project Structure (high-level)

- `src/store/` Redux store, slices, and RTK Query API layer
  - `src/store/api/apiSlice.ts` All backend endpoints and auth token handling
  - `src/store/slices/` App state: auth, assessment, timer
- `src/pages/` Routes (auth, dashboard, assessments, certificates)
- `src/components/` Layouts and route guards
- `src/hooks/` Custom hooks (auth, assessment, timer)
- `src/types/` Shared TypeScript types

## Prerequisites

- Node.js 18+
- Backend server running (Express) with the following example env (server-side):
  - `PORT=5000`
  - `FRONTEND_URL=http://localhost:5173` (or your dev origin)
  - `MONGODB_URI=...`
  - JWT, Email, Twilio configs per your server

## Setup

1. Install dependencies

```bash
npm install
```

2. Configure API URL

- Development (recommended): the app proxies `/api` to the backend at `http://localhost:5000`.
  - Already configured in `vite.config.ts` under `server.proxy`.
  - Start backend on port 5000.
- Alternatively, set a direct URL:
  - Create `./.env` and define `VITE_API_URL=http://localhost:5000/api`

3. Run the app

```bash
npm run dev
```

Vite will start at `http://localhost:5173` by default.

4. Production build

```bash
npm run build
npm run preview
```

## How It Works

### Authentication

- Endpoints used:
  - `POST /api/auth/register` – create account (firstName, lastName, email, password)
  - `POST /api/auth/login` – returns `accessToken`, `refreshToken`, `user`
  - `POST /api/auth/refresh-token` – refreshes access token
  - `POST /api/auth/forgot-password` – sends OTP; returns a `userId` to use for reset
  - `POST /api/auth/reset-password` – `{ userId, otp, newPassword }`
- Tokens are stored in the Redux `auth` slice and persisted. RTK Query automatically attaches the `Authorization: Bearer <accessToken>` header.
- Auto-refresh: When a request returns 401/403, the client calls `/api/auth/refresh-token` with the persisted `refreshToken`, updates tokens, then retries the request.

### Assessments Flow

- Start an assessment: `POST /api/assessments/start` with `{ step }`.
- Fetch current assessment (by id): `GET /api/assessments/:id`.
- Fetch questions for the assessment: `GET /api/assessments/:id/questions`.
- Submit answers: `POST /api/assessments/:id/submit` with `{ stepId, answers: [{questionId, selectedOptionIndex}] }`.
- View user history: `GET /api/assessments/history`.

The frontend normalizes the backend responses to local types. Assessment timing and answer selection are managed in `src/hooks/useAssessment.ts` and state in `src/store/slices/assessmentSlice.ts`.

### Certificates

- List certificates for the logged-in user: `GET /api/certificates`.
- Verify/download endpoints exist on the backend for admins/supervisors or public verification.

## Key Files

- `src/store/api/apiSlice.ts`
  - Base URL: `/api` (or `VITE_API_URL` if set)
  - Token injection in headers
  - Auto refresh on 401/403
  - Endpoints for auth, questions, assessments, certificates
- `src/store/slices/authSlice.ts` – handles login/register success, tokens, logout
- `src/hooks/useAssessment.ts` – starting, answering, submitting assessments
- `src/components/auth/PrivateRoute.tsx`, `src/components/auth/AdminRoute.tsx` – route guards

## Development Tips

- If you use the proxy, keep the backend on `http://localhost:5000`.
- Ensure backend CORS `FRONTEND_URL` matches Vite dev URL.
- If the server returns validation errors, the UI shows readable messages from the error body.

## Scripts

```bash
npm run dev       # start dev server
npm run build     # production build
npm run preview   # preview production build
npm run lint      # lint sources
```

## Path Aliases

- `@` points to `src/`. Example: `import { Button } from '@/components/ui/button'`.

## License

MIT (or your chosen license)

## Workflow Diagram

```mermaid
graph TD
  A["User"] --> B["React Router Pages<br/>(Login, Register, Dashboard, Assessments, Certificates)"]
  B --> C["Hooks<br/>(useAuth, useAssessment, useTimer)"]
  C --> D["Redux Store<br/>(auth, assessment, timer)"]
  C --> E["RTK Query API Client"]
  D <--> E

  subgraph "RTK Query Flow"
    E --> F["Attach 'Authorization' header<br/>with accessToken"]
    F --> G["Express Backend '/api'"]
    G -->|200| H["Normalize response<br/>transformResponse"]
    H --> D
    G -->|401/403| I["Token Refresh '/api/auth/refresh-token'"]
    I -->|new tokens| J["setTokens in auth slice"]
    J --> F
  end

  subgraph "Backend (Express)"
    K["/api/auth<br/>'register','login','refresh-token','forgot-password','reset-password'"]
    L["/api/assessments<br/>'start','/:id','/:id/questions','/:id/submit','/history'"]
    M["/api/certificates<br/>'GET list','verify','/:id/download'"]
    N["Middlewares<br/>'authenticate','authorize','validateRequest'"]
  end

  G --> K
  G --> L
  G --> M
  K --> N
  L --> N
  M --> N

  subgraph "Persistence"
    D --> O["redux-persist"]
    O --> D
  end

  D --> P["UI Update<br/>(render components)"]
```
