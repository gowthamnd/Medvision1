"""
Stage 2 Training Script: 4-Class Brain Tumor Classifier Model
Dataset Directory Structure Expected:
dataset/
  stage2_classification/
    train/
      glioma/
      meningioma/
      pituitary/
      notumor/
    val/
      glioma/
      meningioma/
      pituitary/
      notumor/
"""

import os
import time
import copy
import argparse
import torch
import torch.nn as nn
import torch.optim as optim
from torch.optim.lr_scheduler import ReduceLROnPlateau
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from models import Stage2BrainTumorClassifier

def parse_args():
    parser = argparse.ArgumentParser(description="Train Stage 2 4-Class Brain Tumor Classifier")
    parser.add_argument("--data_dir", type=str, default="./dataset/stage2_classification", help="Path to Stage 2 dataset")
    parser.add_argument("--epochs", type=int, default=25, help="Number of training epochs")
    parser.add_argument("--batch_size", type=int, default=32, help="Batch size")
    parser.add_argument("--lr", type=float, default=2e-4, help="Learning rate")
    parser.add_argument("--save_dir", type=str, default="./checkpoints", help="Path to save weights")
    return parser.parse_args()

def main():
    args = parse_args()
    os.makedirs(args.save_dir, exist_ok=True)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")

    # MRI Neuro-Imaging Augmentations (preserving skull geometry while enriching lesion invariance)
    data_transforms = {
        'train': transforms.Compose([
            transforms.Resize((256, 256)),
            transforms.RandomCrop(224),
            transforms.RandomHorizontalFlip(p=0.5),
            transforms.RandomRotation(degrees=10),
            transforms.ColorJitter(brightness=0.1, contrast=0.1),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
        ]),
        'val': transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
        ]),
    }

    train_dir = os.path.join(args.data_dir, 'train')
    val_dir = os.path.join(args.data_dir, 'val')

    if not os.path.exists(train_dir) or not os.path.exists(val_dir):
        print(f"Stage 2 dataset directory not found at {args.data_dir}.")
        print("Please prepare the dataset following the DATASET_GUIDE instructions before training.")
        return

    train_dataset = datasets.ImageFolder(train_dir, data_transforms['train'])
    val_dataset = datasets.ImageFolder(val_dir, data_transforms['val'])

    train_loader = DataLoader(train_dataset, batch_size=args.batch_size, shuffle=True, num_workers=4, pin_memory=True)
    val_loader = DataLoader(val_dataset, batch_size=args.batch_size, shuffle=False, num_workers=4, pin_memory=True)

    print(f"Tumor Classes: {train_dataset.classes}")
    print(f"Training scans: {len(train_dataset)}, Validation scans: {len(val_dataset)}")

    # Initialize model
    model = Stage2BrainTumorClassifier(num_classes=4, pretrained=True).to(device)

    # Label-smoothing cross entropy for calibrated probabilities
    criterion = nn.CrossEntropyLoss(label_smoothing=0.05)
    
    # Differential learning rates: smaller for backbone, larger for classifier head
    backbone_params = [p for n, p in model.backbone.named_parameters() if 'fc' not in n]
    head_params = model.backbone.fc.parameters()
    
    optimizer = optim.AdamW([
        {'params': backbone_params, 'lr': args.lr * 0.1},
        {'params': head_params, 'lr': args.lr}
    ], weight_decay=1e-3)

    scheduler = ReduceLROnPlateau(optimizer, mode='min', factor=0.5, patience=3, verbose=True)

    best_model_wts = copy.deepcopy(model.state_dict())
    best_acc = 0.0

    start_time = time.time()
    for epoch in range(args.epochs):
        print(f"\n--- Epoch {epoch + 1}/{args.epochs} ---")
        
        # Training Phase
        model.train()
        running_loss = 0.0
        running_corrects = 0

        for inputs, labels in train_loader:
            inputs, labels = inputs.to(device), labels.to(device)
            optimizer.zero_grad()

            outputs = model(inputs)
            _, preds = torch.max(outputs, 1)
            loss = criterion(outputs, labels)

            loss.backward()
            optimizer.step()

            running_loss += loss.item() * inputs.size(0)
            running_corrects += torch.sum(preds == labels.data)

        epoch_loss = running_loss / len(train_dataset)
        epoch_acc = running_corrects.double() / len(train_dataset)
        print(f"Train Loss: {epoch_loss:.4f} | Train Acc: {epoch_acc:.4f}")

        # Validation Phase
        model.eval()
        val_loss = 0.0
        val_corrects = 0

        with torch.no_grad():
            for inputs, labels in val_loader:
                inputs, labels = inputs.to(device), labels.to(device)
                outputs = model(inputs)
                _, preds = torch.max(outputs, 1)
                loss = criterion(outputs, labels)

                val_loss += loss.item() * inputs.size(0)
                val_corrects += torch.sum(preds == labels.data)

        val_loss = val_loss / len(val_dataset)
        val_acc = val_corrects.double() / len(val_dataset)
        scheduler.step(val_loss)
        print(f"Val Loss:   {val_loss:.4f} | Val Acc:   {val_acc:.4f}")

        # Save checkpoint if best validation accuracy
        if val_acc > best_acc:
            best_acc = val_acc
            best_model_wts = copy.deepcopy(model.state_dict())
            save_path = os.path.join(args.save_dir, "stage2_tumor_classifier.pth")
            torch.save(best_model_wts, save_path)
            print(f"Saved best Stage 2 checkpoint with Acc: {best_acc:.4f} to {save_path}")

    time_elapsed = time.time() - start_time
    print(f"\nStage 2 Training complete in {time_elapsed // 60:.0f}m {time_elapsed % 60:.0f}s")
    print(f"Best Stage 2 Validation Accuracy: {best_acc:.4f}")

if __name__ == "__main__":
    main()
