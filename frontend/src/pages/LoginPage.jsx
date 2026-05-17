export default function LoginPage() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="stack gap-20" style={{ alignItems: 'center', textAlign: 'center' }}>
        <div className="brand" style={{ fontSize: 22, cursor: 'default', pointerEvents: 'none' }}>
          <span className="brand-mark" style={{ width: 48, height: 48, fontSize: 24, borderRadius: 14 }}>
            <span className="mark-y">Y</span>
          </span>
          YuraType
        </div>
        <p className="lead" style={{ textAlign: 'center', maxWidth: '28ch' }}>
          type fast. race friends.
        </p>
        <button
          className="btn primary large"
          onClick={() => { window.location.href = `${import.meta.env.VITE_API_URL}/auth/google` }}
        >
          Login with Google
        </button>
      </div>
    </div>
  )
}
