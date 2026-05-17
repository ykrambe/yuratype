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
