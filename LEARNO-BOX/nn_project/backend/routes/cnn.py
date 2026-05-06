from fastapi import APIRouter
from pydantic import BaseModel
import numpy as np
import json

router = APIRouter()

class CNNTrainRequest(BaseModel):
    image: str
    learning_rate: float = 0.001
    epochs: int = 1
    filters: int = 4
    kernel_size: int = 3

def parse_input_image(image_json: str):
    """
    Parses frontend image input.
    Expected: JSON list with 32 * 32 * 3 = 3072 pixel values, or 64 * 64 * 3.
    """
    try:
        pixels = json.loads(image_json)
        if not isinstance(pixels, list):
            raise ValueError("Image must be a JSON list.")
        
        n_pixels = len(pixels)
        if n_pixels == 32 * 32 * 3:
            size = 32
        elif n_pixels == 64 * 64 * 3:
            size = 64
        else:
            size = int((n_pixels / 3) ** 0.5)
            if size * size * 3 != n_pixels:
                size = 32 # fallback

        img_arr = np.array(pixels, dtype="float32").reshape(size, size, 3)

        if img_arr.max() > 1.0:
            img_arr = img_arr / 255.0

        img_arr = np.clip(img_arr, 0.0, 1.0)
        return img_arr
    except Exception as e:
        print(f"Image parsing error: {e}")
        return None

def rgb_to_grayscale(img):
    return np.dot(img[..., :3], [0.2989, 0.5870, 0.1140])

def convolve2d(image, kernel):
    k_h, k_w = kernel.shape
    pad_h = k_h // 2
    pad_w = k_w // 2
    padded_image = np.pad(image, ((pad_h, pad_h), (pad_w, pad_w)), mode='constant', constant_values=0)
    
    h, w = image.shape
    output = np.zeros((h, w), dtype=np.float32)
    
    for i in range(h):
        for j in range(w):
            region = padded_image[i:i+k_h, j:j+k_w]
            output[i, j] = np.sum(region * kernel)
            
    return output

def relu(feature_map):
    return np.maximum(feature_map, 0)

def max_pool2d(feature_map, pool_size=2):
    h, w = feature_map.shape
    new_h = h // pool_size
    new_w = w // pool_size
    output = np.zeros((new_h, new_w), dtype=np.float32)
    
    for i in range(new_h):
        for j in range(new_w):
            start_i = i * pool_size
            start_j = j * pool_size
            output[i, j] = np.max(feature_map[start_i:start_i+pool_size, start_j:start_j+pool_size])
            
    return output

def normalize_map(feature_map):
    fm_min = np.min(feature_map)
    fm_max = np.max(feature_map)
    if fm_max - fm_min > 1e-8:
        return (feature_map - fm_min) / (fm_max - fm_min)
    return np.zeros_like(feature_map)

