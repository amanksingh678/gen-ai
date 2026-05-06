import { useState, useRef, useCallback } from "react"
import TopBar from "./components/TopBar"
import LeftPanel from "./components/LeftPanel"
import CenterPanel from "./components/CenterPanel"
import RightPanel from "./components/RightPanel"

// Use same-origin API calls in production (Railway doesn't run the backend on port 8001).
const API = ""

// ── Built-in sample datasets ─────────────────────────────────
function generateXOR(n = 200) {
  const rows = []
  for (let i = 0; i < n; i++) {
    const x1 = Math.random(), x2 = Math.random()
    rows.push([x1, x2, (x1 > 0.5) !== (x2 > 0.5) ? 1 : 0])
  }
  return { data: rows, columns: ["x1", "x2", "label"], inputCols: [0, 1], outputCols: [2] }
}
function generateCircles(n = 200) {
  const rows = []
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * 2 * Math.PI
    const r = Math.random() > 0.5 ? 0.7 + Math.random() * 0.3 : Math.random() * 0.35
    const label = r < 0.4 ? 1 : 0
    rows.push([
      Math.max(0.01, Math.min(0.99, 0.5 + r * Math.cos(angle) * 0.9)),
      Math.max(0.01, Math.min(0.99, 0.5 + r * Math.sin(angle) * 0.9)),
      label,
    ])
  }
  return { data: rows, columns: ["x1", "x2", "label"], inputCols: [0, 1], outputCols: [2] }
}
function generateLinear(n = 200) {
  const rows = []
  for (let i = 0; i < n; i++) {
    const x1 = Math.random(), x2 = Math.random()
    rows.push([x1, x2, x1 + x2 > 1.0 ? 1 : 0])
  }
  return { data: rows, columns: ["x1", "x2", "label"], inputCols: [0, 1], outputCols: [2] }
}
function generateSpiral(n = 200) {
  const rows = []
  for (let i = 0; i < n / 2; i++) {
    const t = (i / (n / 2)) * 4 * Math.PI
    const r = t / (4 * Math.PI)
    rows.push([
      Math.max(0.01, Math.min(0.99, 0.5 + r * Math.cos(t) * 0.45)),
      Math.max(0.01, Math.min(0.99, 0.5 + r * Math.sin(t) * 0.45)),
      0,
    ])
    rows.push([
      Math.max(0.01, Math.min(0.99, 0.5 + r * Math.cos(t + Math.PI) * 0.45)),
      Math.max(0.01, Math.min(0.99, 0.5 + r * Math.sin(t + Math.PI) * 0.45)),
      1,
    ])
  }
  return { data: rows, columns: ["x1", "x2", "label"], inputCols: [0, 1], outputCols: [2] }
}
const SAMPLE_DATASETS = {
  xor: generateXOR,
  circles: generateCircles,
  linear: generateLinear,
  spiral: generateSpiral,
}

const DEFAULT_CONFIG = {
  modelType: "mlp",
  inputSize: 2,
  hiddenLayers: [4, 3],
  outputSize: 1,
  learningRate: 0.1,
  activations: ["relu", "relu", "sigmoid"],
  weightInit: "random",
  hopfieldSize: 16,
  hiddenSize: 8,
}

