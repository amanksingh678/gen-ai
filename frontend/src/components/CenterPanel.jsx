import { useEffect, useRef, useState, useMemo } from "react"
import * as d3 from "d3"

// ============================================================
// MLP Visualization (existing, enhanced)
// ============================================================
function MLPVisualization({
  weights, biases, activations, gradients, layerSizes,
  config, passPhase, isTraining, dimensions,
}) {
  const svgRef = useRef()

  const layout = useMemo(() => {
    const sizes = layerSizes || [config.inputSize, ...config.hiddenLayers, config.outputSize]
    const numLayers = sizes.length
    const { width, height } = dimensions

    const paddingX = 100
    const paddingY = 60
    const layerSpacing = (width - paddingX * 2) / Math.max(numLayers - 1, 1)

    const nodes = []
    const edges = []
    let nodeId = 0
    const layerNodes = []

    sizes.forEach((count, layerIdx) => {
      const layerNodeList = []
      const totalHeight = height - paddingY * 2
      const neuronSpacing = Math.min(60, totalHeight / (count + 1))
      const layerHeight = neuronSpacing * (count - 1)
      const startY = (height - layerHeight) / 2

      for (let i = 0; i < count; i++) {
        const node = {
          id: nodeId++,
          layerIdx,
          neuronIdx: i,
          x: paddingX + layerIdx * layerSpacing,
          y: startY + i * neuronSpacing,
          activation: 0,
          isInput: layerIdx === 0,
          isOutput: layerIdx === numLayers - 1,
        }
        layerNodeList.push(node)
        nodes.push(node)
      }
      layerNodes.push(layerNodeList)
    })

    if (activations) {
      let nodeIdx = 0
      for (let l = 0; l < sizes.length; l++) {
        for (let n = 0; n < sizes[l]; n++) {
          if (activations[l] && activations[l][0]) {
            nodes[nodeIdx].activation = activations[l][0][n] || 0
          }
          nodeIdx++
        }
      }
    }

    if (weights) {
      for (let l = 0; l < weights.length; l++) {
        const fromLayer = layerNodes[l]
        const toLayer = layerNodes[l + 1]
        if (!fromLayer || !toLayer) continue
        for (let i = 0; i < fromLayer.length; i++) {
          for (let j = 0; j < toLayer.length; j++) {
            const w = weights[l]?.[i]?.[j] ?? 0
            let grad = 0
            if (gradients && gradients[l]) {
              grad = gradients[l]?.[i]?.[j] ?? 0
            }
            edges.push({
              id: `${l}-${i}-${j}`,
              source: fromLayer[i],
              target: toLayer[j],
              weight: w,
              gradient: grad,
              layerIdx: l,
            })
          }
        }
      }
    }

    const labels = sizes.map((size, i) => ({
      x: paddingX + i * layerSpacing,
      y: paddingY - 25,
      text: i === 0 ? "Input" : i === sizes.length - 1 ? "Output" : `Hidden ${i}`,
      count: size,
      activationName: i > 0 ? (config.activations?.[i - 1] || "sigmoid") : null,
    }))

    return { nodes, edges, labels, sizes, layerNodes }
  }, [layerSizes, config, dimensions, weights, activations, gradients])

  useEffect(() => {
    const svg = d3.select(svgRef.current)
    const { width, height } = dimensions
    svg.attr("viewBox", `0 0 ${width} ${height}`)

    // Defs
    let defs = svg.select("defs")
    if (defs.empty()) {
      defs = svg.append("defs")
      const glowFilter = defs.append("filter").attr("id", "glow")
      glowFilter.append("feGaussianBlur").attr("stdDeviation", "3").attr("result", "coloredBlur")
      const merge = glowFilter.append("feMerge")
      merge.append("feMergeNode").attr("in", "coloredBlur")
      merge.append("feMergeNode").attr("in", "SourceGraphic")

      const nodeGlow = defs.append("filter").attr("id", "nodeGlow")
      nodeGlow.append("feGaussianBlur").attr("stdDeviation", "4").attr("result", "blur")
      const nMerge = nodeGlow.append("feMerge")
      nMerge.append("feMergeNode").attr("in", "blur")
      nMerge.append("feMergeNode").attr("in", "SourceGraphic")

      const pg = defs.append("radialGradient").attr("id", "particleGrad")
      pg.append("stop").attr("offset", "0%").attr("stop-color", "#a5b4fc").attr("stop-opacity", 1)
      pg.append("stop").attr("offset", "100%").attr("stop-color", "#6366f1").attr("stop-opacity", 0)
    }

    // Edges
    let edgeGroup = svg.select(".edge-group")
    if (edgeGroup.empty()) edgeGroup = svg.append("g").attr("class", "edge-group")

    const edgeSel = edgeGroup.selectAll("line.edge").data(layout.edges, (d) => d.id)
    edgeSel.exit().transition().duration(300).attr("stroke-opacity", 0).remove()

    const edgeEnter = edgeSel.enter().append("line").attr("class", "edge")
      .attr("x1", d => d.source.x).attr("y1", d => d.source.y)
      .attr("x2", d => d.target.x).attr("y2", d => d.target.y)
      .attr("stroke-opacity", 0)

    const edgeMerge = edgeEnter.merge(edgeSel)
    const dur = isTraining ? 80 : 400

    edgeMerge.transition().duration(dur)
      .attr("x1", d => d.source.x).attr("y1", d => d.source.y)
      .attr("x2", d => d.target.x).attr("y2", d => d.target.y)
      .attr("stroke", d => d.weight >= 0 ? "#3b82f6" : "#f97316")
      .attr("stroke-width", d => Math.min(Math.abs(d.weight) * 3 + 0.5, 6))
      .attr("stroke-opacity", d => Math.min(Math.abs(d.weight) * 0.6 + 0.15, 0.85))

    edgeMerge
      .on("mouseenter", function (event, d) {
        d3.select(this).attr("stroke-opacity", 1).attr("filter", "url(#glow)")
        showTooltip(event, `Weight: ${d.weight.toFixed(4)}\nGrad: ${d.gradient.toFixed(4)}`, "Edge", svg)
      })
      .on("mouseleave", function (event, d) {
        d3.select(this).attr("stroke-opacity", Math.min(Math.abs(d.weight) * 0.6 + 0.15, 0.85)).attr("filter", null)
        hideTooltip(svg)
      })

    // Nodes
    let nodeGroup = svg.select(".node-group")
    if (nodeGroup.empty()) nodeGroup = svg.append("g").attr("class", "node-group")

    const nodeSel = nodeGroup.selectAll("g.node").data(layout.nodes, d => d.id)
    nodeSel.exit().transition().duration(300).attr("opacity", 0).remove()

    const nodeEnter = nodeSel.enter().append("g").attr("class", "node").attr("opacity", 0)
    nodeEnter.append("circle").attr("class", "node-glow-ring").attr("r", 22)
      .attr("fill", "none").attr("stroke-width", 2).attr("stroke-opacity", 0.3)
    nodeEnter.append("circle").attr("class", "node-circle").attr("r", 16).attr("stroke-width", 2)
    nodeEnter.append("text").attr("class", "node-val-text").attr("text-anchor", "middle")
      .attr("dy", "0.35em").style("font-family", "var(--font-mono)")
      .style("font-size", "8px").style("fill", "#fff").style("pointer-events", "none")

    const nodeMerge = nodeEnter.merge(nodeSel)
    nodeMerge.transition().duration(dur)
      .attr("transform", d => `translate(${d.x}, ${d.y})`).attr("opacity", 1)

    const actColor = d3.scaleSequential(d3.interpolateViridis).domain([0, 1])

    nodeMerge.select(".node-circle").transition().duration(dur)
      .attr("fill", d => actColor(Math.min(Math.abs(d.activation), 1)))
      .attr("stroke", d => d.isInput ? "#3b82f6" : d.isOutput ? "#f97316" : "#6366f1")

    nodeMerge.select(".node-glow-ring").transition().duration(dur)
      .attr("stroke", d => d.isInput ? "#3b82f6" : d.isOutput ? "#f97316" : "#6366f1")

    nodeMerge.select(".node-val-text").text(d => {
      if (Math.abs(d.activation) < 0.001) return "0"
      return d.activation.toFixed(2)
    })

    nodeMerge
      .on("mouseenter", function (event, d) {
        d3.select(this).select(".node-circle").attr("filter", "url(#nodeGlow)")
        d3.select(this).select(".node-glow-ring").attr("stroke-opacity", 0.7)
        const name = d.isInput ? "Input" : d.isOutput ? "Output" : `Hidden ${d.layerIdx}`
        showTooltip(event, `Activation: ${d.activation.toFixed(6)}`, `${name} [${d.neuronIdx}]`, svg)
      })
      .on("mouseleave", function () {
        d3.select(this).select(".node-circle").attr("filter", null)
        d3.select(this).select(".node-glow-ring").attr("stroke-opacity", 0.3)
        hideTooltip(svg)
      })

    // Layer Labels
    let labelGroup = svg.select(".label-group")
    if (labelGroup.empty()) labelGroup = svg.append("g").attr("class", "label-group")

    const labelSel = labelGroup.selectAll("g.ll").data(layout.labels, (d, i) => i)
    labelSel.exit().remove()

    const labelEnter = labelSel.enter().append("g").attr("class", "ll")
    labelEnter.append("text").attr("class", "layer-label")
    labelEnter.append("text").attr("class", "activation-badge")

    const labelMerge = labelEnter.merge(labelSel)
    labelMerge.select(".layer-label").attr("x", d => d.x).attr("y", d => d.y)
      .text(d => `${d.text} (${d.count})`).attr("text-anchor", "middle")
      .style("fill", "#64748b").style("font-size", "11px").style("font-weight", "600")
      .style("text-transform", "uppercase").style("letter-spacing", "0.08em")
    labelMerge.select(".activation-badge").attr("x", d => d.x).attr("y", d => d.y + 14)
      .text(d => d.activationName ? d.activationName.toUpperCase() : "")
      .attr("text-anchor", "middle").style("fill", "#a5b4fc")
      .style("font-size", "9px").style("font-family", "var(--font-mono)")

    // Particles
    let particleGroup = svg.select(".particle-group")
    if (particleGroup.empty()) particleGroup = svg.append("g").attr("class", "particle-group")

    if (passPhase === "forward" && layout.edges.length > 0) {
      const sel = layout.edges.filter((_, i) => i % 3 === 0)
      particleGroup.selectAll("circle.particle").data(sel, d => "p-" + d.id)
        .enter().append("circle").attr("class", "particle").attr("r", 3)
        .attr("fill", "url(#particleGrad)").attr("opacity", 0)
        .each(function (d) {
          d3.select(this).attr("cx", d.source.x).attr("cy", d.source.y)
            .transition().duration(400).ease(d3.easeQuadInOut)
            .attr("cx", d.target.x).attr("cy", d.target.y).attr("opacity", 0.9)
            .transition().duration(100).attr("opacity", 0).remove()
        })
    } else if (passPhase === "backward" && layout.edges.length > 0) {
      const sel = layout.edges.filter((_, i) => i % 4 === 0)
      particleGroup.selectAll("circle.bp").data(sel, d => "bp-" + d.id)
        .enter().append("circle").attr("class", "bp").attr("r", 2.5)
        .attr("fill", "#f97316").attr("opacity", 0)
        .each(function (d) {
          d3.select(this).attr("cx", d.target.x).attr("cy", d.target.y)
            .transition().duration(350).ease(d3.easeQuadInOut)
            .attr("cx", d.source.x).attr("cy", d.source.y).attr("opacity", 0.8)
            .transition().duration(100).attr("opacity", 0).remove()
        })
    }
  }, [layout, dimensions, passPhase, isTraining])

  return <svg ref={svgRef} className="network-svg" />
}

