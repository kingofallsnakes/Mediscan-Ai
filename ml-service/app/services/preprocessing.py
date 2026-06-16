"""
MediScan AI - Image Preprocessing Service
"""
import io
import numpy as np
import torch
from torchvision import transforms
from PIL import Image
import cv2
from typing import Tuple


def get_transforms(image_size: int = 224, is_training: bool = False) -> transforms.Compose:
    """Get image transforms for preprocessing"""
    if is_training:
        return transforms.Compose([
            transforms.Resize((image_size + 32, image_size + 32)),
            transforms.RandomCrop(image_size),
            transforms.RandomHorizontalFlip(),
            transforms.RandomRotation(10),
            transforms.ColorJitter(brightness=0.2, contrast=0.2),
            transforms.ToTensor(),
            transforms.Normalize(
                mean=[0.485, 0.456, 0.406],
                std=[0.229, 0.224, 0.225],
            ),
        ])
    else:
        return transforms.Compose([
            transforms.Resize((image_size, image_size)),
            transforms.ToTensor(),
            transforms.Normalize(
                mean=[0.485, 0.456, 0.406],
                std=[0.229, 0.224, 0.225],
            ),
        ])


def preprocess_image(
    image_bytes: bytes,
    image_size: int = 224,
) -> Tuple[torch.Tensor, np.ndarray]:
    """
    Preprocess a medical image for model inference.

    Returns:
        tuple: (preprocessed tensor for model, original image as numpy array)
    """
    # Load image
    image = Image.open(io.BytesIO(image_bytes))

    # Convert grayscale to RGB (common for X-rays)
    if image.mode == 'L':
        image = image.convert('RGB')
    elif image.mode == 'RGBA':
        image = image.convert('RGB')
    elif image.mode != 'RGB':
        image = image.convert('RGB')

    # Keep original for visualization
    original_np = np.array(image.resize((image_size, image_size)))

    # Apply transforms
    transform = get_transforms(image_size, is_training=False)
    tensor = transform(image).unsqueeze(0)  # Add batch dimension

    return tensor, original_np


def apply_clahe(image: np.ndarray) -> np.ndarray:
    """Apply CLAHE (Contrast Limited Adaptive Histogram Equalization) for X-rays"""
    if len(image.shape) == 3:
        lab = cv2.cvtColor(image, cv2.COLOR_RGB2LAB)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        lab[:, :, 0] = clahe.apply(lab[:, :, 0])
        return cv2.cvtColor(lab, cv2.COLOR_LAB2RGB)
    else:
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        return clahe.apply(image)
