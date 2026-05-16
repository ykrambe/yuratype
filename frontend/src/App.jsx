import { useTypingTest } from './hooks/useTypingTest'
import { Header } from './components/Header/Header'
import { TypingArea } from './components/TypingArea/TypingArea'
import { Results } from './components/Results/Results'
import styles from './App.module.css'

export default function App() {
  const { status, chars, typed, elapsedMs, results, handleInput, reset } = useTypingTest()

  return (
    <div className={styles.app}>
      <Header />
      <main className={styles.main}>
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
      </main>
    </div>
  )
}
