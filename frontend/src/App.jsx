import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTypingTest } from './hooks/useTypingTest'
import { Header } from './components/Header/Header'
import { TypingArea } from './components/TypingArea/TypingArea'
import { Results } from './components/Results/Results'

export default function App() {
  const navigate = useNavigate()
  const { status, chars, typed, elapsedMs, results, handleInput, reset } = useTypingTest()

  useEffect(() => {
    if (status !== 'finished' || !results) return
    try {
      const prev = JSON.parse(localStorage.getItem('yuratype:history') || '[]')
      const next = [...(Array.isArray(prev) ? prev : []), Math.round(results.wpm)].slice(-12)
      localStorage.setItem('yuratype:history', JSON.stringify(next))
      const tests = parseInt(localStorage.getItem('yuratype:tests') || '0', 10)
      localStorage.setItem('yuratype:tests', String(tests + 1))
    } catch {}
  }, [status, results])

  return (
    <div className="shell">
      <Header />
      <main className="main">
        <div className="container stack gap-20" style={{ maxWidth: 860 }}>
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
          <button className="btn ghost" onClick={() => navigate('/')}>← Back to home</button>
        </div>
      </main>
    </div>
  )
}
