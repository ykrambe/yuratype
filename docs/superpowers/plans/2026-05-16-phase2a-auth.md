# Phase 2a Auth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Google OAuth 2.0 + JWT (HttpOnly cookie) auth to YuraType, with a NestJS backend, MongoDB user storage, and a React frontend protected by React Router.

**Architecture:** NestJS backend scaffolded in `backend/` alongside existing `frontend/`. Passport Google strategy handles OAuth; on callback, a JWT is signed and set as an HttpOnly cookie. The frontend calls `GET /auth/me` on load to hydrate auth state via `AuthContext`; `ProtectedRoute` redirects unauthenticated users to `/login`.

**Tech Stack:** NestJS, `@nestjs/passport`, `passport-google-oauth20`, `@nestjs/jwt`, `@nestjs/mongoose`, Mongoose, `cookie-parser`, React Router v6, Vitest + Testing Library (frontend), Jest + ts-jest (backend)

---

## Prerequisites (manual — do these before starting Task 1)

1. **MongoDB** — install locally or create a free [MongoDB Atlas](https://cloud.mongodb.com) cluster. Have the connection URI ready.
2. **Google OAuth credentials** — go to [console.cloud.google.com](https://console.cloud.google.com), create a project, enable the Google+ API, create OAuth 2.0 credentials (type: Web application). Set authorized redirect URI to `http://localhost:3000/auth/google/callback`. Copy the Client ID and Client Secret.

---

## File Map

**Backend (all new):**
- `backend/src/users/user.schema.ts` — Mongoose `User` document schema
- `backend/src/users/users.service.ts` — `findOrCreate(profile)` logic
- `backend/src/users/users.service.spec.ts` — unit tests with mocked model
- `backend/src/users/users.module.ts` — exports `UsersService`
- `backend/src/auth/auth.service.ts` — `signJwt(user)` logic
- `backend/src/auth/auth.service.spec.ts` — unit tests with mocked `JwtService`
- `backend/src/auth/google.strategy.ts` — Passport Google OAuth 2.0 strategy
- `backend/src/auth/jwt.strategy.ts` — Passport JWT strategy (reads cookie)
- `backend/src/auth/auth.controller.ts` — `/auth/google`, `/auth/google/callback`, `/auth/logout`, `/auth/me`
- `backend/src/auth/auth.module.ts` — wires auth providers
- `backend/src/app.module.ts` — root module (replaces scaffold version)
- `backend/src/main.ts` — bootstrap with CORS + cookie-parser (replaces scaffold version)
- `backend/.env` — secrets (not committed)
- `backend/.env.example` — committed template

**Frontend (modified + new):**
- `frontend/src/main.jsx` — add `BrowserRouter` + route tree (modify existing)
- `frontend/src/context/AuthContext.jsx` — `AuthProvider` + `useAuth` hook (new)
- `frontend/src/context/AuthContext.test.jsx` — tests (new)
- `frontend/src/components/ProtectedRoute.jsx` — redirect if not authed (new)
- `frontend/src/components/ProtectedRoute.test.jsx` — tests (new)
- `frontend/src/pages/LoginPage.jsx` — "Login with Google" button (new)
- `frontend/src/pages/AppPage.jsx` — renders existing `<App />` (new)
- `frontend/src/components/Header/Header.jsx` — add user avatar + logout button (modify)
- `frontend/src/components/Header/Header.module.css` — add `.user`, `.avatar`, `.logout` styles (modify)
- `frontend/.env` — `VITE_API_URL=http://localhost:3000` (new)

---

## Task 1: Scaffold NestJS backend

**Files:** entire `backend/` directory

- [ ] **Step 1: Create the NestJS project**

Run from `C:\learn\yuratype`:
```powershell
npx @nestjs/cli new backend --package-manager npm --skip-git
```
When prompted for package manager, choose `npm`. This creates `backend/` with a working NestJS app.

Expected output ends with: `🚀  Successfully created project backend`

- [ ] **Step 2: Install auth dependencies**

```powershell
cd backend
npm install @nestjs/passport passport passport-google-oauth20 @nestjs/jwt passport-jwt @nestjs/mongoose mongoose cookie-parser @nestjs/config
npm install -D @types/passport-google-oauth20 @types/passport-jwt @types/cookie-parser
```

- [ ] **Step 3: Remove boilerplate files**

Delete these scaffold files — they will be replaced:
```powershell
Remove-Item src\app.controller.ts
Remove-Item src\app.controller.spec.ts
Remove-Item src\app.service.ts
```

- [ ] **Step 4: Create .env and .env.example**

Create `backend/.env` (not committed):
```
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
CALLBACK_URL=http://localhost:3000/auth/google/callback
JWT_SECRET=change-me-to-a-long-random-string
MONGO_URI=mongodb://localhost:27017/yuratype
FRONTEND_URL=http://localhost:5173
PORT=3000
```

Create `backend/.env.example` (committed):
```
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
CALLBACK_URL=http://localhost:3000/auth/google/callback
JWT_SECRET=
MONGO_URI=mongodb://localhost:27017/yuratype
FRONTEND_URL=http://localhost:5173
PORT=3000
```

- [ ] **Step 4b: Stub app.module.ts to remove deleted imports**

The scaffold's `app.module.ts` imports `AppController` and `AppService` which we just deleted. Overwrite it now with a minimal stub (Task 6 will expand it):

```typescript
import { Module } from '@nestjs/common';

@Module({ imports: [] })
export class AppModule {}
```

- [ ] **Step 5: Ensure .env is gitignored**

Open `backend/.gitignore` and confirm `.env` is listed. If not, add it:
```
.env
```

- [ ] **Step 6: Verify the scaffold compiles**

```powershell
npm run build
```
Expected: no TypeScript errors, `dist/` created.

- [ ] **Step 7: Commit**

```powershell
cd ..
git add backend
git commit -m "feat: scaffold NestJS backend with auth dependencies"
```

---

## Task 2: User Schema + UsersService + UsersModule

**Files:**
- Create: `backend/src/users/user.schema.ts`
- Create: `backend/src/users/users.service.spec.ts`
- Create: `backend/src/users/users.service.ts`
- Create: `backend/src/users/users.module.ts`

- [ ] **Step 1: Create the User schema**

Create `backend/src/users/user.schema.ts`:
```typescript
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  googleId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  email: string;

  @Prop()
  picture: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
```

- [ ] **Step 2: Write the failing UsersService test**

Create `backend/src/users/users.service.spec.ts`:
```typescript
import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { UsersService } from './users.service';
import { User } from './user.schema';

describe('UsersService', () => {
  let service: UsersService;

  const mockProfile = {
    googleId: 'g123',
    name: 'Alice',
    email: 'alice@example.com',
    picture: 'https://pic.url/alice.jpg',
  };

  const mockModel = {
    findOne: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: mockModel },
      ],
    }).compile();
    service = module.get(UsersService);
  });

  it('returns existing user when found by googleId', async () => {
    mockModel.findOne.mockResolvedValue(mockProfile);
    const result = await service.findOrCreate(mockProfile);
    expect(result).toEqual(mockProfile);
    expect(mockModel.create).not.toHaveBeenCalled();
  });

  it('creates and returns new user when not found', async () => {
    mockModel.findOne.mockResolvedValue(null);
    mockModel.create.mockResolvedValue(mockProfile);
    const result = await service.findOrCreate(mockProfile);
    expect(mockModel.create).toHaveBeenCalledWith(mockProfile);
    expect(result).toEqual(mockProfile);
  });
});
```

- [ ] **Step 3: Run the test — expect FAIL**

```powershell
cd backend
npx jest users.service
```
Expected: FAIL — `Cannot find module './users.service'`

- [ ] **Step 4: Implement UsersService**

Create `backend/src/users/users.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';

interface GoogleProfile {
  googleId: string;
  name: string;
  email: string;
  picture: string;
}

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findOrCreate(profile: GoogleProfile): Promise<UserDocument> {
    const existing = await this.userModel.findOne({ googleId: profile.googleId });
    if (existing) return existing;
    return this.userModel.create(profile);
  }
}
```

- [ ] **Step 5: Run the test — expect PASS**

```powershell
npx jest users.service
```
Expected: PASS — 2 tests passing

- [ ] **Step 6: Create UsersModule**

Create `backend/src/users/users.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './user.schema';
import { UsersService } from './users.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

- [ ] **Step 7: Commit**

```powershell
cd ..
git add backend/src/users
git commit -m "feat: add User schema, UsersService, UsersModule"
```

---

## Task 3: AuthService

**Files:**
- Create: `backend/src/auth/auth.service.spec.ts`
- Create: `backend/src/auth/auth.service.ts`

- [ ] **Step 1: Write the failing AuthService test**

Create `backend/src/auth/auth.service.spec.ts`:
```typescript
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  const mockJwtService = { sign: jest.fn().mockReturnValue('signed-token') };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it('signs a JWT with the correct payload', () => {
    const user: any = {
      _id: 'user-id-123',
      name: 'Alice',
      email: 'alice@example.com',
      picture: 'https://pic.url/alice.jpg',
    };
    const token = service.signJwt(user);
    expect(mockJwtService.sign).toHaveBeenCalledWith({
      sub: 'user-id-123',
      name: 'Alice',
      email: 'alice@example.com',
      picture: 'https://pic.url/alice.jpg',
    });
    expect(token).toBe('signed-token');
  });
});
```

- [ ] **Step 2: Run the test — expect FAIL**

```powershell
cd backend
npx jest auth.service
```
Expected: FAIL — `Cannot find module './auth.service'`

- [ ] **Step 3: Implement AuthService**

Create `backend/src/auth/auth.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserDocument } from '../users/user.schema';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  signJwt(user: UserDocument): string {
    return this.jwtService.sign({
      sub: user._id,
      name: user.name,
      email: user.email,
      picture: user.picture,
    });
  }
}
```

- [ ] **Step 4: Run the test — expect PASS**

```powershell
npx jest auth.service
```
Expected: PASS — 1 test passing

- [ ] **Step 5: Commit**

```powershell
cd ..
git add backend/src/auth/auth.service.ts backend/src/auth/auth.service.spec.ts
git commit -m "feat: add AuthService with signJwt"
```

---

## Task 4: Passport Strategies

**Files:**
- Create: `backend/src/auth/google.strategy.ts`
- Create: `backend/src/auth/jwt.strategy.ts`

These strategies wrap Passport internals and are not unit-tested separately — they are covered by manual smoke testing in Task 6.

- [ ] **Step 1: Create GoogleStrategy**

Create `backend/src/auth/google.strategy.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(configService: ConfigService, private usersService: UsersService) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID'),
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET'),
      callbackURL: configService.get<string>('CALLBACK_URL'),
      scope: ['email', 'profile'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<void> {
    const user = await this.usersService.findOrCreate({
      googleId: profile.id,
      name: profile.displayName,
      email: profile.emails[0].value,
      picture: profile.photos[0]?.value ?? '',
    });
    done(null, user);
  }
}
```

- [ ] **Step 2: Create JwtStrategy**

Create `backend/src/auth/jwt.strategy.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.jwt ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: {
    sub: string;
    name: string;
    email: string;
    picture: string;
  }) {
    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      picture: payload.picture,
    };
  }
}
```

- [ ] **Step 3: Commit**

```powershell
git add backend/src/auth/google.strategy.ts backend/src/auth/jwt.strategy.ts
git commit -m "feat: add Google and JWT Passport strategies"
```

---

## Task 5: AuthController + AuthModule

**Files:**
- Create: `backend/src/auth/auth.controller.ts`
- Create: `backend/src/auth/auth.module.ts`

- [ ] **Step 1: Create AuthController**

Create `backend/src/auth/auth.controller.ts`:
```typescript
import { Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { UserDocument } from '../users/user.schema';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleLogin() {
    // Passport redirects to Google — no body needed
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  googleCallback(@Req() req: Request, @Res() res: Response) {
    const token = this.authService.signJwt(req.user as UserDocument);
    res.cookie('jwt', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.redirect(this.configService.get<string>('FRONTEND_URL') + '/app');
  }

  @Post('logout')
  logout(@Res() res: Response) {
    res.clearCookie('jwt');
    res.json({ ok: true });
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  me(@Req() req: Request) {
    return req.user;
  }
}
```

- [ ] **Step 2: Create AuthModule**

Create `backend/src/auth/auth.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { GoogleStrategy } from './google.strategy';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '7d' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, GoogleStrategy, JwtStrategy],
})
export class AuthModule {}
```

- [ ] **Step 3: Commit**

```powershell
git add backend/src/auth/auth.controller.ts backend/src/auth/auth.module.ts
git commit -m "feat: add AuthController and AuthModule"
```

---

## Task 6: Wire AppModule + main.ts

**Files:**
- Modify: `backend/src/app.module.ts`
- Modify: `backend/src/main.ts`

- [ ] **Step 1: Replace app.module.ts**

Overwrite `backend/src/app.module.ts` entirely:
```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGO_URI'),
      }),
    }),
    AuthModule,
  ],
})
export class AppModule {}
```

- [ ] **Step 2: Replace main.ts**

Overwrite `backend/src/main.ts` entirely:
```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });
  await app.listen(process.env.PORT || 3000);
}
bootstrap();
```

- [ ] **Step 3: Verify the backend compiles and starts**

```powershell
cd backend
npm run build
npm run start:dev
```
Expected: `[NestApplication] Nest application successfully started +Xms` — no errors in console.

- [ ] **Step 4: Smoke test the /auth/me endpoint (unauthenticated)**

Open a new terminal:
```powershell
try { Invoke-WebRequest -Uri http://localhost:3000/auth/me } catch { $_.Exception.Response.StatusCode }
```
Expected: `Unauthorized` (HTTP 401).

Stop the dev server (`Ctrl+C`).

- [ ] **Step 5: Run all backend tests**

```powershell
npm run test
```
Expected: 3 tests passing (2 UsersService + 1 AuthService).

- [ ] **Step 6: Commit**

```powershell
cd ..
git add backend/src/app.module.ts backend/src/main.ts
git commit -m "feat: wire AppModule with ConfigModule, MongooseModule, CORS, cookies"
```

---

## Task 7: Frontend routing + AppPage

**Files:**
- Modify: `frontend/src/main.jsx`
- Create: `frontend/src/pages/AppPage.jsx`
- Create: `frontend/.env`

- [ ] **Step 1: Install react-router-dom**

```powershell
cd frontend
npm install react-router-dom
```

- [ ] **Step 2: Create AppPage**

Create `frontend/src/pages/AppPage.jsx`:
```jsx
import App from '../App'

export default function AppPage() {
  return <App />
}
```

- [ ] **Step 3: Create frontend/.env**

Create `frontend/.env`:
```
VITE_API_URL=http://localhost:3000
```

- [ ] **Step 4: Update main.jsx with routing**

Overwrite `frontend/src/main.jsx` entirely:
```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import AppPage from './pages/AppPage'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/app" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<AppPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
```

Note: `AuthProvider`, `ProtectedRoute`, and `LoginPage` don't exist yet — the dev server will error until Tasks 8–9 are complete. That is expected.

- [ ] **Step 5: Commit**

```powershell
cd ..
git add frontend/src/main.jsx frontend/src/pages/AppPage.jsx frontend/.env
git commit -m "feat: add react-router-dom routing skeleton and AppPage"
```

---

## Task 8: AuthContext

**Files:**
- Create: `frontend/src/context/AuthContext.jsx`
- Create: `frontend/src/context/AuthContext.test.jsx`

- [ ] **Step 1: Write the failing AuthContext tests**

Create `frontend/src/context/AuthContext.test.jsx`:
```jsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'

function TestConsumer() {
  const { user, loading } = useAuth()
  if (loading) return <div>loading</div>
  return <div>{user ? user.name : 'not logged in'}</div>
}

function renderWithRouter(ui) {
  return render(
    <MemoryRouter>
      <Routes>
        <Route path="*" element={ui} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows the user name when /auth/me returns a user', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: '1', name: 'Alice', email: 'a@b.com', picture: '' }),
    })
    renderWithRouter(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )
    await waitFor(() => expect(screen.getByText('Alice')).toBeInTheDocument())
  })

  it('shows not logged in when /auth/me returns 401', async () => {
    global.fetch.mockResolvedValue({ ok: false })
    renderWithRouter(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )
    await waitFor(() => expect(screen.getByText('not logged in')).toBeInTheDocument())
  })

  it('shows loading initially', () => {
    global.fetch.mockReturnValue(new Promise(() => {})) // never resolves
    renderWithRouter(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )
    expect(screen.getByText('loading')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test — expect FAIL**

```powershell
cd frontend
npm run test -- --reporter=verbose
```
Expected: FAIL — `Cannot find module './AuthContext'`

- [ ] **Step 3: Implement AuthContext**

Create `frontend/src/context/AuthContext.jsx`:
```jsx
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/auth/me`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUser(data))
      .finally(() => setLoading(false))
  }, [])

  const logout = useCallback(async () => {
    await fetch(`${import.meta.env.VITE_API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    })
    setUser(null)
    navigate('/login')
  }, [navigate])

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  return ctx ?? { user: null, loading: false, logout: () => {} }
}
```

The `?? { user: null, loading: false, logout: () => {} }` fallback means components that call `useAuth()` without an `AuthProvider` (e.g., in isolated unit tests) get safe defaults instead of errors.

- [ ] **Step 4: Run the test — expect PASS**

```powershell
npm run test -- --reporter=verbose
```
Expected: PASS — 3 AuthContext tests passing

- [ ] **Step 5: Commit**

```powershell
cd ..
git add frontend/src/context
git commit -m "feat: add AuthContext with AuthProvider and useAuth"
```

---

## Task 9: ProtectedRoute + LoginPage

**Files:**
- Create: `frontend/src/components/ProtectedRoute.jsx`
- Create: `frontend/src/components/ProtectedRoute.test.jsx`
- Create: `frontend/src/pages/LoginPage.jsx`

- [ ] **Step 1: Write the failing ProtectedRoute tests**

Create `frontend/src/components/ProtectedRoute.test.jsx`:
```jsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import ProtectedRoute from './ProtectedRoute'

function renderWithAuth(user, loading = false) {
  return render(
    <MemoryRouter initialEntries={['/app']}>
      <AuthContext.Provider value={{ user, loading, logout: () => {} }}>
        <Routes>
          <Route path="/login" element={<div>login page</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<div>protected content</div>} />
          </Route>
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  it('renders protected content when user is logged in', () => {
    renderWithAuth({ id: '1', name: 'Alice' })
    expect(screen.getByText('protected content')).toBeInTheDocument()
  })

  it('redirects to /login when user is null and not loading', () => {
    renderWithAuth(null)
    expect(screen.getByText('login page')).toBeInTheDocument()
  })

  it('shows loading indicator while auth is resolving', () => {
    renderWithAuth(null, true)
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test — expect FAIL**

```powershell
cd frontend
npm run test -- --reporter=verbose
```
Expected: FAIL — `Cannot find module './ProtectedRoute'`

- [ ] **Step 3: Implement ProtectedRoute**

Create `frontend/src/components/ProtectedRoute.jsx`:
```jsx
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <div>Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}
```

- [ ] **Step 4: Run the test — expect PASS**

```powershell
npm run test -- --reporter=verbose
```
Expected: PASS — 3 ProtectedRoute tests passing

- [ ] **Step 5: Create LoginPage**

Create `frontend/src/pages/LoginPage.jsx`:
```jsx
export default function LoginPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '1rem' }}>
      <h1 style={{ fontFamily: 'ui-monospace, monospace', fontSize: '2rem', fontWeight: 700 }}>YuraType</h1>
      <p style={{ color: '#aaa' }}>type fast. race friends.</p>
      <button
        onClick={() => { window.location.href = `${import.meta.env.VITE_API_URL}/auth/google` }}
        style={{ padding: '0.75rem 1.5rem', background: '#ed9b85', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' }}
      >
        Login with Google
      </button>
    </div>
  )
}
```

- [ ] **Step 6: Run full test suite**

```powershell
npm run test
```
Expected: all tests pass (existing Phase 1 tests + new tests)

- [ ] **Step 7: Commit**

```powershell
cd ..
git add frontend/src/components/ProtectedRoute.jsx frontend/src/components/ProtectedRoute.test.jsx frontend/src/pages/LoginPage.jsx
git commit -m "feat: add ProtectedRoute and LoginPage"
```

---

## Task 10: Update Header

**Files:**
- Modify: `frontend/src/components/Header/Header.jsx`
- Modify: `frontend/src/components/Header/Header.module.css`

The existing `App.test.jsx` renders `<App />` which renders `<Header />`. Because `useAuth()` returns `{ user: null }` as a fallback when no `AuthProvider` is present, those tests will not break — the header will simply not show user info.

- [ ] **Step 1: Update Header.jsx**

Overwrite `frontend/src/components/Header/Header.jsx`:
```jsx
import { useAuth } from '../../context/AuthContext'
import styles from './Header.module.css'

