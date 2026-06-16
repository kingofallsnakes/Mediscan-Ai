"""
MediScan AI - Grad-CAM Explainability Service
"""
import numpy as np
import torch
import cv2
import base64
from io import BytesIO
from PIL import Image
from pytorch_grad_cam import GradCAM
from pytorch_grad_cam.utils.image import show_cam_on_image
from typing import Optional, Tuple
import logging

logger = logging.getLogger(__name__)


def generate_gradcam(
    model: torch.nn.Module,
    input_tensor: torch.Tensor,
    original_image: np.ndarray,
    target_layer=None,
    target_class: Optional[int] = None,
) -> Tuple[str, str]:
    """
    Generate Grad-CAM heatmap for model prediction explainability.

    Args:
        model: PyTorch model
        input_tensor: Preprocessed input tensor
        original_image: Original image as numpy array (0-255, RGB)
        target_layer: Target layer for Grad-CAM (if None, uses model's default)
        target_class: Target class index for Grad-CAM

    Returns:
        tuple: (heatmap_base64, attention_map_base64)
    """
    try:
        # Get target layer
        if target_layer is None and hasattr(model, 'get_gradcam_target_layer'):
            target_layer = model.get_gradcam_target_layer()

        if target_layer is None:
            logger.warning("No target layer specified for Grad-CAM")
            return "", ""

        # Create Grad-CAM
        cam = GradCAM(model=model, target_layers=[target_layer])

        # Generate CAM
        targets = None  # Use top predicted class
        if target_class is not None:
            from pytorch_grad_cam.utils.model_targets import ClassifierOutputTarget
            targets = [ClassifierOutputTarget(target_class)]

        grayscale_cam = cam(input_tensor=input_tensor, targets=targets)
        grayscale_cam = grayscale_cam[0, :]  # Get first (only) image

        # Create heatmap overlay
        original_float = original_image.astype(np.float32) / 255.0
        heatmap_image = show_cam_on_image(
            original_float,
            grayscale_cam,
            use_rgb=True,
            colormap=cv2.COLORMAP_JET,
        )

        # Convert heatmap to base64
        heatmap_base64 = _numpy_to_base64(heatmap_image)

        # Create standalone attention map
        attention_map = (grayscale_cam * 255).astype(np.uint8)
        attention_colored = cv2.applyColorMap(attention_map, cv2.COLORMAP_INFERNO)
        attention_colored = cv2.cvtColor(attention_colored, cv2.COLOR_BGR2RGB)
        attention_base64 = _numpy_to_base64(attention_colored)

        # Clean up
        del cam

        return heatmap_base64, attention_base64

    except Exception as e:
        logger.error(f"Grad-CAM generation error: {e}")
        return "", ""


def generate_regions_of_interest(
    grayscale_cam: np.ndarray,
    threshold: float = 0.5,
    image_size: int = 224,
) -> list:
    """
    Extract regions of interest from Grad-CAM output.

    Returns list of bounding boxes for high-attention regions.
    """
    try:
        # Threshold the CAM
        binary = (grayscale_cam > threshold).astype(np.uint8) * 255

        # Find contours
        contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        regions = []
        for contour in contours:
            x, y, w, h = cv2.boundingRect(contour)
            area = cv2.contourArea(contour)

            # Filter small regions
            if area < (image_size * image_size * 0.01):
                continue

            regions.append({
                'x': int(x),
                'y': int(y),
                'width': int(w),
                'height': int(h),
                'area': float(area),
                'attention_score': float(grayscale_cam[y:y+h, x:x+w].mean()),
            })

        # Sort by attention score
        regions.sort(key=lambda r: r['attention_score'], reverse=True)

        return regions[:5]  # Top 5 regions

    except Exception as e:
        logger.error(f"ROI extraction error: {e}")
        return []


def _numpy_to_base64(image: np.ndarray) -> str:
    """Convert numpy array to base64 encoded PNG string"""
    pil_image = Image.fromarray(image)
    buffer = BytesIO()
    pil_image.save(buffer, format='PNG', quality=90)
    return base64.b64encode(buffer.getvalue()).decode('utf-8')