// ============================================================
// Perceptron Visualization
// ============================================================
function PerceptronVisualization({
  weights, activations, dimensions, config,
  passPhase, decisionBoundary, allData, inputColumns, outputColumns,
}) {
  const svgRef = useRef()

  useEffect(() => {
    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()
    const { width, height } = dimensions
    svg.attr("viewBox", `0 0 ${width} ${height}`)

    const cx = width / 2
    const cy = height / 2

    // Draw input nodes on left, output node on right
    const inputCount = config.inputSize
    const outputCount = config.outputSize
    const leftX = cx - 200
    const rightX = cx + 200
    const inputSpacing = Math.min(60, (height - 120) / (inputCount + 1))
    const outputSpacing = Math.min(60, (height - 120) / (outputCount + 1))

    const inputNodes = []
    for (let i = 0; i < inputCount; i++) {
      const y = cy - ((inputCount - 1) * inputSpacing) / 2 + i * inputSpacing
      inputNodes.push({ x: leftX, y, idx: i })
    }

    const outputNodes = []
    for (let i = 0; i < outputCount; i++) {
      const y = cy - ((outputCount - 1) * outputSpacing) / 2 + i * outputSpacing
      outputNodes.push({ x: rightX, y, idx: i })
    }

    // Draw edges
    if (weights && weights[0]) {
      for (let i = 0; i < inputNodes.length; i++) {
        for (let j = 0; j < outputNodes.length; j++) {
          const w = weights[0]?.[i]?.[j] ?? 0
          svg.append("line")
            .attr("x1", inputNodes[i].x).attr("y1", inputNodes[i].y)
            .attr("x2", outputNodes[j].x).attr("y2", outputNodes[j].y)
            .attr("stroke", w >= 0 ? "#3b82f6" : "#f97316")
            .attr("stroke-width", Math.min(Math.abs(w) * 4 + 0.5, 8))
            .attr("stroke-opacity", Math.min(Math.abs(w) * 0.5 + 0.2, 0.9))
        }
      }
    }

    // Draw nodes
    const actVal = activations && activations[1] ? activations[1][0] : null
    const actColor = d3.scaleSequential(d3.interpolateViridis).domain([0, 1])

    inputNodes.forEach((n, i) => {
      const val = activations?.[0]?.[0]?.[i] ?? 0
      svg.append("circle").attr("cx", n.x).attr("cy", n.y).attr("r", 22)
        .attr("fill", actColor(Math.min(Math.abs(val), 1))).attr("stroke", "#3b82f6").attr("stroke-width", 2)
      svg.append("text").attr("x", n.x).attr("y", n.y).attr("text-anchor", "middle")
        .attr("dy", "0.35em").style("fill", "#fff").style("font-size", "10px")
        .style("font-family", "var(--font-mono)").text(`X${i + 1}`)
    })

    outputNodes.forEach((n, i) => {
      const val = actVal?.[i] ?? 0
      svg.append("circle").attr("cx", n.x).attr("cy", n.y).attr("r", 26)
        .attr("fill", actColor(Math.min(Math.abs(val), 1))).attr("stroke", "#f97316").attr("stroke-width", 2)
      svg.append("text").attr("x", n.x).attr("y", n.y).attr("text-anchor", "middle")
        .attr("dy", "0.35em").style("fill", "#fff").style("font-size", "10px")
        .style("font-family", "var(--font-mono)").text(val.toFixed(2))
    })

    // Labels
    svg.append("text").attr("x", leftX).attr("y", 30).attr("text-anchor", "middle")
      .style("fill", "#64748b").style("font-size", "12px").style("font-weight", "600")
      .style("text-transform", "uppercase").style("letter-spacing", "0.08em").text("Input")
    svg.append("text").attr("x", rightX).attr("y", 30).attr("text-anchor", "middle")
      .style("fill", "#64748b").style("font-size", "12px").style("font-weight", "600")
      .style("text-transform", "uppercase").style("letter-spacing", "0.08em").text("Output")

    // Decision boundary plot (for 2D input)
    if (decisionBoundary && inputCount === 2) {
      const dbWidth = 200
      const dbHeight = 200
      const dbX = cx - dbWidth / 2
      const dbY = height - dbHeight - 30

      // Background
      svg.append("rect").attr("x", dbX).attr("y", dbY)
        .attr("width", dbWidth).attr("height", dbHeight)
        .attr("fill", "rgba(17,24,39,0.6)").attr("stroke", "rgba(255,255,255,0.1)")
        .attr("rx", 8)

      svg.append("text").attr("x", cx).attr("y", dbY - 8)
        .attr("text-anchor", "middle").style("fill", "#94a3b8")
        .style("font-size", "10px").style("font-weight", "600")
        .text("DECISION BOUNDARY")

      const xScale = d3.scaleLinear().domain([0, 1]).range([dbX + 10, dbX + dbWidth - 10])
      const yScale = d3.scaleLinear().domain([0, 1]).range([dbY + dbHeight - 10, dbY + 10])

      const { w1, w2, b } = decisionBoundary
      if (Math.abs(w2) > 0.001) {
        const x1 = 0, x2 = 1
        const y1 = -(w1 * x1 + b) / w2
        const y2 = -(w1 * x2 + b) / w2

        svg.append("line")
          .attr("x1", xScale(x1)).attr("y1", yScale(Math.max(0, Math.min(1, y1))))
          .attr("x2", xScale(x2)).attr("y2", yScale(Math.max(0, Math.min(1, y2))))
          .attr("stroke", "#ef4444").attr("stroke-width", 2).attr("stroke-dasharray", "4,4")
      }

      // Plot data points if available
      if (allData && allData.length > 0 && inputColumns && outputColumns) {
        allData.forEach((row) => {
          const px = row[inputColumns[0]] ?? 0
          const py = row[inputColumns[1]] ?? 0
          const label = row[outputColumns[0]] ?? 0
          svg.append("circle")
            .attr("cx", xScale(px)).attr("cy", yScale(py)).attr("r", 3)
            .attr("fill", label >= 0.5 ? "#3b82f6" : "#f97316")
            .attr("opacity", 0.7)
        })
      }
    }

    // Forward pass animation
    if (passPhase === "forward") {
      inputNodes.forEach((inp) => {
        outputNodes.forEach((out) => {
          svg.append("circle").attr("cx", inp.x).attr("cy", inp.y).attr("r", 4)
            .attr("fill", "#a5b4fc").attr("opacity", 0)
            .transition().duration(500).ease(d3.easeQuadInOut)
            .attr("cx", out.x).attr("cy", out.y).attr("opacity", 0.9)
            .transition().duration(150).attr("opacity", 0).remove()
        })
      })
    }
  }, [weights, activations, dimensions, config, passPhase, decisionBoundary, allData, inputColumns, outputColumns])

  return <svg ref={svgRef} className="network-svg" />
}

