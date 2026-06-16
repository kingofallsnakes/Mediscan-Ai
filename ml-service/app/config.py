"""
MediScan AI - ML Service Configuration
"""
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(dotenv_path=Path(__file__).parent.parent.parent / '.env')

# Model weights directory
MODEL_DIR = os.getenv('ML_MODEL_DIR', str(Path(__file__).parent.parent / 'model_weights'))

# Ensure model directory exists
Path(MODEL_DIR).mkdir(parents=True, exist_ok=True)

# Image preprocessing settings
IMAGE_SIZE = 224  # Standard for ResNet/EfficientNet
BATCH_SIZE = 1    # Single image inference

# Model configurations
MODELS = {
    'tb_screening': {
        'name': 'ResNet50',
        'weights_file': 'resnet50_tb.pth',
        'num_classes': 2,
        'classes': ['Normal', 'Tuberculosis'],
        'input_size': 224,
    },
    'skin_condition': {
        'name': 'EfficientNet-B3',
        'weights_file': 'efficientnet_skin.pth',
        'num_classes': 7,
        'classes': [
            'Melanocytic Nevi',
            'Melanoma',
            'Benign Keratosis',
            'Basal Cell Carcinoma',
            'Actinic Keratosis',
            'Vascular Lesion',
            'Dermatofibroma',
        ],
        'input_size': 224,
    },
    'general_xray': {
        'name': 'MobileNetV3',
        'weights_file': 'mobilenet_general.pth',
        'num_classes': 14,
        'classes': [
            'Atelectasis', 'Cardiomegaly', 'Effusion', 'Infiltration',
            'Mass', 'Nodule', 'Pneumonia', 'Pneumothorax',
            'Consolidation', 'Edema', 'Emphysema', 'Fibrosis',
            'Pleural Thickening', 'Hernia',
        ],
        'input_size': 224,
    },
}

# Grad-CAM settings
GRADCAM_COLORMAP = 'jet'
GRADCAM_ALPHA = 0.4
