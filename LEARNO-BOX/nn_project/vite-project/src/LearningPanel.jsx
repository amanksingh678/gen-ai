import { useState } from 'react';
import NeuralNetworkVisualizer from './NeuralNetworkVisualizer.jsx';

/* ── Reusable sub-components ── */

function StepCard({ step, title, detail, isActive }) {
  return (
    <div className={`flex gap-3 rounded-lg border p-3 transition-all duration-300 ${
      isActive ? 'border-purple-300 bg-purple-50 shadow-sm' : 'border-slate-100 bg-white hover:border-purple-200 hover:bg-purple-50/30'
    }`} style={{ animation: `nnSlideUp 0.4s ${step * 0.08}s both` }}>
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-xs font-bold text-white shadow-md">
        {step}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{detail}</p>
      </div>
    </div>
  );
}

function FormulaCard({ formula }) {
  return (
    <div className="rounded-xl border border-indigo-200/60 bg-gradient-to-r from-indigo-50 to-purple-50 p-5 shadow-sm"
      style={{ animation: 'nnSlideUp 0.5s 0.2s both' }}>
      <div className="flex items-center gap-2 mb-3">
        <span className="material-symbols-outlined text-indigo-600 text-[20px]">function</span>
        <h4 className="text-sm font-bold uppercase tracking-wider text-indigo-700">Key Formula</h4>
      </div>
      <div className="rounded-lg bg-white/80 border border-indigo-100 p-3 font-mono text-sm text-slate-800 whitespace-pre-line mb-3 shadow-inner">
        {formula.expression}
      </div>
      <p className="text-xs leading-relaxed text-slate-600">
        <span className="font-semibold text-indigo-700">In simple words: </span>
        {formula.explanation}
      </p>
    </div>
  );
}

