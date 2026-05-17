import { useAuth } from '../../context/AuthContext'

export function Header() {
  const { user, logout } = useAuth()
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark"><span className="mark-y">Y</span></span>
        YuraType
      </div>
      <div className="topbar-actions">
        {user ? (
          <>
            <img
              src={user.picture}
              alt={user.name}
              className="av sm"
              style={{ borderRadius: '50%', objectFit: 'cover' }}
            />
            <span style={{ fontSize: 14, color: 'var(--text-dim)' }}>{user.name}</span>
            <button className="btn ghost small" onClick={logout}>Logout</button>
          </>
        ) : (
          <span style={{ fontSize: 13, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
            type fast. race friends.
          </span>
        )}
      </div>
    </header>
  )
}
