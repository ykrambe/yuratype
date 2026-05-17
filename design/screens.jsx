// screens.jsx — soft pastel screens for YuraType

const { useTypingEngine, useBots, generateText } = window;
const { TypingSurface, WpmChart, HistoryBars, Racer, RACE_ANIMALS, fmtTime, pct, genRoomCode } = window;

const DEFAULT_HISTORY = [54, 62, 58, 71, 66, 74, 68, 79, 73, 81, 77, 84];

// ─────────────────────────── HOME ───────────────────────────
function HomeScreen({ nav, mode, setMode, count, setCount, history }) {
  const recent = history.length >= 4 ? history : DEFAULT_HISTORY;
  const best = Math.max(...recent);
  const avg = Math.round(recent.reduce((a, b) => a + b, 0) / recent.length);
  const last = recent[recent.length - 1];

  return (
    <main className="main top fade-in">
      <div className="container stack gap-56">

        {/* Hero */}
        <section className="row between gap-32 wrap" style={{ alignItems: 'flex-end' }}>
          <div className="stack gap-20" style={{ flex: '1 1 480px' }}>
            <span className="eyebrow"><span className="dot"></span>typing speed test · for solo & friends</span>
            <h1 className="h1">type your way,<br/><span className="swing">together.</span></h1>
            <p className="lead">YuraType is a calm, friendly speed test — practice on your own, or open a room and watch little animals race across the screen as your crew types.</p>
            <div className="parade" aria-hidden="true">
              <span>🐰</span><span>🐱</span><span>🐶</span><span>🦆</span><span>🦌</span><span>🐔</span><span>🐦</span><span>🐊</span>
            </div>
          </div>
          <div className="stack gap-12" style={{ flex: '0 0 auto' }}>
            <div className="chip live">Server online</div>
            <div className="dim" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>14 racers online · 3 rooms active</div>
          </div>
        </section>

        {/* Test config */}
        <section className="card elevated">
          <div className="card-header">
            <div className="stack gap-6">
              <h3 className="h3">Pick a mode</h3>
              <span className="label">choose how long you want to type</span>
            </div>
            <span className="label">enter to start · esc to exit</span>
          </div>
          <div className="card-body">
            <div className="row gap-32 wrap center">
              <div className="stack gap-10">
                <span className="label">mode</span>
                <div className="pills">
                  {['time','words','quote'].map((m) => (
                    <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m}</button>
                  ))}
                </div>
              </div>
              <div className="stack gap-10">
                <span className="label">{mode === 'time' ? 'seconds' : mode === 'words' ? 'words' : 'length'}</span>
                <div className="pills">
                  {(mode === 'time' ? [15, 30, 60, 120] : mode === 'words' ? [10, 25, 50, 100] : ['short','medium','long']).map((c) => (
                    <button key={c} className={count === c ? 'on' : ''} onClick={() => setCount(c)} disabled={mode === 'quote' && c !== 'short' && c !== 'medium' && c !== 'long'}>{c}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTAs */}
        <section className="row gap-12 wrap">
          <button className="btn primary large" onClick={() => nav('solo-active')}>Start solo →</button>
          <button className="btn large" onClick={() => nav('mp-create')}>Create room</button>
          <button className="btn large" onClick={() => nav('mp-join')}>Join with code</button>
        </section>

        {/* Stats */}
        <section className="row gap-24 wrap">
          <div className="card" style={{ flex: '2 1 540px' }}>
            <div className="card-header">
              <h3 className="h3">Recent runs</h3>
              <span className="label">last {recent.length} tests</span>
            </div>
            <div className="card-body" style={{ paddingBottom: 36 }}>
              <HistoryBars values={recent} />
            </div>
          </div>

          <div className="card" style={{ flex: '1 1 300px' }}>
            <div className="card-header">
              <h3 className="h3">Profile</h3>
              <span className="label">yura@local</span>
            </div>
            <div className="card-body stack gap-20">
              <div className="row between center">
                <div className="metric"><div className="l">best</div><div className="v accent-v">{best}</div></div>
                <div className="metric right"><div className="l">average</div><div className="v">{avg}</div></div>
              </div>
              <div className="row between center">
                <div className="metric"><div className="l">last</div><div className="v">{last}</div></div>
                <div className="metric right"><div className="l">tests</div><div className="v">{124 + history.length}</div></div>
              </div>
              <div style={{ height: 1, background: 'var(--border-soft)' }}></div>
              <div className="settings-list" style={{ marginTop: -8 }}>
                <div className="settings-row"><span className="k">streak</span><span className="v">🔥 7 days</span></div>
                <div className="settings-row"><span className="k">racer</span><span className="v">🐰 rabbit</span></div>
                <div className="settings-row"><span className="k">tier</span><span className="v">operator iii</span></div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

// ─────────────────────────── SOLO ACTIVE ───────────────────────────
function SoloActiveScreen({ nav, mode, count, setLastResult, addHistory }) {
  const [target, setTarget] = React.useState(() => generateText({ mode, count }));
  const timeLimit = mode === 'time' ? count : null;

  const onComplete = React.useCallback((stats) => {
    setLastResult({ ...stats, target, mode, count });
    addHistory(Math.round(stats.wpm));
    setTimeout(() => nav('solo-results'), 280);
  }, [target, mode, count, setLastResult, addHistory, nav]);

  const eng = useTypingEngine({ target, active: true, onComplete, timeLimit });

  React.useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); nav('home'); }
      if (e.key === 'Tab') { e.preventDefault(); setTarget(generateText({ mode, count })); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav, mode, count]);

  const timeShown = mode === 'time' ? Math.max(0, count - eng.elapsedSec) : eng.elapsedSec;

  return (
    <main className="main fade-in">
      <div className="container stack gap-32">

        <div className="row between center wrap gap-16">
          <div className="metric-row">
            <div className="metric"><div className="l">wpm</div><div className="v accent-v tnum">{Math.round(eng.wpm)}</div></div>
            <div className="metric"><div className="l">accuracy</div><div className="v tnum">{pct(eng.accuracy)}</div></div>
            <div className="metric"><div className="l">{mode === 'time' ? 'time left' : 'elapsed'}</div><div className="v tnum">{fmtTime(timeShown)}</div></div>
            <div className="metric"><div className="l">progress</div><div className="v tnum">{Math.round(eng.progress * 100)}%</div></div>
          </div>
          <span className="chip live">{eng.startTime ? 'Recording' : 'Type to begin'}</span>
        </div>

        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: (eng.progress * 100) + '%' }}></div>
        </div>

        <div className="typing-frame">
          <TypingSurface target={target} typed={eng.typed} />
        </div>

        <div className="row between center wrap gap-16">
          <div className="hint-row">
            <span><span className="kbd">tab</span> new text</span>
            <span><span className="kbd">esc</span> exit</span>
            <span><span className="kbd">⌫</span> correct</span>
          </div>
          <div className="dim" style={{ fontSize: 13 }}>
            {mode === 'quote' ? 'curated quote' : mode === 'time' ? `${count}s test` : `${count}-word test`}
          </div>
        </div>
      </div>
    </main>
  );
}

