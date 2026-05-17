import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../components/Header/Header'
import { useAuth } from '../context/AuthContext'

const DEFAULT_HISTORY = [54, 62, 58, 71, 66, 74, 68, 79, 73, 81, 77, 84]

function HistoryBars({ values }) {
  const max = Math.max(...values, 1)
  return (
    <div className="history-bars">
      {values.map((v, i) => (
        <div
          key={i}
          className={'bar' + (i === values.length - 1 ? ' last' : '')}
          style={{ height: `${(v / max) * 100}%` }}
        >
          <span className="v">{v}</span>
          <span className="t">t-{values.length - i - 1}</span>
        </div>
      ))}
    </div>
  )
}

function loadHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem('yuratype:history') || 'null')
    return Array.isArray(stored) && stored.length > 0 ? stored : null
  } catch {
    return null
  }
}

function loadTestCount() {
  try {
    return parseInt(localStorage.getItem('yuratype:tests') || '0', 10)
  } catch {
    return 0
  }
}

const COUNT_OPTIONS = {
  time: [15, 30, 60, 120],
  words: [10, 25, 50, 100],
  quote: ['short', 'medium', 'long'],
}

const COUNT_DEFAULTS = { time: 30, words: 25, quote: 'medium' }

export default function HomePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [mode, setMode] = useState('time')
  const [count, setCount] = useState(30)
  const [history] = useState(() => loadHistory() || DEFAULT_HISTORY)
  const [testsCount] = useState(loadTestCount)

  const best = Math.max(...history)
  const avg = Math.round(history.reduce((a, b) => a + b, 0) / history.length)
  const last = history[history.length - 1]

  function handleModeChange(m) {
    setMode(m)
    setCount(COUNT_DEFAULTS[m])
  }

  function go(path) {
    navigate(user ? path : '/login')
  }

  return (
    <div className="shell">
      <Header />
      <main className="main top fade-in">
        <div className="container stack gap-56">

          <section className="row between gap-32 wrap" style={{ alignItems: 'flex-end' }}>
            <div className="stack gap-20" style={{ flex: '1 1 480px' }}>
              <span className="eyebrow"><span className="dot" />typing speed test · for solo &amp; friends</span>
              <h1 className="h1">type your way,<br /><span className="swing">together.</span></h1>
              <p className="lead">YuraType is a calm, friendly speed test — practice on your own, or open a room and watch little animals race across the screen as your crew types.</p>
              <div className="parade" aria-hidden="true">
                <span>🐰</span><span>🐱</span><span>🐶</span><span>🦆</span><span>🦌</span><span>🐔</span><span>🐦</span><span>🐊</span>
              </div>
            </div>
            <div className="chip live" style={{ alignSelf: 'flex-start' }}>Server online</div>
          </section>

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
                    {['time', 'words', 'quote'].map((m) => (
                      <button key={m} className={mode === m ? 'on' : ''} onClick={() => handleModeChange(m)}>{m}</button>
                    ))}
                  </div>
                </div>
                <div className="stack gap-10">
                  <span className="label">{mode === 'time' ? 'seconds' : mode === 'words' ? 'words' : 'length'}</span>
                  <div className="pills">
                    {COUNT_OPTIONS[mode].map((c) => (
                      <button key={c} className={count === c ? 'on' : ''} onClick={() => setCount(c)}>{c}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="row gap-12 wrap">
            <button className="btn primary large" onClick={() => go('/app')}>Start solo →</button>
            <button className="btn large" onClick={() => go('/rooms')}>Create room</button>
            <button className="btn large" onClick={() => go('/rooms')}>Join with code</button>
          </section>

          <section className="row gap-24 wrap">
            <div className="card" style={{ flex: '2 1 540px' }}>
              <div className="card-header">
                <h3 className="h3">Recent runs</h3>
                <span className="label">last {history.length} tests</span>
              </div>
              <div className="card-body" style={{ paddingBottom: 36 }}>
                <HistoryBars values={history} />
              </div>
            </div>

            <div className="card" style={{ flex: '1 1 300px' }}>
              <div className="card-header">
                <h3 className="h3">Profile</h3>
              </div>
              <div className="card-body stack gap-20">
                <div className="row between center">
                  <div className="metric"><div className="l">best</div><div className="v accent-v">{best}</div></div>
                  <div className="metric right"><div className="l">average</div><div className="v">{avg}</div></div>
                </div>
                <div className="row between center">
                  <div className="metric"><div className="l">last</div><div className="v">{last}</div></div>
                  <div className="metric right"><div className="l">tests</div><div className="v">{testsCount || history.length}</div></div>
                </div>
              </div>
            </div>
          </section>

        </div>
      </main>
    </div>
  )
}
