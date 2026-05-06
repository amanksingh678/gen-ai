from fastapi import APIRouter, UploadFile, File
from pydantic import BaseModel
import numpy as np
import csv
import io
from mlp import MLP
from perceptron import Perceptron
from hopfield import HopfieldNetwork
from lstm import SimpleLSTM

router = APIRouter()

# --- Global State ---
model = None
model_type = "mlp"
X_train = None
Y_train = None
index = 0
epoch = 0
step_count = 0
loss_history = []
accuracy_history = []
feature_names = []
target_name = ""


# --- Request Models ---
class InitRequest(BaseModel):
    model_type: str = "mlp"  # "mlp", "perceptron", "hopfield", "lstm"
    input_size: int = 2
    hidden_layers: list[int] | None = None
    output_size: int = 1
    learning_rate: float = 0.01
    activations: list[str] | None = None
    weight_init: str = "random"
    # Hopfield-specific
    hopfield_size: int | None = None
    # LSTM-specific
    hidden_size: int | None = None


class ConfigUpdateRequest(BaseModel):
    learning_rate: float | None = None


class ManualWeightsRequest(BaseModel):
    weights: list[list[list[float]]]


class DataRequest(BaseModel):
    data: list[list[float]]
    input_columns: list[int] | None = None
    output_columns: list[int] | None = None


class HopfieldPatternRequest(BaseModel):
    pattern: list[float]


# --- Helper: create model ---
def create_model(req: InitRequest):
    if req.model_type == "perceptron":
        return Perceptron(
            input_size=req.input_size,
            output_size=req.output_size,
            lr=req.learning_rate,
        )
    elif req.model_type == "hopfield":
        size = req.hopfield_size or 16
        return HopfieldNetwork(size=size, lr=req.learning_rate)
    elif req.model_type == "lstm":
        hidden = req.hidden_size or 8
        return SimpleLSTM(
            input_size=req.input_size,
            hidden_size=hidden,
            output_size=req.output_size,
            lr=req.learning_rate,
        )
    else:  # mlp
        hidden = req.hidden_layers or [4, 3]
        return MLP(
            req.input_size,
            hidden,
            req.output_size,
            lr=req.learning_rate,
            activations=req.activations,
            weight_init=req.weight_init,
        )


# --- Helper: build response ---
def build_response(loss_val, pred=None, y=None, x=None):
    global model, model_type, epoch, step_count, index, X_train

    resp = {
        "model_type": model_type,
        "loss": float(loss_val),
        "epoch": epoch,
        "step": step_count,
        "sample_index": index,
        "total_samples": len(X_train) if X_train is not None else 0,
        "weights": model.get_weights(),
        "biases": model.get_biases(),
        "activations": model.get_activations(),
        "gradients": model.get_gradients(),
        "layer_sizes": model.get_layer_sizes(),
    }

    if pred is not None:
        resp["prediction"] = pred.tolist() if isinstance(pred, np.ndarray) else pred
    if y is not None:
        resp["target"] = y.tolist() if isinstance(y, np.ndarray) else y
    if x is not None:
        resp["input"] = x.tolist() if isinstance(x, np.ndarray) else x

    # Model-specific extras
    if model_type == "perceptron":
        db = model.get_decision_boundary()
        if db:
            resp["decision_boundary"] = db

    elif model_type == "hopfield":
        resp["state_grid"] = model.get_state_grid()
        resp["energy_history"] = model.get_energy_history()[-100:]

    elif model_type == "lstm":
        resp["gate_values"] = model.get_gate_values()
        resp["hidden_history"] = model.get_hidden_history()[-30:]
        resp["cell_history"] = model.get_cell_history()[-30:]

    return resp


# ============ ENDPOINTS ============

@router.post("/init")
def init_model(req: InitRequest):
    global model, model_type, index, epoch, step_count
    global loss_history, accuracy_history

    model = create_model(req)
    model_type = req.model_type
    index = 0
    epoch = 0
    step_count = 0
    loss_history = []
    accuracy_history = []

    return {
        "status": "model initialized",
        "model_type": model_type,
        "layer_sizes": model.get_layer_sizes(),
        "weights": model.get_weights(),
    }


