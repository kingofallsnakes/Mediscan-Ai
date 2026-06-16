"""
MediScan AI - Model Evaluation Script
Generates accuracy, precision, recall, F1, confusion matrix
"""
import argparse
import torch
import torch.nn.functional as F
from torch.utils.data import DataLoader
import numpy as np
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report, roc_auc_score,
)
import json
from pathlib import Path
import logging

from app.models.medical_models import load_model
from app.training.train import MedicalImageDataset, get_val_transforms
from app.config import MODELS, MODEL_DIR

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def evaluate(model_type: str, data_dir: str, batch_size: int = 32):
    config = MODELS[model_type]
    device = 'cuda' if torch.cuda.is_available() else 'cpu'

    # Load model
    model = load_model(model_type, device)

    # Load dataset
    dataset = MedicalImageDataset(data_dir, transform=get_val_transforms(config['input_size']))
    loader = DataLoader(dataset, batch_size=batch_size, shuffle=False, num_workers=4)

    all_labels = []
    all_preds = []
    all_probs = []

    model.eval()
    with torch.no_grad():
        for images, labels in loader:
            images = images.to(device)
            outputs = model(images)
            probs = F.softmax(outputs, dim=1)
            _, predicted = outputs.max(1)

            all_labels.extend(labels.numpy())
            all_preds.extend(predicted.cpu().numpy())
            all_probs.extend(probs.cpu().numpy())

    all_labels = np.array(all_labels)
    all_preds = np.array(all_preds)
    all_probs = np.array(all_probs)

    # Metrics
    accuracy = accuracy_score(all_labels, all_preds)
    precision = precision_score(all_labels, all_preds, average='weighted', zero_division=0)
    recall = recall_score(all_labels, all_preds, average='weighted', zero_division=0)
    f1 = f1_score(all_labels, all_preds, average='weighted', zero_division=0)
    cm = confusion_matrix(all_labels, all_preds)
    report = classification_report(all_labels, all_preds, target_names=config['classes'], zero_division=0)

    # AUC (multi-class)
    try:
        auc = roc_auc_score(all_labels, all_probs, multi_class='ovr', average='weighted')
    except ValueError:
        auc = 0.0

    logger.info(f"\n{'='*50}")
    logger.info(f"Evaluation Results - {config['name']}")
    logger.info(f"{'='*50}")
    logger.info(f"Accuracy:  {accuracy:.4f}")
    logger.info(f"Precision: {precision:.4f}")
    logger.info(f"Recall:    {recall:.4f}")
    logger.info(f"F1 Score:  {f1:.4f}")
    logger.info(f"AUC-ROC:   {auc:.4f}")
    logger.info(f"\nClassification Report:\n{report}")
    logger.info(f"\nConfusion Matrix:\n{cm}")

    # Save results
    results = {
        'model': config['name'],
        'model_type': model_type,
        'accuracy': float(accuracy),
        'precision': float(precision),
        'recall': float(recall),
        'f1_score': float(f1),
        'auc_roc': float(auc),
        'confusion_matrix': cm.tolist(),
        'classification_report': report,
        'num_samples': len(all_labels),
        'classes': config['classes'],
    }

    results_path = Path(MODEL_DIR) / f'{model_type}_evaluation.json'
    with open(results_path, 'w') as f:
        json.dump(results, f, indent=2)

    logger.info(f"\n✅ Results saved to {results_path}")
    return results


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Evaluate MediScan AI models')
    parser.add_argument('--model', type=str, required=True, choices=['tb_screening', 'skin_condition', 'general_xray'])
    parser.add_argument('--data', type=str, required=True, help='Path to test dataset directory')
    parser.add_argument('--batch-size', type=int, default=32)

    args = parser.parse_args()
    evaluate(args.model, args.data, args.batch_size)