// ============================================================
// Hopfield Network Visualization
// ============================================================
function HopfieldVisualization({ hopfieldGrid, weights, dimensions, energyHistory, passPhase }) {
  const svgRef = useRef()

  useEffect(() => {
    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()
    const { width, height } = dimensions
    svg.attr("viewBox", `0 0 ${width} ${height}`)

    if (!hopfieldGrid) {
      svg.append("text").attr("x", width / 2).attr("y", height / 2)
        .attr("text-anchor", "middle").style("fill", "#64748b").style("font-size", "14px")
        .text("Store a pattern and start training to see convergence")
      return
    }

    // Title
    svg.append("text").attr("x", width / 2).attr("y", 30)
      .attr("text-anchor", "middle").style("fill", "#94a3b8")
      .style("font-size", "12px").style("font-weight", "600")
      .style("text-transform", "uppercase").style("letter-spacing", "0.08em")
      .text("NETWORK STATE")

    const isMatrix = Array.isArray(hopfieldGrid[0])
    const grid = isMatrix ? hopfieldGrid : [hopfieldGrid]
    const rows = grid.length
    const cols = isMatrix ? grid[0].length : grid[0].length

    const gridWidth = Math.min(300, width * 0.4)
    const gridHeight = Math.min(300, height - 100)
    const cellW = gridWidth / (isMatrix ? cols : Math.ceil(Math.sqrt(hopfieldGrid.length)))
    const cellH = gridHeight / (isMatrix ? rows : Math.ceil(Math.sqrt(hopfieldGrid.length)))
    const gridX = width / 2 - gridWidth / 2
    const gridY = 50

    const flatState = isMatrix ? grid.flat() : hopfieldGrid
    const sqrtN = Math.ceil(Math.sqrt(flatState.length))
    const cellSize = Math.min(gridWidth / sqrtN, gridHeight / sqrtN)
    const gx = width / 2 - (sqrtN * cellSize) / 2
    const gy = 50

    flatState.forEach((val, i) => {
      const row = Math.floor(i / sqrtN)
      const col = i % sqrtN
      svg.append("rect")
        .attr("x", gx + col * cellSize + 1)
        .attr("y", gy + row * cellSize + 1)
        .attr("width", cellSize - 2)
        .attr("height", cellSize - 2)
        .attr("fill", val > 0 ? "#6366f1" : "#1e293b")
        .attr("stroke", "rgba(255,255,255,0.08)")
        .attr("rx", 2)
        .transition().duration(200)
        .attr("fill", val > 0 ? "#6366f1" : "#1e293b")
    })

    // Energy plot in bottom half
    if (energyHistory && energyHistory.length > 0) {
      const chartY = gy + sqrtN * cellSize + 40
      const chartH = Math.max(100, height - chartY - 40)
      const chartW = width - 120

      svg.append("text").attr("x", width / 2).attr("y", chartY - 10)
        .attr("text-anchor", "middle").style("fill", "#94a3b8")
        .style("font-size", "10px").style("font-weight", "600")
        .text("ENERGY MINIMIZATION")

      const x = d3.scaleLinear().domain([0, energyHistory.length - 1]).range([60, 60 + chartW])
      const y = d3.scaleLinear().domain(d3.extent(energyHistory)).range([chartY + chartH, chartY])

      const line = d3.line().x((_, i) => x(i)).y(d => y(d)).curve(d3.curveMonotoneX)

      svg.append("path").datum(energyHistory)
        .attr("fill", "none").attr("stroke", "#8b5cf6").attr("stroke-width", 2)
        .attr("d", line)

      // Latest point
      const lastIdx = energyHistory.length - 1
      svg.append("circle")
        .attr("cx", x(lastIdx)).attr("cy", y(energyHistory[lastIdx]))
        .attr("r", 4).attr("fill", "#8b5cf6")

      svg.append("text")
        .attr("x", x(lastIdx) + 10).attr("y", y(energyHistory[lastIdx]))
        .style("fill", "#a5b4fc").style("font-size", "10px").style("font-family", "var(--font-mono)")
        .text(energyHistory[lastIdx].toFixed(2))
    }
  }, [hopfieldGrid, weights, dimensions, energyHistory, passPhase])

  return <svg ref={svgRef} className="network-svg" />
}

