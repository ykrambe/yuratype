# Phase 2b Multiplayer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add real-time multiplayer typing races — room creation/joining, live progress sync via WebSocket, and a final leaderboard.

**Architecture:** In-memory room store (`Map<string, Room>`) in `RoomsService`; `RoomsGateway` handles all Socket.IO events; `RoomsController` exposes one REST endpoint (`POST /rooms`). Frontend adds `useRoom` hook, `RoomsPage`, and `RacePage` using socket.io-client.

**Tech Stack:** `@nestjs/websockets`, `@nestjs/platform-socket.io`, `socket.io` (backend); `socket.io-client` (frontend); existing Vitest + Testing Library (frontend tests); existing Jest + ts-jest (backend tests).

**Spec:** `docs/superpowers/specs/2026-05-16-phase2b-design.md`

---

## File Map

**Backend — new files:**
- `backend/src/rooms/sentences.ts` — multiplayer sentence pool
- `backend/src/rooms/rooms.service.ts` — in-memory room state and all business logic
- `backend/src/rooms/rooms.service.spec.ts` — unit tests
- `backend/src/rooms/rooms.gateway.ts` — WebSocket event handlers (thin, delegates to service)
- `backend/src/rooms/rooms.controller.ts` — `POST /rooms` (JWT-guarded)
- `backend/src/rooms/rooms.module.ts` — wires all three

**Backend — modified:**
- `backend/src/app.module.ts` — import `RoomsModule`
- `backend/src/main.ts` — install `IoAdapter`

**Frontend — new files:**
- `frontend/src/hooks/useRoom.js` — socket.io-client hook (room state + emit helpers)
- `frontend/src/hooks/useRoom.test.jsx` — unit tests
- `frontend/src/pages/RoomsPage.jsx` — create / join room
- `frontend/src/pages/RoomsPage.module.css`
- `frontend/src/pages/RacePage.jsx` — lobby + live race + leaderboard
- `frontend/src/pages/RacePage.module.css`
- `frontend/src/components/PlayerProgress/PlayerProgress.jsx`
- `frontend/src/components/PlayerProgress/PlayerProgress.module.css`
- `frontend/src/components/Leaderboard/Leaderboard.jsx`
- `frontend/src/components/Leaderboard/Leaderboard.module.css`

**Frontend — modified:**
- `frontend/src/main.jsx` — add `/rooms` and `/rooms/:code` routes

---

## Task 1: Backend — Install socket.io packages and scaffold RoomsModule

**Files:**
- Modify: `backend/package.json` (install deps)
- Create: `backend/src/rooms/rooms.module.ts`
- Create: `backend/src/rooms/rooms.service.ts` (skeleton)
- Create: `backend/src/rooms/rooms.gateway.ts` (skeleton)
- Create: `backend/src/rooms/rooms.controller.ts` (skeleton)
- Create: `backend/src/rooms/sentences.ts`
- Modify: `backend/src/app.module.ts`
- Modify: `backend/src/main.ts`

- [ ] **Step 1.1: Install socket.io packages**

Run in `backend/`:
```bash
npm install @nestjs/websockets @nestjs/platform-socket.io socket.io
```
Expected: packages added to `node_modules` with no errors.

- [ ] **Step 1.2: Create `sentences.ts`**

Create `backend/src/rooms/sentences.ts`:
```typescript
export const multiplayerSentences: string[] = [
  'the five boxing wizards jump quickly over the lazy brown dog sitting by the fence',
  'pack my box with five dozen liquor jugs and send them to the nearest warehouse today',
  'how vexingly quick daft zebras jump over the sleeping fox near the riverbank at dawn',
  'the job requires extra pluck and zeal from every young wage earner in this growing city',
  'we promptly judged antique ivory buckles for the next prize awarded at the annual fair',
  'crazy fredrick bought many very exquisite opal jewels for his beloved daughter last year',
  'the quick onyx goblin jumps over the lazy dwarf guarding the entrance to the ancient cave',
  'sphinx of black quartz judge my vow and let me pass through the ancient gates at midnight',
  'two driven jocks help fax my big quiz answers before the strict deadline this cold evening',
  'whenever the wizard and the fox meet the lazy dog jumps high above the sleeping brown bear',
];
```

- [ ] **Step 1.3: Create `rooms.service.ts` skeleton**

Create `backend/src/rooms/rooms.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { multiplayerSentences } from './sentences';

export interface Player {
  userId: string;
  name: string;
  picture: string;
  socketId: string;
  isReady: boolean;
  progress: number;
  wpm: number;
  accuracy: number;
  finishedAt: number | null; // ms timestamp, or -1 for DNF
}

export interface Room {
  code: string;
  hostId: string;
  sentence: string;
  status: 'waiting' | 'racing' | 'finished';
  players: Map<string, Player>;
  raceStartedAt: number | null;
}

@Injectable()
export class RoomsService {
  private rooms = new Map<string, Room>();
}
```

- [ ] **Step 1.4: Create `rooms.gateway.ts` skeleton**

Create `backend/src/rooms/rooms.gateway.ts`:
```typescript
import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { RoomsService } from './rooms.service';

@WebSocketGateway({ cors: { origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true } })
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  constructor(
    private readonly roomsService: RoomsService,
    private readonly jwtService: JwtService,
  ) {}

  handleConnection(_client: Socket) {}
  handleDisconnect(_client: Socket) {}
}
```

- [ ] **Step 1.5: Create `rooms.controller.ts` skeleton**

Create `backend/src/rooms/rooms.controller.ts`:
```typescript
import { Controller, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RoomsService } from './rooms.service';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Req() req: any) {
    const room = this.roomsService.createRoom(req.user.id);
    return { code: room.code };
  }
}
```

- [ ] **Step 1.6: Create `rooms.module.ts`**

Create `backend/src/rooms/rooms.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RoomsGateway } from './rooms.gateway';
import { RoomsService } from './rooms.service';
import { RoomsController } from './rooms.controller';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
      }),
    }),
  ],
  providers: [RoomsGateway, RoomsService],
  controllers: [RoomsController],
})
export class RoomsModule {}
```

