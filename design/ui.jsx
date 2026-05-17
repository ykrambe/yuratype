// ui.jsx — shared chrome (soft pastel)

function Brand({ onClick }) {
  return (
    <button className="brand" onClick={onClick} aria-label="YuraType home">
      <span className="brand-mark" aria-hidden="true"><span className="mark-y">Y</span></span>
      <span>YuraType</span>
    </button>
  );
}

function SunIcon()  { return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>); }
function MoonIcon() { return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>); }

function ThemeToggle({ value, onChange }) {
  return (
    <button className="icon-btn" onClick={() => onChange(value === 'dark' ? 'light' : 'dark')}
            aria-label={value === 'dark' ? 'switch to light' : 'switch to dark'}>
      {value === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

function Topbar({ onHome, route, theme, setTheme }) {
  const segment = (() => {
    switch (route) {
      case 'home':           return 'home';
      case 'solo-active':    return 'solo · typing';
      case 'solo-results':   return 'solo · results';
      case 'mp-create':      return 'multiplayer · create';
      case 'mp-join':        return 'multiplayer · join';
      case 'mp-lobby':       return 'multiplayer · lobby';
      case 'mp-race':        return 'multiplayer · race';
      case 'mp-leaderboard': return 'multiplayer · results';
      default:               return route;
    }
  })();
  return (
    <header className="topbar">
      <Brand onClick={onHome} />
      <div className="row center gap-16">
        <span className="eyebrow"><span className="dot"></span>{segment}</span>
        <div className="topbar-actions">
          <ThemeToggle value={theme} onChange={setTheme} />
        </div>
      </div>
    </header>
  );
}

// ─────────── Chart (soft, no glow) ───────────
function WpmChart({ history, width = 720, height = 220, finalWpm }) {
  const data = [{ t: 0, wpm: 0, raw: 0 }, ...history];
  if (data.length < 2) {
    return (
      <div className="chart" style={{ height: `${height}px` }}>
        <div className="dim" style={{ padding: '40px', textAlign: 'center', fontSize: 13 }}>
          chart available after the first second of typing.
        </div>
      </div>
    );
  }
  const maxT = Math.max(...data.map((d) => d.t), 1);
  const maxW = Math.max(...data.map((d) => d.wpm), finalWpm || 0, 40);
  const pad = { l: 40, r: 16, t: 16, b: 28 };
  const W = width, H = height;
  const xs = (t) => pad.l + (t / maxT) * (W - pad.l - pad.r);
  const ys = (v) => H - pad.b - (v / maxW) * (H - pad.t - pad.b);
  // smooth path with monotonic interpolation
  const smooth = (pts) => {
    if (pts.length < 2) return '';
    let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i+1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C${cx.toFixed(1)},${p0.y.toFixed(1)} ${cx.toFixed(1)},${p1.y.toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`;
    }
    return d;
  };
  const pts = data.map((d) => ({ x: xs(d.t), y: ys(d.wpm) }));
  const linePath = smooth(pts);
  const areaPath = linePath + ` L${pts[pts.length-1].x.toFixed(1)},${ys(0).toFixed(1)} L${pts[0].x.toFixed(1)},${ys(0).toFixed(1)} Z`;
  const yTicks = 4;
  const xTicks = Math.min(6, Math.max(2, Math.ceil(maxT / 5) + 1));
  return (
    <div className="chart" style={{ height: `${H}px` }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ height: `${H}px` }}>
        <g className="chart-grid">
          {[...Array(yTicks)].map((_, i) => {
            const y = pad.t + (i / (yTicks - 1)) * (H - pad.t - pad.b);
            return <line key={'y'+i} x1={pad.l} y1={y} x2={W - pad.r} y2={y} />;
          })}
        </g>
        {[...Array(yTicks)].map((_, i) => {
          const v = Math.round(maxW - (i / (yTicks - 1)) * maxW);
          const y = pad.t + (i / (yTicks - 1)) * (H - pad.t - pad.b);
          return <text key={'yl'+i} className="chart-label" x={pad.l - 8} y={y + 3} textAnchor="end">{v}</text>;
        })}
        {[...Array(xTicks)].map((_, i) => {
          const tv = (i / Math.max(1, xTicks - 1)) * maxT;
          const x = pad.l + (i / Math.max(1, xTicks - 1)) * (W - pad.l - pad.r);
          return <text key={'xl'+i} className="chart-label" x={x} y={H - 10} textAnchor="middle">{tv.toFixed(0)}s</text>;
        })}
        <path className="chart-area" d={areaPath} />
        <path className="chart-line" d={linePath} />
        <circle className="chart-dot" cx={pts[pts.length-1].x} cy={pts[pts.length-1].y} r={4} />
      </svg>
    </div>
  );
}

// ─────────── History bars ───────────
function HistoryBars({ values }) {
  const max = Math.max(...values, 1);
  return (
    <div className="history-bars">
      {values.map((v, i) => {
        const isLast = i === values.length - 1;
        return (
          <div key={i} className={'bar' + (isLast ? ' last' : '')}
               style={{ height: `${(v / max) * 100}%` }}>
            <span className="v">{v}</span>
            <span className="t">t-{values.length - i - 1}</span>
          </div>
        );
      })}
    </div>
  );
}

// ─────────── Typing surface ───────────
function TypingSurface({ target, typed }) {
  const chars = [];
  for (let i = 0; i < target.length; i++) {
    const expected = target[i];
    let cls = 'ch';
    let display = expected;
    if (i < typed.length) {
      cls += expected === typed[i] ? ' done' : ' bad';
      if (expected === ' ') cls += ' space';
      if (expected === ' ' && typed[i] !== ' ') display = '·';
    }
    chars.push(
      <React.Fragment key={i}>
        {i === typed.length && <span className="caret" aria-hidden="true" />}
        <span className={cls}>{display}</span>
      </React.Fragment>
    );
  }
  const extras = typed.slice(target.length);
  if (extras.length) chars.push(<span key="extras" className="ch extra">{extras}</span>);
  if (typed.length >= target.length) chars.push(<span key="caret-end" className="caret" aria-hidden="true" />);
  return <div className="typing-stage">{chars}</div>;
}

// ─────────── helpers ───────────
function fmtTime(sec) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
}
function pct(n) { return Math.round(n * 100) + '%'; }
function genRoomCode() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n) => Array.from({ length: n }, () => a[Math.floor(Math.random() * a.length)]).join('');
  return pick(2) + '-' + pick(4) + '-' + pick(2);
}
function genSession() {
  return 'x' + Math.random().toString(16).slice(2, 6) + Math.random().toString(16).slice(2, 6);
}

// ─────────── animal palette ───────────
// User-requested set, in this order. yura (you) gets the first; bots take the rest.
const RACE_ANIMALS = ['🐰', '🐱', '🐶', '🦆', '🦌', '🐔', '🐦', '🐊'];

// ─────────── Racer (animal on a track) ───────────
function Racer({ progress, animal, finished, idle }) {
  // left position runs from 4% (start) to 92% (just before finish flag).
  const pos = 4 + Math.min(1, Math.max(0, progress)) * 88;
  return (
    <div className="track" aria-hidden="true">
      <div className="track-start"></div>
      <div className="track-line"></div>
      <div className={'runner' + (finished ? ' finished' : '') + (idle ? ' idle' : '')}
           style={{ left: `${pos}%` }}>
        <span className="body">{animal}</span>
        <span className="shadow"></span>
      </div>
      <div className="track-finish">🏁</div>
    </div>
  );
}

Object.assign(window, {
  Brand, Topbar, ThemeToggle, SunIcon, MoonIcon,
  WpmChart, HistoryBars, TypingSurface,
  fmtTime, pct, genRoomCode, genSession,
  RACE_ANIMALS, Racer,
});
