# Frontend Redesign — Visual Overhaul (Light Theme)

**Date:** 2026-05-17
**Status:** Approved

## Overview

Apply the design system from `design/styles.css` and `design/screens.jsx` to all existing frontend pages. Scope is visual-only (light theme): no new features, no dark mode, no new pages. All existing functionality is preserved.

## Approach

Adopt the design system globally:
1. Replace `index.css` with the full design CSS + Google Fonts import in `index.html`
2. Update each component's JSX to use the global design class names (`.card`, `.btn`, `.typing-frame`, etc.)
3. Remove or minimise CSS Modules where the global design system covers the styling
4. Keep CSS Modules only for implementation-specific styles (e.g. the hidden `<input>` in TypingArea)

## File Map

**Modified:**
- `frontend/index.html` — add Google Fonts `<link>`
- `frontend/src/index.css` — replace with `design/styles.css` content
- `frontend/src/App.jsx` — `.shell` wrapper layout; remove `App.module.css` import
- `frontend/src/App.module.css` — empty all rules (keep file, remove styles)
- `frontend/src/components/Header/Header.jsx` — topbar markup; remove `Header.module.css` import
- `frontend/src/components/Header/Header.module.css` — empty all rules
- `frontend/src/pages/LoginPage.jsx` — card-based login markup (was inline styles)
- `frontend/src/components/TypingArea/TypingArea.jsx` — `.typing-frame` + `.typing-stage` markup; keep `styles.hiddenInput` reference
- `frontend/src/components/TypingArea/TypingArea.module.css` — keep only `.hiddenInput` rule, remove all others
- `frontend/src/components/Results/Results.jsx` — card + big WPM metric markup; remove `Results.module.css` import
- `frontend/src/components/Results/Results.module.css` — empty all rules
- `frontend/src/pages/RoomsPage.jsx` — card-based create/join markup; remove `RoomsPage.module.css` import
- `frontend/src/pages/RoomsPage.module.css` — empty all rules
- `frontend/src/pages/RacePage.jsx` — lobby/race/leaderboard markup; passes `currentUserId={user?.id}` and `roomCode={code}` to `Leaderboard`; remove `RacePage.module.css` import
- `frontend/src/pages/RacePage.module.css` — empty all rules
- `frontend/src/components/PlayerProgress/PlayerProgress.jsx` — `.race-lane` markup; remove `PlayerProgress.module.css` import
- `frontend/src/components/PlayerProgress/PlayerProgress.module.css` — empty all rules
- `frontend/src/components/Leaderboard/Leaderboard.jsx` — `.lb-list`/`.lb-row` markup; new props `currentUserId` and `roomCode`
- `frontend/src/components/Leaderboard/Leaderboard.module.css` — empty all rules

## Design Details

### Fonts

```html
<!-- index.html <head> -->
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap" rel="stylesheet">
```

`--font-display: 'Manrope'` used for all UI text.
`--font-mono: 'IBM Plex Mono'` used for typing surface, code, labels, metrics.

### CSS Variables (index.css)

Light theme only. Key tokens:
```css
--bg: #fbf7f0;          /* warm off-white */
--bg-2: #f5efe5;
--panel: #ffffff;
--border: #ece2cf;
--text: #3a342c;
--text-dim: #8a7f6e;
--text-faint: #c4b9a5;
--text-bright: #1c1916;
--accent: #ed9b85;      /* peach */
--accent-text: #b86d57;
--accent-soft: rgba(237,155,133,0.14);
--error: #cf6464;
```

### Shell layout

Every authenticated page wraps content in:
```jsx
<div className="shell">
  <Header />               {/* .topbar */}
  <main className="main">
    <div className="container">
      {/* page content */}
    </div>
  </main>
</div>
```

`App.jsx` and all pages that currently use their own layout wrapper adopt this structure. `AppPage.jsx` stays as a thin wrapper — `App.jsx` owns the `.shell`.

### Header → Topbar

```jsx
<header className="topbar">
  <button className="brand">
    <span className="brand-mark"><span className="mark-y">Y</span></span>
    YuraType
  </button>
  <div className="topbar-actions">
    {user ? (
      <>
        <img src={user.picture} className="av sm" alt={user.name} />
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
```

### LoginPage

Centered card, no inline styles:
```jsx
<div className="shell" style={{ justifyContent: 'center', alignItems: 'center' }}>
  <div className="stack gap-20" style={{ alignItems: 'center', textAlign: 'center' }}>
    <button className="brand" style={{ fontSize: 22 }}>
      <span className="brand-mark" style={{ width: 48, height: 48, fontSize: 24 }}>
        <span className="mark-y">Y</span>
      </span>
      YuraType
    </button>
    <p className="lead" style={{ textAlign: 'center' }}>type fast. race friends.</p>
    <button className="btn primary large" onClick={...}>Login with Google</button>
  </div>
</div>
```