// ─────────────────────────── SOLO RESULTS ───────────────────────────
function SoloResultsScreen({ nav, result, history }) {
  if (!result) {
    return <main className="main"><div className="container dim">No result yet — start a test.</div></main>;
  }
  const wpm = Math.round(result.wpm);
  const acc = Math.round(result.accuracy * 100);
  const consistency = computeConsistency(result.history);
  const isPersonalBest = history.length > 0 && wpm >= Math.max(...history);

  return (
    <main className="main fade-in">
      <div className="container stack gap-32">
        <div className="row between center wrap gap-12">
          <span className="eyebrow"><span className="dot"></span>test complete · saved to history</span>
          {isPersonalBest && <div className="win-banner">⭐ New personal best</div>}
        </div>

        <div className="card elevated">
          <div className="card-body spacious stack gap-32">
            <div className="row gap-48 wrap" style={{ alignItems: 'flex-end' }}>
              <div className="metric">
                <div className="l">words per minute</div>
                <div className="v big accent-v">{wpm}</div>
              </div>
              <div className="metric-row">
                <div className="metric"><div className="l">accuracy</div><div className="v">{acc}%</div></div>
                <div className="metric"><div className="l">time</div><div className="v">{result.time.toFixed(1)}s</div></div>
                <div className="metric"><div className="l">keystrokes</div><div className="v">{result.keystrokes}</div></div>
                <div className="metric"><div className="l">errors</div><div className="v" style={{ color: 'var(--error)' }}>{result.errors}</div></div>
                <div className="metric"><div className="l">consistency</div><div className="v">{consistency}%</div></div>
              </div>
            </div>
            <WpmChart history={result.history} finalWpm={result.wpm} height={220} />
          </div>
        </div>

        <div className="row gap-12 wrap">
          <button className="btn primary large" onClick={() => nav('solo-active')}>Next test →</button>
          <button className="btn large" onClick={() => nav('home')}>Back to home</button>
          <button className="btn large" onClick={() => nav('mp-create')}>Race friends</button>
        </div>
      </div>
    </main>
  );
}