function WorkflowSection({ workflow }) {
  const items = [
    { icon: 'input', label: 'Input', text: workflow.input, color: 'indigo' },
    { icon: 'settings', label: 'Processing', text: workflow.processing, color: 'purple' },
    { icon: 'output', label: 'Output', text: workflow.output, color: 'emerald' },
  ];
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      style={{ animation: 'nnSlideUp 0.5s 0.3s both' }}>
      <div className="flex items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-purple-600 text-[20px]">route</span>
        <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700">Data Workflow</h4>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        {items.map((item, i) => (
          <div key={i} className="flex flex-1 flex-col items-center">
            <div className={`flex items-center gap-2 rounded-lg border bg-${item.color}-50 border-${item.color}-200/60 p-3 w-full`}>
              <span className={`material-symbols-outlined text-${item.color}-600 text-[18px]`}>{item.icon}</span>
              <div className="min-w-0">
                <p className={`text-[10px] font-bold uppercase tracking-wider text-${item.color}-600 mb-0.5`}>{item.label}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{item.text}</p>
              </div>
            </div>
            {i < items.length - 1 && (
              <span className="material-symbols-outlined text-slate-300 my-1 sm:hidden">arrow_downward</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ApplicationCards({ apps }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {apps.map((app, i) => (
        <div key={i} className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
          style={{ animation: `nnSlideUp 0.4s ${0.4 + i * 0.1}s both` }}>
          <span className="material-symbols-outlined text-purple-500 text-[22px] mb-2 block">{app.icon}</span>
          <p className="text-sm font-semibold text-slate-900 mb-1">{app.name}</p>
          <p className="text-xs text-slate-500 leading-relaxed">{app.detail}</p>
        </div>
      ))}
    </div>
  );
}

function ProConColumns({ advantages, limitations }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      style={{ animation: 'nnSlideUp 0.5s 0.5s both' }}>
      <div className="rounded-lg border border-emerald-200/60 bg-emerald-50/50 p-4">
        <div className="flex items-center gap-1.5 mb-3">
          <span className="material-symbols-outlined text-emerald-600 text-[18px]">thumb_up</span>
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700">Advantages</h4>
        </div>
        <ul className="space-y-1.5">
          {advantages.map((a, i) => (
            <li key={i} className="flex gap-2 text-xs text-slate-600">
              <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>{a}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-lg border border-rose-200/60 bg-rose-50/50 p-4">
        <div className="flex items-center gap-1.5 mb-3">
          <span className="material-symbols-outlined text-rose-600 text-[18px]">thumb_down</span>
          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700">Limitations</h4>
        </div>
        <ul className="space-y-1.5">
          {limitations.map((l, i) => (
            <li key={i} className="flex gap-2 text-xs text-slate-600">
              <span className="text-rose-400 mt-0.5 shrink-0">✗</span>{l}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SummaryCard({ summary }) {
  return (
    <div className="rounded-xl border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50 p-5 shadow-sm"
      style={{ animation: 'nnSlideUp 0.5s 0.6s both' }}>
      <div className="flex items-center gap-2 mb-3">
        <span className="material-symbols-outlined text-purple-600 text-[20px]">lightbulb</span>
        <h4 className="text-sm font-bold text-purple-800">Remember This in Simple Words</h4>
      </div>
      <p className="text-sm leading-relaxed text-slate-700 italic">"{summary}"</p>
    </div>
  );
}

/* ── Main Learning Panel ── */
export default function LearningPanel({ model, onNavigateToTraining, onClose }) {
  const [activeStep, setActiveStep] = useState(1);

  if (!model) return null;

  return (
    <div className="mt-8 rounded-2xl border border-purple-200/60 bg-white shadow-xl shadow-purple-500/5 overflow-hidden"
      style={{ animation: 'nnSlideDown 0.5s ease-out' }}>

      {/* Header */}
      <div className={`bg-gradient-to-r ${model.gradient} px-6 py-5 text-white relative overflow-hidden`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
        <div className="relative flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <span className="material-symbols-outlined text-[26px]">{model.icon}</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-white/70 text-xs font-semibold uppercase tracking-wider">Step {model.step} of 6</span>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">{model.difficulty}</span>
              </div>
              <h2 className="text-xl font-bold">{model.name}</h2>
            </div>
          </div>
          <button onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6 space-y-6">

        {/* Definition */}
        <section style={{ animation: 'nnSlideUp 0.4s 0.1s both' }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-purple-600 text-[20px]">menu_book</span>
            <h3 className="text-base font-bold text-slate-900">What is {model.name.split(' (')[0]}?</h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">{model.definition}</p>
        </section>

        {/* Real-World Example */}
        <div className="rounded-lg border border-amber-200/60 bg-amber-50/50 p-4"
          style={{ animation: 'nnSlideUp 0.4s 0.15s both' }}>
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-amber-600 text-[18px]">emoji_objects</span>
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700">Real-World Example</h4>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">{model.realWorldExample}</p>
        </div>

        {/* Why We Use It */}
        <div className="rounded-lg border border-sky-200/60 bg-sky-50/50 p-4"
          style={{ animation: 'nnSlideUp 0.4s 0.18s both' }}>
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-sky-600 text-[18px]">help_outline</span>
            <h4 className="text-xs font-bold uppercase tracking-wider text-sky-700">Why Do We Use It?</h4>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">{model.whyWeUseIt}</p>
        </div>

        {/* How It Works - Step by Step */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-purple-600 text-[20px]">timeline</span>
            <h3 className="text-base font-bold text-slate-900">How It Works — Step by Step</h3>
          </div>
          <div className="space-y-2">
            {model.howItWorks.map((s) => (
              <StepCard key={s.step} step={s.step} title={s.title} detail={s.detail}
                isActive={s.step === activeStep}  />
            ))}
          </div>
        </section>

        {/* Formula */}
        <FormulaCard formula={model.formula} />

        {/* Visualization */}
        <section style={{ animation: 'nnSlideUp 0.5s 0.25s both' }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-purple-600 text-[20px]">visibility</span>
            <h3 className="text-base font-bold text-slate-900">Network Architecture</h3>
          </div>
          <NeuralNetworkVisualizer modelId={model.id} />
        </section>

        {/* Workflow */}
        <WorkflowSection workflow={model.workflow} />

        {/* Real-Life Applications */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-purple-600 text-[20px]">public</span>
            <h3 className="text-base font-bold text-slate-900">Real-Life Applications</h3>
          </div>
          <ApplicationCards apps={model.realLifeApplications} />
        </section>

        {/* Advantages & Limitations */}
        <ProConColumns advantages={model.advantages} limitations={model.limitations} />

        {/* Beginner Summary */}
        <SummaryCard summary={model.beginnerSummary} />

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button onClick={() => onNavigateToTraining(model.id)}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-purple-500 hover:shadow-lg">
            <span className="material-symbols-outlined text-[18px]">science</span>
            Start Practicing — Train {model.name.split(' (')[0]}
          </button>
          <button onClick={onClose}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 hover:shadow-md">
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            Back to Models
          </button>
        </div>
      </div>
    </div>
  );
}
