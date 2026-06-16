"""
MediScan AI - Training Pipeline
Transfer learning training script for medical image classification
"""
import argparse
import time
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, Dataset, random_split
from torchvision import transforms
from pathlib import Path
from PIL import Image
import json
import logging

from app.models.medical_models import TBScreeningModel, SkinConditionModel, GeneralXRayModel
from app.config import MODELS, MODEL_DIR

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class MedicalImageDataset(Dataset):
    """Generic dataset loader for medical images organized in class folders"""

    def __init__(self, root_dir: str, transform=None):
        self.root = Path(root_dir)
        self.transform = transform
        self.samples = []
        self.classes = sorted([d.name for d in self.root.iterdir() if d.is_dir()])
        self.class_to_idx = {cls: idx for idx, cls in enumerate(self.classes)}

        for cls in self.classes:
            cls_dir = self.root / cls
            for img_path in cls_dir.glob('*'):
                if img_path.suffix.lower() in ['.png', '.jpg', '.jpeg']:
                    self.samples.append((str(img_path), self.class_to_idx[cls]))

        logger.info(f"Loaded {len(self.samples)} images, {len(self.classes)} classes")

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        path, label = self.samples[idx]
        image = Image.open(path).convert('RGB')
        if self.transform:
            image = self.transform(image)
        return image, label


def get_train_transforms(size: int = 224):
    return transforms.Compose([
        transforms.Resize((size + 32, size + 32)),
        transforms.RandomCrop(size),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(15),
        transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.1),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
    ])


def get_val_transforms(size: int = 224):
    return transforms.Compose([
        transforms.Resize((size, size)),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
    ])


def train(
    model_type: str,
    data_dir: str,
    epochs: int = 30,
    batch_size: int = 32,
    lr: float = 1e-4,
    val_split: float = 0.2,
):
    config = MODELS[model_type]
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    logger.info(f"Training {config['name']} on {device}")

    # Create model
    model_classes = {
        'tb_screening': TBScreeningModel,
        'skin_condition': SkinConditionModel,
        'general_xray': GeneralXRayModel,
    }
    model = model_classes[model_type](num_classes=config['num_classes']).to(device)

    # Load dataset
    dataset = MedicalImageDataset(data_dir, transform=get_train_transforms(config['input_size']))
    val_size = int(len(dataset) * val_split)
    train_size = len(dataset) - val_size
    train_dataset, val_dataset = random_split(dataset, [train_size, val_size])

    # Override val transforms
    val_dataset.dataset.transform = get_val_transforms(config['input_size'])

    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True, num_workers=4, pin_memory=True)
    val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False, num_workers=4, pin_memory=True)

    # Loss and optimizer
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)

    best_val_acc = 0.0
    best_epoch = 0
    history = {'train_loss': [], 'val_loss': [], 'train_acc': [], 'val_acc': []}

    for epoch in range(epochs):
        # Train
        model.train()
        train_loss, train_correct, train_total = 0, 0, 0

        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)

            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            train_loss += loss.item()
            _, predicted = outputs.max(1)
            train_total += labels.size(0)
            train_correct += predicted.eq(labels).sum().item()

        # Validate
        model.eval()
        val_loss, val_correct, val_total = 0, 0, 0

        with torch.no_grad():
            for images, labels in val_loader:
                images, labels = images.to(device), labels.to(device)
                outputs = model(images)
                loss = criterion(outputs, labels)

                val_loss += loss.item()
                _, predicted = outputs.max(1)
                val_total += labels.size(0)
                val_correct += predicted.eq(labels).sum().item()

        train_acc = 100. * train_correct / train_total
        val_acc = 100. * val_correct / val_total
        avg_train_loss = train_loss / len(train_loader)
        avg_val_loss = val_loss / len(val_loader)

        history['train_loss'].append(avg_train_loss)
        history['val_loss'].append(avg_val_loss)
        history['train_acc'].append(train_acc)
        history['val_acc'].append(val_acc)

        scheduler.step()

        logger.info(
            f"Epoch [{epoch+1}/{epochs}] "
            f"Train Loss: {avg_train_loss:.4f} Acc: {train_acc:.2f}% | "
            f"Val Loss: {avg_val_loss:.4f} Acc: {val_acc:.2f}%"
        )

        # Save best model
        if val_acc > best_val_acc:
            best_val_acc = val_acc
            best_epoch = epoch + 1
            save_path = Path(MODEL_DIR) / config['weights_file']
            torch.save(model.state_dict(), save_path)
            logger.info(f"✅ Saved best model (val_acc={val_acc:.2f}%) to {save_path}")

    logger.info(f"\n🎯 Training complete! Best val acc: {best_val_acc:.2f}% at epoch {best_epoch}")

    # Save training history
    history_path = Path(MODEL_DIR) / f'{model_type}_history.json'
    with open(history_path, 'w') as f:
        json.dump(history, f)

    return history


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Train MediScan AI models')
    parser.add_argument('--model', type=str, required=True, choices=['tb_screening', 'skin_condition', 'general_xray'])
    parser.add_argument('--data', type=str, required=True, help='Path to dataset directory')
    parser.add_argument('--epochs', type=int, default=30)
    parser.add_argument('--batch-size', type=int, default=32)
    parser.add_argument('--lr', type=float, default=1e-4)

    args = parser.parse_args()
    train(args.model, args.data, args.epochs, args.batch_size, args.lr)
