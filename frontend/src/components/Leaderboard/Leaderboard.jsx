function formatTime(ms) {
  if (ms === null || ms === undefined) return '—'
  return (ms / 1000).toFixed(1) + 's'
}

function medal(i) {
  return i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`
}

export function Leaderboard({ leaderboard, isHost, onRematch, currentUserId, roomCode }) {
  const winner = leaderboard[0]
  return (
    <div className="stack gap-32 fade-in" style={{ width: '100%' }}>
      <div className="row between center wrap gap-16">
        <div className="stack gap-6">
          {roomCode && (
            <span className="eyebrow">
              <span className="dot" />race results · room <strong>{roomCode}</strong>
            </span>
          )}
          <h2 className="h2">
            {winner ? `${winner.name} takes the win!` : 'Race complete!'}
          </h2>
        </div>
        <div className="chip success">final standings</div>
      </div>

      <div className="card elevated">
        <div className="card-body" style={{ paddingTop: 14 }}>
          <div className="lb-list">
            {leaderboard.map((p, i) => {
              const isYou = p.userId === currentUserId
              const rowClass = [
                'lb-row float-in',
                i === 0 ? 'first' : '',
                isYou ? 'you' : '',
              ].filter(Boolean).join(' ')
              const timeBehind = i > 0 && leaderboard[0].finishTimeMs && p.finishTimeMs
                ? `+${((p.finishTimeMs - leaderboard[0].finishTimeMs) / 1000).toFixed(1)}s`
                : null

              return (
                <div
                  key={p.userId}
                  className={rowClass}
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <div className="pos tnum">{medal(i)}</div>
                  <div className="who">
                    <div className="stack">
                      <div className="nm">
                        {p.name}
                        {isYou && (
                          <span className="dim" style={{ marginLeft: 6, fontSize: 12, fontFamily: 'var(--font-mono)' }}>
                            · you
                          </span>
                        )}
                      </div>
                      <div className="sub">
                        {p.finishedAt === -1
                          ? 'DNF'
                          : i === 0
                          ? '⭐ winner'
                          : timeBehind || ''}
                      </div>
                    </div>
                  </div>
                  <div className="val">
                    <div className="v tnum">{p.wpm}</div>
                    <div className="l">wpm</div>
                  </div>
                  <div className="val">
                    <div className="v tnum">{p.accuracy}%</div>
                    <div className="l">accuracy</div>
                  </div>
                  <div className="val">
                    <div className="v tnum">
                      {p.finishedAt === -1 ? 'DNF' : formatTime(p.finishTimeMs)}
                    </div>
                    <div className="l">time</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="row gap-12 wrap">
        {isHost && (
          <button className="btn primary large" onClick={onRematch}>Play Again →</button>
        )}
      </div>
    </div>
  )
}
