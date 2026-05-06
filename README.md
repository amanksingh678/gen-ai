# Project Folder - Neural Network Playground (React + D3 + FastAPI)

## Overview

This project is a custom neural-network visualizer built with:

- **Frontend:** React + D3 (`project_folder/frontend`)
- **Backend:** FastAPI + NumPy models (`project_folder/backend`)

Primary goal:

- Build an interactive, professional UI for MLP training flow (forward + backward)
- Show live epoch-based training, graph updates, and weight movement
- Support CSV-based training and dynamic model configuration

---

## Current Problem Statement

The UI appears but training behavior has been inconsistent at times due to:

- frontend/backend port mismatches
- model/data init sequence not always completed before training
- unclear training controls (epoch target not obvious)
- output-layer editing exposed in UI even though target columns should control it
- graph visibility depending on response shape (`loss_history` vs per-step `loss`)

---

## What We Are Trying To Do

1. Keep the architecture visually rich and easy to understand.
2. Make training deterministic and user-friendly:
   - initialize model
   - load CSV / select input-output columns
   - set epoch target
   - start continuous training
3. Display clear, real-time learning signals:
   - loss and accuracy across epochs
   - weight matrix updates
   - forward/backward pass animation
4. Keep MLP UX focused (reduce confusing controls for beginners).

---

## Implemented Changes So Far

### Training reliability

- Added stronger API error handling in frontend (`res.ok` + backend `error` checks).
- Improved default MLP config:
  - hidden layers: `[8, 4]`
  - learning rate: `0.03`
  - weight init: `xavier`
- Backend epoch training now **shuffles data each epoch** for better convergence.

### Epoch flow

- Added **Target Epoch** control in top bar.
- Continuous loop now stops automatically when target epoch is reached.
- Graph history now updates from either:
  - `loss_history` / `accuracy_history` (epoch response), or
  - fallback per-step values.

### UX cleanup

- Output neurons field in MLP architecture made read-only (derived from selected target column).
- Changed re-init wording to reduce confusion:
  - from `Re-Initialize Model`
  - to `Apply Model Configuration`.

---

## Why UI Still Feels Incomplete

The app is already feature-rich, but visual hierarchy can still be improved:

- too many controls visible at once for first-time users
- some cards/labels are technical and not guided by flow
- training state can be hard to read quickly in dense screens

---

## Recommended UI Improvements (Next Steps)

### 1) First-run guided flow

Add a wizard-like sequence:

1. Upload CSV
2. Select input/output columns
3. Apply model config
4. Set target epochs
5. Start training

Disable Start until all required steps complete.

### 2) Simplify MLP mode

For MLP view only:

- hide non-MLP options (Hopfield/LSTM/perceptron controls)
- show only essential controls:
  - input size
  - hidden layers
  - learning rate
  - target epochs
  - start/stop/reset

### 3) Better graph emphasis

- Larger loss/accuracy charts
- Add axis labels and current-value badges
- Add mini trend indicators (up/down arrows)

### 4) Cleaner training feedback

- Show one prominent status strip:
  - `Idle / Ready / Training / Error`
- Add progress bar:
  - `Epoch x / Target y`

### 5) Improve network readability

- Show highlighted path for current sample
- Add optional edge labels on hover (weight + gradient)
- Add legend for color encoding (positive/negative/strength)

---

## Run Instructions

### Backend

```bash
cd project_folder/backend
uvicorn main:app --reload --port 8001
```

### Frontend

```bash
cd project_folder/frontend
npm install
npm run dev
```

Then open the Vite URL shown in terminal (usually `http://localhost:5173` or next free port).

---

## Notes

- If UI does not appear, check dev server port in terminal and open the exact URL.
- If training does not start, check:
  - model initialized
  - data loaded
  - input/output columns selected
  - backend reachable on configured API base.
