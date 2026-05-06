import numpy as np


class Perceptron:
    """Single-layer perceptron with step-based training."""

    def __init__(self, input_size, output_size=1, lr=0.1, **kwargs):
        self.input_size = input_size
        self.output_size = output_size
        self.lr = lr
        self.weights = np.random.randn(input_size, output_size) * 0.5
        self.bias = np.zeros((1, output_size))
        self.activations = []
        self.z_values = []
        self.gradients_w = np.zeros_like(self.weights)

    def forward(self, x):
        self.activations = [x.copy()]
        z = np.dot(x, self.weights) + self.bias
        self.z_values = [z]
        # Sigmoid activation for output
        a = 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))
        self.activations.append(a)
        return a

    def backward(self, y_true):
        error = self.activations[-1] - y_true
        loss = float(np.mean(error ** 2))
        delta = error * self.activations[-1] * (1 - self.activations[-1])
        self.gradients_w = np.dot(self.activations[0].T, delta)
        grad_b = np.sum(delta, axis=0, keepdims=True)
        self.weights -= self.lr * self.gradients_w
        self.bias -= self.lr * grad_b
        return loss

    def get_weights(self):
        return [self.weights.tolist()]

    def get_biases(self):
        return [self.bias.tolist()]

    def get_activations(self):
        return [a.tolist() for a in self.activations]

    def get_gradients(self):
        return [self.gradients_w.tolist()]

    def get_layer_sizes(self):
        return [self.input_size, self.output_size]

    def set_learning_rate(self, lr):
        self.lr = lr

    def compute_accuracy(self, X, Y, threshold=0.5):
        preds = self.forward(X)
        pred_labels = (preds >= threshold).astype(int)
        true_labels = (Y >= threshold).astype(int)
        return float(np.mean(pred_labels == true_labels))

    def get_decision_boundary(self):
        """Return w1, w2, b for decision line: w1*x1 + w2*x2 + b = 0"""
        if self.input_size == 2 and self.output_size == 1:
            return {
                "w1": float(self.weights[0, 0]),
                "w2": float(self.weights[1, 0]),
                "b": float(self.bias[0, 0]),
            }
        return None