- [ ] **Step 1.7: Add `RoomsModule` to `AppModule`**

Edit `backend/src/app.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { RoomsModule } from './rooms/rooms.module';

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
    RoomsModule,
  ],
})
export class AppModule {}
```

- [ ] **Step 1.8: Install `IoAdapter` in `main.ts`**

Edit `backend/src/main.ts`:
```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { IoAdapter } from '@nestjs/platform-socket.io';
import cookieParser = require('cookie-parser');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.useWebSocketAdapter(new IoAdapter(app));
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });
  await app.listen(process.env.PORT || 3000);
}
bootstrap();
```

- [ ] **Step 1.9: Verify backend compiles**

Run in `backend/`:
```bash
npm run build
```
Expected: exits 0, no TypeScript errors.

- [ ] **Step 1.10: Commit**

```bash
git add backend/src/rooms/ backend/src/app.module.ts backend/src/main.ts backend/package.json backend/package-lock.json
git commit -m "feat(backend): scaffold RoomsModule with socket.io"
```

---

## Task 2: Backend — RoomsService create/join/ready logic (TDD)

**Files:**
- Create: `backend/src/rooms/rooms.service.spec.ts`
- Modify: `backend/src/rooms/rooms.service.ts`

- [ ] **Step 2.1: Write failing tests for createRoom, getRoom, joinRoom, setReady**

Create `backend/src/rooms/rooms.service.spec.ts`:
```typescript
import { Test } from '@nestjs/testing';
import { RoomsService } from './rooms.service';

describe('RoomsService', () => {
  let service: RoomsService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({ providers: [RoomsService] }).compile();
    service = module.get(RoomsService);
  });

  describe('createRoom', () => {
    it('returns a room with 6-char code, correct hostId, and waiting status', () => {
      const room = service.createRoom('user1');
      expect(room.code).toHaveLength(6);
      expect(room.hostId).toBe('user1');
      expect(room.status).toBe('waiting');
      expect(room.players.size).toBe(0);
      expect(room.raceStartedAt).toBeNull();
    });

    it('generates unique codes for different rooms', () => {
      const a = service.createRoom('u1');
      const b = service.createRoom('u2');
      expect(a.code).not.toBe(b.code);
    });
  });

  describe('getRoom', () => {
    it('returns the room by code', () => {
      const room = service.createRoom('u1');
      expect(service.getRoom(room.code)).toBe(room);
    });

    it('returns null for an unknown code', () => {
      expect(service.getRoom('XXXXXX')).toBeNull();
    });
  });

  describe('joinRoom', () => {
    it('adds a player to a waiting room', () => {
      const room = service.createRoom('host');
      const result = service.joinRoom(room.code, { userId: 'p1', name: 'Alice', picture: 'pic.jpg', socketId: 's1' });
      expect(result).not.toBeNull();
      const player = result!.players.get('p1')!;
      expect(player.name).toBe('Alice');
      expect(player.isReady).toBe(false);
      expect(player.progress).toBe(0);
      expect(player.finishedAt).toBeNull();
    });

    it('returns null for an unknown room code', () => {
      expect(service.joinRoom('XXXXXX', { userId: 'p1', name: 'A', picture: '', socketId: 's1' })).toBeNull();
    });

    it('returns null if the room already has 4 players', () => {
      const room = service.createRoom('host');
      for (let i = 0; i < 4; i++) {
        service.joinRoom(room.code, { userId: `p${i}`, name: `P${i}`, picture: '', socketId: `s${i}` });
      }
      expect(service.joinRoom(room.code, { userId: 'p5', name: 'P5', picture: '', socketId: 's5' })).toBeNull();
    });

    it('returns null if the room status is not waiting', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 's0' });
      service.startRace(room.code, 'host');
      expect(service.joinRoom(room.code, { userId: 'p2', name: 'P2', picture: '', socketId: 's2' })).toBeNull();
    });
  });

  describe('setReady', () => {
    it('marks the player as ready', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'p1', name: 'Alice', picture: '', socketId: 's1' });
      service.setReady(room.code, 'p1');
      expect(room.players.get('p1')?.isReady).toBe(true);
    });

    it('returns null for an unknown room', () => {
      expect(service.setReady('XXXXXX', 'p1')).toBeNull();
    });
  });
});
```

- [ ] **Step 2.2: Run tests to verify they fail**

Run in `backend/`:
```bash
npm test -- --testPathPattern=rooms.service
```
Expected: multiple failures (`createRoom is not a function`, etc.).

- [ ] **Step 2.3: Implement `createRoom`, `getRoom`, `joinRoom`, `setReady`**

Replace the body of `backend/src/rooms/rooms.service.ts` with:
```typescript
import { Injectable } from '@nestjs/common';
import { multiplayerSentences } from './sentences';

export interface Player {
  userId: string;
  name: string;
  picture: string;
  socketId: string;
  isReady: boolean;
  progress: number;
  wpm: number;
  accuracy: number;
  finishedAt: number | null;
}

export interface Room {
  code: string;
  hostId: string;
  sentence: string;
  status: 'waiting' | 'racing' | 'finished';
  players: Map<string, Player>;
  raceStartedAt: number | null;
}

@Injectable()
export class RoomsService {
  private rooms = new Map<string, Room>();

  createRoom(hostId: string): Room {
    const code = this.generateCode();
    const room: Room = { code, hostId, sentence: '', status: 'waiting', players: new Map(), raceStartedAt: null };
    this.rooms.set(code, room);
    return room;
  }

  getRoom(code: string): Room | null {
    return this.rooms.get(code) ?? null;
  }

  joinRoom(
    code: string,
    player: Pick<Player, 'userId' | 'name' | 'picture' | 'socketId'>,
  ): Room | null {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'waiting' || room.players.size >= 4) return null;
    room.players.set(player.userId, { ...player, isReady: false, progress: 0, wpm: 0, accuracy: 100, finishedAt: null });
    return room;
  }

  setReady(code: string, userId: string): Room | null {
    const room = this.rooms.get(code);
    if (!room) return null;
    const player = room.players.get(userId);
    if (!player) return null;
    player.isReady = true;
    return room;
  }

  startRace(_code: string, _hostId: string): Room | null { throw new Error('not implemented'); }
  updateProgress(_code: string, _userId: string, _progress: number, _wpm: number, _accuracy: number): { room: Room; firstFinish: boolean; playerJustFinished: boolean } | null { throw new Error('not implemented'); }
  handleDisconnect(_socketId: string): { room: Room | null; userId: string | null; hostDisconnectedWhileWaiting: boolean } { throw new Error('not implemented'); }
  handleRematch(_code: string, _hostId: string): Room | null { throw new Error('not implemented'); }

  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code: string;
    do {
      code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    } while (this.rooms.has(code));
    return code;
  }
}
```

