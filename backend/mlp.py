import numpy as np

class MLP:
    def __init__(self, input_size, hidden_sizes, output_size, lr=0.01, 
                 activations=None, weight_init='random'):
        self.lr = lr
        self.input_size = input_size
        self.hidden_sizes = hidden_sizes
        self.output_size = output_size

        sizes = [input_size] + hidden_sizes + [output_size]
        
        # Activation functions per layer (default sigmoid)
        if activations is None:
            self.activation_names = ['sigmoid'] * (len(sizes) - 1)
        else:
            self.activation_names = activations
            # Pad if not enough
            while len(self.activation_names) < len(sizes) - 1:
                self.activation_names.append('sigmoid')

        self.weights = []
        self.biases = []
        self.gradients_w = []
        self.gradients_b = []

        for i in range(len(sizes) - 1):
            if weight_init == 'xavier':
                scale = np.sqrt(2.0 / (sizes[i] + sizes[i+1]))
            elif weight_init == 'he':
                scale = np.sqrt(2.0 / sizes[i])
            else:
                scale = 0.5
            self.weights.append(np.random.randn(sizes[i], sizes[i+1]) * scale)
            self.biases.append(np.zeros((1, sizes[i+1])))
            self.gradients_w.append(np.zeros_like(self.weights[-1]))
            self.gradients_b.append(np.zeros_like(self.biases[-1]))

        self.activations = []
        self.z_values = []

    # --- Activation functions ---
    def _activate(self, z, name):
        if name == 'relu':
            return np.maximum(0, z)
        elif name == 'tanh':
            return np.tanh(z)
        elif name == 'sigmoid':
            return 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))
        elif name == 'linear':
            return z
        return 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))

    def _activate_deriv(self, a, name):
        if name == 'relu':
            return (a > 0).astype(float)
        elif name == 'tanh':
            return 1.0 - a ** 2
        elif name == 'sigmoid':
            return a * (1.0 - a)
        elif name == 'linear':
            return np.ones_like(a)
        return a * (1.0 - a)

    def forward(self, x):
        self.activations = [x.copy()]
        self.z_values = []

        for i, (w, b) in enumerate(zip(self.weights, self.biases)):
            z = np.dot(self.activations[-1], w) + b
            a = self._activate(z, self.activation_names[i])
            self.z_values.append(z)
            self.activations.append(a)

        return self.activations[-1]

    def backward(self, y_true):
        error = self.activations[-1] - y_true
        loss = float(np.mean(error ** 2))

        delta = error * self._activate_deriv(
            self.activations[-1], self.activation_names[-1]
        )

        for i in reversed(range(len(self.weights))):
            a_prev = self.activations[i]
            dW = np.dot(a_prev.T, delta)
            dB = np.sum(delta, axis=0, keepdims=True)

            self.gradients_w[i] = dW.copy()
            self.gradients_b[i] = dB.copy()

            self.weights[i] -= self.lr * dW
            self.biases[i] -= self.lr * dB

            if i != 0:
                delta = np.dot(delta, self.weights[i].T) * self._activate_deriv(
                    self.activations[i], self.activation_names[i - 1]
                )

        return loss

    def get_weights(self):
        return [w.tolist() for w in self.weights]

    def get_biases(self):
        return [b.tolist() for b in self.biases]

    def get_activations(self):
        return [a.tolist() for a in self.activations]

    def get_gradients(self):
        return [g.tolist() for g in self.gradients_w]

    def get_layer_sizes(self):
        return [self.input_size] + self.hidden_sizes + [self.output_size]

    def set_weights(self, weights_list):
        for i, w in enumerate(weights_list):
            self.weights[i] = np.array(w)

    def set_learning_rate(self, lr):
        self.lr = lr

    def predict(self, x):
        return self.forward(x)

    def compute_accuracy(self, X, Y, threshold=0.5):
        preds = self.forward(X)
        if self.output_size == 1:
            pred_labels = (preds >= threshold).astype(int)
            true_labels = (Y >= threshold).astype(int)
            return float(np.mean(pred_labels == true_labels))
        else:
            pred_labels = np.argmax(preds, axis=1)
            true_labels = np.argmax(Y, axis=1)
            return float(np.mean(pred_labels == true_labels))