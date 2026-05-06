import { useState, useEffect } from 'react';

/* ── Animated SVG Neural Network Visualizations ── */

const COLORS = {
  input: '#6366f1', hidden: '#a855f7', output: '#10b981',
  conn: '#c4b5fd', active: '#8b5cf6', bias: '#f59e0b',
  gate: '#ef4444', cell: '#3b82f6', forgot: '#94a3b8',
};

function AnimatedLine({ x1, y1, x2, y2, color = COLORS.conn, width = 2, delay = 0, dashed }) {
  return (
    <line x1={x1} y1={y1} x2={x2} y2={y2}
      stroke={color} strokeWidth={width} strokeLinecap="round"
      strokeDasharray={dashed ? '6,4' : `${Math.hypot(x2-x1, y2-y1)}`}
      style={!dashed ? { animation: `nnDash 1.8s ${delay}s ease-in-out infinite` } : undefined}
      opacity={0.7} />
  );
}

function Node({ cx, cy, r = 18, fill, stroke, label, sub, fontSize = 12 }) {
  return (
    <g className="nn-node">
      <circle cx={cx} cy={cy} r={r} fill={fill || '#fff'} stroke={stroke || COLORS.input}
        strokeWidth={2.5} style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }} />
      {label && <text x={cx} y={cy + (sub ? -3 : 4)} textAnchor="middle" fontSize={fontSize}
        fill={stroke || '#333'} fontWeight="700">{label}</text>}
      {sub && <text x={cx} y={cy + 10} textAnchor="middle" fontSize={9}
        fill={stroke || '#666'}>{sub}</text>}
    </g>
  );
}

function LayerLabel({ x, y, text }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={9} fill="#94a3b8"
    fontWeight="600" letterSpacing="0.5">{text}</text>;
}

/* ── Perceptron Visualization ── */
function PerceptronViz() {
  return (
    <svg viewBox="0 0 480 240" className="w-full" style={{ maxHeight: 280 }}>
      <defs>
        <linearGradient id="pGrad1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ede9fe" /><stop offset="100%" stopColor="#ddd6fe" />
        </linearGradient>
        <linearGradient id="pGrad2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d1fae5" /><stop offset="100%" stopColor="#a7f3d0" />
        </linearGradient>
      </defs>
      <AnimatedLine x1={100} y1={70} x2={250} y2={115} color="#a78bfa" width={2.5} delay={0} />
      <AnimatedLine x1={100} y1={160} x2={250} y2={125} color="#818cf8" width={2.5} delay={0.3} />
      <AnimatedLine x1={100} y1={210} x2={250} y2={130} color={COLORS.bias} width={2} delay={0.6} dashed />
      <AnimatedLine x1={290} y1={120} x2={390} y2={120} color={COLORS.output} width={2.5} delay={0.9} />
      <Node cx={80} cy={70} r={24} fill="url(#pGrad1)" stroke={COLORS.input} label="x₁" sub="input" />
      <Node cx={80} cy={160} r={24} fill="url(#pGrad1)" stroke={COLORS.input} label="x₂" sub="input" />
      <Node cx={80} cy={210} r={18} fill="#fef9c3" stroke={COLORS.bias} label="b" sub="bias" fontSize={11} />
      <Node cx={270} cy={120} r={32} fill="url(#pGrad1)" stroke="#7c3aed" label="Σ" sub="step()" fontSize={16} />
      <Node cx={420} cy={120} r={24} fill="url(#pGrad2)" stroke={COLORS.output} label="ŷ" sub="output" />
      <LayerLabel x={80} y={30} text="INPUT LAYER" />
      <LayerLabel x={270} y={30} text="NEURON" />
      <LayerLabel x={420} y={30} text="OUTPUT" />
      {/* Weight labels */}
      <rect x={145} y={72} width={50} height={16} rx={3} fill="white" fillOpacity={0.9} />
      <text x={170} y={84} textAnchor="middle" fontSize={10} fill="#7c3aed" fontWeight="600">w₁</text>
      <rect x={145} y={142} width={50} height={16} rx={3} fill="white" fillOpacity={0.9} />
      <text x={170} y={154} textAnchor="middle" fontSize={10} fill="#4338ca" fontWeight="600">w₂</text>
    </svg>
  );
}

