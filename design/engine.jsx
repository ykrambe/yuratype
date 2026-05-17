// engine.jsx — typing engine + text generation

const COMMON_WORDS = (
  'the be of and a to in he have it that for they with as not on she at by this we ' +
  'you do but from or which one would all will there say who make when can more if no ' +
  'man out other so what time up go about than into could state only new year some take ' +
  'come these know see use get like then first any work now may such give over think most ' +
  'even find day also after way many must look before great back through long where much ' +
  'should well people down own just because good each those feel seem how high too place ' +
  'little world very still nation hand old life tell write become here show house both ' +
  'between need mean call develop under last right move thing general school never same ' +
  'another begin while number part turn real leave might want point form off child few ' +
  'small since against ask late home interest large person end open public follow during ' +
  'present without again hold govern around possible head consider word program problem'
).split(/\s+/).filter(Boolean);

const QUOTES = [
  'the best way to predict the future is to invent it together with people who refuse to wait for permission to build it.',
  'simplicity is the ultimate sophistication and clarity of thought always begins with stripping away whatever is not essential.',
  'a system is never finished it is only abandoned and the discipline lies in choosing when to stop polishing and ship.',
  'the keyboard is a small window onto a much larger machine and the rhythm of practice is what teaches the hand to listen.',
  'speed without accuracy is just noise and accuracy without speed is just hesitation so the work is finding the middle line.'
];

function generateText({ mode, count }) {
  if (mode === 'quote') {
    return QUOTES[Math.floor(Math.random() * QUOTES.length)];
  }
  // mode === 'words' or mode === 'time' — produce many words, the timer cuts off
  const n = mode === 'time' ? 80 : count;
  const out = [];
  let last = '';
  for (let i = 0; i < n; i++) {
    let w;
    do { w = COMMON_WORDS[Math.floor(Math.random() * COMMON_WORDS.length)]; }
    while (w === last);
    last = w;
    out.push(w);
  }
  return out.join(' ');
}

