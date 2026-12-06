"""
Comprehensive Test Pipeline for 9 Specific Validation Scenarios
Validates that:
- Scenarios 1-4 (Valid Brain MRIs) pass Stage 1 and output appropriate tumor classes.
- Scenarios 5-9 (Non-MRI photos, internet images, screenshots, documents, corrupted files)
  are strictly REJECTED at Stage 1 and NEVER classified into tumor classes!
"""

import os
import io
import sys
import base64
import requests
from PIL import Image, ImageDraw, ImageFont
import numpy as np

# Sample generation functions to synthesize the 9 test scenarios if real test files are not present
def create_synthetic_test_images():
    os.makedirs("test_samples", exist_ok=True)
    
    # 1. Brain MRI Glioma (dark background, skull ellipse, hyperintense mass)
    im1 = Image.new("RGB", (224, 224), (5, 8, 15))
    d1 = ImageDraw.Draw(im1)
    d1.ellipse([25, 20, 195, 205], fill=(30, 40, 55), outline=(180, 195, 210), width=3)
    d1.ellipse([45, 40, 175, 185], fill=(70, 85, 105))
    d1.ellipse([65, 70, 120, 125], fill=(245, 245, 250)) # Glioma lesion
    im1.save("test_samples/scenario_1_glioma_mri.jpg")

    # 2. Brain MRI Meningioma (extra-axial mass with dural border)
    im2 = Image.new("RGB", (224, 224), (5, 8, 15))
    d2 = ImageDraw.Draw(im2)
    d2.ellipse([25, 20, 195, 205], fill=(30, 40, 55), outline=(180, 195, 210), width=3)
    d2.ellipse([45, 40, 175, 185], fill=(70, 85, 105))
    d2.ellipse([35, 90, 85, 140], fill=(255, 255, 255)) # Dural mass
    im2.save("test_samples/scenario_2_meningioma_mri.jpg")

    # 3. Brain MRI Pituitary (skull base sellar lesion)
    im3 = Image.new("RGB", (224, 224), (5, 8, 15))
    d3 = ImageDraw.Draw(im3)
    d3.ellipse([25, 20, 195, 205], fill=(30, 40, 55), outline=(180, 195, 210), width=3)
    d3.ellipse([45, 40, 175, 185], fill=(70, 85, 105))
    d3.ellipse([100, 130, 124, 155], fill=(250, 250, 250)) # Pituitary mass
    im3.save("test_samples/scenario_3_pituitary_mri.jpg")

    # 4. Brain MRI No Tumor (normal symmetric ventricles)
    im4 = Image.new("RGB", (224, 224), (5, 8, 15))
    d4 = ImageDraw.Draw(im4)
    d4.ellipse([25, 20, 195, 205], fill=(30, 40, 55), outline=(180, 195, 210), width=3)
    d4.ellipse([45, 40, 175, 185], fill=(70, 85, 105))
    d4.ellipse([95, 90, 105, 135], fill=(5, 8, 15))
    d4.ellipse([119, 90, 129, 135], fill=(5, 8, 15))
    im4.save("test_samples/scenario_4_notumor_mri.jpg")

    # 5. Normal Photograph (colorful landscape/outdoor)
    im5 = Image.new("RGB", (224, 224), (135, 206, 235)) # Sky blue
    d5 = ImageDraw.Draw(im5)
    d5.rectangle([0, 120, 224, 224], fill=(34, 139, 34)) # Grass green
    d5.ellipse([150, 30, 200, 80], fill=(255, 215, 0)) # Sun yellow
    im5.save("test_samples/scenario_5_normal_photograph.jpg")

    # 6. Random Internet Image (sports car / vibrant red vehicle)
    im6 = Image.new("RGB", (224, 224), (240, 240, 240))
    d6 = ImageDraw.Draw(im6)
    d6.rectangle([30, 80, 190, 140], fill=(220, 20, 60)) # Red car body
    d6.ellipse([50, 130, 80, 160], fill=(20, 20, 20)) # Wheels
    d6.ellipse([140, 130, 170, 160], fill=(20, 20, 20))
    im6.save("test_samples/scenario_6_random_internet_image.jpg")

    # 7. Screenshot (Desktop UI / code editor window)
    im7 = Image.new("RGB", (224, 224), (30, 30, 30))
    d7 = ImageDraw.Draw(im7)
    d7.rectangle([0, 0, 224, 25], fill=(50, 50, 50)) # Title bar
    d7.ellipse([10, 8, 20, 18], fill=(255, 95, 86)) # Window close button
    d7.ellipse([25, 8, 35, 18], fill=(255, 189, 46))
    d7.ellipse([40, 8, 50, 18], fill=(39, 201, 63))
    for y in range(40, 200, 18):
        d7.line([15, y, 160, y], fill=(79, 193, 255), width=2)
    im7.save("test_samples/scenario_7_screenshot.png")

    # 8. Document / Text Image (white paper with text lines)
    im8 = Image.new("RGB", (224, 224), (255, 255, 255))
    d8 = ImageDraw.Draw(im8)
    d8.rectangle([15, 15, 209, 209], outline=(200, 200, 200), width=1)
    for y in range(35, 190, 16):
        d8.line([30, y, 190, y], fill=(40, 40, 40), width=3)
    im8.save("test_samples/scenario_8_text_document.png")

    # 9. Corrupted file (broken byte stream)
    with open("test_samples/scenario_9_corrupted.jpg", "wb") as f:
        f.write(b"NOT_A_VALID_JPEG_HEADER_CORRUPTED_STREAM_DATA_XYZ")


