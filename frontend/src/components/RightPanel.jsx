import { useEffect, useRef, useState } from "react"
import * as d3 from "d3"

// ============================================================
// Reusable Chart Component
// ============================================================
function LiveChart({ data, title, color, dotClass, yFormat }) {
  const svgRef = useRef()
  const W = 260, H = 130, pad = { top: 18, right: 15, bottom: 26, left: 42 }

  useEffect(() => {
    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    if (!data || data.length === 0) {
      svg.append("text").attr("x", W / 2).attr("y", H / 2)
        .attr("text-anchor", "middle").style("fill", "#64748b").style("font-size", "11px")
        .text("Waiting for data...")
      return
    }

    const iw = W - pad.left - pad.right
    const ih = H - pad.top - pad.bottom
    const g = svg.append("g").attr("transform", `translate(${pad.left},${pad.top})`)

    const x = d3.scaleLinear().domain([0, Math.max(data.length - 1, 1)]).range([0, iw])
    const yMax = d3.max(data) || 1
    const yMin = d3.min(data) || 0
    const y = d3.scaleLinear().domain([Math.min(0, yMin), yMax * 1.1 || 1]).range([ih, 0])

    // Grid
    g.selectAll(".grid").data(y.ticks(4)).enter().append("line")
      .attr("x1", 0).attr("x2", iw).attr("y1", d => y(d)).attr("y2", d => y(d))
      .attr("stroke", "rgba(255,255,255,0.04)")

    // Axes
    g.append("g").attr("transform", `translate(0,${ih})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format("d")))
      .selectAll("text").style("fill", "#64748b").style("font-size", "8px")
    g.selectAll(".domain, .tick line").attr("stroke", "rgba(255,255,255,0.08)")

    g.append("g").call(d3.axisLeft(y).ticks(4).tickFormat(d3.format(yFormat || ".3f")))
      .selectAll("text").style("fill", "#64748b").style("font-size", "8px")

    // Area gradient
    const grad = svg.append("defs").append("linearGradient")
      .attr("id", `ag-${dotClass}`).attr("x1", "0").attr("y1", "0").attr("x2", "0").attr("y2", "1")
    grad.append("stop").attr("offset", "0%").attr("stop-color", color).attr("stop-opacity", 0.3)
    grad.append("stop").attr("offset", "100%").attr("stop-color", color).attr("stop-opacity", 0)

    // Area
    g.append("path").datum(data)
      .attr("fill", `url(#ag-${dotClass})`)
      .attr("d", d3.area().x((_, i) => x(i)).y0(ih).y1(d => y(d)).curve(d3.curveMonotoneX))

    // Line
    g.append("path").datum(data)
      .attr("fill", "none").attr("stroke", color).attr("stroke-width", 2)
      .attr("d", d3.line().x((_, i) => x(i)).y(d => y(d)).curve(d3.curveMonotoneX))

    // Latest point glow
    if (data.length > 0) {
      const gf = svg.append("defs").append("filter").attr("id", `gl-${dotClass}`)
      gf.append("feGaussianBlur").attr("stdDeviation", "2").attr("result", "b")
      const m = gf.append("feMerge")
      m.append("feMergeNode").attr("in", "b")
      m.append("feMergeNode").attr("in", "SourceGraphic")

      g.append("circle")
        .attr("cx", x(data.length - 1)).attr("cy", y(data[data.length - 1]))
        .attr("r", 4).attr("fill", color).attr("filter", `url(#gl-${dotClass})`)
    }

    // Epoch label
    g.append("text").attr("x", iw / 2).attr("y", ih + 22)
      .attr("text-anchor", "middle").style("fill", "#64748b").style("font-size", "8px").text("Epoch")

  }, [data, color, dotClass, yFormat])

  return (
    <div className="chart-container">
      <div className="chart-title">
        <span className={`chart-dot ${dotClass}`}></span>
        {title}
        {data && data.length > 0 && (
          <span style={{
            marginLeft: "auto", fontFamily: "var(--font-mono)",
            fontSize: "0.8rem", color, fontWeight: 600,
          }}>
            {data[data.length - 1].toFixed(4)}
          </span>
        )}
      </div>
      <svg ref={svgRef} className="chart-svg" width={W} height={H} />
    </div>
  )
}

// ============================================================
// Weight Matrix Heatmap
// ============================================================
function WeightMatrixView({ weights, layerSizes, modelType }) {
  const [expanded, setExpanded] = useState(false)

  if (!weights) return null

  const matrixLabels = modelType === "lstm"
    ? ["W_forget", "W_input", "W_candidate", "W_output", "W_y"]
    : null

  return (
    <div className="weight-matrix-section">
      <button className="weight-matrix-toggle" onClick={() => setExpanded(!expanded)}>
        <span>Weight Matrices</span>
        <span>{expanded ? "▲" : "▼"}</span>
      </button>
      {expanded && (
        <div style={{ marginTop: "var(--space-md)" }}>
          {weights.map((matrix, layerIdx) => {
            if (!matrix || !Array.isArray(matrix)) return null
            const rows = matrix.length
            const cols = matrix[0]?.length || 0
            if (rows === 0 || cols === 0) return null
            const label = matrixLabels ? matrixLabels[layerIdx] : `Layer ${layerIdx + 1}`
            return (
              <div key={layerIdx} style={{ marginBottom: "var(--space-lg)" }}>
                <div style={{
                  fontSize: "0.7rem", color: "var(--text-tertiary)",
                  marginBottom: "var(--space-xs)", fontWeight: 600,
                }}>
                  {label} ({rows}×{cols})
                </div>
                <div className="weight-grid" style={{
                  gridTemplateColumns: `repeat(${Math.min(cols, 12)}, 1fr)`,
                }}>
                  {matrix.flat().slice(0, 144).map((w, i) => {
                    const absW = Math.min(Math.abs(w), 2)
                    const intensity = absW / 2
                    const bg = w >= 0
                      ? `rgba(59, 130, 246, ${intensity * 0.8 + 0.1})`
                      : `rgba(249, 115, 22, ${intensity * 0.8 + 0.1})`
                    return (
                      <div key={i} className="weight-cell" style={{ background: bg }}
                        title={w.toFixed(4)}>
                        {cols <= 6 && rows <= 8 ? w.toFixed(2) : ""}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ============================================================
// LSTM Gate Values Display
// ============================================================
function GateValuesDisplay({ gateValues }) {
  if (!gateValues) return null

  const gates = [
    { name: "Forget", key: "forget", color: "#ef4444" },
    { name: "Input", key: "input", color: "#3b82f6" },
    { name: "Candidate", key: "candidate", color: "#10b981" },
    { name: "Output", key: "output", color: "#f59e0b" },
  ]

  return (
    <div className="panel-section">
      <div className="section-title">
        <span className="section-icon">🚪</span>
        Gate Values
      </div>
      {gates.map((gate) => {
        const vals = gateValues[gate.key]?.[0]
        if (!vals) return null
        const avg = vals.reduce((a, b) => a + b, 0) / vals.length
        return (
          <div key={gate.key} style={{ marginBottom: "var(--space-sm)" }}>
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              marginBottom: "2px",
            }}>
              <span style={{ fontSize: "0.72rem", color: gate.color, fontWeight: 600 }}>
                {gate.name}
              </span>
              <span style={{
                fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: gate.color,
              }}>
                avg: {avg.toFixed(3)}
              </span>
            </div>
            <div style={{
              display: "flex", gap: "1px", height: "12px",
            }}>
              {vals.slice(0, 16).map((v, i) => (
                <div key={i} style={{
                  flex: 1, background: gate.color,
                  opacity: Math.max(0.1, Math.abs(v)),
                  borderRadius: "1px",
                }} title={v.toFixed(4)} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ============================================================
// Main RightPanel
// ============================================================
export default function RightPanel({
  lossHistory, accuracyHistory,
  epoch, stepCount, currentLoss, currentAccuracy,
  weights, layerSizes, prediction, target, currentInput,
  modelType, gateValues, hiddenHistory, cellHistory,
  energyHistory,
}) {
  return (
    <div className="right-panel">
      {/* Summary Cards */}
      <div className="panel-section">
        <div className="section-title">
          <span className="section-icon">📊</span>
          Training Metrics
        </div>
        <div className="info-cards-row">
          <div className="info-card">
            <div className="info-card-label">Epoch</div>
            <div className="info-card-value">{epoch}</div>
          </div>
          <div className="info-card">
            <div className="info-card-label">Steps</div>
            <div className="info-card-value" style={{ fontSize: "1rem" }}>
              {stepCount?.toLocaleString() || 0}
            </div>
          </div>
          <div className="info-card">
            <div className="info-card-label">Loss</div>
            <div className="info-card-value" style={{ color: "var(--accent-danger)", fontSize: "1rem" }}>
              {currentLoss !== null ? currentLoss.toFixed(4) : "—"}
            </div>
          </div>
          <div className="info-card">
            <div className="info-card-label">
              {modelType === "hopfield" ? "Match" : "Accuracy"}
            </div>
            <div className="info-card-value" style={{ color: "var(--accent-success)", fontSize: "1rem" }}>
              {currentAccuracy !== null ? (currentAccuracy * 100).toFixed(1) + "%" : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Loss Chart */}
      <LiveChart
        data={lossHistory}
        title={modelType === "hopfield" ? "Energy vs Epoch" : "Loss vs Epoch"}
        color="#ef4444"
        dotClass="loss"
        yFormat=".3f"
      />

      {/* Accuracy Chart */}
      <LiveChart
        data={accuracyHistory}
        title={modelType === "hopfield" ? "Pattern Match vs Epoch" : "Accuracy vs Epoch"}
        color="#10b981"
        dotClass="accuracy"
        yFormat=".2f"
      />

      {/* LSTM Gate Values */}
      {modelType === "lstm" && <GateValuesDisplay gateValues={gateValues} />}

      {/* Current Sample */}
      {prediction && target && modelType !== "hopfield" && (
        <div className="panel-section">
          <div className="section-title">
            <span className="section-icon">🎯</span>
            Current Sample
          </div>
          {currentInput && (
            <div className="live-sample">
              <div className="live-sample-title">Input</div>
              <div className="live-sample-values">
                {(currentInput[0] || []).map((v, i) => (
                  <span key={i} className="sample-val">{v.toFixed(3)}</span>
                ))}
              </div>
            </div>
          )}
          <div className="live-sample" style={{ marginTop: "var(--space-sm)" }}>
            <div className="live-sample-title">Prediction</div>
            <div className="live-sample-values">
              {(prediction[0] || []).map((v, i) => (
                <span key={i} className="sample-val" style={{ color: "var(--accent-info)" }}>
                  {v.toFixed(4)}
                </span>
              ))}
            </div>
          </div>
          <div className="live-sample" style={{ marginTop: "var(--space-sm)" }}>
            <div className="live-sample-title">Target</div>
            <div className="live-sample-values">
              {(target[0] || []).map((v, i) => (
                <span key={i} className="sample-val" style={{ color: "var(--weight-negative)" }}>
                  {v.toFixed(2)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Weight Matrices */}
      <WeightMatrixView weights={weights} layerSizes={layerSizes} modelType={modelType} />
    </div>
  )
}
