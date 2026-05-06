import numpy as np


class HopfieldNetwork:
    """Hopfield Network for pattern storage and recall with energy-based training."""

    def __init__(self, size=16, **kwargs):
        self.size = size  # number of neurons (e.g., 16 for 4x4 grid)
        self.weights = np.zeros((size, size))
        self.state = np.random.choice([-1, 1], size=size).astype(float)
        self.patterns = []
        self.energy_history = []
        self.lr = kwargs.get("lr", 0.1)

    def store_pattern(self, pattern):
        """Store a pattern using Hebbian learning."""
        p = np.array(pattern).flatten()
        if len(p) != self.size:
            raise ValueError(f"Pattern size {len(p)} != network size {self.size}")
        # Convert 0/1 to -1/1
        p = np.where(p > 0, 1.0, -1.0)
        self.patterns.append(p.copy())
        # Hebbian weight update
        self.weights += np.outer(p, p) / self.size
        np.fill_diagonal(self.weights, 0)

    def compute_energy(self):
        """Compute the energy of the current state."""
        return -0.5 * np.dot(self.state, np.dot(self.weights, self.state))

    def forward(self, x):
        """Set state and do one async update step."""
        if x is not None:
            inp = np.array(x).flatten()[:self.size]
            self.state = np.where(inp > 0, 1.0, -1.0)
        return self.state.reshape(1, -1)

    def update_step(self):
        """One asynchronous update: pick random neuron, update."""
        idx = np.random.randint(0, self.size)
        h = np.dot(self.weights[idx], self.state)
        self.state[idx] = 1.0 if h >= 0 else -1.0
        energy = self.compute_energy()
        self.energy_history.append(energy)
        return float(energy)

    def backward(self, y_true=None):
        """For Hopfield, backward = multiple async updates."""
        total_energy = 0
        for _ in range(self.size):
            total_energy = self.update_step()
        return abs(total_energy)

    def get_weights(self):
        return [self.weights.tolist()]

    def get_biases(self):
        return [np.zeros((1, self.size)).tolist()]

    def get_activations(self):
        return [self.state.reshape(1, -1).tolist()]

    def get_gradients(self):
        return [np.zeros_like(self.weights).tolist()]

    def get_layer_sizes(self):
        return [self.size]

    def set_learning_rate(self, lr):
        self.lr = lr

    def compute_accuracy(self, X, Y, threshold=0.5):
        """For Hopfield, accuracy = pattern match ratio."""
        if len(self.patterns) == 0:
            return 0.0
        best = 0
        for pat in self.patterns:
            match = np.mean(self.state == pat)
            best = max(best, match)
        return best

    def get_state_grid(self):
        """Return state as grid for visualization."""
        side = int(np.sqrt(self.size))
        if side * side != self.size:
            return self.state.tolist()
        return self.state.reshape(side, side).tolist()

    def get_energy_history(self):
        return self.energy_history