// ============================================================
// LSTM Visualization
// ============================================================
function LSTMVisualization({ weights, gateValues, hiddenHistory, cellHistory, dimensions, passPhase, config }) {
  const svgRef = useRef()

  useEffect(() => {
    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()
    const { width, height } = dimensions
    svg.attr("viewBox", `0 0 ${width} ${height}`)

    const cx = width / 2
    const cy = height / 2

    // LSTM Cell Box
    const cellW = 320
    const cellH = 200
    const cellX = cx - cellW / 2
    const cellY = cy - cellH / 2 - 30

    // Cell background
    svg.append("rect").attr("x", cellX).attr("y", cellY)
      .attr("width", cellW).attr("height", cellH)
      .attr("fill", "rgba(17,24,39,0.6)").attr("stroke", "rgba(99,102,241,0.3)")
      .attr("stroke-width", 2).attr("rx", 12)

    svg.append("text").attr("x", cx).attr("y", cellY - 10)
      .attr("text-anchor", "middle").style("fill", "#94a3b8")
      .style("font-size", "12px").style("font-weight", "700")
      .style("text-transform", "uppercase").style("letter-spacing", "0.1em")
      .text("LSTM CELL")

    // Gates
    const gates = [
      { name: "Forget", key: "forget", x: cellX + 50, y: cellY + 50, color: "#ef4444" },
      { name: "Input", key: "input", x: cellX + 130, y: cellY + 50, color: "#3b82f6" },
      { name: "Candidate", key: "candidate", x: cellX + 210, y: cellY + 50, color: "#10b981" },
      { name: "Output", key: "output", x: cellX + 280, y: cellY + 50, color: "#f59e0b" },
    ]

    gates.forEach((gate) => {
      const val = gateValues?.[gate.key]?.[0]
      const avgVal = val ? (val.reduce((a, b) => a + Math.abs(b), 0) / val.length) : 0

      svg.append("rect")
        .attr("x", gate.x - 25).attr("y", gate.y - 15)
        .attr("width", 50).attr("height", 30)
        .attr("fill", gate.color).attr("opacity", Math.max(0.2, avgVal))
        .attr("rx", 6)
        .attr("stroke", gate.color).attr("stroke-width", 1).attr("stroke-opacity", 0.5)

      svg.append("text")
        .attr("x", gate.x).attr("y", gate.y + 4)
        .attr("text-anchor", "middle").style("fill", "#fff")
        .style("font-size", "8px").style("font-weight", "600")
        .text(gate.name)

      svg.append("text")
        .attr("x", gate.x).attr("y", gate.y + 30)
        .attr("text-anchor", "middle").style("fill", gate.color)
        .style("font-size", "9px").style("font-family", "var(--font-mono)")
        .text(avgVal.toFixed(3))
    })

    // Cell state bar
    const cellStateY = cellY + 110
    svg.append("text").attr("x", cellX + 20).attr("y", cellStateY)
      .style("fill", "#94a3b8").style("font-size", "9px").style("font-weight", "600")
      .text("Cell State (c)")

    if (cellHistory && cellHistory.length > 0) {
      const lastCell = cellHistory[cellHistory.length - 1]
      const barW = Math.max(1, (cellW - 60) / lastCell.length)
      lastCell.forEach((v, i) => {
        svg.append("rect")
          .attr("x", cellX + 20 + i * barW).attr("y", cellStateY + 5)
          .attr("width", barW - 1).attr("height", 15)
          .attr("fill", v >= 0 ? "#3b82f6" : "#f97316")
          .attr("opacity", Math.min(Math.abs(v) * 0.5 + 0.1, 1))
          .attr("rx", 1)
      })
    }

    // Hidden state bar
    const hidStateY = cellY + 145
    svg.append("text").attr("x", cellX + 20).attr("y", hidStateY)
      .style("fill", "#94a3b8").style("font-size", "9px").style("font-weight", "600")
      .text("Hidden State (h)")

    if (hiddenHistory && hiddenHistory.length > 0) {
      const lastHidden = hiddenHistory[hiddenHistory.length - 1]
      const barW = Math.max(1, (cellW - 60) / lastHidden.length)
      lastHidden.forEach((v, i) => {
        svg.append("rect")
          .attr("x", cellX + 20 + i * barW).attr("y", hidStateY + 5)
          .attr("width", barW - 1).attr("height", 15)
          .attr("fill", v >= 0 ? "#6366f1" : "#f97316")
          .attr("opacity", Math.min(Math.abs(v) * 2 + 0.1, 1))
          .attr("rx", 1)
      })
    }

    // Flow arrows: Input -> Cell -> Output
    const arrowY = cy - 30
    // Input arrow
    svg.append("line").attr("x1", cellX - 60).attr("y1", arrowY)
      .attr("x2", cellX - 5).attr("y2", arrowY)
      .attr("stroke", "#3b82f6").attr("stroke-width", 2).attr("marker-end", "url(#arrow)")
    svg.append("text").attr("x", cellX - 80).attr("y", arrowY + 4)
      .attr("text-anchor", "end").style("fill", "#3b82f6").style("font-size", "11px")
      .style("font-weight", "600").text("x(t)")

    // Output arrow
    svg.append("line").attr("x1", cellX + cellW + 5).attr("y1", arrowY)
      .attr("x2", cellX + cellW + 60).attr("y2", arrowY)
      .attr("stroke", "#f97316").attr("stroke-width", 2)
    svg.append("text").attr("x", cellX + cellW + 70).attr("y", arrowY + 4)
      .style("fill", "#f97316").style("font-size", "11px").style("font-weight", "600").text("y(t)")

    // Hidden state evolution (bottom)
    if (hiddenHistory && hiddenHistory.length > 1) {
      const evoY = cellY + cellH + 40
      const evoH = Math.max(80, height - evoY - 30)
      const evoW = width - 120

      svg.append("text").attr("x", width / 2).attr("y", evoY - 10)
        .attr("text-anchor", "middle").style("fill", "#94a3b8")
        .style("font-size", "10px").style("font-weight", "600")
        .text("HIDDEN STATE EVOLUTION")

      const numDims = Math.min(3, hiddenHistory[0]?.length || 0)
      const colors = ["#6366f1", "#3b82f6", "#8b5cf6"]
      const x = d3.scaleLinear().domain([0, hiddenHistory.length - 1]).range([60, 60 + evoW])

      for (let dim = 0; dim < numDims; dim++) {
        const vals = hiddenHistory.map(h => h[dim] || 0)
        const y = d3.scaleLinear().domain(d3.extent(vals)).range([evoY + evoH, evoY])
        const line = d3.line().x((_, i) => x(i)).y(d => y(d)).curve(d3.curveMonotoneX)
        svg.append("path").datum(vals)
          .attr("fill", "none").attr("stroke", colors[dim]).attr("stroke-width", 1.5)
          .attr("opacity", 0.8).attr("d", line)
      }
    }

    // Particle animation
    if (passPhase === "forward") {
      svg.append("circle").attr("cx", cellX - 60).attr("cy", arrowY).attr("r", 4)
        .attr("fill", "#a5b4fc").attr("opacity", 0)
        .transition().duration(600).ease(d3.easeQuadInOut)
        .attr("cx", cellX + cellW + 60).attr("opacity", 0.9)
        .transition().duration(150).attr("opacity", 0).remove()
    }
  }, [weights, gateValues, hiddenHistory, cellHistory, dimensions, passPhase, config])

  return <svg ref={svgRef} className="network-svg" />
}

