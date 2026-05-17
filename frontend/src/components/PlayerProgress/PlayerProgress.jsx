const ANIMALS = ['🐰', '🐱', '🐶', '🦆', '🦌', '🐔', '🐦', '🐊']

export function PlayerProgress({ player, isCurrentUser, index }) {
  const animal = ANIMALS[index % ANIMALS.length]
  const isDnf = player.finishedAt === -1
  const isFinished = player.finishedAt > 0
  const laneClass = [
    'race-lane',
    isCurrentUser ? 'you' : '',
    (isDnf || isFinished) ? 'done' : '',
  ].filter(Boolean).join(' ')

  return (
    <div className={laneClass}>
      <div className="runner-info">
        <div className={'av' + (isCurrentUser ? ' you' : '')}>{animal}</div>
        <div className="stack">
          <div className="nm">
            {player.name}
            {isCurrentUser && (
              <span className="dim" style={{ marginLeft: 6, fontWeight: 500, fontSize: 12 }}>· you</span>
            )}
          </div>
          <div className="sub">
            {player.wpm} wpm
            {isDnf ? ' · DNF' : isFinished ? ' · ✓ finished' : ''}
          </div>
        </div>
      </div>

      <div className="track">
        <div className="track-line" />
        <div className="track-start" />
        <div className="track-finish">🏁</div>
        <div
          className={'runner' + (isFinished ? ' finished' : isDnf ? ' idle' : '')}
          style={{ left: `calc(24px + (100% - 60px) * ${player.progress} / 100)` }}
        >
          <div className="body">{animal}</div>
          <div className="shadow" />
        </div>
      </div>

      <div className="runner-wpm">
        {player.progress}%
        <div className="l">progress</div>
      </div>
    </div>
  )
}