/* ── MLP Visualization ── */
function MLPViz() {
  const layers = [
    { nodes: [50, 120, 190], color: COLORS.input, label: 'INPUT' },
    { nodes: [40, 90, 140, 190, 210], color: COLORS.hidden, label: 'HIDDEN 1' },
    { nodes: [60, 120, 180], color: '#c084fc', label: 'HIDDEN 2' },
    { nodes: [120], color: COLORS.output, label: 'OUTPUT' },
  ];
  const xs = [60, 180, 300, 420];
  return (
    <svg viewBox="0 0 480 260" className="w-full" style={{ maxHeight: 300 }}>
      {/* Connections */}
      {layers.slice(0, -1).map((layer, li) =>
        layer.nodes.map((y1, ni) =>
          layers[li + 1].nodes.map((y2, nj) => (
            <AnimatedLine key={`${li}-${ni}-${nj}`} x1={xs[li]} y1={y1} x2={xs[li+1]} y2={y2}
              color={COLORS.conn} width={1} delay={(li * 0.3) + (ni * 0.05)} />
          ))
        )
      )}
      {/* Nodes */}
      {layers.map((layer, li) =>
        layer.nodes.map((y, ni) => (
          <Node key={`n-${li}-${ni}`} cx={xs[li]} cy={y} r={li === 0 || li === 3 ? 16 : 10}
            stroke={layer.color} label={li === 0 ? `x${ni+1}` : li === 3 ? 'ŷ' : ''} fontSize={10} />
        ))
      )}
      {layers.map((l, i) => <LayerLabel key={i} x={xs[i]} y={245} text={l.label} />)}
    </svg>
  );
}

/* ── CNN Visualization ── */
function CNNViz() {
  return (
    <svg viewBox="0 0 520 220" className="w-full" style={{ maxHeight: 260 }}>
      {/* Input Image Grid */}
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 5 }).map((_, c) => (
          <rect key={`g-${r}-${c}`} x={20 + c * 18} y={40 + r * 18}
            width={16} height={16} rx={2}
            fill={((r + c) % 3 === 0) ? '#c4b5fd' : ((r + c) % 2 === 0) ? '#e0e7ff' : '#f1f5f9'}
            stroke="#cbd5e1" strokeWidth={0.5}
            style={{ animation: `nnFade 2s ${(r + c) * 0.1}s ease-in-out infinite` }} />
        ))
      )}
      <LayerLabel x={65} y={30} text="INPUT IMAGE" />
      {/* Arrow */}
      <path d="M115,90 L140,90" stroke="#94a3b8" strokeWidth={1.5} markerEnd="url(#cnnArrow)" />
      {/* Conv Filter */}
      <rect x={148} y={65} width={50} height={50} rx={6} fill="#fef3c7" stroke="#f59e0b" strokeWidth={2}
        style={{ animation: 'nnPulse 2s ease-in-out infinite' }} />
      <text x={173} y={85} textAnchor="middle" fontSize={9} fill="#92400e" fontWeight="700">3×3</text>
      <text x={173} y={100} textAnchor="middle" fontSize={8} fill="#b45309">filter</text>
      <LayerLabel x={173} y={55} text="CONVOLUTION" />
      <path d="M205,90 L230,90" stroke="#94a3b8" strokeWidth={1.5} markerEnd="url(#cnnArrow)" />
      {/* Feature Maps */}
      {[0, 8, 16].map((off, i) => (
        <rect key={`fm-${i}`} x={238 + off} y={55 + off} width={40} height={40} rx={4}
          fill={['#ddd6fe', '#c4b5fd', '#a78bfa'][i]} stroke="#7c3aed" strokeWidth={1.5}
          style={{ animation: `nnFade 2s ${0.5 + i * 0.2}s ease-in-out infinite` }} />
      ))}
      <text x={266} y={95} textAnchor="middle" fontSize={8} fill="#5b21b6" fontWeight="600">Maps</text>
      <LayerLabel x={266} y={45} text="FEATURE MAPS" />
      <path d="M305,90 L330,90" stroke="#94a3b8" strokeWidth={1.5} markerEnd="url(#cnnArrow)" />
      {/* Pooling */}
      <rect x={338} y={65} width={36} height={36} rx={4} fill="#dbeafe" stroke="#3b82f6" strokeWidth={2} />
      <text x={356} y={86} textAnchor="middle" fontSize={8} fill="#1e40af" fontWeight="600">Pool</text>
      <LayerLabel x={356} y={55} text="POOLING" />
      <path d="M382,83 L405,83" stroke="#94a3b8" strokeWidth={1.5} markerEnd="url(#cnnArrow)" />
      {/* Dense Output */}
      {[60, 83, 106].map((y, i) => (
        <Node key={`d-${i}`} cx={430} cy={y} r={12}
          stroke={i === 1 ? COLORS.output : COLORS.hidden} label={i === 1 ? 'ŷ' : ''} fontSize={10} />
      ))}
      <LayerLabel x={430} y={140} text="OUTPUT" />
      <defs>
        <marker id="cnnArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L0,6 L8,3z" fill="#94a3b8" />
        </marker>
      </defs>
    </svg>
  );
}

