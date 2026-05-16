# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

YuraType is a typing speed test application. The current codebase is the **Phase 1 frontend** (solo typing test). The full planned stack per `RPD.md`:
- **Frontend**: React + Vite (this directory: `frontend/`)
- **Backend**: NestJS (not yet built)
- **Real-time**: WebSockets via NestJS Gateway (Phase 2)
- **Database**: MongoDB (Phase 2)
- **Auth**: Google OAuth 2.0 + JWT (Phase 2)

## Commands

All commands run from the `frontend/` directory:

```bash
npm run dev          # Start dev server (HMR on localhost:5173)
npm run build        # Production build → dist/
npm run lint         # ESLint with zero warnings allowed
npm run test         # Run all tests once (Vitest)
npm run test:watch   # Run tests in watch mode
```

Run a single test file:
```bash
npx vitest run src/utils/calculations.test.js
```

## Architecture

The app state lives entirely in the `useTypingTest` hook, which drives the UI via a single status machine: `idle → typing → finished`.

```
App
├── useTypingTest (hook) ← all game state
│   ├── data/sentences.js    — SENTENCES pool + getRandomSentence()
│   └── utils/calculations.js — buildChars(), computeResults()
├── Header       — static logo/nav
├── TypingArea   — renders chars with correct/incorrect/pending state; captures input
└── Results      — displays wpm, cpm, accuracy, timeSeconds; reset button
```

**Key data flow:**
- `buildChars(sentence, typed)` — converts sentence + current typed string into a `{char, status}[]` array rendered by `TypingArea`
- Timer uses `requestAnimationFrame` for smooth live elapsed-time display; stored in a ref, not state
- Test completes when `typed.length === sentence.length` (no submission key required)

**CSS:** CSS Modules per component (e.g. `TypingArea.module.css`). Global styles in `src/index.css` and `src/App.css`.

**Testing:** Vitest + Testing Library. Setup file at `src/test-setup.js`. Tests co-located with source files (`.test.js` / `.test.jsx`).

## Planned Phases

- **Phase 2**: Multiplayer rooms via WebSocket — room creation, join-by-code, live progress bars, leaderboard
- **Phase 3+**: Tournaments, multi-language support, personal history/global leaderboard

See `RPD.md` for full WebSocket event spec and data model for Phase 2.
