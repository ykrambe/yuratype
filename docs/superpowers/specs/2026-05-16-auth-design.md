# Auth Design — YuraType Phase 2a

**Date:** 2026-05-16
**Scope:** Google OAuth 2.0 + JWT authentication — backend foundation and frontend routing

---

## Overview

Add Google OAuth 2.0 authentication to YuraType as the foundation for Phase 2 multiplayer. This spec covers the NestJS backend auth module, MongoDB user storage, JWT via HttpOnly cookie, and frontend routing with protected routes.

This is Phase 2a — auth only. Room/WebSocket multiplayer is a separate spec.

---

## Repository Structure

Monorepo: `backend/` added alongside existing `frontend/`.

```
yuratype/
├── frontend/          (existing — React + Vite, untouched)
└── backend/           (new — NestJS)
    ├── src/
    │   ├── auth/
    │   │   ├── auth.module.ts
    │   │   ├── auth.controller.ts
    │   │   ├── auth.service.ts
    │   │   ├── google.strategy.ts
    │   │   └── jwt.strategy.ts
    │   ├── users/
    │   │   ├── users.module.ts
    │   │   ├── users.service.ts
    │   │   └── user.schema.ts
    │   ├── app.module.ts
    │   └── main.ts
    ├── .env
    └── package.json
```

---

## Backend

### Stack
- NestJS with `@nestjs/passport`, `passport-google-oauth20`, `@nestjs/jwt`, `@nestjs/mongoose`
- MongoDB via Mongoose
- `cookie-parser` for reading the JWT cookie in NestJS

### User Schema (`user.schema.ts`)
```
googleId   String  unique, indexed
name       String
email      String
picture    String  (URL from Google profile)
createdAt  Date    auto
```

### Modules
- **UsersModule** — owns `User` Mongoose model, exposes `findOrCreate(googleProfile)` via `UsersService`
- **AuthModule** — imports `UsersModule`; owns Passport strategies, JWT signing, auth controller

### Strategies
- **GoogleStrategy** (`passport-google-oauth20`) — configured with `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, callback URL pointing to `/auth/google/callback`; calls `usersService.findOrCreate` and returns the user
- **JwtStrategy** — reads JWT from the `jwt` cookie (not Authorization header); validates and returns payload as `req.user`

### Endpoints

| Method | Path | Guard | Description |
|--------|------|-------|-------------|
| GET | `/auth/google` | none | Initiates Google OAuth redirect |
| GET | `/auth/google/callback` | GoogleAuthGuard | Exchanges code, sets cookie, redirects to `FRONTEND_URL/app` |
| POST | `/auth/logout` | none | Clears the `jwt` cookie |
| GET | `/auth/me` | JwtAuthGuard | Returns `{ id, name, email, picture }` from JWT payload |

### JWT Cookie
- Name: `jwt`
- Flags: `HttpOnly`, `SameSite=Lax`, `Secure` in production
- Expiry: 7 days
- Payload: `{ sub: userId, name, email, picture }`

### Environment Variables (`.env`)
```
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
JWT_SECRET=
MONGO_URI=
FRONTEND_URL=http://localhost:5173
PORT=3000
```

### CORS
`main.ts` enables CORS for `FRONTEND_URL` with `credentials: true` so the browser sends the cookie cross-origin during development.

---

## Auth Flow

```
Browser → GET /auth/google
        ← 302 redirect to Google

Google OAuth consent
Google → GET /auth/google/callback?code=...

Backend:
  1. Passport exchanges code for profile
  2. usersService.findOrCreate(profile) → User document
  3. jwtService.sign({ sub: user._id, name, picture })
  4. res.cookie('jwt', token, { httpOnly: true, sameSite: 'lax', maxAge: 7d })
  5. res.redirect(FRONTEND_URL + '/app')

Browser → GET /auth/me  (cookie attached automatically)
        ← 200 { id, name, email, picture }
     or ← 401 (no/invalid cookie)
```

---

## Frontend

### Dependencies Added
- `react-router-dom`

### New Route Tree (`main.jsx`)
```
/           → <Navigate to="/app" />
/login      → <LoginPage />
/app        → <ProtectedRoute> → <AppPage>
```

### New Files
```
src/
├── context/
│   └── AuthContext.jsx     # AuthProvider + useAuth hook
├── components/
│   └── ProtectedRoute.jsx  # redirect to /login if unauthenticated
└── pages/
    ├── LoginPage.jsx        # "Login with Google" button
    └── AppPage.jsx          # renders existing <App />
```

### AuthContext
- On mount: calls `GET /auth/me` (with `credentials: 'include'`)
- State: `{ user: null | { id, name, email, picture }, loading: boolean }`
- Exposes: `user`, `loading`, `logout` (calls `POST /auth/logout`, sets `user` to `null`, navigates to `/login`)

### ProtectedRoute
- If `loading` → render a spinner
- If `user === null` → `<Navigate to="/login" replace />`
- Otherwise → `<Outlet />`

### LoginPage
- Single "Login with Google" button: `window.location.href = import.meta.env.VITE_API_URL + '/auth/google'`
- `VITE_API_URL=http://localhost:3000` added to `frontend/.env`
- No state, no API call — the full OAuth flow is a browser navigation

### Header Update
- Reads `user` from `useAuth()`
- Shows `user.picture` and `user.name` when logged in
- Adds a logout button that calls `logout()` from context

### Existing Code
`App.jsx` and all Phase 1 components are untouched. `AppPage.jsx` simply renders `<App />`.

---

## What This Spec Does Not Cover
- Room creation, joining, WebSocket multiplayer (Phase 2b)
- Token refresh / silent re-auth
- Multiple OAuth providers
