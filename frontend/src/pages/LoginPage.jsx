export default function LoginPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '1rem' }}>
      <h1 style={{ fontFamily: 'ui-monospace, monospace', fontSize: '2rem', fontWeight: 700 }}>YuraType</h1>
      <p style={{ color: '#aaa' }}>type fast. race friends.</p>
      <button
        onClick={() => { window.location.href = `${import.meta.env.VITE_API_URL}/auth/google` }}
        style={{ padding: '0.75rem 1.5rem', background: '#ed9b85', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' }}
      >
        Login with Google
      </button>
    </div>
  )
}
