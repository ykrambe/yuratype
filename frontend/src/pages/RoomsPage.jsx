import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../components/Header/Header'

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
    <div className="shell">
      <Header />
      <main className="main top">
        <div className="container">
          <div className="stack gap-32" style={{ maxWidth: 640, margin: '0 auto' }}>
            <div className="stack gap-6">
              <span className="eyebrow"><span className="dot" />multiplayer</span>
              <h2 className="h2">Race with friends.</h2>
            </div>

            <div className="card elevated">
              <div className="card-header">
                <h3 className="h3">Create a room</h3>
              </div>
              <div className="card-body stack gap-16">
                <p className="dim" style={{ fontSize: 14 }}>
                  Start a new room and share the code with friends.
                </p>
                <div>
                  <button className="btn primary large" onClick={handleCreate}>
                    Create Room →
                  </button>
                </div>
              </div>
            </div>

            <div className="div-label">or join an existing room</div>

            <div className="card elevated">
              <div className="card-header">
                <h3 className="h3">Join a room</h3>
              </div>
              <div className="card-body stack gap-16">
                <form onSubmit={handleJoin} className="stack gap-12">
                  <input
                    className="input code"
                    placeholder="XXXXXX"
                    value={joinCode}
                    onChange={(e) => { setJoinCode(e.target.value.toUpperCase()); setError('') }}
                    maxLength={6}
                  />
                  {error && (
                    <div style={{ color: 'var(--error)', fontSize: 13 }}>{error}</div>
                  )}
                  <div>
                    <button type="submit" className="btn primary large">Connect →</button>
                  </div>
                </form>
              </div>
            </div>
            <button className="btn ghost" onClick={() => navigate('/')}>← Back to home</button>
          </div>
        </div>
      </main>
    </div>
  )
}
