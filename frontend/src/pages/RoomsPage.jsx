import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './RoomsPage.module.css'

const API_URL = import.meta.env.VITE_API_URL

export default function RoomsPage() {
  const navigate = useNavigate()
  const [joinCode, setJoinCode] = useState('')
  const [error, setError] = useState('')

  async function handleCreate() {
    setError('')
    try {
      const res = await fetch(`${API_URL}/rooms`, { method: 'POST', credentials: 'include' })
      if (!res.ok) throw new Error('Failed to create room')
      const { code } = await res.json()
      navigate(`/rooms/${code}`)
    } catch (e) {
      setError(e.message)
    }
  }

  function handleJoin(e) {
    e.preventDefault()
    const code = joinCode.trim().toUpperCase()
    if (code.length !== 6) { setError('Room code must be 6 characters'); return }
    navigate(`/rooms/${code}`)
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Multiplayer</h1>
      <button className={styles.createBtn} onClick={handleCreate}>Create Room</button>
      <p className={styles.divider}>or</p>
      <form className={styles.joinForm} onSubmit={handleJoin}>
        <input
          className={styles.input}
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
          placeholder="Room code"
          maxLength={6}
        />
        <button className={styles.joinBtn} type="submit">Join</button>
      </form>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}
