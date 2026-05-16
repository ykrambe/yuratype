# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

YuraType is a typing speed test application. Full planned stack per `RPD.md`:
- **Frontend**: React + Vite (`frontend/`)
- **Backend**: NestJS (`backend/`) — Phase 2a complete
- **Real-time**: WebSockets via NestJS Gateway — Phase 2b (not yet built)
- **Database**: MongoDB — Phase 2a complete (Mongoose)
- **Auth**: Google OAuth 2.0 + JWT — Phase 2a complete

## Current Status

| Phase | Status | What's built |
|-------|--------|-------------|
| Phase 1 | ✅ Complete | Solo typing test (frontend only) |
| Phase 2a | ✅ Complete | Google OAuth + JWT auth (backend + frontend) |
| Phase 2b | 🔲 Next | Multiplayer rooms, WebSocket, live progress, leaderboard |
| Phase 3+ | 🔲 Future | Tournaments, multi-language, global leaderboard |

### Phase 2a — Before running the app

Fill in `backend/.env` (copy from `backend/.env.example`):
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — from Google Cloud Console (authorized redirect URI: `http://localhost:3000/auth/google/callback`)
- `JWT_SECRET` — any long random string
- `MONGO_URI` — local MongoDB or Atlas connection string

## Commands

### Frontend (`frontend/`)
```bash
npm run dev          # Dev server on localhost:5173
npm run build        # Production build
npm run lint         # ESLint (zero warnings)
npm run test         # All tests once (Vitest)
npm run test:watch   # Watch mode
npx vitest run src/utils/calculations.test.js  # Single file
```

### Backend (`backend/`)
```bash
npm run start:dev    # Dev server on localhost:3000 (requires MongoDB + .env)
npm run build        # TypeScript compile
npm run test         # Unit tests (Jest) — no DB needed
```

## Architecture

### Frontend

The app state lives in `useTypingTest` hook (idle → typing → finished). Auth state lives in `AuthContext`.

```
main.jsx (BrowserRouter)
└── AuthProvider (fetches /auth/me on load)
    ├── /login → LoginPage (Google OAuth button)
    └── /app → ProtectedRoute → AppPage → App
                                           ├── useTypingTest (hook)
                                           ├── Header (shows user avatar + logout)
                                           ├── TypingArea
                                           └── Results
```

**Auth flow (frontend):**
- `AuthProvider` calls `GET /auth/me` on mount with `credentials: 'include'`
- `ProtectedRoute` redirects to `/login` while loading or if unauthenticated
- `useAuth()` returns `{ user: null }` fallback outside a provider (keeps tests safe)
- Logout: `POST /auth/logout` → clear user state → navigate to `/login`

**CSS:** CSS Modules per component. Global styles in `src/index.css`.

**Testing:** Vitest + Testing Library. Tests co-located (`.test.js` / `.test.jsx`). 41 tests passing.

### Backend

```
backend/src/
├── app.module.ts          — root: ConfigModule (global) + MongooseModule + AuthModule
├── main.ts                — bootstrap: cookie-parser + CORS (credentials: true)
├── users/
│   ├── user.schema.ts     — Mongoose: googleId (unique), name, email, picture, timestamps
│   ├── users.service.ts   — findOrCreate(profile) by googleId
│   └── users.module.ts    — exports UsersService
└── auth/
    ├── google.strategy.ts — Passport Google OAuth 2.0
    ├── jwt.strategy.ts    — Passport JWT (reads from 'jwt' HttpOnly cookie)
    ├── auth.service.ts    — signJwt(user): signs { sub, name, email, picture }
    ├── auth.controller.ts — GET /auth/google, GET /auth/google/callback, POST /auth/logout, GET /auth/me
    └── auth.module.ts     — wires PassportModule + JwtModule (7d expiry) + strategies
```

**Auth flow (backend):**
1. `GET /auth/google` → Passport redirects to Google
2. `GET /auth/google/callback` → find/create user in MongoDB → sign JWT → set HttpOnly cookie → redirect to `FRONTEND_URL/app`
3. `GET /auth/me` (JwtAuthGuard) → validates cookie → returns `{ id, name, email, picture }`

**JWT cookie:** `httpOnly: true`, `sameSite: 'lax'`, `maxAge: 7 days`, `secure: true` in production.

**Testing:** Jest + ts-jest. 3 unit tests (UsersService × 2, AuthService × 1). No DB required.

## Design Docs

- `RPD.md` — full product requirements including Phase 2b WebSocket event spec
- `docs/superpowers/specs/2026-05-16-auth-design.md` — Phase 2a auth design
- `docs/superpowers/plans/2026-05-16-phase2a-auth.md` — Phase 2a implementation plan

## Next: Phase 2b

Per `RPD.md`, Phase 2b requires:
- NestJS WebSocket Gateway (`@nestjs/websockets`, `socket.io`)
- Room/session system: create room (generates code), join by code
- WebSocket events: `join_room`, `player_ready`, `race_start`, `typing_progress`, `player_progress`, `race_finish`
- Frontend: room lobby UI, live progress bars per player, final leaderboard
- All players type the same sentence; race ends when first player finishes
