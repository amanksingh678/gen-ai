function CNNView({ onNavigate }) {
  const [lr, setLr] = useState(0.001);
  const [epochs, setEpochs] = useState(15);
  const [filters, setFilters] = useState(16);
  const [kernelSize, setKernelSize] = useState(3);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState("");

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      setImagePreview(evt.target.result);

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const size = 28;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);

        const imgData = ctx.getImageData(0, 0, size, size).data;
        const pixels = [];
        for (let i = 0; i < imgData.length; i += 4) {
          const r = imgData[i];
          const g = imgData[i + 1];
          const b = imgData[i + 2];
          const gray = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0;
          pixels.push(gray);
        }

        setImageBase64(JSON.stringify(pixels));
        setResults(null);
      };
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  };

  const loadSampleImage = () => {
    setImagePreview("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23e2e8f0'/%3E%3Ccircle cx='50' cy='50' r='30' fill='%2394a3b8'/%3E%3Ccircle cx='35' cy='45' r='5' fill='%23334155'/%3E%3Ccircle cx='65' cy='45' r='5' fill='%23334155'/%3E%3Cpath d='M 40 65 Q 50 75 60 65' stroke='%23334155' stroke-width='4' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
    const pixels = Array(28 * 28).fill(1.0);
    for (let r = 0; r < 28; r++) {
      for (let c = 0; c < 28; c++) {
        if (Math.abs(r - 14) < 4 || Math.abs(c - 14) < 4) pixels[r * 28 + c] = 0.2;
      }
    }
    setImageBase64(JSON.stringify(pixels));
    setResults(null);
  };

  const handleTrain = async () => {
    if (!imageBase64) return alert("Please upload an image first.");
    setLoading(true);
    setResults(null);
    try {
      const payload = {
        image: imageBase64,
        learning_rate: parseFloat(lr),
        epochs: parseInt(epochs),
        filters: parseInt(filters),
        kernel_size: parseInt(kernelSize)
      };
      const res = await fetch("http://localhost:8000/cnn/train", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        throw new Error(`API returned HTTP ${res.status}`);
      }
      const resData = await res.json();
      if (resData.error) {
        alert("Server Error: " + resData.error);
      } else {
        setResults(resData);
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to backend: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderGraph = () => {
    if (!results || !results.loss_per_epoch || results.loss_per_epoch.length === 0) return null;
    const maxLoss = Math.max(...results.loss_per_epoch, ...(results.val_loss_per_epoch || []), 0.001);

    // Train Loss (Purple)
    const pointsTrain = results.loss_per_epoch.map((loss, idx) => {
      const x = (idx / (results.loss_per_epoch.length - 1 || 1)) * 100;
      const y = 100 - (loss / maxLoss) * 100;
      return `${x},${y}`;
    }).join(' ');

    // Val Loss (Amber)
    const pointsVal = (results.val_loss_per_epoch || []).map((loss, idx) => {
      const x = (idx / (results.val_loss_per_epoch.length - 1 || 1)) * 100;
      const y = 100 - (loss / maxLoss) * 100;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        <polyline points={pointsTrain} fill="none" stroke="#8b5cf6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {results.val_loss_per_epoch && (
          <polyline points={pointsVal} fill="none" stroke="#f59e0b" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeDasharray="4,2" />
        )}
      </svg>
    );
  };

  const renderFeatureMaps = () => {
    if (!results || !results.feature_maps || results.feature_maps.length === 0) return null;
    return (
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-3 text-[12px] font-bold uppercase tracking-widest text-slate-500 text-center">Learned Filters & Feature Maps</h3>
        <div className="grid grid-cols-4 gap-4">
          {results.feature_maps.map((mapArray, i) => {
            const filterArray = results.filters ? results.filters[i] : null;

            // Render a grid helper
            const renderGrid = (arr, size) => {
              if (!arr) return null;
              const minV = Math.min(...arr);
              const maxV = Math.max(...arr);
              const range = maxV - minV || 1;
              return (
                <svg viewBox={`0 0 ${size * 10} ${size * 10}`} className="w-full aspect-square border border-slate-200 rounded">
                  {arr.map((val, j) => {
                    const row = Math.floor(j / size);
                    const col = j % size;
                    const intensity = Math.floor(((val - minV) / range) * 255);
                    return <rect key={j} x={col * 10} y={row * 10} width="10" height="10" fill={`rgb(${intensity},${intensity},${intensity})`} />
                  })}
                </svg>
              );
            };

            return (
              <div key={i} className="flex flex-col items-center border border-slate-100 p-2 rounded bg-slate-50">
                <span className="text-[11px] font-bold text-slate-700 mb-2">Filter {i + 1}</span>

                {/* Filter weights */}
                {filterArray && (
                  <div className="w-8 aspect-square mb-2" title="Convolutional Filter (Weights)">
                    {renderGrid(filterArray, Math.sqrt(filterArray.length))}
                  </div>
                )}

                {/* Feature map activations */}
                <div className="w-full aspect-square" title="Resulting Feature Map (Activation)">
                  {renderGrid(mapArray, 14)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderResultsPanel = () => {
    if (!results || !results.prediction) return null;
    const finalTrainAcc = results.acc_per_epoch ? results.acc_per_epoch[results.acc_per_epoch.length - 1] : 0;
    const finalValAcc = results.val_acc_per_epoch ? results.val_acc_per_epoch[results.val_acc_per_epoch.length - 1] : 0;

    let health = "Training...";
    let healthColor = "text-slate-500";
    if (finalTrainAcc > 0 && finalValAcc > 0) {
      if (finalTrainAcc - finalValAcc > 0.15) {
        health = "Overfitting ⚠️ (Val Acc lagging)";
        healthColor = "text-rose-600";
      } else if (finalValAcc >= 0.8) {
        health = "Good Generalization ✅";
        healthColor = "text-emerald-600";
      } else {
        health = "Underfitting 📉 (Needs more epochs)";
        healthColor = "text-amber-600";
      }
    }

    return (
      <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 p-5 shadow-sm">
        <h3 className="mb-3 text-lg font-bold text-slate-900">Prediction Results</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-white p-3 rounded shadow-sm border border-indigo-100">
            <span className="block text-slate-500 text-xs uppercase font-bold tracking-wider">Identified Class</span>
            <span className="text-2xl font-black text-indigo-700">{results.prediction}</span>
          </div>
          <div className="bg-white p-3 rounded shadow-sm border border-indigo-100">
            <span className="block text-slate-500 text-xs uppercase font-bold tracking-wider">Confidence</span>
            <span className="text-2xl font-black text-indigo-700">{results.confidence.toFixed(1)}%</span>
          </div>
          <div className="bg-white p-3 rounded shadow-sm border border-indigo-100 col-span-2 flex justify-between items-center">
            <div>
              <span className="block text-slate-500 text-xs uppercase font-bold tracking-wider mb-1">Model Health</span>
              <span className={`font-bold ${healthColor}`}>{health}</span>
            </div>
            <div className="text-right">
              <span className="block text-slate-500 text-xs uppercase font-bold tracking-wider mb-1">Final Accuracy</span>
              <span className="font-mono text-slate-700">Train: {(finalTrainAcc * 100).toFixed(1)}% | Val: {(finalValAcc * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 antialiased" style={fontStyle}>
      <MainNav active="learn" onNavigate={onNavigate} searchPlaceholder="Search..." />
      <main className="mx-auto max-w-5xl flex-1 px-6 pb-20 pt-10 lg:px-8">
        <button onClick={() => onNavigate('learn')} className="mb-6 inline-flex items-center text-sm font-medium text-purple-600 hover:text-purple-700">
          <span className="material-symbols-outlined mr-1 text-[18px]">arrow_back</span>
          Back to Models
        </button>
        <h1 className="mb-8 text-3xl font-bold text-slate-900 md:text-4xl">CNN Learning Module</h1>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Theory Section */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-slate-900">1. How it Works</h2>
            <p className="mb-4 text-sm text-slate-600">
              A <strong>Convolutional Neural Network (CNN)</strong> is specifically designed for image processing. It acts like a digital eye, scanning images for patterns such as edges, shapes, and complex textures to understand what an image contains.
            </p>
            <h3 className="mb-2 font-semibold text-slate-800">CNN Workflow:</h3>
            <ul className="mb-4 list-inside list-disc text-sm text-slate-600 space-y-1">
              <li><strong>Input Image:</strong> Raw pixel data.</li>
              <li><strong>Convolution Layer:</strong> Detects distinct features via sliding filters.</li>
              <li><strong>ReLU Activation:</strong> Enhances non-linearities (makes mapping clearer).</li>
              <li><strong>Pooling Layer:</strong> Downsamples to isolate dominant features exactly.</li>
              <li><strong>Flatten & FC:</strong> Stretches the matrix into a single line to compute scores.</li>
            </ul>
            <p className="text-sm text-slate-600 border-l-2 border-amber-400 pl-3 italic">
              Example: Scanning a photo to cleanly detect if it's a "Cat" or a "Dog" based on fur textures.
            </p>
          </section>

          {/* Dataset Section */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col">
            <h2 className="mb-4 text-xl font-bold text-slate-900">2. Input Image</h2>

            <div className="flex-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-sm font-mono overflow-hidden relative">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="h-32 w-32 object-cover rounded shadow-md z-10" />
              ) : (
                <div className="text-slate-400 flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined text-4xl">image</span>
                  <span>No image selected</span>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={loadSampleImage}
                className="text-sm text-amber-600 border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition font-medium"
              >
                Load Sample
              </button>
              <label className="text-sm text-indigo-600 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition font-medium cursor-pointer inline-flex items-center">
                Upload Image
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </section>

          {/* Controls Section */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-slate-900">3. Parameters</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Learning Rate</label>
                <input type="number" step="0.01" value={lr} onChange={e => setLr(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white text-slate-900 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Epochs</label>
                <input type="number" value={epochs} onChange={e => setEpochs(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white text-slate-900 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Filters</label>
                <input type="number" value={filters} onChange={e => setFilters(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white text-slate-900 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Kernel Size</label>
                <input type="number" value={kernelSize} onChange={e => setKernelSize(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white text-slate-900 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition" />
              </div>
            </div>
            <button onClick={handleTrain} disabled={loading || (!imagePreview)} className="mt-6 w-full rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3 font-bold text-white shadow-md hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 transition">
              {loading ? 'Processing Convolutions...' : 'Train Vision Model'}
            </button>
          </section>

          {/* Graph Section */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-slate-900">4. Live Epoch Graph</h2>
            {results && !results.error ? (
              <div>
                <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
                  <div className="flex gap-4">
                    <div className="flex items-center gap-1"><div className="w-3 h-3 bg-purple-500 rounded-sm"></div> Train Loss</div>
                    <div className="flex items-center gap-1"><div className="w-3 h-3 bg-amber-500 border border-amber-600 rounded-sm border-dashed"></div> Val Loss</div>
                  </div>
                </div>
                <div className="mx-4 mb-4 relative h-48 border-l-2 border-b-2 border-slate-300 bg-slate-50">
                  {renderGraph()}
                  <div className="absolute top-0 -left-10 text-xs text-slate-400">{Math.max(...results.loss_per_epoch, ...(results.val_loss_per_epoch || [])).toFixed(2)}</div>
                  <div className="absolute bottom-0 -left-6 text-xs text-slate-400">0</div>
                </div>

                {renderResultsPanel()}

                {renderFeatureMaps()}

              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400 text-center px-4">
                {!imagePreview ? "Upload an image first" : "Click Train to start convolution analysis"}
              </div>
            )}
          </section>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}

