// ─────────────────────────────────────────────────────────────
//  modelData.js  —  Structured theory content for 6 NN models
// ─────────────────────────────────────────────────────────────

export const modelData = [
  // ── 1. Perceptron ──────────────────────────────────────────
  {
    id: 'perceptron',
    step: 1,
    name: 'Perceptron',
    icon: 'blur_on',
    difficulty: 'Beginner',
    difficultyClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
    color: '#10b981',
    gradient: 'from-emerald-500 to-teal-500',
    shortDescription:
      'The simplest neural unit: weighted inputs, bias, and a step or activation output.',
    definition:
      'A Perceptron is the simplest type of neural network. It takes input values, multiplies them with weights, adds a bias, and then decides the output using a step function. Think of it as a single neuron that makes a simple yes/no decision.',
    realWorldExample:
      'Imagine a teacher deciding if a student will pass or fail based on two factors — study hours and attendance percentage. The Perceptron weighs each factor, adds them up, and gives a Pass (1) or Fail (0) decision.',
    whyWeUseIt:
      'It is the foundation of all neural networks. Understanding how a Perceptron works helps you understand how every other model builds on top of it. It is perfect for simple, linearly separable problems.',
    howItWorks: [
      { step: 1, title: 'Receive Inputs', detail: 'The model receives numerical input values (e.g., study hours = 5, attendance = 80%).' },
      { step: 2, title: 'Multiply by Weights', detail: 'Each input gets multiplied by a learnable weight that shows how important that input is.' },
      { step: 3, title: 'Add Bias', detail: 'A bias value is added to shift the decision boundary, like a threshold adjuster.' },
      { step: 4, title: 'Sum Everything', detail: 'All weighted inputs plus bias are added together: z = w₁·x₁ + w₂·x₂ + b.' },
      { step: 5, title: 'Apply Activation', detail: 'A step function checks: if z ≥ 0, output = 1 (yes). If z < 0, output = 0 (no).' },
    ],
    formula: {
      expression: 'y = step(w₁·x₁ + w₂·x₂ + b)',
      explanation:
        'The model gives importance to each input using weights (w₁, w₂), adds a bias value (b), sums everything, and passes the result through a step function to make a final decision — 1 or 0.',
    },
    workflow: {
      input: 'Numerical features (e.g., hours studied, attendance %)',
      processing: 'Weighted sum + bias → Step activation function',
      output: 'Binary classification: 1 (Pass) or 0 (Fail)',
    },
    advantages: [
      'Extremely simple and fast to train',
      'Great for understanding the basics of neural networks',
      'Works well for linearly separable problems',
      'Low computational cost',
    ],
    limitations: [
      'Cannot solve non-linear problems (e.g., XOR problem)',
      'Only supports binary classification',
      'Single layer — no ability to learn complex patterns',
      'Requires linearly separable data',
    ],
    realLifeApplications: [
      { name: 'Spam Detection', icon: 'mail', detail: 'Simple email spam vs not-spam classification' },
      { name: 'Medical Screening', icon: 'medical_services', detail: 'Basic pass/fail health test results' },
      { name: 'Quality Control', icon: 'verified', detail: 'Accept/reject product on assembly line' },
    ],
    beginnerSummary:
      'A Perceptron is like a single brain cell that takes some numbers, weighs how important each is, adds them up, and says YES or NO. It is the building block of all neural networks!',
    visualizationType: 'perceptron',
  },

  // ── 2. Multi-Layer Perceptron (MLP) ────────────────────────
  {
    id: 'mlp',
    step: 2,
    name: 'Multi-Layer Perceptron (MLP)',
    icon: 'account_tree',
    difficulty: 'Beginner',
    difficultyClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
    color: '#6366f1',
    gradient: 'from-indigo-500 to-violet-500',
    shortDescription:
      'Stacked layers of neurons that learn non-linear decision boundaries.',
    definition:
      'A Multi-Layer Perceptron is a neural network with multiple layers — an input layer, one or more hidden layers, and an output layer. Unlike a single Perceptron, it can learn complex, non-linear patterns by stacking neurons and using activation functions like ReLU or Sigmoid.',
    realWorldExample:
      'Predicting whether a loan application will be approved based on income, credit score, employment history, and other factors that interact in complex ways a single Perceptron cannot capture.',
    whyWeUseIt:
      'When data is not linearly separable (most real-world data), we need multiple layers to learn the hidden patterns. MLP is the workhorse of deep learning — it can approximate any function!',
    howItWorks: [
      { step: 1, title: 'Input Layer', detail: 'Data enters the network (e.g., 2 features like study hours and attendance).' },
      { step: 2, title: 'Hidden Layers', detail: 'Multiple layers of neurons process the data, each discovering different patterns.' },
      { step: 3, title: 'Activation Functions', detail: 'ReLU or Sigmoid functions add non-linearity, allowing the network to learn curves, not just lines.' },
      { step: 4, title: 'Forward Pass', detail: 'Data flows forward through all layers, producing a prediction at the output.' },
      { step: 5, title: 'Loss Calculation', detail: 'The error between prediction and actual result is calculated using a loss function.' },
      { step: 6, title: 'Backpropagation', detail: 'The error flows backward, updating all weights to improve future predictions.' },
    ],
    formula: {
      expression: 'output = σ(W₃ · ReLU(W₂ · ReLU(W₁ · x + b₁) + b₂) + b₃)',
      explanation:
        'Each layer multiplies inputs by weights (W), adds bias (b), and applies an activation function (ReLU or Sigmoid σ). The result of one layer becomes the input for the next. This stacking is what makes the network "deep".',
    },
    workflow: {
      input: 'Multiple numerical features (any structured data)',
      processing: 'Forward propagation through hidden layers → Loss calculation → Backpropagation',
      output: 'Classification (pass/fail) or regression (continuous value)',
    },
    advantages: [
      'Can learn complex, non-linear patterns',
      'Universal function approximator (can learn any mapping)',
      'Works with various types of structured data',
      'Scalable — add more layers/neurons for harder problems',
    ],
    limitations: [
      'Requires more data and compute than a Perceptron',
      'Can overfit if the network is too large for the data',
      'Training can be slow with many layers',
      'Harder to interpret than simple models',
    ],
    realLifeApplications: [
      { name: 'Fraud Detection', icon: 'security', detail: 'Detecting fraudulent credit card transactions' },
      { name: 'Price Prediction', icon: 'trending_up', detail: 'Predicting house prices from multiple features' },
      { name: 'Medical Diagnosis', icon: 'health_and_safety', detail: 'Diagnosing diseases from patient data' },
    ],
    beginnerSummary:
      'An MLP is like a team of Perceptrons working together in layers. The first layer sees the raw data, middle layers find hidden patterns, and the last layer gives the final answer. It is the foundation of deep learning!',
    visualizationType: 'mlp',
  },

  // ── 3. Convolutional Neural Network (CNN) ──────────────────
  {
    id: 'cnn',
    step: 3,
    name: 'Convolutional Neural Network (CNN)',
    icon: 'grid_view',
    difficulty: 'Intermediate',
    difficultyClass: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80',
    color: '#f59e0b',
    gradient: 'from-amber-500 to-orange-500',
    shortDescription:
      'Spatial filters and pooling for images, video, and grid-like data.',
    definition:
      'A CNN is a neural network designed specifically for processing grid-like data such as images. It uses special "filters" (small windows) that slide across the image to detect features like edges, shapes, and textures — just like how your eyes focus on different parts of a picture.',
    realWorldExample:
      'Your phone\'s camera app recognizing faces in photos. The CNN scans the image with filters to first detect edges, then shapes like eyes and nose, and finally recognizes it as a face.',
    whyWeUseIt:
      'Regular neural networks treat each pixel independently, losing spatial relationships. CNNs preserve the spatial structure of images, making them incredibly powerful for any visual task.',
    howItWorks: [
      { step: 1, title: 'Input Image', detail: 'An image enters the network as a grid of pixel values (e.g., 32×32 pixels with RGB colors).' },
      { step: 2, title: 'Convolution', detail: 'Small filters (e.g., 3×3) slide across the image, detecting specific features like edges or corners.' },
      { step: 3, title: 'Feature Maps', detail: 'Each filter produces a feature map showing where that feature was detected in the image.' },
      { step: 4, title: 'Pooling', detail: 'Feature maps are shrunk (e.g., max pooling) to reduce size and keep only the strongest features.' },
      { step: 5, title: 'Flatten & Dense', detail: 'The 2D feature maps are flattened into a 1D vector and fed to dense (MLP) layers.' },
      { step: 6, title: 'Classification', detail: 'The final layer outputs probabilities for each class (e.g., cat, dog, car).' },
    ],
    formula: {
      expression: 'Feature Map = ReLU(Input ⊛ Filter + bias)',
      explanation:
        'The ⊛ symbol means "convolution" — sliding the filter across the input and computing dot products at each position. ReLU removes negative values. The result is a feature map showing where patterns were found.',
    },
    workflow: {
      input: 'Image (grid of pixel values)',
      processing: 'Convolution layers → ReLU → Pooling → Flatten → Dense layers',
      output: 'Image class label (e.g., "cat", "dog", digit "7")',
    },
    advantages: [
      'Automatically learns important features from images',
      'Preserves spatial relationships between pixels',
      'Weight sharing reduces the number of parameters',
      'Translation invariant — detects features regardless of position',
    ],
    limitations: [
      'Requires large amounts of labeled image data',
      'Computationally expensive to train (GPU recommended)',
      'Not ideal for non-spatial data (text, tabular)',
      'Can struggle with very different viewpoints of objects',
    ],
    realLifeApplications: [
      { name: 'Face Recognition', icon: 'face', detail: 'Unlocking your phone with your face' },
      { name: 'Self-Driving Cars', icon: 'directions_car', detail: 'Detecting objects on the road' },
      { name: 'Medical Imaging', icon: 'radiology', detail: 'Detecting tumors in X-rays and MRIs' },
    ],
    beginnerSummary:
      'A CNN is like a detective examining a photo with a magnifying glass. It slides the glass across the image, looking for clues (edges, shapes, patterns). First it finds simple features, then combines them to understand the full picture!',
    visualizationType: 'cnn',
  },

  // ── 4. Recurrent Neural Network (RNN) ──────────────────────
  {
    id: 'rnn',
    step: 4,
    name: 'Recurrent Neural Network (RNN)',
    icon: 'repeat',
    difficulty: 'Intermediate',
    difficultyClass: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80',
    color: '#8b5cf6',
    gradient: 'from-violet-500 to-purple-500',
    shortDescription:
      'Hidden state over sequences — ideal for time series and ordered inputs.',
    definition:
      'An RNN is a neural network that has "memory." Unlike regular networks that process each input independently, an RNN remembers what it saw before using a hidden state. This makes it perfect for sequences where order matters — like words in a sentence or stock prices over time.',
    realWorldExample:
      'When you type a message and your phone suggests the next word, an RNN-like model is predicting what word comes next based on all the words you have typed so far.',
    whyWeUseIt:
      'Many real-world problems involve sequences — text, speech, music, stock prices. Regular neural networks cannot handle ordered data because they have no memory. RNNs solve this by keeping a running summary of what they have seen.',
    howItWorks: [
      { step: 1, title: 'Sequence Input', detail: 'Data arrives one step at a time (e.g., word by word, or time step by time step).' },
      { step: 2, title: 'Hidden State', detail: 'At each step, the RNN updates its hidden state — a summary of everything it has seen so far.' },
      { step: 3, title: 'Recurrent Loop', detail: 'The hidden state from the previous step is fed back as input to the current step.' },
      { step: 4, title: 'Process Each Step', detail: 'At each time step: h(t) = tanh(W·x(t) + U·h(t-1) + b). New info combines with old memory.' },
      { step: 5, title: 'Output', detail: 'After processing all steps, the final hidden state (or all states) produces the output.' },
    ],
    formula: {
      expression: 'h(t) = tanh(W·x(t) + U·h(t-1) + b)',
      explanation:
        'At each time step t, the hidden state h(t) is computed by combining the current input x(t) with the previous hidden state h(t-1) using weights W and U, then squishing the result with tanh. This is the "memory" mechanism.',
    },
    workflow: {
      input: 'Sequence data (text, time series, audio frames)',
      processing: 'Process one step at a time, carrying hidden state forward through the recurrent loop',
      output: 'Next value prediction, sequence classification, or generated sequence',
    },
    advantages: [
      'Can handle variable-length sequences',
      'Maintains memory of previous inputs',
      'Shares weights across time steps (efficient)',
      'Natural fit for sequential/temporal data',
    ],
    limitations: [
      'Vanishing gradient problem — forgets long-ago information',
      'Slow to train (cannot parallelize across time steps)',
      'Struggles with very long sequences',
      'Gradient exploding can cause unstable training',
    ],
    realLifeApplications: [
      { name: 'Text Prediction', icon: 'keyboard', detail: 'Autocomplete and next-word suggestion' },
      { name: 'Speech Recognition', icon: 'mic', detail: 'Converting spoken words to text' },
      { name: 'Stock Forecasting', icon: 'show_chart', detail: 'Predicting future prices from past trends' },
    ],
    beginnerSummary:
      'An RNN is like reading a book one word at a time while keeping notes. At each word, you update your notes with the new information. By the end, your notes contain a summary of the entire story. That summary is the hidden state!',
    visualizationType: 'rnn',
  },

  // ── 5. Long Short-Term Memory (LSTM) ───────────────────────
  {
    id: 'lstm',
    step: 5,
    name: 'Long Short-Term Memory (LSTM)',
    icon: 'memory',
    difficulty: 'Advanced',
    difficultyClass: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80',
    color: '#ef4444',
    gradient: 'from-rose-500 to-pink-500',
    shortDescription:
      'Gated memory cells that capture long-range dependencies in sequences.',
    definition:
      'An LSTM is an advanced version of RNN that solves the vanishing gradient problem using special "gates." These gates act like valves that control what information to remember, what to forget, and what to output. This allows LSTMs to remember important information over very long sequences.',
    realWorldExample:
      'A language translator reading a long paragraph. It needs to remember the subject mentioned at the beginning even when translating the last sentence. Regular RNNs forget — LSTMs remember through their cell state.',
    whyWeUseIt:
      'Regular RNNs forget information from earlier in the sequence (vanishing gradients). LSTMs have a special cell state that acts like a conveyor belt, carrying important information across many time steps without degradation.',
    howItWorks: [
      { step: 1, title: 'Forget Gate', detail: 'Decides what old information to throw away from the cell state. "Should I forget this?" — outputs a value between 0 (forget) and 1 (keep).' },
      { step: 2, title: 'Input Gate', detail: 'Decides what new information to store in the cell state. "Is this input worth remembering?"' },
      { step: 3, title: 'Cell State Update', detail: 'The cell state is updated: old info × forget gate + new info × input gate. This is the long-term memory.' },
      { step: 4, title: 'Output Gate', detail: 'Decides what part of the cell state to output as the hidden state. "What should I share with the next step?"' },
      { step: 5, title: 'Hidden State', detail: 'The filtered cell state becomes the hidden state, which is passed to the next time step and used for predictions.' },
    ],
    formula: {
      expression: 'f(t) = σ(Wf·[h(t-1), x(t)] + bf)\ni(t) = σ(Wi·[h(t-1), x(t)] + bi)\nC(t) = f(t)⊙C(t-1) + i(t)⊙tanh(Wc·[h(t-1), x(t)] + bc)\no(t) = σ(Wo·[h(t-1), x(t)] + bo)\nh(t) = o(t) ⊙ tanh(C(t))',
      explanation:
        'The LSTM has 3 gates (forget f, input i, output o) that use sigmoid (σ) to produce values between 0–1. The cell state C is the long-term memory: old memory × forget gate + new memory × input gate. The hidden state h is the filtered cell state through the output gate.',
    },
    workflow: {
      input: 'Long sequences (paragraphs of text, months of data, long audio clips)',
      processing: 'Forget gate → Input gate → Cell state update → Output gate at each time step',
      output: 'Long-range predictions, translations, or sequence generation',
    },
    advantages: [
      'Solves the vanishing gradient problem',
      'Can remember information over very long sequences',
      'Gates provide fine-grained control over memory',
      'State-of-the-art for many sequence tasks',
    ],
    limitations: [
      'More complex and slower than basic RNNs',
      'Requires more memory and compute',
      'Still sequential — hard to parallelize',
      'Being replaced by Transformers for some tasks',
    ],
    realLifeApplications: [
      { name: 'Machine Translation', icon: 'translate', detail: 'Translating sentences between languages' },
      { name: 'Music Generation', icon: 'music_note', detail: 'Composing melodies note by note' },
      { name: 'Anomaly Detection', icon: 'warning', detail: 'Detecting unusual patterns in sensor data' },
    ],
    beginnerSummary:
      'An LSTM is like a smart notebook with 3 special rules: (1) Forget Gate — erase old notes you do not need anymore, (2) Input Gate — write only important new notes, (3) Output Gate — share only relevant notes with others. This lets it remember key facts over very long stories!',
    visualizationType: 'lstm',
  },

  // ── 6. Hopfield Network ────────────────────────────────────
  {
    id: 'hopfield',
    step: 6,
    name: 'Hopfield Network',
    icon: 'hub',
    difficulty: 'Advanced',
    difficultyClass: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80',
    color: '#ec4899',
    gradient: 'from-pink-500 to-fuchsia-500',
    shortDescription:
      'Associative memory via energy minimization and recurrent symmetric weights.',
    definition:
      'A Hopfield Network is a fully connected recurrent neural network used for pattern storage and recall (associative memory). Every neuron is connected to every other neuron. When you give it a noisy or partial pattern, it can recall the closest stored pattern — like remembering a complete memory from a small hint.',
    realWorldExample:
      'Imagine seeing a friend\'s face with sunglasses on. Even though part of the face is hidden, your brain "fills in the blanks" and recognizes them. A Hopfield Network does the same thing — it stores patterns and recalls the full pattern from a partial input.',
    whyWeUseIt:
      'It demonstrates how networks can store and recall memories. The concept of energy minimization and attractor states is fundamental to understanding modern deep learning techniques like Boltzmann machines.',
    howItWorks: [
      { step: 1, title: 'Store Patterns', detail: 'Training patterns are stored by computing weight matrix W = Σ(pattern × patternᵀ). Each pattern creates an energy minimum.' },
      { step: 2, title: 'Input Noisy Pattern', detail: 'A corrupted or partial version of a stored pattern is given as input to the network.' },
      { step: 3, title: 'Neuron Updates', detail: 'Neurons update asynchronously: each neuron computes its weighted sum and flips to +1 or -1.' },
      { step: 4, title: 'Energy Minimization', detail: 'Each update reduces the network\'s energy. The network "rolls downhill" toward the nearest energy minimum.' },
      { step: 5, title: 'Pattern Recalled', detail: 'The network converges to a stable state — the closest stored pattern. The noisy input is "cleaned up."' },
    ],
    formula: {
      expression: 'E = -½ Σᵢ Σⱼ wᵢⱼ·sᵢ·sⱼ',
      explanation:
        'The energy E measures how "unstable" the network is. Each neuron state s is +1 or -1. The weights w connect neurons. The network always moves toward lower energy states. Stored patterns are at energy minimums — like valleys in a landscape.',
    },
    workflow: {
      input: 'Noisy or partial binary pattern (e.g., corrupted image)',
      processing: 'Iterative neuron updates → Energy minimization → Convergence to nearest stored pattern',
      output: 'Recalled clean pattern (the closest stored memory)',
    },
    advantages: [
      'Simple and elegant mathematical foundation',
      'Can store and recall multiple patterns',
      'Guaranteed convergence to stable states',
      'Models associative memory (content-addressable)',
    ],
    limitations: [
      'Limited storage capacity (~0.15N patterns for N neurons)',
      'Can converge to spurious (wrong) patterns',
      'All-to-all connections scale poorly (O(N²) weights)',
      'Only works with binary patterns',
    ],
    realLifeApplications: [
      { name: 'Pattern Recovery', icon: 'image_search', detail: 'Restoring corrupted images or data' },
      { name: 'Optimization', icon: 'tune', detail: 'Solving combinatorial optimization problems' },
      { name: 'Memory Models', icon: 'psychology', detail: 'Modeling how biological brains store memories' },
    ],
    beginnerSummary:
      'A Hopfield Network is like a room full of magnets — each neuron is connected to every other. When you store a pattern, the magnets align in a specific way. When you give it a broken pattern, the magnets pull each other until they snap back into the closest stored arrangement. That is associative memory!',
    visualizationType: 'hopfield',
  },
];

export const roadmapSteps = modelData.map((m) => ({
  step: m.step,
  id: m.id,
  title: m.name,
  detail: m.shortDescription,
  icon: m.icon,
  color: m.color,
  gradient: m.gradient,
  difficulty: m.difficulty,
  difficultyClass: m.difficultyClass,
}));