- [ ] **Step 2.4: Run tests to verify they pass**

```bash
npm test -- --testPathPattern=rooms.service
```
Expected: all tests in `describe('createRoom')`, `describe('getRoom')`, `describe('joinRoom')`, `describe('setReady')` pass. `startRace` tests fail with "not implemented" (that's expected).

- [ ] **Step 2.5: Commit**

```bash
git add backend/src/rooms/rooms.service.ts backend/src/rooms/rooms.service.spec.ts
git commit -m "feat(backend): RoomsService create/join/ready (TDD)"
```

---

## Task 3: Backend — RoomsService race/progress/disconnect/rematch logic (TDD)

**Files:**
- Modify: `backend/src/rooms/rooms.service.spec.ts`
- Modify: `backend/src/rooms/rooms.service.ts`

- [ ] **Step 3.1: Add failing tests for `startRace`, `updateProgress`, `handleDisconnect`, `handleRematch`**

Append to `backend/src/rooms/rooms.service.spec.ts` (inside the outer `describe('RoomsService')` block, after the existing `describe` blocks):
```typescript
  describe('startRace', () => {
    it('sets status to racing, assigns a sentence, and records raceStartedAt', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 's0' });
      const result = service.startRace(room.code, 'host');
      expect(result?.status).toBe('racing');
      expect(result?.sentence.length).toBeGreaterThan(0);
      expect(result?.raceStartedAt).not.toBeNull();
    });

    it('returns null if caller is not the host', () => {
      const room = service.createRoom('host');
      expect(service.startRace(room.code, 'nothost')).toBeNull();
    });

    it('returns null if room status is not waiting', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 's0' });
      service.startRace(room.code, 'host');
      expect(service.startRace(room.code, 'host')).toBeNull();
    });
  });

  describe('updateProgress', () => {
    let roomCode: string;

    beforeEach(() => {
      const room = service.createRoom('host');
      roomCode = room.code;
      service.joinRoom(roomCode, { userId: 'p1', name: 'Alice', picture: '', socketId: 's1' });
      service.joinRoom(roomCode, { userId: 'p2', name: 'Bob', picture: '', socketId: 's2' });
      service.startRace(roomCode, 'host');
    });

    it('updates player progress, wpm, and accuracy', () => {
      const result = service.updateProgress(roomCode, 'p1', 50, 60, 95);
      expect(result?.room.players.get('p1')?.progress).toBe(50);
      expect(result?.room.players.get('p1')?.wpm).toBe(60);
      expect(result?.room.players.get('p1')?.accuracy).toBe(95);
      expect(result?.playerJustFinished).toBe(false);
    });

    it('sets playerJustFinished=true and firstFinish=true when first player reaches 100', () => {
      const result = service.updateProgress(roomCode, 'p1', 100, 80, 98);
      expect(result?.playerJustFinished).toBe(true);
      expect(result?.firstFinish).toBe(true);
      expect(result?.room.status).toBe('finished');
    });

    it('sets playerJustFinished=true and firstFinish=false for a subsequent finisher', () => {
      service.updateProgress(roomCode, 'p1', 100, 80, 98);
      const result = service.updateProgress(roomCode, 'p2', 100, 70, 95);
      expect(result?.playerJustFinished).toBe(true);
      expect(result?.firstFinish).toBe(false);
    });

    it('returns null if room status is waiting', () => {
      const room = service.createRoom('host2');
      service.joinRoom(room.code, { userId: 'px', name: 'X', picture: '', socketId: 'sx' });
      expect(service.updateProgress(room.code, 'px', 50, 60, 95)).toBeNull();
    });
  });

  describe('handleDisconnect', () => {
    it('marks player as DNF and returns room and userId', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 'sh' });
      service.joinRoom(room.code, { userId: 'p1', name: 'Alice', picture: '', socketId: 's1' });
      service.startRace(room.code, 'host');
      const { room: r, userId, hostDisconnectedWhileWaiting } = service.handleDisconnect('s1');
      expect(userId).toBe('p1');
      expect(r?.players.get('p1')?.finishedAt).toBe(-1);
      expect(hostDisconnectedWhileWaiting).toBe(false);
    });

    it('deletes room and returns hostDisconnectedWhileWaiting=true when host disconnects while waiting', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 'sh' });
      const { hostDisconnectedWhileWaiting } = service.handleDisconnect('sh');
      expect(hostDisconnectedWhileWaiting).toBe(true);
      expect(service.getRoom(room.code)).toBeNull();
    });

    it('returns null room if socketId is not found', () => {
      const { room, userId } = service.handleDisconnect('unknown');
      expect(room).toBeNull();
      expect(userId).toBeNull();
    });
  });

  describe('handleRematch', () => {
    it('resets room to waiting and clears all player progress and ready state', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 'sh' });
      service.joinRoom(room.code, { userId: 'p1', name: 'Alice', picture: '', socketId: 's1' });
      service.setReady(room.code, 'p1');
      service.startRace(room.code, 'host');
      service.updateProgress(room.code, 'p1', 100, 80, 98);

      const result = service.handleRematch(room.code, 'host');
      expect(result?.status).toBe('waiting');
      expect(result?.sentence).toBe('');
      expect(result?.raceStartedAt).toBeNull();
      const p1 = result?.players.get('p1')!;
      expect(p1.progress).toBe(0);
      expect(p1.finishedAt).toBeNull();
      expect(p1.isReady).toBe(false);
    });

    it('returns null if caller is not the host', () => {
      const room = service.createRoom('host');
      expect(service.handleRematch(room.code, 'nothost')).toBeNull();
    });
  });
```

- [ ] **Step 3.2: Run tests to verify new tests fail**

```bash
npm test -- --testPathPattern=rooms.service
```
Expected: new `describe` blocks fail with "not implemented".

- [ ] **Step 3.3: Implement the remaining methods**

Replace the stub methods and add complete implementations in `rooms.service.ts` (keep `createRoom`, `getRoom`, `joinRoom`, `setReady`, and `generateCode` from Task 2 unchanged, replace the 4 stubs):
```typescript
  startRace(code: string, hostId: string): Room | null {
    const room = this.rooms.get(code);
    if (!room || room.hostId !== hostId || room.status !== 'waiting') return null;
    room.sentence = multiplayerSentences[Math.floor(Math.random() * multiplayerSentences.length)];
    room.status = 'racing';
    room.raceStartedAt = Date.now();
    return room;
  }

  updateProgress(
    code: string,
    userId: string,
    progress: number,
    wpm: number,
    accuracy: number,
  ): { room: Room; firstFinish: boolean; playerJustFinished: boolean } | null {
    const room = this.rooms.get(code);
    if (!room || room.status === 'waiting') return null;
    const player = room.players.get(userId);
    if (!player) return null;

    player.progress = progress;
    player.wpm = wpm;
    player.accuracy = accuracy;

    let firstFinish = false;
    let playerJustFinished = false;

    if (progress >= 100 && player.finishedAt === null) {
      player.finishedAt = Date.now();
      playerJustFinished = true;
      if (room.status === 'racing') {
        room.status = 'finished';
        firstFinish = true;
      }
    }

    return { room, firstFinish, playerJustFinished };
  }

  handleDisconnect(socketId: string): { room: Room | null; userId: string | null; hostDisconnectedWhileWaiting: boolean } {
    for (const room of this.rooms.values()) {
      for (const player of room.players.values()) {
        if (player.socketId === socketId) {
          const userId = player.userId;
          player.finishedAt = -1;

          if (room.hostId === userId && room.status === 'waiting') {
            this.rooms.delete(room.code);
            return { room, userId, hostDisconnectedWhileWaiting: true };
          }

          return { room, userId, hostDisconnectedWhileWaiting: false };
        }
      }
    }
    return { room: null, userId: null, hostDisconnectedWhileWaiting: false };
  }

  handleRematch(code: string, hostId: string): Room | null {
    const room = this.rooms.get(code);
    if (!room || room.hostId !== hostId) return null;

    room.status = 'waiting';
    room.sentence = '';
    room.raceStartedAt = null;
    for (const player of room.players.values()) {
      player.isReady = false;
      player.progress = 0;
      player.wpm = 0;
      player.accuracy = 100;
      player.finishedAt = null;
    }
    return room;
  }
```

- [ ] **Step 3.4: Run all backend tests**

```bash
npm test
```
Expected: all tests pass (existing 3 + new rooms.service tests).

- [ ] **Step 3.5: Commit**

```bash
git add backend/src/rooms/rooms.service.ts backend/src/rooms/rooms.service.spec.ts
git commit -m "feat(backend): RoomsService race/progress/disconnect/rematch (TDD)"
```

---

## Task 4: Backend — RoomsGateway and RoomsController

**Files:**
- Modify: `backend/src/rooms/rooms.gateway.ts`
- Modify: `backend/src/rooms/rooms.controller.ts`

No unit tests for the gateway (logic lives in `RoomsService`). The controller is too thin to warrant a test.

- [ ] **Step 4.1: Implement `RoomsGateway`**

Replace `backend/src/rooms/rooms.gateway.ts`:
```typescript
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { RoomsService, Room } from './rooms.service';

@WebSocketGateway({ cors: { origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true } })
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  constructor(
    private readonly roomsService: RoomsService,
    private readonly jwtService: JwtService,
  ) {}

  handleConnection(client: Socket) {
    const token = client.handshake.headers.cookie
      ?.split(';')
      .find((c) => c.trim().startsWith('jwt='))
      ?.split('=')[1];

    if (!token) { client.disconnect(); return; }

    try {
      client.data.user = this.jwtService.verify(token);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const { room, userId, hostDisconnectedWhileWaiting } = this.roomsService.handleDisconnect(client.id);
    if (!room || !userId) return;

    if (hostDisconnectedWhileWaiting) {
      this.server.to(room.code).emit('room_closed');
    } else {
      this.server.to(room.code).emit('player_disconnected', { userId });
      this.server.to(room.code).emit('room_state', this.serialize(room));
    }
  }

  @SubscribeMessage('join_room')
  handleJoinRoom(@ConnectedSocket() client: Socket, @MessageBody() payload: { code: string }) {
    const { sub: userId, name, picture } = client.data.user;
    const room = this.roomsService.joinRoom(payload.code, { userId, name, picture, socketId: client.id });
    if (!room) { client.emit('error', { message: 'Cannot join room' }); return; }
    client.join(room.code);
    this.server.to(room.code).emit('room_state', this.serialize(room));
  }

  @SubscribeMessage('player_ready')
  handlePlayerReady(@ConnectedSocket() client: Socket) {
    const roomCode = this.getRoomCode(client);
    if (!roomCode) return;
    const room = this.roomsService.setReady(roomCode, client.data.user.sub);
    if (room) this.server.to(roomCode).emit('room_state', this.serialize(room));
  }

  @SubscribeMessage('race_start')
  handleRaceStart(@ConnectedSocket() client: Socket) {
    const roomCode = this.getRoomCode(client);
    if (!roomCode) return;
    const room = this.roomsService.startRace(roomCode, client.data.user.sub);
    if (!room) { client.emit('error', { message: 'Cannot start race' }); return; }
    this.server.to(roomCode).emit('race_start', { sentence: room.sentence, startsAt: Date.now() + 3000 });
    this.server.to(roomCode).emit('room_state', this.serialize(room));
  }

  @SubscribeMessage('typing_progress')
  handleTypingProgress(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { progress: number; wpm: number; accuracy: number },
  ) {
    const roomCode = this.getRoomCode(client);
    if (!roomCode) return;
    const result = this.roomsService.updateProgress(roomCode, client.data.user.sub, payload.progress, payload.wpm, payload.accuracy);
    if (!result) return;
    const { room, playerJustFinished } = result;
    this.server.to(roomCode).emit('player_progress', { players: Array.from(room.players.values()) });
    if (playerJustFinished) {
      this.server.to(roomCode).emit('race_finish', { leaderboard: this.buildLeaderboard(room) });
    }
  }

  @SubscribeMessage('rematch')
  handleRematch(@ConnectedSocket() client: Socket) {
    const roomCode = this.getRoomCode(client);
    if (!roomCode) return;
    const room = this.roomsService.handleRematch(roomCode, client.data.user.sub);
    if (!room) { client.emit('error', { message: 'Cannot start rematch' }); return; }
    this.server.to(roomCode).emit('room_state', this.serialize(room));
  }

  private getRoomCode(client: Socket): string | null {
    for (const room of client.rooms) {
      if (room !== client.id) return room;
    }
    return null;
  }

  private serialize(room: Room) {
    return {
      code: room.code,
      hostId: room.hostId,
      sentence: room.sentence,
      status: room.status,
      raceStartedAt: room.raceStartedAt,
      players: Array.from(room.players.values()),
    };
  }

  private buildLeaderboard(room: Room) {
    return Array.from(room.players.values())
      .sort((a, b) => {
        if (a.finishedAt === null && b.finishedAt === null) return 0;
        if (a.finishedAt === null || a.finishedAt === -1) return 1;
        if (b.finishedAt === null || b.finishedAt === -1) return -1;
        return a.finishedAt - b.finishedAt;
      })
      .map((p) => ({
        ...p,
        finishTimeMs: p.finishedAt !== null && p.finishedAt !== -1 && room.raceStartedAt
          ? p.finishedAt - room.raceStartedAt
          : null,
      }));
  }
}
```

- [ ] **Step 4.2: Verify backend compiles and all tests pass**

```bash
npm run build && npm test
```
Expected: build succeeds, all tests pass.

- [ ] **Step 4.3: Commit**

```bash
git add backend/src/rooms/rooms.gateway.ts backend/src/rooms/rooms.controller.ts
git commit -m "feat(backend): RoomsGateway and RoomsController"
```

---

## Task 5: Frontend — Install socket.io-client and add routes

**Files:**
- Modify: `frontend/package.json` (install dep)
- Create: `frontend/src/pages/RoomsPage.jsx`
- Create: `frontend/src/pages/RoomsPage.module.css`
- Create: `frontend/src/pages/RacePage.jsx` (skeleton)
- Modify: `frontend/src/main.jsx`

- [ ] **Step 5.1: Install socket.io-client**

Run in `frontend/`:
```bash
npm install socket.io-client
```
Expected: `socket.io-client` added to `dependencies`.

- [ ] **Step 5.2: Create `RoomsPage.jsx`**

Create `frontend/src/pages/RoomsPage.jsx`:
```jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './RoomsPage.module.css'

const API_URL = import.meta.env.VITE_API_URL

export default function RoomsPage() {
  const navigate = useNavigate()
  const [joinCode, setJoinCode] = useState('')
  const [error, setError] = useState('')

  async function handleCreate() {
    setError('')
    try {
      const res = await fetch(`${API_URL}/rooms`, { method: 'POST', credentials: 'include' })
      if (!res.ok) throw new Error('Failed to create room')
      const { code } = await res.json()
      navigate(`/rooms/${code}`)
    } catch (e) {
      setError(e.message)
    }
  }

  function handleJoin(e) {
    e.preventDefault()
    const code = joinCode.trim().toUpperCase()
    if (code.length !== 6) { setError('Room code must be 6 characters'); return }
    navigate(`/rooms/${code}`)
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Multiplayer</h1>
      <button className={styles.createBtn} onClick={handleCreate}>Create Room</button>
      <p className={styles.divider}>or</p>
      <form className={styles.joinForm} onSubmit={handleJoin}>
        <input
          className={styles.input}
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
          placeholder="Room code"
          maxLength={6}
        />
        <button className={styles.joinBtn} type="submit">Join</button>
      </form>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}
```

- [ ] **Step 5.3: Create `RoomsPage.module.css`**

Create `frontend/src/pages/RoomsPage.module.css`:
```css
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  gap: 1rem;
}
.title { font-size: 2rem; margin-bottom: 1rem; }
.createBtn, .joinBtn {
  padding: 0.75rem 2rem;
  font-size: 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  background: #646cff;
  color: #fff;
}
.createBtn:hover, .joinBtn:hover { background: #535bf2; }
.divider { color: #888; }
.joinForm { display: flex; gap: 0.5rem; }
.input {
  padding: 0.75rem 1rem;
  font-size: 1rem;
  border: 1px solid #444;
  border-radius: 6px;
  background: #1a1a2e;
  color: #fff;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
.error { color: #ff6b6b; }
```

- [ ] **Step 5.4: Create `RacePage.jsx` skeleton**

Create `frontend/src/pages/RacePage.jsx`:
```jsx
import { useParams } from 'react-router-dom'

export default function RacePage() {
  const { code } = useParams()
  return <div>Race: {code}</div>
}
```

- [ ] **Step 5.5: Add routes to `main.jsx`**

Replace `frontend/src/main.jsx`:
```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import AppPage from './pages/AppPage'
import RoomsPage from './pages/RoomsPage'
import RacePage from './pages/RacePage'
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
            <Route path="/rooms" element={<RoomsPage />} />
            <Route path="/rooms/:code" element={<RacePage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
```

- [ ] **Step 5.6: Run all frontend tests to verify nothing broke**

Run in `frontend/`:
```bash
npm test
```
Expected: all 41 existing tests pass.

- [ ] **Step 5.7: Commit**

```bash
git add frontend/src/pages/ frontend/src/main.jsx frontend/package.json frontend/package-lock.json
git commit -m "feat(frontend): add /rooms and /rooms/:code routes"
```

---

## Task 6: Frontend — `useRoom` hook (TDD)

**Files:**
- Create: `frontend/src/hooks/useRoom.test.jsx`
- Create: `frontend/src/hooks/useRoom.js`

- [ ] **Step 6.1: Write failing tests**

Create `frontend/src/hooks/useRoom.test.jsx`:
```jsx
import { renderHook, act } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockSocket = {
  on: vi.fn(),
  emit: vi.fn(),
  disconnect: vi.fn(),
}

vi.mock('socket.io-client', () => ({ io: vi.fn(() => mockSocket) }))
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user1', name: 'Alice', picture: 'pic.jpg' } }),
}))

function getHandler(event) {
  const call = mockSocket.on.mock.calls.find(([e]) => e === event)
  return call?.[1]
}

import { useRoom } from './useRoom'

describe('useRoom', () => {
  beforeEach(() => vi.clearAllMocks())

  it('emits join_room with the room code on connect', () => {
    renderHook(() => useRoom('ABC123'))
    act(() => getHandler('connect')?.())
    expect(mockSocket.emit).toHaveBeenCalledWith('join_room', { code: 'ABC123' })
  })

  it('sets room state when room_state event fires', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    const mockRoom = { code: 'ABC123', hostId: 'host1', status: 'waiting', sentence: '', players: [] }
    act(() => getHandler('room_state')?.(mockRoom))
    expect(result.current.room).toEqual(mockRoom)
  })

  it('updates status and sentence when race_start fires', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    act(() => getHandler('room_state')?.({ code: 'ABC123', hostId: 'host1', status: 'waiting', sentence: '', players: [] }))
    act(() => getHandler('race_start')?.({ sentence: 'hello world', startsAt: Date.now() + 3000 }))
    expect(result.current.room?.status).toBe('racing')
    expect(result.current.room?.sentence).toBe('hello world')
  })

  it('sets status to finished when race_finish fires', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    act(() => getHandler('room_state')?.({ code: 'ABC123', hostId: 'host1', status: 'racing', sentence: 'hi', players: [] }))
    act(() => getHandler('race_finish')?.({ leaderboard: [] }))
    expect(result.current.room?.status).toBe('finished')
    expect(result.current.room?.leaderboard).toEqual([])
  })

  it('updates players list when player_progress fires', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    act(() => getHandler('room_state')?.({ code: 'ABC123', hostId: 'host1', status: 'racing', sentence: 'hi', players: [] }))
    const players = [{ userId: 'p1', progress: 50, wpm: 40 }]
    act(() => getHandler('player_progress')?.({ players }))
    expect(result.current.room?.players).toEqual(players)
  })

  it('returns isHost=true when current user is the host', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    act(() => getHandler('room_state')?.({ code: 'ABC123', hostId: 'user1', status: 'waiting', sentence: '', players: [] }))
    expect(result.current.isHost).toBe(true)
  })

  it('disconnects socket on unmount', () => {
    const { unmount } = renderHook(() => useRoom('ABC123'))
    unmount()
    expect(mockSocket.disconnect).toHaveBeenCalled()
  })

  it('emits rematch event when sendRematch is called', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    act(() => result.current.sendRematch())
    expect(mockSocket.emit).toHaveBeenCalledWith('rematch')
  })
})
```

- [ ] **Step 6.2: Run tests to verify they fail**

```bash
npm test -- useRoom
```
Expected: fail with module not found or similar.

- [ ] **Step 6.3: Implement `useRoom.js`**

Create `frontend/src/hooks/useRoom.js`:
```js
import { useEffect, useRef, useState, useCallback } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL

function throttle(fn, delay) {
  let last = 0
  return (...args) => {
    const now = Date.now()
    if (now - last >= delay) { last = now; fn(...args) }
  }
}

export function useRoom(roomCode) {
  const { user } = useAuth()
  const socketRef = useRef(null)
  const [room, setRoom] = useState(null)
  const [error, setError] = useState(null)
  const [roomClosed, setRoomClosed] = useState(false)

  useEffect(() => {
    const socket = io(API_URL, { withCredentials: true })
    socketRef.current = socket

    socket.on('connect', () => socket.emit('join_room', { code: roomCode }))
    socket.on('room_state', (data) => setRoom(data))
    socket.on('player_progress', ({ players }) =>
      setRoom((prev) => prev ? { ...prev, players } : prev))
    socket.on('race_start', ({ sentence }) =>
      setRoom((prev) => prev ? { ...prev, status: 'racing', sentence } : prev))
    socket.on('race_finish', ({ leaderboard }) =>
      setRoom((prev) => prev ? { ...prev, status: 'finished', leaderboard } : prev))
    socket.on('player_disconnected', ({ userId }) =>
      setRoom((prev) => prev
        ? { ...prev, players: prev.players.map((p) => p.userId === userId ? { ...p, finishedAt: -1 } : p) }
        : prev))
    socket.on('room_closed', () => setRoomClosed(true))
    socket.on('error', (data) => setError(data.message))

    return () => socket.disconnect()
  }, [roomCode])

  const sendReady = useCallback(() => socketRef.current?.emit('player_ready'), [])
  const startRace = useCallback(() => socketRef.current?.emit('race_start'), [])
  const sendRematch = useCallback(() => socketRef.current?.emit('rematch'), [])
  const leaveRoom = useCallback(() => socketRef.current?.disconnect(), [])
  const sendProgress = useRef(throttle((progress, wpm, accuracy) =>
    socketRef.current?.emit('typing_progress', { progress, wpm, accuracy }), 100)).current

  const isHost = !!(user && room && room.hostId === user.id)

  return { room, error, roomClosed, isHost, sendReady, startRace, sendRematch, sendProgress, leaveRoom }
}
```

- [ ] **Step 6.4: Run tests to verify they pass**

```bash
npm test -- useRoom
```
Expected: all 7 tests in `useRoom.test.jsx` pass.

- [ ] **Step 6.5: Run all frontend tests**

```bash
npm test
```
Expected: all tests pass (41 existing + 7 new).

- [ ] **Step 6.6: Commit**

```bash
git add frontend/src/hooks/useRoom.js frontend/src/hooks/useRoom.test.jsx
git commit -m "feat(frontend): useRoom hook with socket.io-client (TDD)"
```

---

## Task 7: Frontend — PlayerProgress and Leaderboard components

**Files:**
- Create: `frontend/src/components/PlayerProgress/PlayerProgress.jsx`
- Create: `frontend/src/components/PlayerProgress/PlayerProgress.module.css`
- Create: `frontend/src/components/Leaderboard/Leaderboard.jsx`
- Create: `frontend/src/components/Leaderboard/Leaderboard.module.css`

No unit tests for these — pure presentational components with no logic.

- [ ] **Step 7.1: Create `PlayerProgress.jsx`**

Create `frontend/src/components/PlayerProgress/PlayerProgress.jsx`:
```jsx
import styles from './PlayerProgress.module.css'

export function PlayerProgress({ player, isCurrentUser }) {
  const isDnf = player.finishedAt === -1

  return (
    <div className={styles.row}>
      <img src={player.picture} alt={player.name} className={styles.avatar} />
      <span className={styles.name}>
        {player.name}{isCurrentUser ? ' (you)' : ''}
      </span>
      <div className={styles.track}>
        <div className={`${styles.bar} ${isDnf ? styles.dnfBar : ''}`} style={{ width: `${player.progress}%` }} />
      </div>
      <span className={styles.wpm}>{player.wpm} WPM</span>
      {isDnf && <span className={styles.dnf}>DNF</span>}
    </div>
  )
}
```

- [ ] **Step 7.2: Create `PlayerProgress.module.css`**

Create `frontend/src/components/PlayerProgress/PlayerProgress.module.css`:
```css
.row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0;
}
.avatar { width: 32px; height: 32px; border-radius: 50%; }
.name { min-width: 120px; font-size: 0.9rem; }
.track {
  flex: 1;
  height: 10px;
  background: #333;
  border-radius: 5px;
  overflow: hidden;
}
.bar {
  height: 100%;
  background: #646cff;
  border-radius: 5px;
  transition: width 0.15s ease;
}
.dnfBar { background: #555; }
.wpm { min-width: 60px; text-align: right; font-size: 0.85rem; color: #aaa; }
.dnf { font-size: 0.75rem; color: #888; }
```

- [ ] **Step 7.3: Create `Leaderboard.jsx`**

Create `frontend/src/components/Leaderboard/Leaderboard.jsx`:
```jsx
import styles from './Leaderboard.module.css'

function formatTime(ms) {
  if (ms === null) return '—'
  return (ms / 1000).toFixed(1) + 's'
}

export function Leaderboard({ leaderboard, isHost, onRematch }) {
  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Results</h2>
      <ol className={styles.list}>
        {leaderboard.map((player, i) => (
          <li key={player.userId} className={styles.item}>
            <span className={styles.rank}>#{i + 1}</span>
            <img src={player.picture} alt={player.name} className={styles.avatar} />
            <span className={styles.name}>{player.name}</span>
            <span className={styles.wpm}>{player.wpm} WPM</span>
            <span className={styles.accuracy}>{player.accuracy}%</span>
            <span className={styles.time}>
              {player.finishedAt === -1 ? 'DNF' : formatTime(player.finishTimeMs)}
            </span>
          </li>
        ))}
      </ol>
      {isHost && (
        <button className={styles.rematchBtn} onClick={onRematch}>
          Play Again
        </button>
      )}
    </div>
  )
}
```

- [ ] **Step 7.4: Create `Leaderboard.module.css`**

Create `frontend/src/components/Leaderboard/Leaderboard.module.css`:
```css
.container { max-width: 600px; margin: 2rem auto; }
.title { font-size: 1.5rem; margin-bottom: 1rem; text-align: center; }
.list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 0.5rem; }
.item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: #1a1a2e;
  border-radius: 8px;
}
.rank { min-width: 32px; font-weight: bold; color: #646cff; }
.avatar { width: 32px; height: 32px; border-radius: 50%; }
.name { flex: 1; }
.wpm { color: #646cff; font-weight: bold; }
.accuracy { color: #aaa; min-width: 40px; text-align: right; }
.time { min-width: 48px; text-align: right; color: #888; font-size: 0.85rem; }
.rematchBtn {
  display: block;
  margin: 1.5rem auto 0;
  padding: 0.75rem 2rem;
  background: #646cff;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
}
.rematchBtn:hover { background: #535bf2; }
```

- [ ] **Step 7.5: Run all tests**

```bash
npm test
```
Expected: all tests still pass.

- [ ] **Step 7.6: Commit**

```bash
git add frontend/src/components/PlayerProgress/ frontend/src/components/Leaderboard/
git commit -m "feat(frontend): PlayerProgress and Leaderboard components"
```

---

## Task 8: Frontend — RacePage (complete)

**Files:**
- Modify: `frontend/src/pages/RacePage.jsx`
- Create: `frontend/src/pages/RacePage.module.css`

The page renders three states driven by `useRoom`: `waiting` (lobby), `racing` (live race), `finished` (leaderboard). Typing is handled by reusing the existing `TypingArea` component and `buildChars`/`computeResults` from `calculations.js`.

- [ ] **Step 8.1: Create `RacePage.module.css`**

Create `frontend/src/pages/RacePage.module.css`:
```css
.page { max-width: 700px; margin: 2rem auto; padding: 0 1rem; }
.code { font-size: 0.85rem; color: #888; margin-bottom: 1.5rem; text-align: center; }
.codeValue { font-weight: bold; color: #646cff; letter-spacing: 0.15em; }

/* Lobby */
.lobby { display: flex; flex-direction: column; align-items: center; gap: 1rem; }
.lobbyTitle { font-size: 1.5rem; }
.playerList { width: 100%; max-width: 400px; display: flex; flex-direction: column; gap: 0.5rem; }
.playerRow {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  background: #1a1a2e;
  border-radius: 8px;
}
.avatar { width: 32px; height: 32px; border-radius: 50%; }
.readyBadge { margin-left: auto; font-size: 0.75rem; color: #4caf50; }
.waitingBadge { margin-left: auto; font-size: 0.75rem; color: #888; }
.actions { display: flex; gap: 0.75rem; margin-top: 0.5rem; }
.btn {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  background: #646cff;
  color: #fff;
}
.btn:hover { background: #535bf2; }
.btn:disabled { background: #444; cursor: not-allowed; }

/* Race */
.race { display: flex; flex-direction: column; gap: 1.5rem; }
.progressList { display: flex; flex-direction: column; gap: 0.25rem; }

/* Closed */
.closed { text-align: center; padding: 4rem; color: #888; }
```

- [ ] **Step 8.2: Implement `RacePage.jsx`**

Replace `frontend/src/pages/RacePage.jsx`:
```jsx
import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { useRoom } from '../hooks/useRoom'
import { useAuth } from '../context/AuthContext'
import { TypingArea } from '../components/TypingArea/TypingArea'
import { PlayerProgress } from '../components/PlayerProgress/PlayerProgress'
import { Leaderboard } from '../components/Leaderboard/Leaderboard'
import { buildChars, computeResults } from '../utils/calculations'
import styles from './RacePage.module.css'

export default function RacePage() {
  const { code } = useParams()
  const { user } = useAuth()
  const { room, roomClosed, isHost, sendReady, startRace, sendRematch, sendProgress, leaveRoom } = useRoom(code)

  // Typing state for the race
  const [typed, setTyped] = useState('')
  const [elapsedMs, setElapsedMs] = useState(0)
  const raceStartRef = useRef(null)
  const rafRef = useRef(null)

  // Start the timer when race begins
  useEffect(() => {
    if (room?.status === 'racing' && !raceStartRef.current) {
      raceStartRef.current = Date.now()
      const tick = () => {
        setElapsedMs(Date.now() - raceStartRef.current)
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [room?.status])

  // Reset typing when rematch resets room to waiting
  useEffect(() => {
    if (room?.status === 'waiting') {
      setTyped('')
      setElapsedMs(0)
      raceStartRef.current = null
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null }
    }
  }, [room?.status])

  const handleInput = useCallback((newTyped) => {
    if (!room?.sentence) return
    const capped = newTyped.slice(0, room.sentence.length)
    setTyped(capped)
    const elapsed = Date.now() - (raceStartRef.current ?? Date.now())
    const { wpm, accuracy } = computeResults(room.sentence, capped, elapsed)
    const progress = Math.round((capped.length / room.sentence.length) * 100)
    sendProgress(progress, wpm, accuracy)
  }, [room?.sentence, sendProgress])

  const handleRematch = useCallback(() => {
    sendRematch() // server resets room to 'waiting', broadcasts room_state to all clients
  }, [sendRematch])

  if (roomClosed) {
    return <div className={styles.closed}><p>Room was closed by the host.</p></div>
  }

  if (!room) {
    return <div className={styles.closed}><p>Connecting…</p></div>
  }

  return (
    <div className={styles.page}>
      <p className={styles.code}>Room: <span className={styles.codeValue}>{code}</span></p>

      {room.status === 'waiting' && (
        <div className={styles.lobby}>
          <h2 className={styles.lobbyTitle}>Lobby</h2>
          <ul className={styles.playerList}>
            {room.players.map((p) => (
              <li key={p.userId} className={styles.playerRow}>
                <img src={p.picture} alt={p.name} className={styles.avatar} />
                <span>{p.name}</span>
                {p.isReady
                  ? <span className={styles.readyBadge}>Ready</span>
                  : <span className={styles.waitingBadge}>Not ready</span>}
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <button className={styles.btn} onClick={sendReady}>Ready</button>
            {isHost && (
              <button className={styles.btn} onClick={startRace} disabled={room.players.length < 2}>
                Start Race
              </button>
            )}
          </div>
        </div>
      )}

      {room.status === 'racing' && (
        <div className={styles.race}>
          <div className={styles.progressList}>
            {room.players.map((p) => (
              <PlayerProgress
                key={p.userId}
                player={p}
                isCurrentUser={p.userId === user?.id}
              />
            ))}
          </div>
          <TypingArea
            chars={buildChars(room.sentence, typed)}
            typed={typed}
            elapsedMs={elapsedMs}
            status="typing"
            onInput={handleInput}
          />
        </div>
      )}

      {room.status === 'finished' && (
        <Leaderboard
          leaderboard={room.leaderboard ?? []}
          isHost={isHost}
          onRematch={handleRematch}
        />
      )}
    </div>
  )
}
```

- [ ] **Step 8.3: Run all frontend tests**

```bash
npm test
```
Expected: all tests pass.

- [ ] **Step 8.4: Commit**

```bash
git add frontend/src/pages/RacePage.jsx frontend/src/pages/RacePage.module.css
git commit -m "feat(frontend): RacePage — lobby, live race, leaderboard"
```

---

## Done

After all tasks, the feature is complete:
- `POST /rooms` creates a room and returns a code
- Players join at `/rooms/:code`, see a lobby, click Ready, host clicks Start
- Live progress bars update as everyone types the same sentence
- First finisher triggers the leaderboard; subsequent finishers update it
- Disconnected players are shown as DNF
- Host can click "Play Again" to start a new race