export function Header() {
  const { user, logout } = useAuth()
  return (
    <header className={styles.header}>
      <div className={styles.logo}>Y</div>
      <span className={styles.name}>YuraType</span>
      {user ? (
        <div className={styles.user}>
          <img src={user.picture} alt={user.name} className={styles.avatar} />
          <span className={styles.userName}>{user.name}</span>
          <button onClick={logout} className={styles.logout}>Logout</button>
        </div>
      ) : (
        <span className={styles.tagline}>type fast. race friends.</span>
      )}
    </header>
  )
}
```

- [ ] **Step 2: Update Header.module.css**

Append these rules to `frontend/src/components/Header/Header.module.css`:
```css
.user {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
}

.avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
}

.userName {
  font-size: 0.875rem;
  color: #1a1a1a;
  font-weight: 500;
}

.logout {
  padding: 0.25rem 0.75rem;
  background: transparent;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 0.8rem;
  cursor: pointer;
  color: #666;
}

.logout:hover {
  background: #f5f5f5;
}
```

- [ ] **Step 3: Run full test suite**

```powershell
cd frontend
npm run test
```
Expected: all tests pass — the `App.test.jsx` suite still passes because `useAuth()` falls back to `{ user: null }` in tests without a provider.

- [ ] **Step 4: Commit**

```powershell
cd ..
git add frontend/src/components/Header
git commit -m "feat: show user avatar and logout button in Header"
```

---

## Task 11: End-to-End Manual Smoke Test

- [ ] **Step 1: Start MongoDB** (if local)

```powershell
mongod
```
Or confirm your Atlas URI is in `backend/.env`.

- [ ] **Step 2: Start the backend**

```powershell
cd backend
npm run start:dev
```
Expected: `Nest application successfully started` on port 3000.

- [ ] **Step 3: Start the frontend**

In a second terminal:
```powershell
cd frontend
npm run dev
```
Expected: Vite dev server on `http://localhost:5173`.

- [ ] **Step 4: Test the auth flow**

1. Open `http://localhost:5173` in a browser — should redirect to `/login`
2. Click "Login with Google" — should redirect to Google consent screen
3. Complete Google login — should redirect back to `http://localhost:5173/app`
4. Verify: your Google name and avatar appear in the Header
5. Hard-refresh (`F5`) — should stay on `/app` (cookie persists)
6. Click Logout — should redirect to `/login`
7. Navigate to `http://localhost:5173/app` while logged out — should redirect to `/login`

- [ ] **Step 5: Test /auth/me directly**

```powershell
# Should return 401
Invoke-WebRequest -Uri http://localhost:3000/auth/me

# After logging in via browser, the cookie is set — test from browser DevTools:
# fetch('/auth/me', { credentials: 'include' }).then(r => r.json()).then(console.log)
```

- [ ] **Step 6: Final commit if any fixes were needed**

```powershell
git add -A
git commit -m "fix: smoke test corrections"
```