@router.post("/train")
@router.post("/analyze")
def analyze_cnn(req: CNNTrainRequest):
    img_arr = parse_input_image(req.image)
    if img_arr is None:
        return {"error": "Invalid image input. Please upload or draw an image first."}

    size = img_arr.shape[0]
    gray_img = rgb_to_grayscale(img_arr)
    
    filters_def = [
        {
            "name": "Edge Detection",
            "kernel": np.array([
                [-1, -1, -1],
                [-1,  8, -1],
                [-1, -1, -1]
            ], dtype=np.float32),
            "description": "Detects strong changes in brightness, highlighting object boundaries."
        },
        {
            "name": "Vertical Edge",
            "kernel": np.array([
                [-1, 0, 1],
                [-2, 0, 2],
                [-1, 0, 1]
            ], dtype=np.float32),
            "description": "Highlights vertical lines and boundaries."
        },
        {
            "name": "Horizontal Edge",
            "kernel": np.array([
                [-1, -2, -1],
                [ 0,  0,  0],
                [ 1,  2,  1]
            ], dtype=np.float32),
            "description": "Highlights horizontal lines and boundaries."
        },
        {
            "name": "Sharpen",
            "kernel": np.array([
                [ 0, -1,  0],
                [-1,  5, -1],
                [ 0, -1,  0]
            ], dtype=np.float32),
            "description": "Increases contrast around edges."
        },
        {
            "name": "Blur",
            "kernel": np.array([
                [1, 1, 1],
                [1, 1, 1],
                [1, 1, 1]
            ], dtype=np.float32) / 9.0,
            "description": "Smooths the image and removes small noise."
        },
        {
            "name": "Emboss",
            "kernel": np.array([
                [-2, -1, 0],
                [-1,  1, 1],
                [ 0,  1, 2]
            ], dtype=np.float32),
            "description": "Gives a raised 3D texture-like effect."
        }
    ]

    selected_filters = filters_def[:req.filters] if req.filters <= len(filters_def) else filters_def

    feature_maps = []
    feature_map_details = []
    pooled_maps = []
    filters_extracted = []
    filters_meta = []

    for f_def in selected_filters:
        name = f_def["name"]
        kernel = f_def["kernel"]
        desc = f_def["description"]
        
        if req.kernel_size == 5:
            if "Blur" in name:
                kernel = np.ones((5, 5), dtype=np.float32) / 25.0
            else:
                kernel = np.pad(kernel, ((1, 1), (1, 1)), mode='constant')

        conv_out = convolve2d(gray_img, kernel)
        relu_out = relu(conv_out)
        norm_fm = normalize_map(relu_out)
        
        pooled_out = max_pool2d(relu_out)
        norm_pooled = normalize_map(pooled_out)
        
        flat_fm = norm_fm.flatten().tolist()
        feature_maps.append(flat_fm)
        
        feature_map_details.append({
            "name": name,
            "values": flat_fm,
            "width": size,
            "height": size,
            "description": desc
        })
        
        pooled_maps.append({
            "name": name + " Pooling",
            "values": norm_pooled.flatten().tolist(),
            "width": size // 2,
            "height": size // 2,
            "description": "Reduces image size while keeping important features."
        })
        
        filt_norm = normalize_map(kernel)
        filters_extracted.append(filt_norm.flatten().tolist())
        filters_meta.append({
            "name": name,
            "kernel": filt_norm.flatten().tolist(),
            "description": desc
        })

    return {
        "mode": "cnn_visualization",
        "prediction": "CNN Feature Extraction Complete",
        "confidence": 100,
        
        "loss_per_epoch": [],
        "val_loss_per_epoch": [],
        "acc_per_epoch": [],
        "val_acc_per_epoch": [],

        "diagnostics": {
            "status": "Visualization Ready",
            "message": "This CNN module is analyzing image features instead of training on a fixed dataset.",
            "suggestion": "Upload different images to see how filters detect edges, textures, and patterns."
        },

        "processed_image": img_arr.flatten().tolist(),
        "grayscale_image": normalize_map(gray_img).flatten().tolist(),

        "filters": filters_extracted,
        "filters_meta": filters_meta,
        "feature_maps": feature_maps,
        "feature_map_details": feature_map_details,
        "pooled_maps": pooled_maps,

        "workflow": [
            {
                "step": 1,
                "title": "Input Image",
                "explanation": "The image is converted into pixel values."
            },
            {
                "step": 2,
                "title": "Convolution",
                "explanation": "Small filters slide over the image to detect patterns."
            },
            {
                "step": 3,
                "title": "ReLU Activation",
                "explanation": "Negative values are removed so important features stand out."
            },
            {
                "step": 4,
                "title": "Pooling",
                "explanation": "The feature map is compressed while keeping the strongest signals."
            }
        ],

        "used_parameters": {
            "kernel_size": req.kernel_size,
            "filters_used": len(selected_filters),
            "training_used": False,
            "learning_rate_ignored": True,
            "epochs_ignored": True
        }
    }