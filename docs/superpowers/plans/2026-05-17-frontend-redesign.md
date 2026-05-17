# Frontend Visual Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the design system from `design/styles.css` to all existing frontend pages (light theme only, no new features).

**Architecture:** Replace `index.css` with the full design CSS from `design/styles.css`, add Google Fonts to `index.html`, then update each component's JSX to use global design class names (`.card`, `.btn`, `.typing-frame`, `.race-lane`, etc.). CSS Module files are emptied where the global design system covers the styling; kept only for implementation-specific rules (e.g. hidden input).

**Tech Stack:** React + Vite, CSS Modules (partial), global CSS design system (Manrope + IBM Plex Mono fonts).

**Spec:** `docs/superpowers/specs/2026-05-17-frontend-redesign-design.md`

---

## File Map

**Modified:**
- `frontend/index.html` — add Google Fonts `<link>`
- `frontend/src/index.css` — replace with `design/styles.css` content
- `frontend/src/App.jsx` — `.shell` wrapper, remove module import
- `frontend/src/App.module.css` — empty
- `frontend/src/components/Header/Header.jsx` — topbar markup, remove module import
- `frontend/src/components/Header/Header.module.css` — empty
- `frontend/src/pages/LoginPage.jsx` — card-based login markup
- `frontend/src/components/TypingArea/TypingArea.jsx` — `.typing-frame` + `.typing-stage` + metric bar
- `frontend/src/components/TypingArea/TypingArea.module.css` — keep only `.hiddenInput`
- `frontend/src/components/Results/Results.jsx` — card + big WPM metric
- `frontend/src/components/Results/Results.module.css` — empty
- `frontend/src/pages/RoomsPage.jsx` — card-based create/join UI
- `frontend/src/pages/RoomsPage.module.css` — empty
- `frontend/src/components/PlayerProgress/PlayerProgress.jsx` — `.race-lane` style
- `frontend/src/components/PlayerProgress/PlayerProgress.module.css` — empty
- `frontend/src/components/Leaderboard/Leaderboard.jsx` — `.lb-list`/`.lb-row` + new props
- `frontend/src/components/Leaderboard/Leaderboard.module.css` — empty
- `frontend/src/pages/RacePage.jsx` — lobby/race/finished redesign + Header
- `frontend/src/pages/RacePage.module.css` — empty

---

## Task 1: Design system foundation — fonts + global CSS

**Files:**
- Modify: `frontend/index.html`
- Modify: `frontend/src/index.css`

- [ ] **Step 1.1: Add Google Fonts to `index.html`**

Replace `frontend/index.html`:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>YuraType — type fast. race friends.</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 1.2: Replace `index.css` with design system**

Replace the entire content of `frontend/src/index.css` with the full content of `design/styles.css` (copy verbatim). Then prepend these two lines at the very top (before any existing content):

```css
*, *::before, *::after { box-sizing: border-box; }
```