// ============================================================
// Tooltip helpers
// ============================================================
function showTooltip(event, value, title, svg) {
  const container = svg.node()?.closest(".center-panel")
  if (!container) return
  const tooltip = container.querySelector(".nn-tooltip")
  if (!tooltip) return
  const rect = container.getBoundingClientRect()
  tooltip.querySelector(".tooltip-title").textContent = title
  tooltip.querySelector(".tooltip-value").textContent = value
  tooltip.style.left = (event.clientX - rect.left + 12) + "px"
  tooltip.style.top = (event.clientY - rect.top - 10) + "px"
  tooltip.classList.add("visible")
}

function hideTooltip(svg) {
  const container = svg.node()?.closest(".center-panel")
  if (!container) return
  const tooltip = container.querySelector(".nn-tooltip")
  if (tooltip) tooltip.classList.remove("visible")
}

// ============================================================
// Main CenterPanel
// ============================================================
export default function CenterPanel({
  weights, biases, activations, gradients, layerSizes,
  config, passPhase, isTraining,
  currentInput, prediction, target,
  modelType,
  decisionBoundary, hopfieldGrid, energyHistory,
  gateValues, hiddenHistory, cellHistory,
  allData, inputColumns, outputColumns,
}) {
  const containerRef = useRef()
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      if (width > 0 && height > 0) setDimensions({ width, height })
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  const sizes = layerSizes || [config.inputSize, ...(config.hiddenLayers || []), config.outputSize]

  const renderVisualization = () => {
    switch (modelType) {
      case "perceptron":
        return (
          <PerceptronVisualization
            weights={weights} activations={activations} dimensions={dimensions}
            config={config} passPhase={passPhase} decisionBoundary={decisionBoundary}
            allData={allData} inputColumns={inputColumns} outputColumns={outputColumns}
          />
        )
      case "hopfield":
        return (
          <HopfieldVisualization
            hopfieldGrid={hopfieldGrid} weights={weights} dimensions={dimensions}
            energyHistory={energyHistory} passPhase={passPhase}
          />
        )
      case "lstm":
        return (
          <LSTMVisualization
            weights={weights} gateValues={gateValues}
            hiddenHistory={hiddenHistory} cellHistory={cellHistory}
            dimensions={dimensions} passPhase={passPhase} config={config}
          />
        )
      default: // mlp
        return (
          <MLPVisualization
            weights={weights} biases={biases} activations={activations}
            gradients={gradients} layerSizes={layerSizes} config={config}
            passPhase={passPhase} isTraining={isTraining} dimensions={dimensions}
          />
        )
    }
  }

  return (
    <div className="center-panel" ref={containerRef}>
      <div className="network-bg-pattern" />

      {/* Info Bar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        gap: "var(--space-lg)", padding: "var(--space-sm) var(--space-lg)",
        background: "var(--bg-glass)", borderBottom: "1px solid var(--border-subtle)",
        zIndex: 10, position: "relative", flexWrap: "wrap",
      }}>
        <span style={{ fontSize: "0.7rem", color: "var(--text-tertiary)" }}>
          {modelType === "hopfield" ? `Hopfield (${config.hopfieldSize} neurons)` :
           modelType === "lstm" ? `LSTM (${config.inputSize}→${config.hiddenSize || 8}→${config.outputSize})` :
           `Architecture: ${sizes.join(" → ")}`}
        </span>
        {currentInput && modelType !== "hopfield" && (
          <span style={{ fontSize: "0.7rem", color: "var(--text-tertiary)" }}>
            Input: [{currentInput[0]?.map(v => v.toFixed(2)).join(", ")}]
          </span>
        )}
        {prediction && modelType !== "hopfield" && (
          <span style={{ fontSize: "0.7rem", color: "var(--accent-info)" }}>
            Pred: {prediction[0]?.map(v => v.toFixed(4)).join(", ")}
          </span>
        )}
        {target && modelType !== "hopfield" && (
          <span style={{ fontSize: "0.7rem", color: "var(--weight-negative)" }}>
            Target: {target[0]?.map(v => v.toFixed(2)).join(", ")}
          </span>
        )}
      </div>

      {/* Visualization */}
      <div className="network-canvas-wrapper">
        {renderVisualization()}
      </div>

      {/* Tooltip */}
      <div className="nn-tooltip">
        <div className="tooltip-title"></div>
        <div className="tooltip-value"></div>
      </div>

      {/* Empty state */}
      {!weights && (
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)", textAlign: "center",
          color: "var(--text-tertiary)", zIndex: 5,
        }}>
          <div style={{ fontSize: "3rem", marginBottom: "var(--space-lg)", opacity: 0.3 }}>🧠</div>
          <div style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "var(--space-sm)" }}>
            Neural Network Playground
          </div>
          <div style={{ fontSize: "0.8rem", maxWidth: "300px" }}>
            Select a model type, upload data, and initialize to begin visualization.
          </div>
        </div>
      )}
    </div>
  )
}
