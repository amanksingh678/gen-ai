import { useRef, useCallback, useState } from "react"

export default function LeftPanel({
  config,
  setConfig,
  onInitModel,
  onCSVUpload,
  dataColumns,
  dataSample,
  inputColumns,
  setInputColumns,
  outputColumns,
  setOutputColumns,
  onConfirmData,
  dataLoaded,
  modelReady,
  onStorePattern,
}) {
  const fileRef = useRef()
  const [hopfieldPattern, setHopfieldPattern] = useState([])

  const updateConfig = useCallback((key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }))
  }, [setConfig])

  const addHiddenLayer = useCallback(() => {
    setConfig((prev) => {
      const newHidden = [...prev.hiddenLayers, 4]
      const newActs = [...prev.activations]
      newActs.splice(newActs.length - 1, 0, "relu")
      return { ...prev, hiddenLayers: newHidden, activations: newActs }
    })
  }, [setConfig])

  const removeHiddenLayer = useCallback((index) => {
    setConfig((prev) => {
      if (prev.hiddenLayers.length <= 1) return prev
      const newHidden = prev.hiddenLayers.filter((_, i) => i !== index)
      const newActs = prev.activations.filter((_, i) => i !== index)
      return { ...prev, hiddenLayers: newHidden, activations: newActs }
    })
  }, [setConfig])

  const updateNeurons = useCallback((index, delta) => {
    setConfig((prev) => {
      const newHidden = [...prev.hiddenLayers]
      newHidden[index] = Math.max(1, Math.min(16, newHidden[index] + delta))
      return { ...prev, hiddenLayers: newHidden }
    })
  }, [setConfig])

  const updateActivation = useCallback((index, value) => {
    setConfig((prev) => {
      const newActs = [...prev.activations]
      newActs[index] = value
      return { ...prev, activations: newActs }
    })
  }, [setConfig])

  const toggleColumn = useCallback((colIndex, type) => {
    if (type === "input") {
      setInputColumns((prev) => {
        if (prev.includes(colIndex)) return prev.filter((i) => i !== colIndex)
        setOutputColumns((oc) => oc.filter((i) => i !== colIndex))
        return [...prev, colIndex]
      })
    } else {
      setOutputColumns((prev) => {
        if (prev.includes(colIndex)) return prev.filter((i) => i !== colIndex)
        setInputColumns((ic) => ic.filter((i) => i !== colIndex))
        return [...prev, colIndex]
      })
    }
  }, [setInputColumns, setOutputColumns])

  const handleFileChange = useCallback(async (e) => {
    const file = e.target.files[0]
    if (!file) return
    await onCSVUpload(file)
  }, [onCSVUpload])

  // Hopfield pattern grid toggle
  const toggleHopfieldCell = useCallback((idx) => {
    setHopfieldPattern((prev) => {
      const next = [...prev]
      next[idx] = next[idx] === 1 ? 0 : 1
      return next
    })
  }, [])

  const initHopfieldPattern = useCallback(() => {
    const size = config.hopfieldSize || 16
    setHopfieldPattern(new Array(size).fill(0))
  }, [config.hopfieldSize])

  const totalLayers = config.hiddenLayers.length + 1
  const isHopfield = config.modelType === "hopfield"
  const isLSTM = config.modelType === "lstm"
  const isPerceptron = config.modelType === "perceptron"
  const isMLP = config.modelType === "mlp"

  return (
    <div className="left-panel">
      {/* Model Type Selector */}
      <div className="panel-section">
        <div className="section-title">
          <span className="section-icon">🤖</span>
          Model Type
        </div>
        <div className="form-group">
          <select
            className="form-select"
            value={config.modelType}
            onChange={(e) => updateConfig("modelType", e.target.value)}
            id="model-type-selector"
          >
            <option value="mlp">MLP (Multi-Layer Perceptron)</option>
            <option value="perceptron">Perceptron (Single Layer)</option>
            <option value="hopfield">Hopfield Network</option>
            <option value="lstm">LSTM (Simplified)</option>
          </select>
        </div>
      </div>

      {/* Data Upload Section (not for Hopfield) */}
      {!isHopfield && (
        <div className="panel-section">
          <div className="section-title">
            <span className="section-icon">📁</span>
            Data
          </div>

          {dataColumns.length === 0 ? (
            <div className="upload-area" onClick={() => fileRef.current?.click()}>
              <div className="upload-icon">⬆</div>
              <div className="upload-text">Upload CSV</div>
              <div className="upload-subtext">Any format, auto-detect columns</div>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-sm)" }}>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                  {dataColumns.length} columns detected
                </span>
                <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}>
                  Change
                </button>
              </div>

              <div style={{ marginBottom: "var(--space-sm)" }}>
                <div className="form-label">Input Features</div>
                <div className="column-selector">
                  {dataColumns.map((col, i) => (
                    <span
                      key={`in-${i}`}
                      className={`col-chip ${inputColumns.includes(i) ? "selected-input" : ""}`}
                      onClick={() => toggleColumn(i, "input")}
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: "var(--space-sm)" }}>
                <div className="form-label">Target Column</div>
                <div className="column-selector">
                  {dataColumns.map((col, i) => (
                    <span
                      key={`out-${i}`}
                      className={`col-chip ${outputColumns.includes(i) ? "selected-output" : ""}`}
                      onClick={() => toggleColumn(i, "output")}
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>

              {dataSample.length > 0 && (
                <div style={{ overflowX: "auto", maxHeight: "100px" }}>
                  <table className="data-preview-table">
                    <thead>
                      <tr>
                        {dataColumns.map((col, i) => (
                          <th key={i}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dataSample.slice(0, 3).map((row, ri) => (
                        <tr key={ri}>
                          {row.map((val, ci) => (
                            <td key={ci}>{typeof val === "number" ? val.toFixed(2) : val}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <button
                className="btn btn-primary btn-full"
                style={{ marginTop: "var(--space-md)" }}
                onClick={onConfirmData}
                disabled={inputColumns.length === 0 || outputColumns.length === 0}
              >
                Load Data & Init Model
              </button>
            </>
          )}

          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="hidden-input"
            onChange={handleFileChange}
          />
        </div>
      )}

      {/* Hopfield Pattern Editor */}
      {isHopfield && (
        <div className="panel-section">
          <div className="section-title">
            <span className="section-icon">🔲</span>
            Pattern Editor
          </div>
          <div className="form-group">
            <div className="form-label">Grid Size (N²)</div>
            <input
              type="number"
              className="form-input"
              value={config.hopfieldSize}
              min={4}
              max={64}
              onChange={(e) => updateConfig("hopfieldSize", parseInt(e.target.value) || 16)}
            />
          </div>
          {hopfieldPattern.length === 0 ? (
            <button className="btn btn-ghost btn-full" onClick={initHopfieldPattern}>
              Create Pattern Grid
            </button>
          ) : (
            <>
              <div style={{
                display: "grid",
                gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(hopfieldPattern.length))}, 1fr)`,
                gap: "2px",
                marginBottom: "var(--space-md)",
              }}>
                {hopfieldPattern.map((v, i) => (
                  <div
                    key={i}
                    onClick={() => toggleHopfieldCell(i)}
                    style={{
                      aspectRatio: "1",
                      background: v === 1 ? "#6366f1" : "var(--bg-glass)",
                      border: "1px solid var(--border-medium)",
                      borderRadius: "2px",
                      cursor: "pointer",
                      transition: "background 0.15s",
                    }}
                  />
                ))}
              </div>
              <div style={{ display: "flex", gap: "var(--space-sm)" }}>
                <button
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => onStorePattern(hopfieldPattern)}
                >
                  Store Pattern
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    const size = config.hopfieldSize || 16
                    const random = Array.from({ length: size }, () => Math.random() > 0.5 ? 1 : 0)
                    setHopfieldPattern(random)
                  }}
                >
                  Random
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setHopfieldPattern(new Array(config.hopfieldSize || 16).fill(0))}
                >
                  Clear
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Architecture Section (MLP-specific) */}
      {isMLP && (
        <div className="panel-section">
          <div className="section-title">
            <span className="section-icon">🏗</span>
            Architecture
          </div>

          <div className="form-group">
            <div className="form-label">Input Neurons</div>
            <input
              type="number"
              className="form-input"
              value={config.inputSize}
              min={1}
              max={32}
              onChange={(e) => updateConfig("inputSize", parseInt(e.target.value) || 1)}
            />
          </div>

          <div className="form-group">
            <div className="form-label">
              Hidden Layers
              <span style={{ float: "right", color: "var(--text-tertiary)", fontSize: "0.7rem" }}>
                {config.hiddenLayers.length} layers
              </span>
            </div>
            <div className="layer-chips">
              {config.hiddenLayers.map((neurons, i) => (
                <div className="layer-chip" key={i}>
                  <div className="neuron-control">
                    <button className="neuron-btn" onClick={() => updateNeurons(i, -1)}>−</button>
                    <span style={{ minWidth: "16px", textAlign: "center" }}>{neurons}</span>
                    <button className="neuron-btn" onClick={() => updateNeurons(i, 1)}>+</button>
                  </div>
                  <span className="chip-remove" onClick={() => removeHiddenLayer(i)}>×</span>
                </div>
              ))}
              <button className="btn-add-layer" onClick={addHiddenLayer} title="Add layer">+</button>
            </div>
          </div>

          <div className="form-group">
            <div className="form-label">Output Neurons</div>
            <input
              type="number"
              className="form-input"
              value={config.outputSize}
              min={1}
              max={16}
              onChange={(e) => updateConfig("outputSize", parseInt(e.target.value) || 1)}
            />
          </div>
        </div>
      )}

      {/* Perceptron Architecture */}
      {isPerceptron && (
        <div className="panel-section">
          <div className="section-title">
            <span className="section-icon">🏗</span>
            Architecture
          </div>
          <div className="form-group">
            <div className="form-label">Input Features</div>
            <input
              type="number"
              className="form-input"
              value={config.inputSize}
              min={1}
              max={32}
              onChange={(e) => updateConfig("inputSize", parseInt(e.target.value) || 1)}
            />
          </div>
          <div className="form-group">
            <div className="form-label">Output Neurons</div>
            <input
              type="number"
              className="form-input"
              value={config.outputSize}
              min={1}
              max={8}
              onChange={(e) => updateConfig("outputSize", parseInt(e.target.value) || 1)}
            />
          </div>
          <div style={{ fontSize: "0.7rem", color: "var(--text-tertiary)", marginTop: "var(--space-sm)" }}>
            Single-layer, sigmoid activation. Decision boundary shown for 2D input.
          </div>
        </div>
      )}

      {/* LSTM Architecture */}
      {isLSTM && (
        <div className="panel-section">
          <div className="section-title">
            <span className="section-icon">🏗</span>
            Architecture
          </div>
          <div className="form-group">
            <div className="form-label">Input Size</div>
            <input
              type="number"
              className="form-input"
              value={config.inputSize}
              min={1}
              max={32}
              onChange={(e) => updateConfig("inputSize", parseInt(e.target.value) || 1)}
            />
          </div>
          <div className="form-group">
            <div className="form-label">Hidden Size</div>
            <input
              type="number"
              className="form-input"
              value={config.hiddenSize}
              min={2}
              max={32}
              onChange={(e) => updateConfig("hiddenSize", parseInt(e.target.value) || 8)}
            />
          </div>
          <div className="form-group">
            <div className="form-label">Output Size</div>
            <input
              type="number"
              className="form-input"
              value={config.outputSize}
              min={1}
              max={8}
              onChange={(e) => updateConfig("outputSize", parseInt(e.target.value) || 1)}
            />
          </div>
          <div style={{ fontSize: "0.7rem", color: "var(--text-tertiary)", marginTop: "var(--space-sm)" }}>
            Simplified LSTM with forget, input, candidate & output gates.
          </div>
        </div>
      )}

      {/* Activation Functions (MLP only) */}
      {isMLP && (
        <div className="panel-section">
          <div className="section-title">
            <span className="section-icon">⚡</span>
            Activations
          </div>
          {config.hiddenLayers.map((_, i) => (
            <div className="activation-row" key={i}>
              <span className="layer-name">H{i + 1}</span>
              <select
                value={config.activations[i] || "relu"}
                onChange={(e) => updateActivation(i, e.target.value)}
              >
                <option value="relu">ReLU</option>
                <option value="sigmoid">Sigmoid</option>
                <option value="tanh">Tanh</option>
                <option value="linear">Linear</option>
              </select>
            </div>
          ))}
          <div className="activation-row">
            <span className="layer-name">Output</span>
            <select
              value={config.activations[totalLayers - 1] || "sigmoid"}
              onChange={(e) => updateActivation(totalLayers - 1, e.target.value)}
            >
              <option value="sigmoid">Sigmoid</option>
              <option value="relu">ReLU</option>
              <option value="tanh">Tanh</option>
              <option value="linear">Linear</option>
            </select>
          </div>
        </div>
      )}

      {/* Hyperparameters */}
      <div className="panel-section">
        <div className="section-title">
          <span className="section-icon">⚙</span>
          Hyperparameters
        </div>

        <div className="slider-group">
          <div className="slider-header">
            <span className="form-label">Learning Rate</span>
            <span className="slider-value">{config.learningRate}</span>
          </div>
          <input
            type="range"
            min="0.001"
            max="1"
            step="0.001"
            value={config.learningRate}
            onChange={(e) => updateConfig("learningRate", parseFloat(e.target.value))}
          />
        </div>

        {(isMLP || isPerceptron) && (
          <div className="form-group">
            <div className="form-label">Weight Initialization</div>
            <select
              className="form-select"
              value={config.weightInit}
              onChange={(e) => updateConfig("weightInit", e.target.value)}
            >
              <option value="random">Random (σ=0.5)</option>
              <option value="xavier">Xavier</option>
              <option value="he">He</option>
            </select>
          </div>
        )}
      </div>

      {/* Initialize Button */}
      <div className="panel-section">
        <button
          className="btn btn-primary btn-full"
          onClick={() => onInitModel()}
          id="init-model-btn"
        >
          {modelReady ? "Re-Initialize Model" : "Initialize Model"}
        </button>
      </div>
    </div>
  )
}
