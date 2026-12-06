import os
import torch
import torch.nn as nn
import torchvision.models as models
import numpy as np

class Stage1MriValidator(nn.Module):
    """
    Stage 1: MRI Image Validator / Gatekeeper Network
    Binary Classifier: 0 = Non-MRI (photograph, screenshot, document, animal, object), 1 = Valid Brain MRI
    Backbone: Pretrained ResNet18 adapted with specialized head and dropout.
    """
    def __init__(self, pretrained: bool = True):
        super(Stage1MriValidator, self).__init__()
        weights = models.ResNet18_Weights.DEFAULT if pretrained else None
        self.backbone = models.resnet18(weights=weights)
        
        # Replace the final FC layer with a binary classification head
        in_features = self.backbone.fc.in_features
        self.backbone.fc = nn.Sequential(
            nn.Dropout(p=0.3),
            nn.Linear(in_features, 128),
            nn.ReLU(inplace=True),
            nn.Linear(128, 2) # [Non-MRI, Valid Brain MRI]
        )
        
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.backbone(x)


class Stage2BrainTumorClassifier(nn.Module):
    """
    Stage 2: 4-Class Brain Tumor Classifier
    Classes:
      0: Glioma
      1: Meningioma
      2: Pituitary Tumor
      3: No Tumor
    Backbone: Pretrained ResNet50 fine-tuned on neuro-imaging datasets.
    """
    def __init__(self, num_classes: int = 4, pretrained: bool = True):
        super(Stage2BrainTumorClassifier, self).__init__()
        weights = models.ResNet50_Weights.DEFAULT if pretrained else None
        self.backbone = models.resnet50(weights=weights)
        
        in_features = self.backbone.fc.in_features
        self.backbone.fc = nn.Sequential(
            nn.Dropout(p=0.4),
            nn.Linear(in_features, 256),
            nn.ReLU(inplace=True),
            nn.Dropout(p=0.2),
            nn.Linear(256, num_classes)
        )
        
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.backbone(x)


class GradCAM:
    """
    Explainable AI: Gradient-weighted Class Activation Mapping (Grad-CAM)
    Extracts gradients and activations from the final convolutional layer (layer4)
    of the Stage 2 ResNet50 model to generate an interpretable visual saliency map.
    """
    def __init__(self, model: nn.Module, target_layer: nn.Module = None):
        self.model = model
        self.target_layer = target_layer if target_layer is not None else model.backbone.layer4[-1]
        self.gradients = None
        self.activations = None
        self._register_hooks()
        
    def _register_hooks(self):
        def forward_hook(module, input, output):
            self.activations = output.detach()
            
        def backward_hook(module, grad_in, grad_out):
            self.gradients = grad_out[0].detach()
            
        self.target_layer.register_forward_hook(forward_hook)
        self.target_layer.register_full_backward_hook(backward_hook)
        
    def generate(self, input_tensor: torch.Tensor, class_idx: int) -> np.ndarray:
        self.model.eval()
        output = self.model(input_tensor)
        
        self.model.zero_grad()
        target = output[0, class_idx]
        target.backward(retain_graph=True)
        
        # Global average pooling of gradients
        weights = torch.mean(self.gradients, dim=[2, 3], keepdim=True)
        cam = torch.sum(weights * self.activations, dim=1, keepdim=True)
        
        # Apply ReLU to retain only features with positive influence
        cam = torch.relu(cam)
        cam = cam.squeeze().cpu().numpy()
        
        # Normalize between 0 and 1
        cam_min, cam_max = np.min(cam), np.max(cam)
        if cam_max - cam_min > 1e-8:
            cam = (cam - cam_min) / (cam_max - cam_min)
        else:
            cam = np.zeros_like(cam)
            
        return cam


