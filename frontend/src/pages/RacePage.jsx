import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { useRoom } from '../hooks/useRoom'
import { useAuth } from '../context/AuthContext'
import { TypingArea } from '../components/TypingArea/TypingArea'
import { PlayerProgress } from '../components/PlayerProgress/PlayerProgress'
import { Leaderboard } from '../components/Leaderboard/Leaderboard'
import { buildChars, computeResults } from '../utils/calculations'
import styles from './RacePage.module.css'

export default function RacePage() {
  const { code } = useParams()
  const { user } = useAuth()
  const { room, roomClosed, isHost, sendReady, startRace, sendRematch, sendProgress, leaveRoom } = useRoom(code)

  // Typing state for the race
  const [typed, setTyped] = useState('')
  const [elapsedMs, setElapsedMs] = useState(0)
  const raceStartRef = useRef(null)
  const rafRef = useRef(null)

  // Start the timer when race begins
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

  // Reset typing when rematch resets room to waiting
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

  const handleRematch = useCallback(() => {
    sendRematch()
  }, [sendRematch])

  if (roomClosed) {
    return <div className={styles.closed}><p>Room was closed by the host.</p></div>
  }

  if (!room) {
    return <div className={styles.closed}><p>Connecting…</p></div>
  }

  return (
    <div className={styles.page}>
      <p className={styles.code}>Room: <span className={styles.codeValue}>{code}</span></p>

      {room.status === 'waiting' && (
        <div className={styles.lobby}>
          <h2 className={styles.lobbyTitle}>Lobby</h2>
          <ul className={styles.playerList}>
            {room.players.map((p) => (
              <li key={p.userId} className={styles.playerRow}>
                <img src={p.picture} alt={p.name} className={styles.avatar} />
                <span>{p.name}</span>
                {p.isReady
                  ? <span className={styles.readyBadge}>Ready</span>
                  : <span className={styles.waitingBadge}>Not ready</span>}
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <button className={styles.btn} onClick={sendReady}>Ready</button>
            {isHost && (
              <button className={styles.btn} onClick={startRace} disabled={room.players.length < 2}>
                Start Race
              </button>
            )}
          </div>
        </div>
      )}

      {room.status === 'racing' && (
        <div className={styles.race}>
          <div className={styles.progressList}>
            {room.players.map((p) => (
              <PlayerProgress
                key={p.userId}
                player={p}
                isCurrentUser={p.userId === user?.id}
              />
            ))}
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
        />
      )}
    </div>
  )
}