@router.post("/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
    global feature_names
    contents = await file.read()
    text = contents.decode("utf-8")
    reader = csv.reader(io.StringIO(text))
    rows = list(reader)

    # Detect header
    header = rows[0]
    try:
        [float(h) for h in header]
        has_header = False
    except ValueError:
        has_header = True

    if has_header:
        feature_names = header
        data_rows = rows[1:]
    else:
        feature_names = [f"col_{i}" for i in range(len(header))]
        data_rows = rows

    data = []
    for row in data_rows:
        try:
            data.append([float(v) for v in row])
        except ValueError:
            continue

    return {
        "status": "csv parsed",
        "columns": feature_names,
        "num_rows": len(data),
        "num_cols": len(feature_names),
        "sample": data[:5],
        "data": data,
    }


@router.post("/upload-data")
def upload_data(req: DataRequest):
    global X_train, Y_train, index, epoch, step_count
    arr = np.array(req.data)

    if req.input_columns and req.output_columns:
        X_train = arr[:, req.input_columns]
        Y_train = arr[:, req.output_columns]
    else:
        X_train = arr[:, :-1]
        Y_train = arr[:, -1:]

    # Normalize input features
    mins = X_train.min(axis=0)
    maxs = X_train.max(axis=0)
    ranges = maxs - mins
    ranges[ranges == 0] = 1
    X_train = (X_train - mins) / ranges

    index = 0
    epoch = 0
    step_count = 0

    return {
        "status": "data loaded",
        "num_samples": len(X_train),
        "input_features": X_train.shape[1],
        "output_features": Y_train.shape[1],
    }


@router.post("/train-step")
def train_step():
    global model, model_type, X_train, Y_train, index, epoch, step_count
    global loss_history, accuracy_history

    if model is None:
        return {"error": "Model not initialized"}

    # Hopfield has special handling
    if model_type == "hopfield":
        loss = model.backward()
        step_count += 1
        return build_response(loss)

    if X_train is None:
        return {"error": "Data not loaded"}

    x = X_train[index: index + 1]
    y = Y_train[index: index + 1]

    # LSTM: reset state at start of each epoch
    if model_type == "lstm" and index == 0:
        model.reset_state()

    pred = model.forward(x)
    loss = model.backward(y)
    step_count += 1

    index += 1
    if index >= len(X_train):
        index = 0
        epoch += 1
        # Compute epoch-level metrics sample-by-sample (avoids batched forward corruption)
        epoch_loss = 0
        correct = 0
        for xi, yi in zip(X_train, Y_train):
            p = model.forward(xi.reshape(1, -1))
            epoch_loss += float(np.mean((p - yi.reshape(1, -1)) ** 2))
            if (p[0, 0] >= 0.5) == (yi[0] >= 0.5):
                correct += 1
        epoch_loss /= len(X_train)
        epoch_acc = correct / len(X_train)
        loss_history.append(epoch_loss)
        accuracy_history.append(epoch_acc)
        # Restore activations to current sample state
        model.forward(x)

    return build_response(loss, pred, y, x)


@router.post("/train-epoch")
def train_epoch():
    global model, model_type, X_train, Y_train, index, epoch, step_count
    global loss_history, accuracy_history

    if model is None:
        return {"error": "Model not initialized"}

    if model_type == "hopfield":
        total_loss = 0
        for _ in range(model.size * 5):
            total_loss = model.backward()
            step_count += 1
        epoch += 1
        loss_history.append(abs(total_loss))
        accuracy_history.append(model.compute_accuracy(None, None))
        resp = build_response(total_loss)
        resp["loss_history"] = loss_history
        resp["accuracy_history"] = accuracy_history
        return resp

    if X_train is None:
        return {"error": "Data not loaded"}

    n = len(X_train)
    total_loss = 0.0

    if model_type == "lstm":
        model.reset_state()

    for i in range(n):
        x = X_train[i: i + 1]
        y = Y_train[i: i + 1]
        model.forward(x)
        loss = model.backward(y)
        total_loss += loss
        step_count += 1

    epoch += 1
    index = 0
    avg_loss = total_loss / n

    if model_type == "lstm":
        model.reset_state()

    # Final forward on first sample (for visualization state) — do this FIRST
    sample_x = X_train[0:1]
    sample_y = Y_train[0:1]
    pred = model.forward(sample_x)

    # Compute accuracy sample-by-sample to avoid batched forward corrupting activations
    correct = 0
    for xi, yi in zip(X_train, Y_train):
        p = model.forward(xi.reshape(1, -1))
        if (p[0, 0] >= 0.5) == (yi[0] >= 0.5):
            correct += 1
    acc = correct / n

    # Restore visualization state with the first sample
    pred = model.forward(sample_x)

    loss_history.append(avg_loss)
    accuracy_history.append(acc)

    resp = build_response(avg_loss, pred, sample_y, sample_x)
    resp["accuracy"] = acc
    resp["loss_history"] = loss_history
    resp["accuracy_history"] = accuracy_history
    return resp


@router.get("/metrics")
def get_metrics():
    return {
        "loss_history": loss_history,
        "accuracy_history": accuracy_history,
        "epoch": epoch,
        "step": step_count,
    }


@router.post("/update-config")
def update_config(req: ConfigUpdateRequest):
    global model
    if model and req.learning_rate is not None:
        model.set_learning_rate(req.learning_rate)
    return {"status": "config updated"}


@router.post("/set-weights")
def set_weights(req: ManualWeightsRequest):
    global model
    if model and hasattr(model, "set_weights"):
        model.set_weights(req.weights)
    return {"status": "weights set", "weights": model.get_weights() if model else []}


@router.post("/hopfield-store")
def hopfield_store(req: HopfieldPatternRequest):
    global model, model_type
    if model_type != "hopfield" or model is None:
        return {"error": "Not a Hopfield network"}
    model.store_pattern(req.pattern)
    return {
        "status": "pattern stored",
        "num_patterns": len(model.patterns),
        "weights": model.get_weights(),
    }


@router.post("/hopfield-recall")
def hopfield_recall(req: HopfieldPatternRequest):
    global model, model_type
    if model_type != "hopfield" or model is None:
        return {"error": "Not a Hopfield network"}
    model.forward(np.array(req.pattern))
    # Run convergence
    for _ in range(model.size * 10):
        model.update_step()
    return {
        "state": model.state.tolist(),
        "state_grid": model.get_state_grid(),
        "energy": model.compute_energy(),
        "energy_history": model.get_energy_history()[-100:],
    }


@router.post("/reset")
def reset_model():
    global model, model_type, X_train, Y_train, index, epoch, step_count
    global loss_history, accuracy_history
    model = None
    model_type = "mlp"
    X_train = None
    Y_train = None
    index = 0
    epoch = 0
    step_count = 0
    loss_history = []
    accuracy_history = []
    return {"status": "reset complete"}


@router.get("/model-state")
def get_model_state():
    if model is None:
        return {"error": "No model initialized"}

    resp = {
        "model_type": model_type,
        "weights": model.get_weights(),
        "biases": model.get_biases(),
        "layer_sizes": model.get_layer_sizes(),
        "learning_rate": model.lr,
    }

    if model_type == "mlp":
        resp["activation_names"] = model.activation_names
    elif model_type == "hopfield":
        resp["state_grid"] = model.get_state_grid()

    return resp