### TypingArea

The hidden `<input>` remains for capturing keystrokes. JSX structure:

```jsx
<div onClick={() => inputRef.current?.focus()}>
  {/* metric bar */}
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
      <div className="metric">
        <div className="l">elapsed</div>
        <div className="v tnum">{formatTime(elapsedMs)}</div>
      </div>
    </div>
  </div>

  {/* progress bar */}
  <div className="progress-track" style={{ marginBottom: 24 }}>
    <div className="progress-fill" style={{ width: `${progress}%` }} />
  </div>

  {/* typing surface */}
  <div className="typing-frame">
    <div className="typing-stage" tabIndex={-1}>
      {chars.map((item, i) => {
        const cls = ['ch',
          item.status === 'correct' ? 'done' : '',
          item.status === 'incorrect' ? 'bad' : '',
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

  <input ref={inputRef} className={styles.hiddenInput} ... />
</div>
```

`TypingArea` receives the same props as before (`chars`, `typed`, `elapsedMs`, `status`, `onInput`). The metric bar computes values locally:
- `progress = typed.length / chars.length * 100` (clamped 0–100)
- `wpm = Math.round((chars.filter(c => c.status === 'correct').length / 5) / Math.max(elapsedMs / 60000, 0.0001))`
- `accuracy = typed.length > 0 ? Math.round(chars.filter(c => c.status === 'correct').length / typed.length * 100) : 100`

These are display-only — no new props, no changes to the hook interface.

### Results

```jsx
<div className="stack gap-32 fade-in">
  <span className="eyebrow"><span className="dot" />test complete</span>

  <div className="card elevated">
    <div className="card-body spacious stack gap-32">
      <div className="row gap-48 wrap" style={{ alignItems: 'flex-end' }}>
        <div className="metric">
          <div className="l">words per minute</div>
          <div className="v big accent-v">{results.wpm}</div>
        </div>
        <div className="metric-row">
          <div className="metric"><div className="l">accuracy</div><div className="v">{results.accuracy}%</div></div>
          <div className="metric"><div className="l">time</div><div className="v">{results.timeSeconds}s</div></div>
          <div className="metric"><div className="l">cpm</div><div className="v">{results.cpm}</div></div>
        </div>
      </div>
    </div>
  </div>

  <div className="row gap-12 wrap">
    <button className="btn primary large" onClick={onReset}>Try again →</button>
  </div>
</div>
```

### RoomsPage

```jsx
<div className="stack gap-32" style={{ maxWidth: 640, width: '100%' }}>
  <span className="eyebrow"><span className="dot" />multiplayer</span>
  <h2 className="h2">Race with friends.</h2>

  {/* Create */}
  <div className="card elevated">
    <div className="card-header"><h3 className="h3">Create a room</h3></div>
    <div className="card-body stack gap-16">
      <p className="dim">Start a new room and share the code with friends.</p>
      <button className="btn primary large" onClick={handleCreate}>Create Room →</button>
    </div>
  </div>

  {/* Divider */}
  <div className="div-label">or join an existing room</div>

  {/* Join */}
  <div className="card elevated">
    <div className="card-header"><h3 className="h3">Join a room</h3></div>
    <div className="card-body stack gap-16">
      <form onSubmit={handleJoin} className="stack gap-12">
        <input className="input code" placeholder="XXXXXX"
               value={joinCode} onChange={...} maxLength={6} />
        {error && <div style={{ color: 'var(--error)', fontSize: 13 }}>{error}</div>}
        <button type="submit" className="btn primary large">Connect →</button>
      </form>
    </div>
  </div>
</div>
```

### RacePage — Lobby (status === 'waiting')

```jsx
<div className="stack gap-32" style={{ maxWidth: 880, width: '100%' }}>
  <div className="row between center wrap gap-12">
    <div className="stack gap-6">
      <span className="eyebrow"><span className="dot" />lobby · room <strong>{code}</strong></span>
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
        <div key={p.userId} className={'lb-row' + (p.userId === user?.id ? ' you' : '')}
             style={{ gridTemplateColumns: '64px 1fr 120px' }}>
          <div className="medal">{ANIMALS[i % ANIMALS.length]}</div>
          <div className="who">
            <div className="nm">{p.name}{p.userId === user?.id && <span className="dim" style={{ marginLeft: 8, fontSize: 12 }}>· you</span>}</div>
            <div className="sub">{p.userId === room.hostId ? 'host' : p.isReady ? '✓ ready' : 'waiting…'}</div>
          </div>
          <div className="val">
            <div className="v" style={{ fontSize: 13, color: p.isReady ? 'var(--success)' : 'var(--text-dim)' }}>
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
      <button className="btn primary large" onClick={startRace} disabled={room.players.length < 2}>
        {room.players.length < 2 ? 'Waiting for racers…' : 'Start race →'}
      </button>
    )}
    <button className="btn danger" onClick={leaveRoom}>Leave</button>
  </div>
</div>
```

