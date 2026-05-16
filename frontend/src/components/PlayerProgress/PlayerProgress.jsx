import styles from './PlayerProgress.module.css'

export function PlayerProgress({ player, isCurrentUser }) {
  const isDnf = player.finishedAt === -1

  return (
    <div className={styles.row}>
      <img src={player.picture} alt={player.name} className={styles.avatar} />
      <span className={styles.name}>
        {player.name}{isCurrentUser ? ' (you)' : ''}
      </span>
      <div className={styles.track}>
        <div className={`${styles.bar} ${isDnf ? styles.dnfBar : ''}`} style={{ width: `${player.progress}%` }} />
      </div>
      <span className={styles.wpm}>{player.wpm} WPM</span>
      {isDnf && <span className={styles.dnf}>DNF</span>}
    </div>
  )
}
