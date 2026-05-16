import styles from './Results.module.css'

function StatCard({ label, value }) {
  return (
    <div className={styles.card}>
      <div className={styles.value}>{value}</div>
      <div className={styles.label}>{label}</div>
    </div>
  )
}

export function Results({ results, onReset }) {
  return (
    <div className={styles.container}>
      <div className={styles.cards}>
        <StatCard label="WPM" value={results.wpm} />
        <StatCard label="CPM" value={results.cpm} />
        <StatCard label="ACC" value={`${results.accuracy}%`} />
        <StatCard label="TIME" value={`${results.timeSeconds}s`} />
      </div>
      <button className={styles.resetButton} onClick={onReset}>
        Try again
      </button>
    </div>
  )
}