### RacePage — Racing (status === 'racing')

```jsx
<div className="stack gap-28" style={{ width: '100%' }}>
  <span className="eyebrow"><span className="dot" />race live · room <strong>{code}</strong></span>

  {/* Race tracks */}
  <div className="card elevated">
    <div className="card-header"><h3 className="h3">Live tracks</h3></div>
    <div className="card-body stack gap-12">
      {room.players.map((p, i) => (
        <div key={p.userId}
             className={'race-lane' + (p.userId === user?.id ? ' you' : '') + (p.finishedAt > 0 ? ' done' : '')}>
          <div className="runner-info">
            <div className={'av' + (p.userId === user?.id ? ' you' : '')}>{ANIMALS[i % ANIMALS.length]}</div>
            <div className="stack">
              <div className="nm">{p.name}{p.userId === user?.id && <span className="dim" style={{ marginLeft: 6, fontSize: 12 }}>· you</span>}</div>
              <div className="sub">{p.wpm} wpm{p.finishedAt === -1 ? ' · DNF' : p.finishedAt > 0 ? ' · ✓ finished' : ''}</div>
            </div>
          </div>
          <div className="track">
            <div className="track-line" />
            <div className="track-start" />
            <div className="track-finish">🏁</div>
            <div className="runner" style={{ left: `calc(24px + (100% - 60px) * ${p.progress} / 100)` }}>
              <div className={'body' + (p.finishedAt > 0 ? ' finished' : '')}>{ANIMALS[i % ANIMALS.length]}</div>
            </div>
          </div>
          <div className="runner-wpm">
            {p.progress}%
            <div className="l">progress</div>
          </div>
        </div>
      ))}
    </div>
  </div>

  {/* Typing area */}
  <TypingArea
    chars={buildChars(room.sentence, typed)}
    typed={typed}
    elapsedMs={elapsedMs}
    status="typing"
    onInput={handleInput}
  />
</div>
```

`ANIMALS` constant: `['🐰', '🐱', '🐶', '🦆', '🦌', '🐔', '🐦', '🐊']`

### Leaderboard component

```jsx
<div className="stack gap-32 fade-in" style={{ maxWidth: 940, width: '100%' }}>
  <div className="row between center wrap gap-16">
    <div className="stack gap-6">
      <span className="eyebrow"><span className="dot" />race results · room <strong>{roomCode}</strong></span>
      <h2 className="h2">{leaderboard[0]?.name} takes the win!</h2>
    </div>
    <div className="chip success">final standings</div>
  </div>

  <div className="card elevated">
    <div className="card-body" style={{ paddingTop: 14 }}>
      <div className="lb-list">
        {leaderboard.map((p, i) => (
          <div key={p.userId}
               className={'lb-row float-in' + (i === 0 ? ' first' : '') + (p.userId === currentUserId ? ' you' : '')}
               style={{ animationDelay: `${i * 70}ms` }}>
            <div className="pos tnum">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</div>
            <div className="who">
              <div className="stack">
                <div className="nm">{p.name}{p.userId === currentUserId && <span className="dim" style={{ marginLeft: 6, fontSize: 12 }}>· you</span>}</div>
                <div className="sub">{p.finishedAt === -1 ? 'DNF' : i === 0 ? '⭐ winner' : `+${((p.finishTimeMs - leaderboard[0].finishTimeMs) / 1000).toFixed(1)}s`}</div>
              </div>
            </div>
            <div className="val"><div className="v tnum">{p.wpm}</div><div className="l">wpm</div></div>
            <div className="val"><div className="v tnum">{p.accuracy}%</div><div className="l">accuracy</div></div>
            <div className="val">
              <div className="v tnum">{p.finishedAt === -1 ? 'DNF' : `${(p.finishTimeMs / 1000).toFixed(1)}s`}</div>
              <div className="l">time</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>

  <div className="row gap-12 wrap">
    {isHost && <button className="btn primary large" onClick={onRematch}>Play Again →</button>}
    <button className="btn large" onClick={() => navigate('/rooms')}>Back to lobby</button>
  </div>
</div>
```

`Leaderboard` receives additional props: `currentUserId` (for highlighting current player) and `roomCode` (for eyebrow). `RacePage` passes `user?.id` as `currentUserId` and `code` as `roomCode` when rendering `<Leaderboard>`.

## Testing

No new tests required. Existing 50 frontend tests must continue to pass after the redesign. The redesign touches only JSX structure and CSS — no logic changes.

## Out of Scope

- Dark mode toggle
- Animal runner hop animation (CSS animation from design is included in `index.css` but the `.runner .body` animation runs automatically via CSS — no extra JS needed)
- Mode selector (time/words/quote)
- WPM history chart
- ELO / streak / tier stats
- Any backend changes
