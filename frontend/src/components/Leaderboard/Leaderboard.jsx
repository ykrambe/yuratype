import styles from './Leaderboard.module.css'

function formatTime(ms) {
  if (ms === null) return '—'
  return (ms / 1000).toFixed(1) + 's'
}

export function Leaderboard({ leaderboard, isHost, onRematch }) {
  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Results</h2>
      <ol className={styles.list}>
        {leaderboard.map((player, i) => (
          <li key={player.userId} className={styles.item}>
            <span className={styles.rank}>#{i + 1}</span>
            <img src={player.picture} alt={player.name} className={styles.avatar} />
            <span className={styles.name}>{player.name}</span>
            <span className={styles.wpm}>{player.wpm} WPM</span>
            <span className={styles.accuracy}>{player.accuracy}%</span>
            <span className={styles.time}>
              {player.finishedAt === -1 ? 'DNF' : formatTime(player.finishTimeMs)}
            </span>
          </li>
        ))}
      </ol>
      {isHost && (
        <button className={styles.rematchBtn} onClick={onRematch}>
          Play Again
        </button>
      )}
    </div>
  )
}
