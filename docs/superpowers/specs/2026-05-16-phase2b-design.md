# Phase 2b Design — Multiplayer Rooms & Live Race

**Date:** 2026-05-16
**Status:** Approved

## Overview

Phase 2b adds real-time multiplayer typing races to YuraType. Players create or join rooms via a 6-character code, type the same sentence simultaneously, and see each other's live progress. The first player to finish ends the race; a leaderboard is shown. The host can rematch without leaving the room.

## Constraints & Decisions

- Max 4 players per room
- Only the host can start the race
- Disconnected players are marked DNF; race continues without them
- Room persists after race ends — host can trigger rematch
- Multiplayer uses a separate, longer sentence pool from solo mode
- Room state is in-memory (NestJS `Map`) — no MongoDB persistence for rooms
- JWT auth validated at WebSocket handshake via cookie (consistent with REST)

## Backend Architecture

### Module Structure

```
backend/src/rooms/
├── rooms.gateway.ts      — WebSocket event handlers (@WebSocketGateway)
├── rooms.service.ts      — in-memory room state (Map<roomCode, Room>)
├── rooms.module.ts
└── dto/
    ├── join-room.dto.ts
    └── typing-progress.dto.ts
```

### Data Shapes

```ts
interface Player {
  userId: string;
  name: string;
  picture: string;
  socketId: string;
  progress: number;     // 0–100
  wpm: number;
  accuracy: number;
  finishedAt: number | null;  // timestamp ms, or -1 for DNF
}

interface Room {
  code: string;         // 6-char random uppercase (e.g. "XK3F9A")
  hostId: string;
  sentence: string;     // chosen randomly from multiplayer pool at race_start
  status: 'waiting' | 'racing' | 'finished';
  players: Map<string, Player>;  // keyed by userId
}
```

### WebSocket Events

| Event | Direction | Description |
|---|---|---|
| `join_room` | C→S | User joins a room by code |
| `player_ready` | C→S | User signals ready |
| `race_start` | S→C | Host starts race; carries `{ sentence, startsAt }` |
| `typing_progress` | C→S | User's current `{ progress, wpm, accuracy }` |
| `player_progress` | S→C | Broadcast all players' current state |
| `race_finish` | S→C | Final leaderboard (updated as each player finishes) |
| `player_disconnected` | S→C | A player went DNF |
| `rematch` | C→S | Host requests rematch (resets room to waiting) |
| `room_closed` | S→C | Host disconnected before race started |
| `error` | S→C | Validation error response to the requesting client |

### Auth at Handshake

`RoomsGateway.handleConnection()` extracts the JWT from the `jwt` cookie and validates it. Invalid or missing token → socket immediately disconnected. Authenticated user info attached to `socket.data.user`.

### Validation Rules

- `join_room`: reject if room not found, room status is `racing` or `finished`, or room already has 4 players
- `race_start`: reject if sender is not host, or room status is not `waiting`
- `typing_progress`: reject if room status is not `racing`
- All rejections emit `error { message }` back to the requesting socket only

### Disconnect Handling

- On `handleDisconnect`: find player by `socketId`, set `finishedAt = -1` (DNF)
- Broadcast `player_disconnected { userId }` to the room
- If host disconnects while `waiting`: room is deleted, broadcast `room_closed`
- If host disconnects while `racing`: race continues, host becomes DNF (no host transfer)

## Frontend Architecture

### Routing

```
main.jsx (BrowserRouter)
└── AuthProvider
    ├── /login           → LoginPage
    ├── /app             → ProtectedRoute → AppPage (solo, unchanged)
    ├── /rooms           → ProtectedRoute → RoomsPage
    └── /rooms/:code     → ProtectedRoute → RacePage
```

### RoomsPage

Two actions:
- **Create Room** — calls `POST /rooms` (JWT-guarded, same cookie auth as other endpoints) → receives `{ code }` → redirects to `/rooms/:code`
- **Join Room** — text input for room code → redirects to `/rooms/:code`

### RacePage — Three States

```
status = 'waiting'   → Lobby: player list with ready status, Ready button (all), Start button (host only)
status = 'racing'    → Live race: TypingArea + progress bar per player (name + avatar)
status = 'finished'  → Leaderboard: rank, name, WPM, accuracy, finish time (DNF shown last)
```

All three states are rendered within the same page component driven by room status from `useRoom`.

### useRoom Hook

```ts
useRoom(roomCode) → {
  room,          // { code, status, sentence, players[] }
  isHost,
  sendReady,     // emits player_ready
  startRace,     // emits race_start (host only)
  sendProgress,  // emits typing_progress, throttled ~100ms
  leaveRoom,     // disconnects socket, navigates away
}
```

Socket.IO client connects on `RacePage` mount and disconnects on unmount. `withCredentials: true` ensures the JWT cookie is sent automatically at handshake.

### Multiplayer Sentence Pool

New file `frontend/src/data/multiplayerSentences.js` — longer, more challenging sentences than the solo pool. The backend selects a sentence at `race_start` and broadcasts it to all clients; the frontend does not pick the sentence.

## Race Data Flow

```
1. Host creates room  → REST POST /rooms → { code }
2. Players join       → join_room event → added to Room.players
3. Players ready      → player_ready → server broadcasts updated player list
4. Host starts        → race_start emitted by host
                      → server picks sentence, sets status='racing'
                      → broadcasts { sentence, startsAt } to all
5. Typing             → typing_progress { progress, wpm, accuracy } every ~100ms
                      → server updates Player, broadcasts player_progress to room
6. First finishes     → server sets status='finished'
                      → broadcasts race_finish { leaderboard }
                      → subsequent finishers trigger updated race_finish broadcasts
7. Rematch            → host triggers rematch event
                      → server resets status='waiting', clears all progress
                      → new sentence chosen at next race_start
```

## Testing

### Backend

- Unit tests for `RoomsService`: `createRoom`, `joinRoom`, `updateProgress`, `handleDisconnect`, `handleRematch`
- Gateway logic kept thin (delegate to service) — no gateway unit tests needed

### Frontend

- Unit tests for `useRoom` hook: state transitions (`waiting` → `racing` → `finished`)
- Socket.IO calls mocked at the module level in tests
- No snapshot tests for `RoomsPage` or `RacePage`