function computeConsistency(history) {
  if (!history || history.length < 2) return 100;
  const wpms = history.map((h) => h.wpm);
  const m = wpms.reduce((a, b) => a + b, 0) / wpms.length;
  if (m === 0) return 100;
  const v = wpms.reduce((s, x) => s + (x - m) * (x - m), 0) / wpms.length;
  const cv = Math.sqrt(v) / m;
  return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
}

// ─────────────────────────── MP CREATE ───────────────────────────
function MpCreateScreen({ nav, room, setRoom, mode, count, setMode, setCount }) {
  React.useEffect(() => {
    if (!room.code) setRoom((r) => ({ ...r, code: genRoomCode(), host: 'yura@local' }));
  }, []);
  const [copied, setCopied] = React.useState(false);
  const copy = () => {
    try { navigator.clipboard && navigator.clipboard.writeText(room.code); } catch (e) {}
    setCopied(true); setTimeout(() => setCopied(false), 1400);
  };
  return (
    <main className="main fade-in">
      <div className="container stack gap-32" style={{ maxWidth: 720 }}>
        <span className="eyebrow"><span className="dot"></span>create a room</span>
        <h2 className="h2">Share the code with up to 5 friends.</h2>

        <div className="card elevated">
          <div className="card-body spacious stack gap-24">
            <div className="room-code">
              <div className="lbl">room code</div>
              <div className="code">{room.code || '── ──── ──'}</div>
            </div>
            <div className="row gap-12 wrap">
              <button className="btn primary large" onClick={() => nav('mp-lobby')}>Open lobby →</button>
              <button className="btn large" onClick={copy}>{copied ? '✓ Copied' : 'Copy code'}</button>
              <button className="btn large" onClick={() => setRoom((r) => ({ ...r, code: genRoomCode() }))}>Regenerate</button>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="h3">Race settings</h3>
            <span className="label">host controls</span>
          </div>
          <div className="card-body stack gap-24">
            <div className="row gap-32 wrap center">
              <div className="stack gap-10">
                <span className="label">text</span>
                <div className="pills">
                  {['time','words','quote'].map((m) => (
                    <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m}</button>
                  ))}
                </div>
              </div>
              <div className="stack gap-10">
                <span className="label">{mode === 'time' ? 'seconds' : mode === 'words' ? 'words' : 'length'}</span>
                <div className="pills">
                  {(mode === 'time' ? [15, 30, 60] : mode === 'words' ? [10, 25, 50] : ['short','medium']).map((c) => (
                    <button key={c} className={count === c ? 'on' : ''} onClick={() => setCount(c)}>{c}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="settings-list">
              <div className="settings-row"><span className="k">host</span><span className="v">{room.host || 'yura@local'}</span></div>
              <div className="settings-row"><span className="k">max players</span><span className="v">5</span></div>
              <div className="settings-row"><span className="k">visibility</span><span className="v">private · code only</span></div>
              <div className="settings-row"><span className="k">start when</span><span className="v">host clicks GO</span></div>
            </div>
          </div>
        </div>

        <button className="btn ghost" onClick={() => nav('home')}>← back to home</button>
      </div>
    </main>
  );
}

// ─────────────────────────── MP JOIN ───────────────────────────
function MpJoinScreen({ nav, setRoom }) {
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState('');
  const inputRef = React.useRef(null);
  React.useEffect(() => { inputRef.current && inputRef.current.focus(); }, []);

  const submit = (e) => {
    e && e.preventDefault();
    const c = code.trim().toUpperCase();
    if (c.length < 6) { setError('That code looks too short — try again.'); return; }
    setRoom({ code: c, host: 'kira@n3t', joined: true });
    nav('mp-lobby');
  };

  return (
    <main className="main fade-in">
      <div className="container stack gap-32" style={{ maxWidth: 560 }}>
        <span className="eyebrow"><span className="dot"></span>join a room</span>
        <h2 className="h2">Enter the code your friend shared.</h2>

        <form onSubmit={submit} className="card elevated">
          <div className="card-body spacious stack gap-20">
            <input ref={inputRef} className="input code" placeholder="XX-XXXX-XX"
                   value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }} maxLength={10} />
            {error && <div style={{ color: 'var(--error)', fontSize: 13 }}>{error}</div>}
            <div className="row gap-12 wrap">
              <button type="submit" className="btn primary large">Connect →</button>
              <button type="button" className="btn large" onClick={() => setCode('K7-NV3X-MF')}>Paste example</button>
            </div>
          </div>
        </form>

        <p className="dim" style={{ fontSize: 14, lineHeight: 1.7 }}>
          No account needed. Codes expire 10 minutes after the host closes the lobby. Ask your friend to send theirs from the Create room screen.
        </p>

        <button className="btn ghost" onClick={() => nav('home')}>← back to home</button>
      </div>
    </main>
  );
}