/* ── RNN Visualization ── */
function RNNViz() {
  const steps = ['t-2', 't-1', 't'];
  return (
    <svg viewBox="0 0 480 220" className="w-full" style={{ maxHeight: 260 }}>
      <defs>
        <marker id="rnnArr" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
          <path d="M0,0 L0,7 L7,3.5z" fill="#8b5cf6" />
        </marker>
      </defs>
      {steps.map((label, i) => {
        const x = 100 + i * 140;
        return (
          <g key={i}>
            {/* Input */}
            <Node cx={x} cy={180} r={16} stroke={COLORS.input} label={`x(${label})`} fontSize={9} />
            {/* Hidden state */}
            <rect x={x - 28} y={75} width={56} height={40} rx={8} fill="#ede9fe" stroke="#8b5cf6" strokeWidth={2}
              style={{ animation: `nnPulse 2s ${i * 0.4}s ease-in-out infinite` }} />
            <text x={x} y={98} textAnchor="middle" fontSize={10} fill="#5b21b6" fontWeight="700">h({label})</text>
            {/* Input -> Hidden */}
            <AnimatedLine x1={x} y1={162} x2={x} y2={117} color="#818cf8" width={2} delay={i * 0.3} />
            {/* Hidden -> next Hidden */}
            {i < steps.length - 1 && (
              <line x1={x + 30} y1={95} x2={x + 108} y2={95}
                stroke="#8b5cf6" strokeWidth={2} markerEnd="url(#rnnArr)"
                strokeDasharray="100" style={{ animation: `nnDash 2s ${i * 0.4}s ease-in-out infinite` }} />
            )}
            <LayerLabel x={x} y={210} text={`STEP ${label.toUpperCase()}`} />
          </g>
        );
      })}
      {/* Recurrent loop on last */}
      <path d="M392,80 C420,50 420,50 392,70" stroke="#8b5cf6" strokeWidth={2}
        fill="none" strokeDasharray="4,3" />
      {/* Output from last */}
      <AnimatedLine x1={380} y1={75} x2={430} y2={45} color={COLORS.output} width={2} delay={1} />
      <Node cx={440} cy={38} r={16} stroke={COLORS.output} label="ŷ" fontSize={11} />
      <LayerLabel x={440} y={18} text="OUTPUT" />
      <LayerLabel x={240} y={65} text="HIDDEN STATE FLOWS FORWARD →" />
    </svg>
  );
}

