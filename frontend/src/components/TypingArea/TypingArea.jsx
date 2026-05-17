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