// ─────────────────────────── MP LOBBY ───────────────────────────
const LOBBY_BOTS = [
  { name: 'kira@n3t',  wpm: 78, animal: '🐱', status: 'ready'   },
  { name: 'axel.sys',  wpm: 92, animal: '🐶', status: 'ready'   },
  { name: 'neo_404',   wpm: 54, animal: '🦆', status: 'warming up' },
  { name: 'zhi.loops', wpm: 81, animal: '🦌', status: 'ready'   },
];

function MpLobbyScreen({ nav, room, mode, count }) {
  const [players, setPlayers] = React.useState([
    { name: 'yura@local', wpm: 0, animal: '🐰', status: 'host', you: true },
    LOBBY_BOTS[0],
  ]);
  React.useEffect(() => {
    const joinAt = [1400, 3200, 5400];
    const timers = joinAt.map((ms, i) => setTimeout(() => {
      setPlayers((p) => p.length < LOBBY_BOTS.length + 1 ? [...p, LOBBY_BOTS[i + 1]] : p);
    }, ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <main className="main fade-in">
      <div className="container stack gap-32" style={{ maxWidth: 880 }}>
        <div className="row between center wrap gap-12">
          <div className="stack gap-6">
            <span className="eyebrow"><span className="dot"></span>lobby · room {room.code}</span>
            <h2 className="h2">Waiting for racers…</h2>
          </div>
          <div className="chip live">Lobby open</div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="h3">Racers</h3>
            <span className="label">{players.length} / 5</span>
          </div>
          <div className="card-body stack gap-10">
            {players.map((p) => (
              <div key={p.name} className="lb-row float-in"
                   style={{ gridTemplateColumns: '64px 1fr 110px 100px' }}>
                <div className="medal">{p.animal}</div>
                <div className="who">
                  <div className="stack">
                    <div className="nm">{p.name}{p.you && <span className="dim" style={{ marginLeft: 8, fontSize: 12, fontFamily: 'var(--font-mono)' }}>· you</span>}</div>
                    <div className="sub">elo {1200 + p.wpm * 4}</div>
                  </div>
                </div>
                <div className="val">
                  <div className="v">{p.wpm || '—'}</div>
                  <div className="l">avg wpm</div>
                </div>
                <div className="val">
                  <div className="v" style={{ fontSize: 13, color: p.status === 'ready' ? 'var(--success)' : 'var(--text-dim)' }}>
                    {p.status === 'ready' ? '✓ ready' : p.you ? 'host' : p.status}
                  </div>
                </div>
              </div>
            ))}
            {Array.from({ length: Math.max(0, 5 - players.length) }).map((_, i) => (
              <div key={'empty'+i} className="slot-empty" style={{ gridTemplateColumns: '64px 1fr 110px 100px' }}>
                <div className="medal" style={{ background: 'var(--bg-2)', color: 'var(--text-faint)' }}>·</div>
                <span>awaiting connection…</span>
                <div></div><div></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="h3">Race configuration</h3>
            <span className="label">set by host</span>
          </div>
          <div className="card-body">
            <div className="settings-list">
              <div className="settings-row"><span className="k">mode</span><span className="v">{mode}</span></div>
              <div className="settings-row"><span className="k">length</span><span className="v">{mode === 'quote' ? count : count + (mode === 'time' ? ' seconds' : ' words')}</span></div>
              <div className="settings-row"><span className="k">text source</span><span className="v">{mode === 'quote' ? 'curated quotes' : 'common english'}</span></div>
              <div className="settings-row"><span className="k">handicap</span><span className="v">none</span></div>
            </div>
          </div>
        </div>

        <div className="row gap-12 wrap">
          <button className="btn primary large" disabled={players.length < 2} onClick={() => nav('mp-race')}>
            {players.length < 2 ? 'Waiting for racers…' : 'Start race →'}
          </button>
          <button className="btn large" onClick={() => nav('mp-create')}>Edit settings</button>
          <button className="btn danger" onClick={() => nav('home')}>Leave</button>
        </div>
      </div>
    </main>
  );
}

// ─────────────────────────── MP RACE ───────────────────────────
function MpRaceScreen({ nav, room, mode, count, setMpResult }) {
  const [target] = React.useState(() => generateText({ mode, count }));
  const opponents = React.useMemo(() => LOBBY_BOTS.slice(0, 4), []);
  const [countdown, setCountdown] = React.useState(3);
  const [startedAt, setStartedAt] = React.useState(null);

  React.useEffect(() => {
    if (countdown <= 0) { setStartedAt(Date.now()); return undefined; }
    const id = setTimeout(() => setCountdown((c) => c - 1), 900);
    return () => clearTimeout(id);
  }, [countdown]);

  const yourFinishRef = React.useRef(null);
  const onComplete = React.useCallback((stats) => { yourFinishRef.current = stats; }, []);
  const eng = useTypingEngine({
    target, active: countdown <= 0, onComplete,
    timeLimit: mode === 'time' ? count : null,
  });

  const bots = useBots({
    players: opponents, target, active: countdown <= 0, startedAt, onFinish: () => {},
  });

  const allBotsFinished = bots.finishedAt.every((t) => t != null);
  const youFinished = !!yourFinishRef.current || !!eng.endTime;
  const elapsed = startedAt ? (Date.now() - startedAt) / 1000 : 0;
  const timeOver = mode === 'time' && elapsed >= count;

  React.useEffect(() => {
    if (timeOver) eng.finish();
  }, [timeOver]);

  React.useEffect(() => {
    if ((youFinished && allBotsFinished) || timeOver) {
      const id = setTimeout(() => {
        const me = {
          name: 'yura@local', you: true, animal: '🐰',
          wpm: Math.round(eng.wpm),
          accuracy: Math.round(eng.accuracy * 100),
          time: yourFinishRef.current ? yourFinishRef.current.time : elapsed,
          progress: eng.progress,
        };
        const list = opponents.map((b, i) => ({
          name: b.name, animal: b.animal,
          wpm: Math.round(b.wpm + (Math.random() - 0.5) * 4),
          accuracy: 88 + Math.round(Math.random() * 10),
          time: bots.finishedAt[i] != null ? bots.finishedAt[i] : elapsed,
          progress: bots.progress[i] / target.length,
        }));
        const all = [me, ...list].sort((a, b) => {
          if (b.progress !== a.progress) return b.progress - a.progress;
          return a.time - b.time;
        });
        setMpResult({ standings: all, target });
        nav('mp-leaderboard');
      }, 700);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [youFinished, allBotsFinished, timeOver]);

  React.useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); nav('home'); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav]);

  const racers = [
    {
      name: 'yura@local', animal: '🐰', you: true,
      progress: eng.progress, wpm: eng.wpm,
      finished: !!eng.endTime,
    },
    ...opponents.map((b, i) => ({
      name: b.name, animal: b.animal, you: false,
      progress: bots.progress[i] / target.length,
      wpm: b.wpm,
      finished: bots.finishedAt[i] != null,
    })),
  ].sort((a, b) => b.progress - a.progress);

  const leader = racers[0];
  const racing = countdown <= 0;

  return (
    <main className="main fade-in">
      <div className="container stack gap-28">

        <div className="row between center wrap gap-16">
          <div className="stack gap-6">
            <span className="eyebrow"><span className="dot"></span>race live · room {room.code}</span>
            <h2 className="h2">Animals on the move 🏁</h2>
          </div>
          <div className="metric-row">
            <div className="metric"><div className="l">wpm</div><div className="v accent-v tnum">{Math.round(eng.wpm)}</div></div>
            <div className="metric"><div className="l">accuracy</div><div className="v tnum">{pct(eng.accuracy)}</div></div>
            <div className="metric"><div className="l">{mode === 'time' ? 'time left' : 'elapsed'}</div><div className="v tnum">{fmtTime(mode === 'time' ? Math.max(0, count - elapsed) : elapsed)}</div></div>
          </div>
        </div>

        {/* RACE TRACKS — the showpiece */}
        <div className="card elevated">
          <div className="card-header">
            <h3 className="h3">Live tracks</h3>
            <span className="label">{racers.length} racers · leader <span className="bright">{leader && leader.name}</span></span>
          </div>
          <div className="card-body stack gap-12">
            {racers.map((r, idx) => (
              <div key={r.name} className={'race-lane' + (r.you ? ' you' : '') + (r.finished ? ' done' : '') + (idx === 0 && r.progress > 0.02 ? ' first' : '')}>
                <div className="runner-info">
                  <div className={'av' + (r.you ? ' you' : '')}>{String(idx + 1).padStart(2, '0')}</div>
                  <div className="stack">
                    <div className="nm">{r.name}{r.you && <span className="dim" style={{ marginLeft: 6, fontWeight: 500, fontSize: 12 }}>· you</span>}</div>
                    <div className="sub">{Math.round(r.wpm)} wpm{r.finished ? ' · ✓ finished' : ''}</div>
                  </div>
                </div>
                <Racer progress={r.progress} animal={r.animal} finished={r.finished} idle={!racing} />
                <div className="runner-wpm">
                  {Math.round(r.progress * 100)}%
                  <div className="l">progress</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TYPING */}
        <div className="typing-frame race-mode" style={{ position: 'relative' }}>
          <TypingSurface target={target} typed={eng.typed} />
          {countdown > 0 && (
            <div className="countdown">
              <span className="lbl">starting in</span>
              <span className="num" key={countdown}>{countdown}</span>
            </div>
          )}
        </div>

        <div className="row between center wrap">
          <div className="hint-row">
            <span><span className="kbd">esc</span> forfeit</span>
          </div>
          <div className="dim" style={{ fontSize: 13 }}>
            race ends when all racers finish or the timer runs out.
          </div>
        </div>
      </div>
    </main>
  );
}

// ─────────────────────────── MP LEADERBOARD ───────────────────────────
function MpLeaderboardScreen({ nav, mpResult, room }) {
  if (!mpResult) {
    return <main className="main"><div className="container dim">No race result yet.</div></main>;
  }
  const { standings } = mpResult;
  const winner = standings[0];

  return (
    <main className="main fade-in">
      <div className="container stack gap-32" style={{ maxWidth: 940 }}>
        <div className="row between center wrap gap-16">
          <div className="stack gap-6">
            <span className="eyebrow"><span className="dot"></span>race results · room {room.code}</span>
            <h2 className="h2">{winner.animal} {winner.name} takes the win!</h2>
          </div>
          <div className="chip success">final standings</div>
        </div>

        <div className="card elevated">
          <div className="card-body" style={{ paddingTop: 14 }}>
            <div className="lb-list">
              {standings.map((p, i) => (
                <div key={p.name} className={'lb-row float-in' + (i === 0 ? ' first' : '') + (p.you ? ' you' : '')} style={{ animationDelay: `${i * 70}ms` }}>
                  <div className="pos tnum">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</div>
                  <div className="who">
                    <div className="medal" style={{ fontSize: 22 }}>{p.animal}</div>
                    <div className="stack">
                      <div className="nm">{p.name}{p.you && <span className="dim" style={{ marginLeft: 6, fontSize: 12, fontFamily: 'var(--font-mono)' }}>· you</span>}</div>
                      <div className="sub">{i === 0 ? '⭐ winner · +25 elo' : `${(p.time - standings[0].time).toFixed(1)}s behind`}</div>
                    </div>
                  </div>
                  <div className="val"><div className="v tnum">{p.wpm}</div><div className="l">wpm</div></div>
                  <div className="val"><div className="v tnum">{p.accuracy}%</div><div className="l">accuracy</div></div>
                  <div className="val"><div className="v tnum">{p.time.toFixed(1)}s</div><div className="l">time</div></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="row gap-12 wrap">
          <button className="btn primary large" onClick={() => nav('mp-lobby')}>Rematch →</button>
          <button className="btn large" onClick={() => nav('home')}>Back to home</button>
          <button className="btn large" onClick={() => nav('solo-active')}>Solo practice</button>
        </div>
      </div>
    </main>
  );
}

Object.assign(window, {
  HomeScreen, SoloActiveScreen, SoloResultsScreen,
  MpCreateScreen, MpJoinScreen, MpLobbyScreen, MpRaceScreen, MpLeaderboardScreen,
});
