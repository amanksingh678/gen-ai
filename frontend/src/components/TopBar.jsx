export default function TopBar({
  isTraining,
  epoch,
  stepCount,
  currentLoss,
  currentAccuracy,
  animationSpeed,
  onSpeedChange,
  onStart,
  onStop,
  onStep,
  onEpochStep,
  onReset,
  status,
  modelReady,
  dataLoaded,
  passPhase,
  sampleIndex,
  totalSamples,
  modelType,
  canTrain,
}) {
  const modelLabel = {
    mlp: "MLP",
    perceptron: "Perceptron",
    hopfield: "Hopfield",
    lstm: "LSTM",
  }

  return (
    <div className="top-bar">
      {/* Left: Logo + Status */}
      <div className="top-bar-left">
        <div className="app-logo">
          <div className="logo-icon">🧠</div>
          <span>Neural Playground</span>
        </div>

        <div className={`status-badge ${status}`}>
          <span className="status-dot"></span>
          {status === "training" ? "Training" : status === "ready" ? "Ready" : "Idle"}
        </div>

        <div className="metric-pill" style={{ background: "rgba(99,102,241,0.15)", borderColor: "rgba(99,102,241,0.3)" }}>
          <span className="metric-value" style={{ color: "#a5b4fc", fontSize: "0.75rem" }}>
            {modelLabel[modelType] || modelType}
          </span>
        </div>

        {passPhase && (
          <div className={`pass-indicator ${passPhase}`}>
            {passPhase === "forward" ? "→ Forward" : "← Backward"}
          </div>
        )}
      </div>

      {/* Center: Controls + Metrics */}
      <div className="top-bar-center">
        <div className="training-controls">
          <button
            className="btn-control btn-reset"
            onClick={onReset}
            title="Reset"
          >
            ↺
          </button>

          {isTraining ? (
            <button
              className="btn-control btn-pause"
              onClick={onStop}
              title="Pause Training"
            >
              ❚❚
            </button>
          ) : (
            <button
              className="btn-control btn-play"
              onClick={onStart}
              disabled={!canTrain}
              title="Start Continuous Training"
              style={{ opacity: canTrain ? 1 : 0.4 }}
            >
              ▶
            </button>
          )}

          <button
            className="btn-control btn-step"
            onClick={onStep}
            disabled={!canTrain || isTraining}
            title="Single Sample Step"
            style={{ opacity: canTrain && !isTraining ? 1 : 0.4 }}
          >
            ▶|
          </button>

          <button
            className="btn-control btn-step"
            onClick={onEpochStep}
            disabled={!canTrain || isTraining}
            title="Train 1 Epoch"
            style={{ opacity: canTrain && !isTraining ? 1 : 0.4 }}
          >
            ▶▶
          </button>
        </div>

        <div className="metric-pill">
          <span className="metric-label">Epoch</span>
          <span className="metric-value">{String(epoch).padStart(3, "0")}</span>
        </div>

        <div className="metric-pill">
          <span className="metric-label">Step</span>
          <span className="metric-value">{stepCount.toLocaleString()}</span>
        </div>

        <div className="metric-pill">
          <span className="metric-label">Loss</span>
          <span className="metric-value">
            {currentLoss !== null ? currentLoss.toFixed(6) : "—"}
          </span>
        </div>

        <div className="metric-pill">
          <span className="metric-label">Acc</span>
          <span className="metric-value">
            {currentAccuracy !== null
              ? (currentAccuracy * 100).toFixed(1) + "%"
              : "—"}
          </span>
        </div>

        {totalSamples > 0 && modelType !== "hopfield" && (
          <div className="metric-pill">
            <span className="metric-label">Sample</span>
            <span className="metric-value">
              {sampleIndex}/{totalSamples}
            </span>
          </div>
        )}
      </div>

      {/* Right: Speed */}
      <div className="top-bar-right">
        <div className="speed-control">
          <span>Speed</span>
          <input
            type="range"
            min="10"
            max="1000"
            value={1010 - animationSpeed}
            onChange={(e) => onSpeedChange(1010 - parseInt(e.target.value))}
          />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem" }}>
            {animationSpeed}ms
          </span>
        </div>
      </div>
    </div>
  )
}
