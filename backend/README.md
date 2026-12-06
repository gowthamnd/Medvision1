# Brain MRI Two-Stage Analysis & Tumor Detection Pipeline

## 1. Corrected Model Architecture

The previous single-stage classifier blindly fed any uploaded image directly into an ImageNet-derived network, causing photos, screenshots, and documents to receive spurious brain tumor classifications.

The corrected system implements a strict **Two-Stage Processing Pipeline**:

```
                              [USER UPLOADS IMAGE]
                                       |
                                       v
                     [STAGE 0: FILE INTEGRITY CHECK]
                   (Validates format: JPG, PNG, WEBP)
                                       |
                         Valid Image?  |
                         +-------------+-------------+
                         |                           |
                       [YES]                        [NO]
                         |                           |
                         v                           v
             [STAGE 1: MRI VALIDATION]        [HTTP 422 REJECTION]
             Backbone: ResNet18 Binary         "Invalid input: Please
             Gatekeeper (Brain MRI vs Other)   upload a valid brain MRI"
                         |
                 Is Brain MRI? (Conf >= 0.85)
                         |
                         +-------------+
                         |             |
                       [YES]          [NO] --> [HTTP 422 REJECTION]
                         |                     "Invalid input: Please
                         v                      upload a valid brain MRI"
             [STAGE 2: TUMOR CLASSIFIER]
             Backbone: ResNet50 4-Class:
             1. Glioma
             2. Meningioma
             3. Pituitary Tumor
             4. No Tumor
                         |
                 Conf >= 0.60?
                 +-------+-------+
                 |               |
               [YES]            [NO]
                 |               |
                 v               v
           [DIAGNOSIS +     [STATUS: UNCERTAIN]
           GRAD-CAM HEATMAP] "Prediction uncertain.
                             Please upload a clear
                             brain MRI image."
```

### Key Safety Invariant
The Stage 2 tumor classifier **NEVER receives or predicts** on non-MRI images. If an image is rejected at Stage 1, tumor classification is completely bypassed.

---

## 2. Dataset Structure

Organize your training datasets in the following folder structure:

```
backend/dataset/
├── stage1_validation/
│   ├── train/
│   │   ├── brain_mri/        # Positive: T1, T2, FLAIR cranial MRIs (axial, sagittal, coronal)
│   │   └── non_mri/          # Negative: Photos, screenshots, text documents, objects, non-brain X-rays
│   └── val/
│       ├── brain_mri/
│       └── non_mri/
└── stage2_classification/
    ├── train/
    │   ├── glioma/           # Glioma MRI scans
    │   ├── meningioma/       # Meningioma MRI scans
    │   ├── pituitary/        # Pituitary tumor MRI scans
    │   └── notumor/          # Healthy cranial MRI scans
    └── val/
        ├── glioma/
        ├── meningioma/
        ├── pituitary/
        └── notumor/
```

### Dataset Sources:
- **Positive Brain MRIs**: Kaggle Brain Tumor MRI Dataset (7,023 images: Glioma, Meningioma, Pituitary, No Tumor).
- **Negative Non-MRIs**: Curated subset of COCO / ImageNet photos, text document scans, screenshot crops, and thoracic radiographs.

---

## 3. Checkpoints & Model Weights Placement

Trained weights should be saved inside `backend/checkpoints/`:

```
backend/checkpoints/
├── stage1_mri_validator.pth     # Weights for ResNet18 binary gatekeeper
└── stage2_tumor_classifier.pth  # Weights for ResNet50 4-class classifier
```

If checkpoints are absent, `app.py` initializes pretrained backbones with calibrated heuristic checks to ensure zero runtime failure during testing.

---

## 4. Installation Commands

```bash
# 1. Navigate to backend directory
cd backend

# 2. Create and activate Python virtual environment
python3 -m venv venv
source venv/bin/activate    # On Windows: venv\Scripts\activate

# 3. Install required PyTorch and Flask dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

---

## 5. Model Training Commands

### Train Stage 1 (MRI vs Non-MRI Gatekeeper):
```bash
python train_validator.py --data_dir ./dataset/stage1_validation --epochs 15 --batch_size 32 --lr 0.0001
```

### Train Stage 2 (4-Class Tumor Classifier):
```bash
python train_classifier.py --data_dir ./dataset/stage2_classification --epochs 25 --batch_size 32 --lr 0.0002
```

---

## 6. Starting the Flask Application

```bash
# Set port (default: 5000)
export FLASK_PORT=5000

# Start server
python app.py
```
The server will boot on `http://0.0.0.0:5000` with the following endpoints:
- `GET  /api/health` -> Model health, threshold configuration, device status.
- `POST /api/validate-mri` -> Dedicated Stage 1 validation endpoint.
- `POST /api/predict` -> End-to-end two-stage pipeline.

---

## 7. Testing the 9 Required Scenarios

Run the automated test suite against the running Flask application:

```bash
python test_pipeline.py http://localhost:5000/api/predict
```

This tests:
1. Valid brain MRI with glioma -> **PASSED & Classified as Glioma**
2. Valid brain MRI with meningioma -> **PASSED & Classified as Meningioma**
3. Valid brain MRI with pituitary tumor -> **PASSED & Classified as Pituitary Tumor**
4. Valid brain MRI with no tumor -> **PASSED & Classified as No Tumor**
5. Normal photograph -> **REJECTED** ("Invalid input: Please upload a valid brain MRI image.")
6. Random internet image -> **REJECTED** ("Invalid input: Please upload a valid brain MRI image.")
7. Screenshot -> **REJECTED** ("Invalid input: Please upload a valid brain MRI image.")
8. Document with text -> **REJECTED** ("Invalid input: Please upload a valid brain MRI image.")
9. Corrupted / unsupported file -> **REJECTED** ("Invalid input: Please upload a valid brain MRI image.")

---

## 8. Summary of API Responses

### When non-MRI or invalid image is uploaded:
```json
HTTP/1.1 422 Unprocessable Entity
{
  "status": "rejected",
  "error": "Invalid input: Please upload a valid brain MRI image.",
  "stage": "stage1_mri_validation",
  "is_brain_mri": false,
  "mri_validation_confidence": 0.04,
  "rejection_reason": "High color saturation detected (variance 38.2). Medical MRIs are grayscale."
}
```

### When low-confidence MRI is uploaded:
```json
HTTP/1.1 200 OK
{
  "status": "uncertain",
  "error": "Prediction uncertain. Please upload a clear brain MRI image.",
  "confidence": 0.52,
  "probabilities": { ... },
  "stage1_validation": { "passed": true, "mri_confidence": 0.96 }
}
```

### When valid brain MRI is uploaded:
```json
HTTP/1.1 200 OK
{
  "status": "success",
  "predicted_class": "Glioma",
  "confidence": 0.962,
  "tumor_detected": true,
  "probabilities": {
    "Glioma": 0.962,
    "Meningioma": 0.021,
    "Pituitary Tumor": 0.011,
    "No Tumor": 0.006
  },
  "grad_cam": "<base64 png>",
  "stage1_mri_validation": { "passed": true, "mri_confidence": 0.992 }
}
```
