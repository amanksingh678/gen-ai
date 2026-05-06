import numpy as np


class SimpleLSTM:
    """Simplified LSTM for visualization - single layer, step-based training."""

    def __init__(self, input_size, hidden_size=8, output_size=1, lr=0.01, **kwargs):
        self.input_size = input_size
        self.hidden_size = hidden_size
        self.output_size = output_size
        self.lr = lr

        scale = 0.1
        # Gate weights: [input; hidden] -> hidden
        concat_size = input_size + hidden_size

        # Forget gate
        self.Wf = np.random.randn(concat_size, hidden_size) * scale
        self.bf = np.zeros((1, hidden_size))

        # Input gate
        self.Wi = np.random.randn(concat_size, hidden_size) * scale
        self.bi = np.zeros((1, hidden_size))

        # Candidate
        self.Wc = np.random.randn(concat_size, hidden_size) * scale
        self.bc = np.zeros((1, hidden_size))

        # Output gate
        self.Wo = np.random.randn(concat_size, hidden_size) * scale
        self.bo = np.zeros((1, hidden_size))

        # Output layer
        self.Wy = np.random.randn(hidden_size, output_size) * scale
        self.by = np.zeros((1, output_size))

        # States
        self.h = np.zeros((1, hidden_size))
        self.c = np.zeros((1, hidden_size))

        # Cache for visualization
        self.gate_values = {}
        self.h_history = []
        self.c_history = []

        # Gradients
        self.grad_Wy = np.zeros_like(self.Wy)

    def _sigmoid(self, x):
        return 1.0 / (1.0 + np.exp(-np.clip(x, -500, 500)))

    def _tanh(self, x):
        return np.tanh(x)

    def forward(self, x):
        """Single timestep forward pass."""
        x = np.array(x).reshape(1, -1)

        # Concatenate input and previous hidden state
        concat = np.concatenate([x, self.h], axis=1)

        # Gates
        f = self._sigmoid(np.dot(concat, self.Wf) + self.bf)  # forget
        i = self._sigmoid(np.dot(concat, self.Wi) + self.bi)  # input
        c_hat = self._tanh(np.dot(concat, self.Wc) + self.bc)  # candidate
        o = self._sigmoid(np.dot(concat, self.Wo) + self.bo)  # output

        # Update cell state
        self.c = f * self.c + i * c_hat

        # Update hidden state
        self.h = o * self._tanh(self.c)

        # Output prediction
        y_pred = self._sigmoid(np.dot(self.h, self.Wy) + self.by)

        # Cache gate values for visualization
        self.gate_values = {
            "forget": f.tolist(),
            "input": i.tolist(),
            "candidate": c_hat.tolist(),
            "output": o.tolist(),
        }

        # Track history
        self.h_history.append(self.h.flatten().tolist())
        self.c_history.append(self.c.flatten().tolist())
        if len(self.h_history) > 50:
            self.h_history = self.h_history[-50:]
            self.c_history = self.c_history[-50:]

        self._cache = {
            "x": x, "concat": concat,
            "f": f, "i": i, "c_hat": c_hat, "o": o,
            "y_pred": y_pred,
        }

        return y_pred

    def backward(self, y_true):
        """Simplified BPTT for single timestep."""
        y_true = np.array(y_true).reshape(1, -1)
        y_pred = self._cache["y_pred"]

        error = y_pred - y_true
        loss = float(np.mean(error ** 2))

        # Output layer gradients
        dy = error * y_pred * (1 - y_pred)
        self.grad_Wy = np.dot(self.h.T, dy)
        grad_by = dy.copy()

        # Gradient flowing back to hidden
        dh = np.dot(dy, self.Wy.T)

        # Through output gate
        o = self._cache["o"]
        tanh_c = self._tanh(self.c)

        do = dh * tanh_c
        do_raw = do * o * (1 - o)

        dc = dh * o * (1 - tanh_c ** 2)

        # Through forget/input/candidate gates
        f = self._cache["f"]
        i = self._cache["i"]
        c_hat = self._cache["c_hat"]
        concat = self._cache["concat"]

        di = dc * c_hat
        di_raw = di * i * (1 - i)

        dc_hat = dc * i
        dc_hat_raw = dc_hat * (1 - c_hat ** 2)

        df = dc * self.c  # Actually previous cell state, simplified
        df_raw = df * f * (1 - f)

        # Update weights (simplified - single step)
        self.Wo -= self.lr * np.dot(concat.T, do_raw)
        self.bo -= self.lr * do_raw
        self.Wi -= self.lr * np.dot(concat.T, di_raw)
        self.bi -= self.lr * di_raw
        self.Wc -= self.lr * np.dot(concat.T, dc_hat_raw)
        self.bc -= self.lr * dc_hat_raw
        self.Wf -= self.lr * np.dot(concat.T, df_raw)
        self.bf -= self.lr * df_raw
        self.Wy -= self.lr * self.grad_Wy
        self.by -= self.lr * grad_by

        return loss

    def reset_state(self):
        """Reset hidden and cell state."""
        self.h = np.zeros((1, self.hidden_size))
        self.c = np.zeros((1, self.hidden_size))

    def get_weights(self):
        return [
            self.Wf.tolist(),
            self.Wi.tolist(),
            self.Wc.tolist(),
            self.Wo.tolist(),
            self.Wy.tolist(),
        ]

    def get_biases(self):
        return [
            self.bf.tolist(), self.bi.tolist(),
            self.bc.tolist(), self.bo.tolist(),
            self.by.tolist(),
        ]

    def get_activations(self):
        return [
            self.h.tolist(),
            self.c.tolist(),
        ]

    def get_gradients(self):
        return [self.grad_Wy.tolist()]

    def get_layer_sizes(self):
        return [self.input_size, self.hidden_size, self.output_size]

    def set_learning_rate(self, lr):
        self.lr = lr

    def compute_accuracy(self, X, Y, threshold=0.5):
        self.reset_state()
        correct = 0
        total = len(X)
        for xi, yi in zip(X, Y):
            pred = self.forward(xi.reshape(1, -1))
            if (pred[0, 0] >= threshold) == (yi[0] >= threshold):
                correct += 1
        return correct / max(total, 1)

    def get_gate_values(self):
        return self.gate_values

    def get_hidden_history(self):
        return self.h_history

    def get_cell_history(self):
        return self.c_history
