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

  return (
    <div className={styles.container} onClick={() => inputRef.current?.focus()}>
      <div className={styles.sentence}>
        {chars.map((item, i) => (
          <span
            key={i}
            className={[
              styles.char,
              styles[item.status],
              i === typed.length ? styles.cursor : '',
            ].join(' ')}
          >
            {item.char}
          </span>
        ))}
      </div>

      {status !== 'idle' && (
        <div className={styles.timer} data-testid="timer">
          {formatTime(elapsedMs)}
        </div>
      )}

      {!focused && (
        <div className={styles.overlay}>Click to continue</div>
      )}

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
