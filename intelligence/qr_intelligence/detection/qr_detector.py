"""QR Code Detection and Decoding Module using OpenCV.
Handles single and multiple QR codes with image preprocessing fallbacks for low-contrast/blurry inputs.
"""
import cv2
import numpy as np
from typing import List, Dict, Any, Tuple

detector = cv2.QRCodeDetector()

def preprocess_for_qr(image: np.ndarray) -> List[np.ndarray]:
    """Generates candidate image variations to enhance QR decoding success."""
    candidates = [image]

    if len(image.shape) == 3:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    else:
        gray = image.copy()

    candidates.append(gray)

    # Contrast enhancement with CLAHE
    clahe = cv2.createCLAHE(clipLimit=2.5, tileGridSize=(8, 8))
    enhanced = clahe.apply(gray)
    candidates.append(enhanced)

    # Otsu thresholding
    _, otsu = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    candidates.append(otsu)

    # Resizing if image is small
    h, w = gray.shape[:2]
    if max(h, w) < 400:
        scaled = cv2.resize(gray, (w * 2, h * 2), interpolation=cv2.INTER_CUBIC)
        candidates.append(scaled)

    return candidates

def decode_qr_codes(image_path_or_bytes) -> List[Dict[str, Any]]:
    """Detects and decodes all QR codes in an image file path or numpy array."""
    if isinstance(image_path_or_bytes, str):
        img = cv2.imread(image_path_or_bytes)
        if img is None:
            return []
    elif isinstance(image_path_or_bytes, np.ndarray):
        img = image_path_or_bytes
    else:
        # Byte array / buffer
        nparr = np.frombuffer(image_path_or_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return []

    candidates = preprocess_for_qr(img)
    discovered_payloads = []

    for cand in candidates:
        # Try multi-detection first
        try:
            retval, decoded_info, points, _ = detector.detectAndDecodeMulti(cand)
            if retval and decoded_info:
                for idx, text in enumerate(decoded_info):
                    if text and text.strip() and text not in [d['payload'] for d in discovered_payloads]:
                        pts = points[idx].tolist() if points is not None and len(points) > idx else []
                        discovered_payloads.append({
                            'payload': text.strip(),
                            'points': pts
                        })
        except Exception:
            pass

        # Fallback to single detection
        if not discovered_payloads:
            try:
                text, points, _ = detector.detectAndDecode(cand)
                if text and text.strip():
                    pts = points.tolist() if points is not None else []
                    discovered_payloads.append({
                        'payload': text.strip(),
                        'points': pts
                    })
                    break
            except Exception:
                pass

        if discovered_payloads:
            break

    return discovered_payloads
