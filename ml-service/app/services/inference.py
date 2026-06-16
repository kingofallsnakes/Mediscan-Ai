"""
MediScan AI - Inference Service
Handles model loading, prediction, and result formatting
"""
import time
import torch
import torch.nn.functional as F
import numpy as np
from typing import Dict, Any, Optional
from app.models.medical_models import load_model
from app.services.preprocessing import preprocess_image
from app.services.gradcam import generate_gradcam, generate_regions_of_interest
from app.config import MODELS
import logging

logger = logging.getLogger(__name__)

# Detect device
DEVICE = 'cuda' if torch.cuda.is_available() else 'cpu'
logger.info(f"Using device: {DEVICE}")


async def run_inference(
    image_bytes: bytes,
    model_type: str,
    generate_heatmap: bool = True,
) -> Dict[str, Any]:
    """
    Run inference on a medical image.

    Args:
        image_bytes: Raw image bytes
        model_type: One of 'tb_screening', 'skin_condition', 'general_xray'
        generate_heatmap: Whether to generate Grad-CAM heatmap

    Returns:
        dict with predictions, confidence, heatmap, etc.
    """
    start_time = time.time()

    config = MODELS.get(model_type)
    if not config:
        raise ValueError(f"Unknown model type: {model_type}")

    # Load model
    model = load_model(model_type, device=DEVICE)

    # Preprocess image
    input_tensor, original_image = preprocess_image(
        image_bytes,
        image_size=config['input_size'],
    )
    input_tensor = input_tensor.to(DEVICE)

    # Run inference
    with torch.no_grad():
        outputs = model(input_tensor)
        probabilities = F.softmax(outputs, dim=1)

    probs = probabilities.cpu().numpy()[0]

    # Build predictions list
    predictions = []
    for i, (class_name, prob) in enumerate(zip(config['classes'], probs)):
        predictions.append({
            'class': class_name,
            'confidence': float(prob),
            'rank': 0,  # Will be set below
        })

    # Sort by confidence
    predictions.sort(key=lambda x: x['confidence'], reverse=True)
    for i, pred in enumerate(predictions):
        pred['rank'] = i + 1

    top_prediction = predictions[0]
    confidence_score = top_prediction['confidence']

    # Generate Grad-CAM heatmap
    heatmap_base64 = ""
    attention_base64 = ""
    regions = []

    if generate_heatmap:
        try:
            # Re-enable gradients for Grad-CAM
            input_tensor.requires_grad_(True)
            heatmap_base64, attention_base64 = generate_gradcam(
                model=model,
                input_tensor=input_tensor,
                original_image=original_image,
                target_class=config['classes'].index(top_prediction['class']),
            )
        except Exception as e:
            logger.error(f"Heatmap generation failed: {e}")

    processing_time = (time.time() - start_time) * 1000  # ms

    return {
        'predictions': predictions,
        'confidence_score': confidence_score,
        'predicted_class': top_prediction['class'],
        'heatmap': heatmap_base64,
        'attention_map': attention_base64,
        'regions_of_interest': regions,
        'model_used': config['name'],
        'model_version': '1.0',
        'processing_time_ms': round(processing_time, 2),
        'device': DEVICE,
    }


def get_model_info(model_type: str) -> Optional[Dict[str, Any]]:
    """Get information about a specific model"""
    config = MODELS.get(model_type)
    if not config:
        return None

    return {
        'name': config['name'],
        'type': model_type,
        'num_classes': config['num_classes'],
        'classes': config['classes'],
        'input_size': config['input_size'],
        'weights_available': (
            __import__('pathlib').Path(
                __import__('app.config', fromlist=['MODEL_DIR']).MODEL_DIR
            ) / config['weights_file']
        ).exists(),
    }
