import { useAuth } from '../../context/AuthContext'
import styles from './Header.module.css'

export function Header() {
  const { user, logout } = useAuth()
  return (
    <header className={styles.header}>
      <div className={styles.logo}>Y</div>
      <span className={styles.name}>YuraType</span>
      {user ? (
        <div className={styles.user}>
          <img src={user.picture} alt={user.name} className={styles.avatar} />
          <span className={styles.userName}>{user.name}</span>
          <button onClick={logout} className={styles.logout}>Logout</button>
        </div>
      ) : (
        <span className={styles.tagline}>type fast. race friends.</span>
      )}
    </header>
  )
}
