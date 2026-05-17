export function Results({ results, onReset }) {
  return (
    <div className="stack gap-32 fade-in">
      <span className="eyebrow"><span className="dot" />test complete</span>

      <div className="card elevated">
        <div className="card-body spacious stack gap-32">
          <div className="row gap-48 wrap" style={{ alignItems: 'flex-end' }}>
            <div className="metric">
              <div className="l">WPM</div>
              <div className="v big accent-v">{results.wpm}</div>
            </div>
            <div className="metric-row">
              <div className="metric">
                <div className="l">ACC</div>
                <div className="v">{results.accuracy}%</div>
              </div>
              <div className="metric">
                <div className="l">TIME</div>
                <div className="v">{results.timeSeconds}s</div>
              </div>
              <div className="metric">
                <div className="l">CPM</div>
                <div className="v">{results.cpm}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row gap-12 wrap">
        <button className="btn primary large" onClick={onReset}>Try again →</button>
      </div>
    </div>
  )
}