export default function App() {
  // ── Config ────────────────────────────────────────────────
  const [config, setConfig] = useState(DEFAULT_CONFIG)

  // ── Training state ────────────────────────────────────────
  const [isTraining, setIsTraining] = useState(false)
  const [epoch, setEpoch] = useState(0)
  const [stepCount, setStepCount] = useState(0)
  const [currentLoss, setCurrentLoss] = useState(null)
  const [currentAccuracy, setCurrentAccuracy] = useState(null)
  const [sampleIndex, setSampleIndex] = useState(0)
  const [totalSamples, setTotalSamples] = useState(0)

  // ── Model state (persistent across steps) ────────────────
  const [weights, setWeights] = useState(null)
  const [biases, setBiases] = useState(null)
  const [activations, setActivations] = useState(null)
  const [gradients, setGradients] = useState(null)
  const [layerSizes, setLayerSizes] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [target, setTarget] = useState(null)
  const [currentInput, setCurrentInput] = useState(null)

  // ── Metrics ───────────────────────────────────────────────
  const [lossHistory, setLossHistory] = useState([])
  const [accuracyHistory, setAccuracyHistory] = useState([])

  // ── Model-specific state ──────────────────────────────────
  const [decisionBoundary, setDecisionBoundary] = useState(null)
  const [hopfieldGrid, setHopfieldGrid] = useState(null)
  const [energyHistory, setEnergyHistory] = useState([])
  const [gateValues, setGateValues] = useState(null)
  const [hiddenHistory, setHiddenHistory] = useState([])
  const [cellHistory, setCellHistory] = useState([])

  // ── Data ──────────────────────────────────────────────────
  const [dataLoaded, setDataLoaded] = useState(false)
  const [dataColumns, setDataColumns] = useState([])
  const [dataSample, setDataSample] = useState([])
  const [allData, setAllData] = useState([])
  const [inputColumns, setInputColumns] = useState([])
  const [outputColumns, setOutputColumns] = useState([])
  const [activeDataset, setActiveDataset] = useState(null)

  // ── UI ────────────────────────────────────────────────────
  const [modelReady, setModelReady] = useState(false)
  const [animationSpeed, setAnimationSpeed] = useState(200)
  const [passPhase, setPassPhase] = useState(null)
  const [status, setStatus] = useState("idle")
  const [errorMsg, setErrorMsg] = useState(null)

  const runningRef = useRef(false)
  const speedRef = useRef(200)
  speedRef.current = animationSpeed

  // ── Helpers ───────────────────────────────────────────────
  const updateFromResponse = useCallback((data) => {
    if (!data || data.error) return false
    setErrorMsg(null)
    if (data.weights !== undefined) setWeights(data.weights)
    if (data.biases !== undefined) setBiases(data.biases)
    if (data.activations !== undefined) setActivations(data.activations)
    if (data.gradients !== undefined) setGradients(data.gradients)
    if (data.layer_sizes !== undefined) setLayerSizes(data.layer_sizes)
    if (data.loss !== undefined) setCurrentLoss(data.loss)
    if (data.accuracy !== undefined) setCurrentAccuracy(data.accuracy)
    if (data.epoch !== undefined) setEpoch(data.epoch)
    if (data.step !== undefined) setStepCount(data.step)
    if (data.sample_index !== undefined) setSampleIndex(data.sample_index)
    if (data.total_samples !== undefined) setTotalSamples(data.total_samples)
    if (data.prediction !== undefined) setPrediction(data.prediction)
    if (data.target !== undefined) setTarget(data.target)
    if (data.input !== undefined) setCurrentInput(data.input)
    if (data.loss_history !== undefined) setLossHistory(data.loss_history)
    if (data.accuracy_history !== undefined) setAccuracyHistory(data.accuracy_history)
    if (data.decision_boundary !== undefined) setDecisionBoundary(data.decision_boundary)
    if (data.state_grid !== undefined) setHopfieldGrid(data.state_grid)
    if (data.energy_history !== undefined) setEnergyHistory(data.energy_history)
    if (data.gate_values !== undefined) setGateValues(data.gate_values)
    if (data.hidden_history !== undefined) setHiddenHistory(data.hidden_history)
    if (data.cell_history !== undefined) setCellHistory(data.cell_history)
    return true
  }, [])

  // ── Init model ────────────────────────────────────────────
  // hasData=true bypasses stale dataLoaded state (React async race fix)
  const initModel = useCallback(async (cfg, hasData = false) => {
    const c = cfg || config
    setErrorMsg(null)
    try {
      const res = await fetch(`${API}/init`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model_type: c.modelType,
          input_size: c.inputSize,
          hidden_layers: c.hiddenLayers,
          output_size: c.outputSize,
          learning_rate: c.learningRate,
          activations: c.activations,
          weight_init: c.weightInit,
          hopfield_size: c.hopfieldSize,
          hidden_size: c.hiddenSize,
        }),
      })
      const data = await res.json()
      if (!data || data.error) { setErrorMsg(data?.error || "Init failed"); return }
      setWeights(data.weights)
      setLayerSizes(data.layer_sizes)
      setBiases(null); setActivations(null); setGradients(null)
      setModelReady(true)
      setEpoch(0); setStepCount(0)
      setCurrentLoss(null); setCurrentAccuracy(null)
      setLossHistory([]); setAccuracyHistory([])
      setPassPhase(null)
      setDecisionBoundary(null); setHopfieldGrid(null)
      setEnergyHistory([]); setGateValues(null)
      setHiddenHistory([]); setCellHistory([])
      setStatus(hasData || dataLoaded || c.modelType === "hopfield" ? "ready" : "idle")
      return data
    } catch {
      setErrorMsg("Backend not reachable — is uvicorn running on port 8001?")
      setStatus("idle")
    }
  }, [config, dataLoaded])

  // ── Load sample dataset ───────────────────────────────────
  const loadSampleDataset = useCallback(async (name) => {
    const gen = SAMPLE_DATASETS[name]
    if (!gen) return
    const { data, columns, inputCols, outputCols } = gen()

    setActiveDataset(name)
    setDataColumns(columns)
    setDataSample(data.slice(0, 5))
    setAllData(data)
    setInputColumns(inputCols)
    setOutputColumns(outputCols)
    setErrorMsg(null)
    setStatus("training") // show "loading" state

    try {
      // 1. Upload data first
      const uploadRes = await fetch(`${API}/upload-data`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, input_columns: inputCols, output_columns: outputCols }),
      })
      const uploadResult = await uploadRes.json()
      if (!uploadResult || uploadResult.error) {
        setErrorMsg(uploadResult?.error || "Data upload failed")
        setStatus("idle")
        return
      }
      setDataLoaded(true)
      setTotalSamples(uploadResult.num_samples)

      // 2. Build config for this dataset
      const newCfg = {
        ...config,
        inputSize: inputCols.length,
        outputSize: outputCols.length,
        modelType: config.modelType === "hopfield" ? "mlp" : config.modelType,
      }
      const totalLayers = newCfg.hiddenLayers.length + 1
      while (newCfg.activations.length < totalLayers) newCfg.activations.push("sigmoid")
      newCfg.activations = newCfg.activations.slice(0, totalLayers)
      setConfig(newCfg)

      // 3. Init model — pass hasData=true so status → "ready" immediately
      await initModel(newCfg, true)
    } catch {
      setErrorMsg("Backend not reachable — run: uvicorn main:app --reload --port 8001")
      setStatus("idle")
    }
  }, [config, initModel])

  // ── CSV upload ────────────────────────────────────────────
  const handleCSVUpload = useCallback(async (file) => {
    const formData = new FormData()
    formData.append("file", file)
    try {
      const res = await fetch(`${API}/upload-csv`, { method: "POST", body: formData })
      const result = await res.json()
      if (result.error) { setErrorMsg(result.error); return }
      setDataColumns(result.columns)
      setDataSample(result.sample)
      setAllData(result.data)
      const inCols = result.columns.slice(0, -1).map((_, i) => i)
      const outCols = [result.columns.length - 1]
      setInputColumns(inCols)
      setOutputColumns(outCols)
      setActiveDataset("custom")
    } catch { setErrorMsg("CSV upload failed — check backend") }
  }, [])

  // ── Confirm CSV column selection ──────────────────────────
  const confirmDataSelection = useCallback(async () => {
    if (allData.length === 0) return
    try {
      const uploadRes = await fetch(`${API}/upload-data`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: allData, input_columns: inputColumns, output_columns: outputColumns }),
      })
      const uploadResult = await uploadRes.json()
      if (!uploadResult || uploadResult.error) { setErrorMsg(uploadResult?.error || "Upload failed"); return }
      setDataLoaded(true)
      setTotalSamples(uploadResult.num_samples)
      const newCfg = {
        ...config,
        inputSize: inputColumns.length,
        outputSize: outputColumns.length,
      }
      const totalLayers = newCfg.hiddenLayers.length + 1
      while (newCfg.activations.length < totalLayers) newCfg.activations.push("sigmoid")
      newCfg.activations = newCfg.activations.slice(0, totalLayers)
      setConfig(newCfg)
      await initModel(newCfg, true)
    } catch { setErrorMsg("Data load failed") }
  }, [allData, inputColumns, outputColumns, config, initModel])

  // ── Training step ─────────────────────────────────────────
  const trainStep = useCallback(async () => {
    try {
      setPassPhase("forward")
      const res = await fetch(`${API}/train-step`, { method: "POST" })
      const data = await res.json()
      updateFromResponse(data)
      setTimeout(() => setPassPhase("backward"), 40)
      setTimeout(() => setPassPhase(null), 110)
    } catch { setErrorMsg("Train step failed"); setPassPhase(null) }
  }, [updateFromResponse])

  const trainEpoch = useCallback(async () => {
    try {
      setPassPhase("forward")
      const res = await fetch(`${API}/train-epoch`, { method: "POST" })
      const data = await res.json()
      updateFromResponse(data)
      setTimeout(() => setPassPhase("backward"), 50)
      setTimeout(() => setPassPhase(null), 130)
    } catch { setErrorMsg("Train epoch failed"); setPassPhase(null) }
  }, [updateFromResponse])

  // ── Training loop ─────────────────────────────────────────
  const startTraining = useCallback(() => {
    if (runningRef.current) return
    runningRef.current = true
    setIsTraining(true)
    setStatus("training")
    setErrorMsg(null)
    const loop = async () => {
      if (!runningRef.current) return
      await trainEpoch()
      setTimeout(loop, speedRef.current)
    }
    loop()
  }, [trainEpoch])

  const stopTraining = useCallback(() => {
    runningRef.current = false
    setIsTraining(false)
    setStatus("ready")
    setPassPhase(null)
  }, [])

  const singleStep = useCallback(async () => {
    if (isTraining) return
    setStatus("training")
    await trainStep()
    setStatus("ready")
  }, [isTraining, trainStep])

  const singleEpochStep = useCallback(async () => {
    if (isTraining) return
    setStatus("training")
    await trainEpoch()
    setStatus("ready")
  }, [isTraining, trainEpoch])

  // ── Reset ─────────────────────────────────────────────────
  const resetAll = useCallback(async () => {
    runningRef.current = false
    setIsTraining(false)
    try { await fetch(`${API}/reset`, { method: "POST" }) } catch {}
    setWeights(null); setBiases(null); setActivations(null); setGradients(null); setLayerSizes(null)
    setEpoch(0); setStepCount(0)
    setCurrentLoss(null); setCurrentAccuracy(null)
    setLossHistory([]); setAccuracyHistory([])
    setModelReady(false); setDataLoaded(false)
    setPassPhase(null); setStatus("idle"); setErrorMsg(null)
    setPrediction(null); setTarget(null); setCurrentInput(null)
    setDecisionBoundary(null); setHopfieldGrid(null)
    setEnergyHistory([]); setGateValues(null)
    setHiddenHistory([]); setCellHistory([])
    setActiveDataset(null)
  }, [])

  // ── Hopfield pattern ──────────────────────────────────────
  const storeHopfieldPattern = useCallback(async (pattern) => {
    try {
      const res = await fetch(`${API}/hopfield-store`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pattern }),
      })
      const data = await res.json()
      if (data.weights) setWeights(data.weights)
      setDataLoaded(true)
      setStatus("ready")
      setErrorMsg(null)
    } catch { setErrorMsg("Hopfield store failed") }
  }, [])

  const canTrain = modelReady && (dataLoaded || config.modelType === "hopfield")

  return (
    <div className="app-container">
      <TopBar
        isTraining={isTraining}
        epoch={epoch}
        stepCount={stepCount}
        currentLoss={currentLoss}
        currentAccuracy={currentAccuracy}
        animationSpeed={animationSpeed}
        onSpeedChange={setAnimationSpeed}
        onStart={startTraining}
        onStop={stopTraining}
        onStep={singleStep}
        onEpochStep={singleEpochStep}
        onReset={resetAll}
        status={status}
        modelReady={modelReady}
        dataLoaded={dataLoaded}
        passPhase={passPhase}
        sampleIndex={sampleIndex}
        totalSamples={totalSamples}
        modelType={config.modelType}
        canTrain={canTrain}
        errorMsg={errorMsg}
      />
      <div className="main-content">
        <LeftPanel
          config={config}
          setConfig={setConfig}
          onInitModel={initModel}
          onCSVUpload={handleCSVUpload}
          onLoadSampleData={loadSampleDataset}
          activeDataset={activeDataset}
          dataColumns={dataColumns}
          dataSample={dataSample}
          inputColumns={inputColumns}
          setInputColumns={setInputColumns}
          outputColumns={outputColumns}
          setOutputColumns={setOutputColumns}
          onConfirmData={confirmDataSelection}
          dataLoaded={dataLoaded}
          modelReady={modelReady}
          onStorePattern={storeHopfieldPattern}
        />
        <CenterPanel
          weights={weights}
          biases={biases}
          activations={activations}
          gradients={gradients}
          layerSizes={layerSizes}
          config={config}
          passPhase={passPhase}
          isTraining={isTraining}
          currentInput={currentInput}
          prediction={prediction}
          target={target}
          modelType={config.modelType}
          decisionBoundary={decisionBoundary}
          hopfieldGrid={hopfieldGrid}
          energyHistory={energyHistory}
          gateValues={gateValues}
          hiddenHistory={hiddenHistory}
          cellHistory={cellHistory}
          allData={allData}
          inputColumns={inputColumns}
          outputColumns={outputColumns}
        />
        <RightPanel
          lossHistory={lossHistory}
          accuracyHistory={accuracyHistory}
          epoch={epoch}
          stepCount={stepCount}
          currentLoss={currentLoss}
          currentAccuracy={currentAccuracy}
          weights={weights}
          layerSizes={layerSizes}
          prediction={prediction}
          target={target}
          currentInput={currentInput}
          modelType={config.modelType}
          gateValues={gateValues}
          hiddenHistory={hiddenHistory}
          cellHistory={cellHistory}
          energyHistory={energyHistory}
        />
      </div>
    </div>
  )
}