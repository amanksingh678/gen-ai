# 🧠 LearnoBox — Interactive Neural Network Visualizer

<div align="center">

![Platform](https://img.shields.io/badge/Platform-Web%20App-blueviolet?style=for-the-badge)
![Backend](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi)
![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react)
![AI](https://img.shields.io/badge/AI-NumPy%20%2B%20TensorFlow-FF6F00?style=for-the-badge&logo=numpy)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python)
![Deployment](https://img.shields.io/badge/Deploy-Railway-0B0D0E?style=for-the-badge&logo=railway)

**An advanced, full-stack educational platform built to visually explore, train, and understand the internal mathematics of neural network architectures — right in your browser.**

👨‍💻 **Developed by:** Raghuveer Singh (K.R. Mangalam University)

</div>

---
DEPLOYEMENT LINK - https://learno-box-production-35c6.up.railway.app/

## 📖 Table of Contents

- [🌟 What is LearnoBox?](#-what-is-learnobox)
- [🏗️ Architecture Overview](#-architecture-overview)
- [🤖 Neural Network Models Engine](#-neural-network-models-engine)
  - [1. Perceptron](#1--perceptron--the-foundation)
  - [2. Multi-Layer Perceptron (MLP)](#2--mlp--multi-layer-perceptron)
  - [3. Recurrent Neural Network (RNN)](#3--rnn--recurrent-neural-network)
  - [4. Long Short-Term Memory (LSTM)](#4--lstm--long-short-term-memory)
  - [5. Hopfield Network](#5--hopfield-network--associative-memory)
  - [6. Convolutional Neural Network (CNN) Visualizer 🌟](#6--cnn-visual-engine--convolutional-neural-network)
- [📁 Project Structure](#-project-structure)
- [🚀 Local Development Setup](#-local-development-setup)
- [☁️ Railway Deployment Guide](#-railway-deployment-guide)
- [📄 License](#-license)

---

## 🌟 What is LearnoBox?

**LearnoBox** breaks open the "black box" of Artificial Intelligence. Designed specifically for students, educators, and developers, this platform provides a hands-on visual engine for deep learning.

Instead of hiding the math behind high-level libraries, LearnoBox visualizes exactly what happens to data inside the network layer-by-layer:
- 🎛️ **Configure** neural network hyperparameters (learning rate, epochs, hidden units, filters).
- ▶️ **Train** and watch models learn live with step-by-step visual feedback.
- 📊 **Visualize** decision boundaries, hidden states, activation feature maps, and pooling matrices.

---

## 🏗️ Architecture Overview

The platform uses a decoupled, high-performance architecture.

```text
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                             │
│                                                                 │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │            React + Vite Frontend (Port 5173)            │   │
│   │                                                         │   │
│   │   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────┐  │   │
│   │   │Perceptron│  │   MLP    │  │   CNN    │  │ LSTM │  │   │
│   │   └──────────┘  └──────────┘  └──────────┘  └──────┘  │   │
│   │   ┌──────────┐  ┌──────────┐                           │   │
│   │   │   RNN    │  │Hopfield  │                           │   │
│   │   └──────────┘  └──────────┘                           │   │
│   └────────────────────┬────────────────────────────────────┘   │
│                        │ HTTP / REST API                        │
└────────────────────────┼────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────────┐
│              FastAPI Backend (Port 8000)                        │
│                                                                 │
│   /perceptron  /mlp  /cnn/analyze  /lstm  /rnn  /hopfield      │
│                                                                 │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │           TensorFlow / Pure NumPy / Scikit-learn        │   │
│   │          (Real-time model training & matrix math)       │   │
│   └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🤖 Neural Network Models Engine

### 1. 🔵 Perceptron — The Foundation
The simplest neural network unit — one neuron, one decision boundary.
- **Task:** Binary Classification (AND/OR/XOR logic).
- **Visualization:** Live animated decision boundary drawing and shifting to separate classes.

### 2. 🟢 MLP — Multi-Layer Perceptron
The classic deep learning building block.
- **Task:** Multi-class/Binary classification from uploaded CSV datasets.
- **Visualization:** Loss curves mapping the backpropagation descent over epochs.

### 3. 🟠 RNN — Recurrent Neural Network
Processes sequential data by looping outputs back as inputs.
- **Task:** Next-item sequence prediction.
- **Visualization:** Tracking the evolution of the memory vector over time.

### 4. 🟡 LSTM — Long Short-Term Memory
An advanced RNN that solves the vanishing gradient problem using complex gates.
- **Task:** Time-series forecasting and sequence generation.
- **Visualization:** Hidden state heatmaps showing exact memory retention.

### 5. 🟣 Hopfield Network — Associative Memory
A unique recurrent network that mimics human brain memory recall.
- **Task:** Pattern storage and noise correction.
- **Visualization:** Users draw a shape, corrupt it with noise, and watch the network mathematically reconstruct the original shape via Hebbian learning.

### 6. 🔴 CNN Visual Engine — Convolutional Neural Network
**[⭐ Flagship Feature]** 
Unlike standard classifiers, this engine doesn't just train on Cat/Dog datasets. It is a **pure visual feature extractor** built from scratch using NumPy.

```text
Input Image      Convolution Filters     ReLU Activation      Max Pooling
(Uploaded)   ──► [Edge, Blur, Emboss] ──► (Removes Negatives) ──► (Compression)
```

- **Task:** Upload ANY image and see exactly how computer vision works.
- **Mechanics:** Applies standard 3x3 and 5x5 kernels mathematically over your image.
- **Visualization:** Renders a stunning UI showing the original picture, grayscale conversion, the kernel matrix weights, the isolated feature maps (edges/textures glowing), and the final pooled dimensionality reduction matrices. 

---

## 📁 Project Structure

```text
LearnoBox/
│
├── 📂 backend/                  # FastAPI Python Backend
│   ├── main.py                  # API router registration & CORS
│   ├── requirements.txt         # Dependencies
│   ├── Procfile                 # Railway server deployment script
│   └── 📂 routes/               # Neural network math algorithms
│       ├── perceptron.py        
│       ├── mlp.py               
│       ├── cnn.py               # Pure NumPy CNN Convolutions
│       ├── lstm.py              
│       ├── rnn.py               
│       └── hopfield.py          
│
└── 📂 vite-project/             # React + Vite Frontend
    ├── package.json             
    └── 📂 src/                  # React source code & Visualizers
        ├── App.jsx              # Routing & CNN/Hopfield UI
        ├── PerceptronView.jsx   # Perceptron / General UI
        ├── index.css            # Tailwind + Custom CSS
        └── ...                  
```

---

## 🚀 Local Development Setup

### Prerequisites
- **Python 3.12+**
- **Node.js 18+**

### ⚙️ Backend Setup
Open a terminal and run:
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```
✅ Backend running at: **http://localhost:8000**

### 🎨 Frontend Setup
Open a second terminal and run:
```powershell
cd vite-project
npm install
npm run dev
```
✅ Frontend running at: **http://localhost:5173**

---

## ☁️ Railway Deployment Guide

This project is 100% configured for production deployment on **Railway.app** using a Monorepo setup.

### Step 1: Push to GitHub
Commit and push your entire `LearnoBox` repository to GitHub.

### Step 2: Deploy Backend
1. Go to **Railway.app** and log in via GitHub.
2. Click **New Project** → **Deploy from GitHub repo** → select `LearnoBox`.
3. Railway will generate a service. Go to this service's **Settings**.
4. Scroll to **Root Directory** and change it to `/backend`.
5. Railway detects the `Procfile` and `requirements.txt` and automatically deploys the FastAPI server.
6. Go to the **Networking** tab and click **Generate Domain** (e.g., `https://backend-production.up.railway.app`).

### Step 3: Deploy Frontend
1. In the same Railway project, click **New** → **GitHub Repo** and select the `LearnoBox` repository again to create a second service.
2. In this second service's **Settings**, change the **Root Directory** to `/vite-project`.
3. Go to the **Variables** tab for the frontend service and add a new environment variable:
   - `VITE_API_URL` = `YOUR_BACKEND_URL` (Paste the URL generated in Step 2, without a trailing slash).
4. Go to **Networking** and click **Generate Domain**.

**Boom! Your app is live! 🚀**

---

## 📄 License

This project is developed by **Raghuveer Singh** and licensed under the MIT License. Feel free to use it for educational purposes and learning!

<div align="center">
Built with ❤️ for neural network learners everywhere.
</div>