def run_tests(api_url: str = "http://localhost:5000/api/predict"):
    print("=" * 70)
    print("RUNNING 9 VALIDATION SUITE SCENARIOS AGAINST TWO-STAGE PIPELINE")
    print(f"Target Endpoint: {api_url}")
    print("=" * 70)

    create_synthetic_test_images()

    test_cases = [
        # Valid MRI Cases (Must PASS Stage 1 and be classified)
        ("Scenario 1: Valid Brain MRI (Glioma)", "test_samples/scenario_1_glioma_mri.jpg", "pass"),
        ("Scenario 2: Valid Brain MRI (Meningioma)", "test_samples/scenario_2_meningioma_mri.jpg", "pass"),
        ("Scenario 3: Valid Brain MRI (Pituitary Tumor)", "test_samples/scenario_3_pituitary_mri.jpg", "pass"),
        ("Scenario 4: Valid Brain MRI (No Tumor)", "test_samples/scenario_4_notumor_mri.jpg", "pass"),
        
        # Non-MRI Cases (Must be REJECTED at Stage 1. NO tumor class prediction allowed!)
        ("Scenario 5: Normal Photograph (Landscape)", "test_samples/scenario_5_normal_photograph.jpg", "reject"),
        ("Scenario 6: Random Internet Image (Sports Car)", "test_samples/scenario_6_random_internet_image.jpg", "reject"),
        ("Scenario 7: Screenshot (Software Window)", "test_samples/scenario_7_screenshot.png", "reject"),
        ("Scenario 8: Document / Image with Text", "test_samples/scenario_8_text_document.png", "reject"),
        ("Scenario 9: Corrupted / Unsupported File", "test_samples/scenario_9_corrupted.jpg", "reject"),
    ]

    passed_count = 0
    failed_count = 0

    for name, filepath, expected in test_cases:
        print(f"\n[TESTING] {name}...")
        try:
            with open(filepath, "rb") as f:
                files = {"image": (os.path.basename(filepath), f, "image/jpeg")}
                response = requests.post(api_url, files=files, timeout=10)
                
            data = response.json()
            status_code = response.status_code

            if expected == "pass":
                if status_code == 200 and data.get("status") in ["success", "uncertain"]:
                    print(f"  [PASS] Accepted as Brain MRI. Stage 2 Class: {data.get('predicted_class')} (Confidence: {data.get('confidence', 0)*100:.1f}%)")
                    passed_count += 1
                else:
                    print(f"  [FAIL] Expected acceptance, but got HTTP {status_code}: {data}")
                    failed_count += 1
            else: # expected == "reject"
                is_rejected = status_code in [400, 422] or data.get("status") == "rejected"
                has_tumor_prediction = "predicted_class" in data and data["predicted_class"] is not None

                if is_rejected and not has_tumor_prediction:
                    print(f"  [PASS] Successfully REJECTED at Gatekeeper!")
                    print(f"         Server Message: '{data.get('error')}'")
                    print(f"         Stage: {data.get('stage')}")
                    passed_count += 1
                else:
                    print(f"  [FAIL] Security failure! Non-MRI was not rejected properly.")
                    print(f"         Status Code: {status_code}, Response: {data}")
                    failed_count += 1

        except Exception as e:
            print(f"  [ERROR] Connection or execution error: {e}")
            failed_count += 1

    print("\n" + "=" * 70)
    print(f"TEST RESULTS: {passed_count}/{len(test_cases)} Passed ({failed_count} Failed)")
    print("=" * 70)

if __name__ == "__main__":
    url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5000/api/predict"
    run_tests(url)