/* ── LSTM Visualization ── */
function LSTMViz() {
  return (
    <svg viewBox="0 0 480 280" className="w-full" style={{ maxHeight: 320 }}>
      <defs>
        <marker id="lstmArr" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
          <path d="M0,0 L0,7 L7,3.5z" fill="#64748b" />
        </marker>
      </defs>
      {/* Cell boundary */}
      <rect x={100} y={40} width={280} height={200} rx={16} fill="#fdf2f8" stroke="#f9a8d4"
        strokeWidth={2} strokeDasharray="6,3" />
      <text x={240} y={32} textAnchor="middle" fontSize={10} fill="#be185d" fontWeight="700">LSTM CELL</text>
      {/* Cell state line */}
      <line x1={110} y1={70} x2={370} y2={70} stroke={COLORS.cell} strokeWidth={3} opacity={0.6} />
      <text x={240} y={62} textAnchor="middle" fontSize={9} fill="#2563eb" fontWeight="600">Cell State C(t) →</text>
      {/* Forget Gate */}
      <rect x={130} y={100} width={60} height={35} rx={6} fill="#fee2e2" stroke="#ef4444" strokeWidth={2}
        style={{ animation: 'nnPulse 3s 0s ease-in-out infinite' }} />
      <text x={160} y={115} textAnchor="middle" fontSize={8} fill="#991b1b" fontWeight="700">FORGET</text>
      <text x={160} y={127} textAnchor="middle" fontSize={7} fill="#b91c1c">σ gate</text>
      {/* Input Gate */}
      <rect x={210} y={100} width={60} height={35} rx={6} fill="#dbeafe" stroke="#3b82f6" strokeWidth={2}
        style={{ animation: 'nnPulse 3s 0.5s ease-in-out infinite' }} />
      <text x={240} y={115} textAnchor="middle" fontSize={8} fill="#1e3a8a" fontWeight="700">INPUT</text>
      <text x={240} y={127} textAnchor="middle" fontSize={7} fill="#1d4ed8">σ gate</text>
      {/* Output Gate */}
      <rect x={290} y={100} width={60} height={35} rx={6} fill="#d1fae5" stroke="#10b981" strokeWidth={2}
        style={{ animation: 'nnPulse 3s 1s ease-in-out infinite' }} />
      <text x={320} y={115} textAnchor="middle" fontSize={8} fill="#064e3b" fontWeight="700">OUTPUT</text>
      <text x={320} y={127} textAnchor="middle" fontSize={7} fill="#059669">σ gate</text>
      {/* Connections from gates to cell state */}
      <AnimatedLine x1={160} y1={100} x2={160} y2={75} color="#ef4444" width={1.5} delay={0} />
      <AnimatedLine x1={240} y1={100} x2={240} y2={75} color="#3b82f6" width={1.5} delay={0.4} />
      <AnimatedLine x1={320} y1={100} x2={320} y2={75} color="#10b981" width={1.5} delay={0.8} />
      {/* Input x(t) */}
      <Node cx={60} cy={190} r={20} stroke={COLORS.input} label="x(t)" fontSize={10} />
      <AnimatedLine x1={82} y1={190} x2={130} y2={135} color={COLORS.input} width={2} delay={0.2} />
      <AnimatedLine x1={82} y1={190} x2={210} y2={135} color={COLORS.input} width={2} delay={0.5} />
      <AnimatedLine x1={82} y1={190} x2={290} y2={135} color={COLORS.input} width={2} delay={0.8} />
      {/* h(t-1) */}
      <Node cx={60} cy={120} r={18} stroke="#8b5cf6" label="h(t-1)" fontSize={8} />
      <AnimatedLine x1={80} y1={120} x2={128} y2={120} color="#8b5cf6" width={1.5} delay={0.1} dashed />
      {/* Output h(t) */}
      <Node cx={420} cy={120} r={20} stroke={COLORS.output} label="h(t)" fontSize={10} />
      <AnimatedLine x1={352} y1={120} x2={398} y2={120} color={COLORS.output} width={2} delay={1.2} />
      {/* Labels */}
      <LayerLabel x={60} y={230} text="INPUT" />
      <LayerLabel x={420} y={155} text="OUTPUT" />
    </svg>
  );
}

/* ── Hopfield Visualization ── */
function HopfieldViz() {
  const nodes = [
    { x: 240, y: 40 }, { x: 370, y: 100 }, { x: 330, y: 210 },
    { x: 150, y: 210 }, { x: 110, y: 100 },
  ];
  return (
    <svg viewBox="0 0 480 270" className="w-full" style={{ maxHeight: 300 }}>
      {/* All-to-all connections */}
      {nodes.map((n1, i) =>
        nodes.map((n2, j) => i < j ? (
          <AnimatedLine key={`h-${i}-${j}`} x1={n1.x} y1={n1.y} x2={n2.x} y2={n2.y}
            color="#e879f9" width={1.5} delay={i * 0.15 + j * 0.1} />
        ) : null)
      )}
      {/* Nodes */}
      {nodes.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r={22} fill="#fdf4ff" stroke="#d946ef" strokeWidth={2.5}
            style={{ animation: `nnPulse 2.5s ${i * 0.3}s ease-in-out infinite` }} />
          <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize={12} fill="#86198f"
            fontWeight="700">s{i + 1}</text>
        </g>
      ))}
      <LayerLabel x={240} y={260} text="FULLY CONNECTED — EVERY NEURON LINKED TO EVERY OTHER" />
      {/* Memory label */}
      <rect x={340} y={20} width={130} height={36} rx={6} fill="white" stroke="#e2e8f0" strokeWidth={1} />
      <text x={405} y={35} textAnchor="middle" fontSize={9} fill="#86198f" fontWeight="600">ASSOCIATIVE</text>
      <text x={405} y={48} textAnchor="middle" fontSize={9} fill="#86198f" fontWeight="600">MEMORY</text>
    </svg>
  );
}

/* ── Main Visualizer Switch ── */
export default function NeuralNetworkVisualizer({ modelId }) {
  const vizMap = {
    perceptron: PerceptronViz,
    mlp: MLPViz,
    cnn: CNNViz,
    rnn: RNNViz,
    lstm: LSTMViz,
    hopfield: HopfieldViz,
  };
  const Viz = vizMap[modelId];
  if (!Viz) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-purple-50/30 p-4 overflow-x-auto">
      <div className="flex items-center gap-2 mb-3">
        <span className="material-symbols-outlined text-purple-600 text-[18px]">hub</span>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
          Architecture Visualization
        </p>
      </div>
      <Viz />
    </div>
  );
}
