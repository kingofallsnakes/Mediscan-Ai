"""
MediScan AI - ML Model Definitions
PyTorch models for medical image classification
"""
import torch
import torch.nn as nn
from torchvision import models
from pathlib import Path
from app.config import MODEL_DIR, MODELS
import logging

logger = logging.getLogger(__name__)


class TBScreeningModel(nn.Module):
    """ResNet50-based TB screening model"""

    def __init__(self, num_classes: int = 2, pretrained: bool = True):
        super().__init__()
        self.model = models.resnet50(weights=models.ResNet50_Weights.IMAGENET1K_V2 if pretrained else None)
        # Replace final FC layer for TB classification
        in_features = self.model.fc.in_features
        self.model.fc = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(in_features, 512),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(512, num_classes),
        )

    def forward(self, x):
        return self.model(x)

    def get_gradcam_target_layer(self):
        return self.model.layer4[-1]


class SkinConditionModel(nn.Module):
    """EfficientNet-B3 based skin condition classifier"""

    def __init__(self, num_classes: int = 7, pretrained: bool = True):
        super().__init__()
        self.model = models.efficientnet_b3(
            weights=models.EfficientNet_B3_Weights.IMAGENET1K_V1 if pretrained else None
        )
        # Replace classifier
        in_features = self.model.classifier[1].in_features
        self.model.classifier = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(in_features, 512),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(512, num_classes),
        )

    def forward(self, x):
        return self.model(x)

    def get_gradcam_target_layer(self):
        return self.model.features[-1]


class GeneralXRayModel(nn.Module):
    """MobileNetV3-Large for general chest X-ray classification"""

    def __init__(self, num_classes: int = 14, pretrained: bool = True):
        super().__init__()
        self.model = models.mobilenet_v3_large(
            weights=models.MobileNet_V3_Large_Weights.IMAGENET1K_V2 if pretrained else None
        )
        # Replace classifier
        in_features = self.model.classifier[0].in_features
        self.model.classifier = nn.Sequential(
            nn.Linear(in_features, 512),
            nn.Hardswish(),
            nn.Dropout(0.3),
            nn.Linear(512, num_classes),
        )

    def forward(self, x):
        return self.model(x)

    def get_gradcam_target_layer(self):
        return self.model.features[-1]


# Model registry
MODEL_REGISTRY = {
    'tb_screening': TBScreeningModel,
    'skin_condition': SkinConditionModel,
    'general_xray': GeneralXRayModel,
}

# Loaded model cache
_loaded_models: dict = {}


def load_model(model_type: str, device: str = 'cpu') -> nn.Module:
    """Load a model from weights or create with pretrained ImageNet weights"""
    if model_type in _loaded_models:
        return _loaded_models[model_type]

    config = MODELS.get(model_type)
    if not config:
        raise ValueError(f"Unknown model type: {model_type}")

    model_class = MODEL_REGISTRY[model_type]
    model = model_class(num_classes=config['num_classes'], pretrained=True)

    # Try to load fine-tuned weights if available
    weights_path = Path(MODEL_DIR) / config['weights_file']
    if weights_path.exists():
        logger.info(f"Loading fine-tuned weights from {weights_path}")
        state_dict = torch.load(weights_path, map_location=device, weights_only=True)
        model.load_state_dict(state_dict)
    else:
        logger.warning(
            f"Fine-tuned weights not found at {weights_path}. "
            f"Using pretrained ImageNet weights for {config['name']}. "
            f"Run training scripts to generate fine-tuned weights."
        )

    model.to(device)
    model.eval()
    _loaded_models[model_type] = model
    logger.info(f"Loaded {config['name']} model for {model_type}")

    return model
