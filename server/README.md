# Test School Backend

TypeScript Express API with MongoDB, JWT auth, and Gmail OTP. Modular structure inspired by the Meeting Room Backend repository (GitHub: https://github.com/NOMAN1802/MEETING-ROOM-BACKEND).

## Endpoints

- POST `/api/v1/auth/register`
- POST `/api/v1/auth/verify-email`
- POST `/api/v1/auth/login`
- POST `/api/v1/auth/forgot-password`
- POST `/api/v1/auth/reset-password`

## Env

Copy `.env.example` to `.env` and fill values.

## Run

```
pnpm install
pnpm dev
```
