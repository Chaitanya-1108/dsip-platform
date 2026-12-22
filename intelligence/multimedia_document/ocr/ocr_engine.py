"""OCR Engine Module configured for Tesseract OCR.
Handles image preprocessing and text extraction from screenshots and scanned documents.
"""
import os
import cv2
import numpy as np
import pytesseract
from PIL import Image

# Path to Tesseract executable on Windows
TESSERACT_CMD = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
if os.path.exists(TESSERACT_CMD):
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_CMD

def preprocess_image_for_ocr(image: np.ndarray) -> np.ndarray:
    """Standard preprocessing pipeline: Grayscale, Bilateral Filter, Contrast Enhancement, Threshold."""
    if len(image.shape) == 3:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    else:
        gray = image.copy()

    # Bilateral filter removes noise while keeping edges sharp
    filtered = cv2.bilateralFilter(gray, 9, 75, 75)

    # CLAHE contrast enhancement
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    enhanced = clahe.apply(filtered)

    # Adaptive Otsu thresholding
    _, thresh = cv2.threshold(enhanced, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return thresh

def extract_text_from_image(image_input) -> str:
    """Runs OCR on image path, bytes, or numpy array. Returns raw recognized text."""
    try:
        if isinstance(image_input, str):
            if not os.path.exists(image_input):
                return ""
            img = cv2.imread(image_input)
        elif isinstance(image_input, np.ndarray):
            img = image_input
        else:
            # bytes / buffer
            nparr = np.frombuffer(image_input, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            return ""

        # Preprocess
        processed = preprocess_image_for_ocr(img)

        # Run OCR with layout analysis (PSM 3 is fully automatic page segmentation)
        text = pytesseract.image_to_string(processed, config='--oem 3 --psm 3')
        return text.strip()
    except Exception as e:
        print(f"OCR execution error: {e}")
        return ""