// ─────────── typing engine hook ───────────
// Tracks per-character status, errors, keystrokes, timing. Window keydown
// listener so a hidden input isn't needed; only fires when `active` is true.
function useTypingEngine({ target, active, onComplete, timeLimit }) {
  const [typed, setTyped] = React.useState('');
  const [errors, setErrors] = React.useState(0);
  const [keystrokes, setKeystrokes] = React.useState(0);
  const [startTime, setStartTime] = React.useState(null);
  const [endTime, setEndTime] = React.useState(null);
  const [now, setNow] = React.useState(Date.now());
  const [history, setHistory] = React.useState([]); // {t, wpm, raw}

  // refs for the keydown closure
  const targetRef = React.useRef(target);
  const typedRef = React.useRef(typed);
  const startRef = React.useRef(startTime);
  const endRef = React.useRef(endTime);
  targetRef.current = target;
  typedRef.current = typed;
  startRef.current = startTime;
  endRef.current = endTime;

  // reset when target changes
  React.useEffect(() => {
    setTyped(''); setErrors(0); setKeystrokes(0);
    setStartTime(null); setEndTime(null); setHistory([]);
  }, [target]);

  // ticker
  React.useEffect(() => {
    if (!active || endTime) return undefined;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [active, endTime]);

  // sample WPM each second
  React.useEffect(() => {
    if (!startTime || endTime) return undefined;
    const id = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const tgt = targetRef.current;
      const t = typedRef.current;
      let correct = 0;
      for (let i = 0; i < t.length && i < tgt.length; i++) {
        if (t[i] === tgt[i]) correct++;
      }
      const wpm = elapsed > 0 ? (correct / 5) / (elapsed / 60) : 0;
      const raw = elapsed > 0 ? (t.length / 5) / (elapsed / 60) : 0;
      setHistory((h) => [...h, { t: elapsed, wpm: Math.max(0, wpm), raw: Math.max(0, raw) }]);
    }, 1000);
    return () => clearInterval(id);
  }, [startTime, endTime]);

  // time-limit auto-finish
  React.useEffect(() => {
    if (!timeLimit || !startTime || endTime) return undefined;
    const remaining = timeLimit * 1000 - (Date.now() - startTime);
    if (remaining <= 0) { setEndTime(Date.now()); return undefined; }
    const id = setTimeout(() => setEndTime(Date.now()), remaining);
    return () => clearTimeout(id);
  }, [timeLimit, startTime, endTime]);

  // keydown
  React.useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => {
      if (endRef.current) return;
      // Ignore modifier combos so Cmd-R / Ctrl-L still work for the user
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      const tgt = targetRef.current;
      if (k === 'Backspace') {
        e.preventDefault();
        setTyped((t) => t.slice(0, -1));
        return;
      }
      // printable single-char key
      if (k.length === 1) {
        e.preventDefault();
        if (!startRef.current) setStartTime(Date.now());
        setKeystrokes((n) => n + 1);
        setTyped((t) => {
          const next = t + k;
          // count error if this char doesn't match the target at this position
          const idx = t.length;
          if (idx >= tgt.length || k !== tgt[idx]) setErrors((n) => n + 1);
          // completion when typed exactly matches target
          if (next.length >= tgt.length && next === tgt) {
            setEndTime(Date.now());
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  // fire onComplete once when endTime set
  const completedRef = React.useRef(false);
  React.useEffect(() => {
    if (endTime && !completedRef.current) {
      completedRef.current = true;
      // compute final stats
      const elapsed = (endTime - startTime) / 1000;
      const t = typedRef.current;
      const tgt = targetRef.current;
      let correct = 0;
      for (let i = 0; i < t.length && i < tgt.length; i++) {
        if (t[i] === tgt[i]) correct++;
      }
      const wpm = elapsed > 0 ? (correct / 5) / (elapsed / 60) : 0;
      const accuracy = keystrokes > 0 ? Math.max(0, (keystrokes - errors) / keystrokes) : 1;
      onComplete && onComplete({
        wpm, accuracy, time: elapsed, correct,
        keystrokes, errors, history,
      });
    }
  }, [endTime, startTime, keystrokes, errors, history, onComplete]);

  // derived
  const elapsed = startTime ? (endTime || now) - startTime : 0;
  const elapsedSec = elapsed / 1000;
  let correct = 0;
  for (let i = 0; i < typed.length && i < target.length; i++) {
    if (typed[i] === target[i]) correct++;
  }
  const wpm = elapsedSec > 0 ? (correct / 5) / (elapsedSec / 60) : 0;
  const accuracy = keystrokes > 0 ? Math.max(0, (keystrokes - errors) / keystrokes) : 1;
  const progress = target.length > 0 ? Math.min(1, typed.length / target.length) : 0;

  return {
    typed, errors, keystrokes,
    startTime, endTime, elapsedSec,
    wpm, accuracy, progress, history,
    finish: () => setEndTime(Date.now()),
    reset: () => {
      setTyped(''); setErrors(0); setKeystrokes(0);
      setStartTime(null); setEndTime(null); setHistory([]);
      completedRef.current = false;
    },
  };
}

// ─────────── bot opponent simulator ───────────
// Each bot has a target WPM with some jitter. We advance the bot's
// "characters typed" each tick proportionally to its speed.
function useBots({ players, target, active, startedAt, onFinish }) {
  const [progress, setProgress] = React.useState(() => players.map(() => 0));
  const finishedRef = React.useRef(players.map(() => null));
  React.useEffect(() => { finishedRef.current = players.map(() => null); }, [players.length, target]);
  React.useEffect(() => {
    if (!active || !startedAt) return undefined;
    const id = setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      setProgress((prev) => prev.map((p, i) => {
        if (finishedRef.current[i] != null) return prev[i];
        const wpm = players[i].wpm + (Math.random() - 0.5) * 6;
        const charsPerSec = (wpm * 5) / 60;
        // tick is 120ms
        const next = Math.min(target.length, p + charsPerSec * 0.12);
        if (next >= target.length && finishedRef.current[i] == null) {
          finishedRef.current[i] = elapsed;
          onFinish && onFinish(i, elapsed);
        }
        return next;
      }));
    }, 120);
    return () => clearInterval(id);
  }, [active, startedAt, players, target, onFinish]);
  return { progress, finishedAt: finishedRef.current };
}

// expose
Object.assign(window, {
  COMMON_WORDS, QUOTES, generateText,
  useTypingEngine, useBots,
});