(Note: `design/styles.css` already has `* { box-sizing: border-box; }` on line 62 — the reset at the top ensures it applies before any other rule. If it duplicates, that's fine.)

- [ ] **Step 1.3: Run all frontend tests**

In `frontend/`:
```
npm test
```
Expected: all 50 tests pass.

- [ ] **Step 1.4: Commit**

```
git add frontend/index.html frontend/src/index.css
git commit -m "feat(frontend): apply design system CSS and Google Fonts"
```

---

## Task 2: Shell layout + Header

**Files:**
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/App.module.css`
- Modify: `frontend/src/components/Header/Header.jsx`
- Modify: `frontend/src/components/Header/Header.module.css`

- [ ] **Step 2.1: Empty `App.module.css`**

Replace `frontend/src/App.module.css` with:
```css
/* replaced by global design system */
```

- [ ] **Step 2.2: Update `App.jsx`**

Replace `frontend/src/App.jsx`:
```jsx
import { useTypingTest } from './hooks/useTypingTest'
import { Header } from './components/Header/Header'
import { TypingArea } from './components/TypingArea/TypingArea'
import { Results } from './components/Results/Results'

export default function App() {
  const { status, chars, typed, elapsedMs, results, handleInput, reset } = useTypingTest()

  return (
    <div className="shell">
      <Header />
      <main className="main">
        <div className="container" style={{ maxWidth: 860 }}>
          {status === 'finished' ? (
            <Results results={results} onReset={reset} />
          ) : (
            <TypingArea
              chars={chars}
              typed={typed}
              elapsedMs={elapsedMs}
              status={status}
              onInput={handleInput}
            />
          )}
        </div>
      </main>
    </div>
  )
}
```

- [ ] **Step 2.3: Empty `Header.module.css`**

Replace `frontend/src/components/Header/Header.module.css` with:
```css
/* replaced by global design system */
```

- [ ] **Step 2.4: Update `Header.jsx`**

Replace `frontend/src/components/Header/Header.jsx`:
```jsx
import { useAuth } from '../../context/AuthContext'

export function Header() {
  const { user, logout } = useAuth()
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark"><span className="mark-y">Y</span></span>
        YuraType
      </div>
      <div className="topbar-actions">
        {user ? (
          <>
            <img
              src={user.picture}
              alt={user.name}
              className="av sm"
              style={{ borderRadius: '50%', objectFit: 'cover' }}
            />
            <span style={{ fontSize: 14, color: 'var(--text-dim)' }}>{user.name}</span>
            <button className="btn ghost small" onClick={logout}>Logout</button>
          </>
        ) : (
          <span style={{ fontSize: 13, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
            type fast. race friends.
          </span>
        )}
      </div>
    </header>
  )
}
```

- [ ] **Step 2.5: Run all frontend tests**

```
npm test
```
Expected: all 50 tests pass.

- [ ] **Step 2.6: Commit**

```
git add frontend/src/App.jsx frontend/src/App.module.css frontend/src/components/Header/Header.jsx frontend/src/components/Header/Header.module.css
git commit -m "feat(frontend): shell layout and topbar header"
```

---

## Task 3: LoginPage

**Files:**
- Modify: `frontend/src/pages/LoginPage.jsx`

- [ ] **Step 3.1: Update `LoginPage.jsx`**

Replace `frontend/src/pages/LoginPage.jsx`:
```jsx
export default function LoginPage() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="stack gap-20" style={{ alignItems: 'center', textAlign: 'center' }}>
        <div className="brand" style={{ fontSize: 22, cursor: 'default', pointerEvents: 'none' }}>
          <span className="brand-mark" style={{ width: 48, height: 48, fontSize: 24, borderRadius: 14 }}>
            <span className="mark-y">Y</span>
          </span>
          YuraType
        </div>
        <p className="lead" style={{ textAlign: 'center', maxWidth: '28ch' }}>
          type fast. race friends.
        </p>
        <button
          className="btn primary large"
          onClick={() => { window.location.href = `${import.meta.env.VITE_API_URL}/auth/google` }}
        >
          Login with Google
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 3.2: Run all frontend tests**

```
npm test
```
Expected: all 50 tests pass.

- [ ] **Step 3.3: Commit**

```
git add frontend/src/pages/LoginPage.jsx
git commit -m "feat(frontend): redesign LoginPage with design system"
```

---

## Task 4: TypingArea

**Files:**
- Modify: `frontend/src/components/TypingArea/TypingArea.jsx`
- Modify: `frontend/src/components/TypingArea/TypingArea.module.css`

**Test constraint:** `TypingArea.test.jsx` checks that `data-testid="timer"` is absent when `status === 'idle'` and present when `status === 'typing'`. The timer element must only render when `status !== 'idle'`. Labels for WPM/accuracy are display-only and not tested.

- [ ] **Step 4.1: Reduce `TypingArea.module.css` to only the hidden input**

Replace `frontend/src/components/TypingArea/TypingArea.module.css`:
```css
.hiddenInput {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  pointer-events: none;
}
```

- [ ] **Step 4.2: Update `TypingArea.jsx`**

Replace `frontend/src/components/TypingArea/TypingArea.jsx`:
```jsx
import { useRef, useEffect, useState } from 'react'
import styles from './TypingArea.module.css'

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0')
  const seconds = (totalSeconds % 60).toString().padStart(2, '0')
  const tenths = Math.floor((ms % 1000) / 100)
  return `${minutes}:${seconds}.${tenths}`
}

export function TypingArea({ chars, typed, elapsedMs, status, onInput }) {
  const inputRef = useRef(null)
  const [focused, setFocused] = useState(true)

  useEffect(() => {
    inputRef.current?.focus()
  }, [status])

  const correctCount = chars.filter((c) => c.status === 'correct').length
  const wpm = typed.length > 0
    ? Math.round((correctCount / 5) / Math.max(elapsedMs / 60000, 0.0001))
    : 0
  const accuracy = typed.length > 0
    ? Math.round((correctCount / typed.length) * 100)
    : 100
  const progress = chars.length > 0 ? Math.round((typed.length / chars.length) * 100) : 0

  return (
    <div onClick={() => inputRef.current?.focus()}>
      <div className="row between center wrap gap-16" style={{ marginBottom: 16 }}>
        <div className="metric-row">
          <div className="metric">
            <div className="l">wpm</div>
            <div className="v accent-v tnum">{wpm}</div>
          </div>
          <div className="metric">
            <div className="l">accuracy</div>
            <div className="v tnum">{accuracy}%</div>
          </div>
          {status !== 'idle' && (
            <div className="metric">
              <div className="l">elapsed</div>
              <div className="v tnum" data-testid="timer">{formatTime(elapsedMs)}</div>
            </div>
          )}
        </div>
        {status !== 'idle' && (
          <span className="chip live">Recording</span>
        )}
      </div>

      <div className="progress-track" style={{ marginBottom: 24 }}>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="typing-frame" style={{ position: 'relative' }}>
        {!focused && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'color-mix(in oklab, var(--panel) 92%, transparent)',
            backdropFilter: 'blur(4px)',
            borderRadius: 'inherit',
            zIndex: 5,
            fontSize: 14,
            color: 'var(--text-dim)',
          }}>
            Click to continue
          </div>
        )}
        <div className="typing-stage">
          {chars.map((item, i) => {
            const cls = [
              'ch',
              item.status === 'correct' ? 'done' : '',
              item.status === 'incorrect' ? 'bad' : '',
              item.status === 'incorrect' && item.char === ' ' ? 'space' : '',
            ].filter(Boolean).join(' ')
            return (
              <span key={i} className={cls}>
                {i === typed.length && <span className="caret" />}
                {item.char}
              </span>
            )
          })}
        </div>
      </div>

      <div className="hint-row" style={{ marginTop: 20 }}>
        <span><span className="kbd">tab</span> new text</span>
        <span><span className="kbd">esc</span> exit</span>
        <span><span className="kbd">⌫</span> correct</span>
      </div>

      <input
        ref={inputRef}
        className={styles.hiddenInput}
        value={typed}
        onChange={(e) => onInput(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        maxLength={chars.length}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="typing input"
      />
    </div>
  )
}
```

- [ ] **Step 4.3: Run all frontend tests**

```
npm test
```
Expected: all 50 tests pass. Pay attention to TypingArea tests — the `timer` testid is conditional on `status !== 'idle'` and must match expected output `'00:04.2'`.

- [ ] **Step 4.4: Commit**

```
git add frontend/src/components/TypingArea/TypingArea.jsx frontend/src/components/TypingArea/TypingArea.module.css
git commit -m "feat(frontend): redesign TypingArea with typing-frame and metric bar"
```

---

## Task 5: Results

**Files:**
- Modify: `frontend/src/components/Results/Results.jsx`
- Modify: `frontend/src/components/Results/Results.module.css`

**Test constraint:** `Results.test.jsx` checks for exact text: `'WPM'`, `'CPM'`, `'ACC'`, `'TIME'`, `'72'`, `'360'`, `'96%'`, `'8.3s'`, and button `/try again/i`. All must remain in the DOM.

- [ ] **Step 5.1: Empty `Results.module.css`**

Replace `frontend/src/components/Results/Results.module.css`:
```css
/* replaced by global design system */
```

- [ ] **Step 5.2: Update `Results.jsx`**

Replace `frontend/src/components/Results/Results.jsx`:
```jsx
export function Results({ results, onReset }) {
  return (
    <div className="stack gap-32 fade-in">
      <span className="eyebrow"><span className="dot" />test complete</span>

      <div className="card elevated">
        <div className="card-body spacious stack gap-32">
          <div className="row gap-48 wrap" style={{ alignItems: 'flex-end' }}>
            <div className="metric">
              <div className="l">WPM</div>
              <div className="v big accent-v">{results.wpm}</div>
            </div>
            <div className="metric-row">
              <div className="metric">
                <div className="l">ACC</div>
                <div className="v">{results.accuracy}%</div>
              </div>
              <div className="metric">
                <div className="l">TIME</div>
                <div className="v">{results.timeSeconds}s</div>
              </div>
              <div className="metric">
                <div className="l">CPM</div>
                <div className="v">{results.cpm}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row gap-12 wrap">
        <button className="btn primary large" onClick={onReset}>Try again →</button>
      </div>
    </div>
  )
}
```

- [ ] **Step 5.3: Run all frontend tests**

```
npm test
```
Expected: all 50 tests pass. The Results tests check `getByText('WPM')`, `getByText('CPM')`, `getByText('ACC')`, `getByText('TIME')` — these label strings must exist verbatim.

- [ ] **Step 5.4: Commit**

```
git add frontend/src/components/Results/Results.jsx frontend/src/components/Results/Results.module.css
git commit -m "feat(frontend): redesign Results with card and large WPM metric"
```

---

## Task 6: RoomsPage

**Files:**
- Modify: `frontend/src/pages/RoomsPage.jsx`
- Modify: `frontend/src/pages/RoomsPage.module.css`

- [ ] **Step 6.1: Empty `RoomsPage.module.css`**

Replace `frontend/src/pages/RoomsPage.module.css`:
```css
/* replaced by global design system */
```

- [ ] **Step 6.2: Update `RoomsPage.jsx`**

Replace `frontend/src/pages/RoomsPage.jsx`:
```jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../components/Header/Header'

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
    <div className="shell">
      <Header />
      <main className="main top">
        <div className="container">
          <div className="stack gap-32" style={{ maxWidth: 640 }}>
            <div className="stack gap-6">
              <span className="eyebrow"><span className="dot" />multiplayer</span>
              <h2 className="h2">Race with friends.</h2>
            </div>

            <div className="card elevated">
              <div className="card-header">
                <h3 className="h3">Create a room</h3>
              </div>
              <div className="card-body stack gap-16">
                <p className="dim" style={{ fontSize: 14 }}>
                  Start a new room and share the code with friends.
                </p>
                <div>
                  <button className="btn primary large" onClick={handleCreate}>
                    Create Room →
                  </button>
                </div>
              </div>
            </div>

            <div className="div-label">or join an existing room</div>

            <div className="card elevated">
              <div className="card-header">
                <h3 className="h3">Join a room</h3>
              </div>
              <div className="card-body stack gap-16">
                <form onSubmit={handleJoin} className="stack gap-12">
                  <input
                    className="input code"
                    placeholder="XXXXXX"
                    value={joinCode}
                    onChange={(e) => { setJoinCode(e.target.value.toUpperCase()); setError('') }}
                    maxLength={6}
                  />
                  {error && (
                    <div style={{ color: 'var(--error)', fontSize: 13 }}>{error}</div>
                  )}
                  <div>
                    <button type="submit" className="btn primary large">Connect →</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
```

- [ ] **Step 6.3: Run all frontend tests**

```
npm test
```
Expected: all 50 tests pass.

- [ ] **Step 6.4: Commit**

```
git add frontend/src/pages/RoomsPage.jsx frontend/src/pages/RoomsPage.module.css
git commit -m "feat(frontend): redesign RoomsPage with card-based create/join UI"
```

---

## Task 7: PlayerProgress → race-lane

**Files:**
- Modify: `frontend/src/components/PlayerProgress/PlayerProgress.jsx`
- Modify: `frontend/src/components/PlayerProgress/PlayerProgress.module.css`

- [ ] **Step 7.1: Empty `PlayerProgress.module.css`**

Replace `frontend/src/components/PlayerProgress/PlayerProgress.module.css`:
```css
/* replaced by global design system */
```

- [ ] **Step 7.2: Update `PlayerProgress.jsx`**

Replace `frontend/src/components/PlayerProgress/PlayerProgress.jsx`:
```jsx
const ANIMALS = ['🐰', '🐱', '🐶', '🦆', '🦌', '🐔', '🐦', '🐊']

export function PlayerProgress({ player, isCurrentUser, index }) {
  const animal = ANIMALS[index % ANIMALS.length]
  const isDnf = player.finishedAt === -1
  const isFinished = player.finishedAt > 0
  const laneClass = [
    'race-lane',
    isCurrentUser ? 'you' : '',
    (isDnf || isFinished) ? 'done' : '',
  ].filter(Boolean).join(' ')

  return (
    <div className={laneClass}>
      <div className="runner-info">
        <div className={'av' + (isCurrentUser ? ' you' : '')}>{animal}</div>
        <div className="stack">
          <div className="nm">
            {player.name}
            {isCurrentUser && (
              <span className="dim" style={{ marginLeft: 6, fontWeight: 500, fontSize: 12 }}>· you</span>
            )}
          </div>
          <div className="sub">
            {player.wpm} wpm
            {isDnf ? ' · DNF' : isFinished ? ' · ✓ finished' : ''}
          </div>
        </div>
      </div>

      <div className="track">
        <div className="track-line" />
        <div className="track-start" />
        <div className="track-finish">🏁</div>
        <div
          className={'runner' + (isFinished ? ' finished' : isDnf ? ' idle' : '')}
          style={{ left: `calc(24px + (100% - 60px) * ${player.progress} / 100)` }}
        >
          <div className="body">{animal}</div>
          <div className="shadow" />
        </div>
      </div>

      <div className="runner-wpm">
        {player.progress}%
        <div className="l">progress</div>
      </div>
    </div>
  )
}
```

- [ ] **Step 7.3: Run all frontend tests**

```
npm test
```
Expected: all 50 tests pass.

- [ ] **Step 7.4: Commit**

```
git add frontend/src/components/PlayerProgress/PlayerProgress.jsx frontend/src/components/PlayerProgress/PlayerProgress.module.css
git commit -m "feat(frontend): redesign PlayerProgress as race-lane with animal runner"
```

---

## Task 8: Leaderboard → lb-list/lb-row

**Files:**
- Modify: `frontend/src/components/Leaderboard/Leaderboard.jsx`
- Modify: `frontend/src/components/Leaderboard/Leaderboard.module.css`

- [ ] **Step 8.1: Empty `Leaderboard.module.css`**

Replace `frontend/src/components/Leaderboard/Leaderboard.module.css`:
```css
/* replaced by global design system */
```

- [ ] **Step 8.2: Update `Leaderboard.jsx`**

Replace `frontend/src/components/Leaderboard/Leaderboard.jsx`:
```jsx
function formatTime(ms) {
  if (ms === null || ms === undefined) return '—'
  return (ms / 1000).toFixed(1) + 's'
}

function medal(i) {
  return i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`
}

export function Leaderboard({ leaderboard, isHost, onRematch, currentUserId, roomCode }) {
  const winner = leaderboard[0]
  return (
    <div className="stack gap-32 fade-in" style={{ width: '100%' }}>
      <div className="row between center wrap gap-16">
        <div className="stack gap-6">
          {roomCode && (
            <span className="eyebrow">
              <span className="dot" />race results · room <strong>{roomCode}</strong>
            </span>
          )}
          <h2 className="h2">
            {winner ? `${winner.name} takes the win!` : 'Race complete!'}
          </h2>
        </div>
        <div className="chip success">final standings</div>
      </div>

      <div className="card elevated">
        <div className="card-body" style={{ paddingTop: 14 }}>
          <div className="lb-list">
            {leaderboard.map((p, i) => {
              const isYou = p.userId === currentUserId
              const rowClass = [
                'lb-row float-in',
                i === 0 ? 'first' : '',
                isYou ? 'you' : '',
              ].filter(Boolean).join(' ')
              const timeBehind = i > 0 && leaderboard[0].finishTimeMs && p.finishTimeMs
                ? `+${((p.finishTimeMs - leaderboard[0].finishTimeMs) / 1000).toFixed(1)}s`
                : null

              return (
                <div
                  key={p.userId}
                  className={rowClass}
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <div className="pos tnum">{medal(i)}</div>
                  <div className="who">
                    <div className="stack">
                      <div className="nm">
                        {p.name}
                        {isYou && (
                          <span className="dim" style={{ marginLeft: 6, fontSize: 12, fontFamily: 'var(--font-mono)' }}>
                            · you
                          </span>
                        )}
                      </div>
                      <div className="sub">
                        {p.finishedAt === -1
                          ? 'DNF'
                          : i === 0
                          ? '⭐ winner'
                          : timeBehind || ''}
                      </div>
                    </div>
                  </div>
                  <div className="val">
                    <div className="v tnum">{p.wpm}</div>
                    <div className="l">wpm</div>
                  </div>
                  <div className="val">
                    <div className="v tnum">{p.accuracy}%</div>
                    <div className="l">accuracy</div>
                  </div>
                  <div className="val">
                    <div className="v tnum">
                      {p.finishedAt === -1 ? 'DNF' : formatTime(p.finishTimeMs)}
                    </div>
                    <div className="l">time</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="row gap-12 wrap">
        {isHost && (
          <button className="btn primary large" onClick={onRematch}>Play Again →</button>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 8.3: Run all frontend tests**

```
npm test
```
Expected: all 50 tests pass.

- [ ] **Step 8.4: Commit**

```
git add frontend/src/components/Leaderboard/Leaderboard.jsx frontend/src/components/Leaderboard/Leaderboard.module.css
git commit -m "feat(frontend): redesign Leaderboard with lb-list/lb-row style"
```

---

## Task 9: RacePage — lobby, racing, finished + add Header

**Files:**
- Modify: `frontend/src/pages/RacePage.jsx`
- Modify: `frontend/src/pages/RacePage.module.css`

**Note:** `PlayerProgress` now requires an `index` prop (added in Task 7). `Leaderboard` now requires `currentUserId` and `roomCode` props (added in Task 8). Both are passed from `RacePage`.

- [ ] **Step 9.1: Empty `RacePage.module.css`**

Replace `frontend/src/pages/RacePage.module.css`:
```css
/* replaced by global design system */
```

- [ ] **Step 9.2: Update `RacePage.jsx`**

Replace `frontend/src/pages/RacePage.jsx`:
```jsx
import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { useRoom } from '../hooks/useRoom'
import { useAuth } from '../context/AuthContext'
import { Header } from '../components/Header/Header'
import { TypingArea } from '../components/TypingArea/TypingArea'
import { PlayerProgress } from '../components/PlayerProgress/PlayerProgress'
import { Leaderboard } from '../components/Leaderboard/Leaderboard'
import { buildChars, computeResults } from '../utils/calculations'

export default function RacePage() {
  const { code } = useParams()
  const { user } = useAuth()
  const { room, roomClosed, isHost, sendReady, startRace, sendRematch, sendProgress, leaveRoom } = useRoom(code)

  const [typed, setTyped] = useState('')
  const [elapsedMs, setElapsedMs] = useState(0)
  const raceStartRef = useRef(null)
  const rafRef = useRef(null)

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

  const handleRematch = useCallback(() => { sendRematch() }, [sendRematch])

  if (roomClosed) {
    return (
      <div className="shell">
        <Header />
        <main className="main">
          <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '4rem' }}>
            <p>Room was closed by the host.</p>
          </div>
        </main>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="shell">
        <Header />
        <main className="main">
          <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '4rem' }}>
            <p>Connecting…</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="shell">
      <Header />
      <main className="main top">
        <div className="container">

          {room.status === 'waiting' && (
            <div className="stack gap-32" style={{ maxWidth: 880 }}>
              <div className="row between center wrap gap-12">
                <div className="stack gap-6">
                  <span className="eyebrow">
                    <span className="dot" />lobby · room <strong>{code}</strong>
                  </span>
                  <h2 className="h2">Waiting for racers…</h2>
                </div>
                <div className="chip live">Lobby open</div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3 className="h3">Racers</h3>
                  <span className="label">{room.players.length} / 4</span>
                </div>
                <div className="card-body stack gap-10">
                  {room.players.map((p, i) => (
                    <div
                      key={p.userId}
                      className={'lb-row' + (p.userId === user?.id ? ' you' : '')}
                      style={{ gridTemplateColumns: '64px 1fr 120px' }}
                    >
                      <div className="medal">
                        {['🐰', '🐱', '🐶', '🦆'][i] || `#${i + 1}`}
                      </div>
                      <div className="who">
                        <div className="stack">
                          <div className="nm">
                            {p.name}
                            {p.userId === user?.id && (
                              <span className="dim" style={{ marginLeft: 8, fontSize: 12 }}>· you</span>
                            )}
                          </div>
                          <div className="sub">
                            {p.userId === room.hostId ? 'host' : p.isReady ? '✓ ready' : 'waiting…'}
                          </div>
                        </div>
                      </div>
                      <div className="val">
                        <div className="v" style={{
                          fontSize: 13,
                          color: p.isReady ? 'var(--success)' : 'var(--text-dim)',
                        }}>
                          {p.isReady ? '✓ ready' : '—'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="row gap-12 wrap">
                <button className="btn large" onClick={sendReady}>Ready</button>
                {isHost && (
                  <button
                    className="btn primary large"
                    onClick={startRace}
                    disabled={room.players.length < 2}
                  >
                    {room.players.length < 2 ? 'Waiting for racers…' : 'Start race →'}
                  </button>
                )}
                <button className="btn danger" onClick={leaveRoom}>Leave</button>
              </div>
            </div>
          )}

          {room.status === 'racing' && (
            <div className="stack gap-28" style={{ width: '100%' }}>
              <span className="eyebrow">
                <span className="dot" />race live · room <strong>{code}</strong>
              </span>

              <div className="card elevated">
                <div className="card-header">
                  <h3 className="h3">Live tracks</h3>
                </div>
                <div className="card-body stack gap-12">
                  {room.players.map((p, i) => (
                    <PlayerProgress
                      key={p.userId}
                      player={p}
                      isCurrentUser={p.userId === user?.id}
                      index={i}
                    />
                  ))}
                </div>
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
              currentUserId={user?.id}
              roomCode={code}
            />
          )}

        </div>
      </main>
    </div>
  )
}
```

- [ ] **Step 9.3: Run all frontend tests**

```
npm test
```
Expected: all 50 tests pass.

- [ ] **Step 9.4: Commit**

```
git add frontend/src/pages/RacePage.jsx frontend/src/pages/RacePage.module.css
git commit -m "feat(frontend): redesign RacePage — lobby, race tracks, leaderboard"
```

---

## Done

After all 9 tasks, the full visual redesign is applied:
- Google Fonts (Manrope + IBM Plex Mono) loaded globally
- Warm pastel design system active across all pages
- Shell/topbar layout consistent on all authenticated pages
- TypingArea shows live WPM, accuracy, progress bar, and blinking caret
- Results shows large WPM number in a card
- RoomsPage has card-based create/join UI
- RacePage lobby uses player list cards, racing state shows animal race tracks, finished state shows medal leaderboard
- All 50 existing tests continue to pass
