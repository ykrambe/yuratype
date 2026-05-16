import styles from './Header.module.css'

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>Y</div>
      <span className={styles.name}>YuraType</span>
      <span className={styles.tagline}>type fast. race friends.</span>
    </header>
  )
}
