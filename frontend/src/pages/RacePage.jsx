import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { useRoom } from '../hooks/useRoom'
import { useAuth } from '../context/AuthContext'
import { Header } from '../components/Header/Header'
import { TypingArea } from '../components/TypingArea/TypingArea'
import { PlayerProgress } from '../components/PlayerProgress/PlayerProgress'
import { Leaderboard } from '../components/Leaderboard/Leaderboard'
import { buildChars, computeResults } from '../utils/calculations'

export default function RacePage() {
  const { code } = useParams()
  const { user } = useAuth()
  const { room, roomClosed, isHost, sendReady, startRace, sendRematch, sendProgress, leaveRoom } = useRoom(code)

  const [typed, setTyped] = useState('')
  const [elapsedMs, setElapsedMs] = useState(0)
  const raceStartRef = useRef(null)
  const rafRef = useRef(null)

  useEffect(() => {
    if (room?.status === 'racing' && !raceStartRef.current) {
      raceStartRef.current = Date.now()
      const tick = () => {
        setElapsedMs(Date.now() - raceStartRef.current)
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [room?.status])

  useEffect(() => {
    if (room?.status === 'waiting') {
      setTyped('')
      setElapsedMs(0)
      raceStartRef.current = null
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null }
    }
  }, [room?.status])

  const handleInput = useCallback((newTyped) => {
    if (!room?.sentence) return
    const capped = newTyped.slice(0, room.sentence.length)
    setTyped(capped)
    const elapsed = Date.now() - (raceStartRef.current ?? Date.now())
    const { wpm, accuracy } = computeResults(room.sentence, capped, elapsed)
    const progress = Math.round((capped.length / room.sentence.length) * 100)
    sendProgress(progress, wpm, accuracy)
  }, [room?.sentence, sendProgress])

  const handleRematch = useCallback(() => { sendRematch() }, [sendRematch])

  if (roomClosed) {
    return (
      <div className="shell">
        <Header />
        <main className="main">
          <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '4rem' }}>
            <p>Room was closed by the host.</p>
          </div>
        </main>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="shell">
        <Header />
        <main className="main">
          <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '4rem' }}>
            <p>Connecting…</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="shell">
      <Header />
      <main className="main top">
        <div className="container">

          {room.status === 'waiting' && (
            <div className="stack gap-32" style={{ maxWidth: 880 }}>
              <div className="row between center wrap gap-12">
                <div className="stack gap-6">
                  <span className="eyebrow">
                    <span className="dot" />lobby · room <strong>{code}</strong>
                  </span>
                  <h2 className="h2">Waiting for racers…</h2>
                </div>
                <div className="chip live">Lobby open</div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3 className="h3">Racers</h3>
                  <span className="label">{room.players.length} / 4</span>
                </div>
                <div className="card-body stack gap-10">
                  {room.players.map((p, i) => (
                    <div
                      key={p.userId}
                      className={'lb-row' + (p.userId === user?.id ? ' you' : '')}
                      style={{ gridTemplateColumns: '64px 1fr 120px' }}
                    >
                      <div className="medal">
                        {['🐰', '🐱', '🐶', '🦆'][i] || `#${i + 1}`}
                      </div>
                      <div className="who">
                        <div className="stack">
                          <div className="nm">
                            {p.name}
                            {p.userId === user?.id && (
                              <span className="dim" style={{ marginLeft: 8, fontSize: 12 }}>· you</span>
                            )}
                          </div>
                          <div className="sub">
                            {p.userId === room.hostId ? 'host' : p.isReady ? '✓ ready' : 'waiting…'}
                          </div>
                        </div>
                      </div>
                      <div className="val">
                        <div className="v" style={{
                          fontSize: 13,
                          color: p.isReady ? 'var(--success)' : 'var(--text-dim)',
                        }}>
                          {p.isReady ? '✓ ready' : '—'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="row gap-12 wrap">
                <button className="btn large" onClick={sendReady}>Ready</button>
                {isHost && (
                  <button
                    className="btn primary large"
                    onClick={startRace}
                    disabled={room.players.length < 2}
                  >
                    {room.players.length < 2 ? 'Waiting for racers…' : 'Start race →'}
                  </button>
                )}
                <button className="btn danger" onClick={leaveRoom}>Leave</button>
              </div>
            </div>
          )}

          {room.status === 'racing' && (
            <div className="stack gap-28" style={{ width: '100%' }}>
              <span className="eyebrow">
                <span className="dot" />race live · room <strong>{code}</strong>
              </span>

              <div className="card elevated">
                <div className="card-header">
                  <h3 className="h3">Live tracks</h3>
                </div>
                <div className="card-body stack gap-12">
                  {room.players.map((p, i) => (
                    <PlayerProgress
                      key={p.userId}
                      player={p}
                      isCurrentUser={p.userId === user?.id}
                      index={i}
                    />
                  ))}
                </div>
              </div>

              <TypingArea
                chars={buildChars(room.sentence, typed)}
                typed={typed}
                elapsedMs={elapsedMs}
                status="typing"
                onInput={handleInput}
              />
            </div>
          )}

          {room.status === 'finished' && (
            <Leaderboard
              leaderboard={room.leaderboard ?? []}
              isHost={isHost}
              onRematch={handleRematch}
              currentUserId={user?.id}
              roomCode={code}
            />
          )}

        </div>
      </main>
    </div>
  )
}
