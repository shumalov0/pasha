
# Bravo QueueAI — Python AI service (stub / arxitektura nümunəsi)
#
# Production-da bu skript RTSP stream-i oxuyur, YOLOv8 ilə insanları aşkar edir,
# kassa ROI-sində olanları sayır və Node backend-ə POST edir.
# Hakaton üçün ağır model lazım deyil — Node backend-də fake generator vəzifəni
# yerinə yetirir. Bu fayl münsiflərə tam pipeline-ı göstərmək üçündür.
#
# Quraşdırma (istəyə bağlı):
#   pip install -r requirements.txt
#   python ai_service.py --rtsp rtsp://user:pass@ip:554 --kassa 2
#
# Tələblər (requirements.txt):
#   ultralytics>=8.2
#   opencv-python>=4.9
#   requests>=2.31
#   fastapi>=0.110
#   uvicorn>=0.29

import argparse
import time
from typing import List, Tuple

try:
    import cv2  # type: ignore
    from ultralytics import YOLO  # type: ignore
    import requests  # type: ignore
except Exception as e:  # pragma: no cover
    print(f"[ai_service] Dependencies missing: {e}")
    cv2 = None
    YOLO = None
    requests = None


BACKEND_URL = "http://localhost:4000/api/queue_count"  # Node REST endpoint
PERSON_CLASS_ID = 0  # COCO: 0 == person


def count_people_in_roi(boxes: List[Tuple[int, int, int, int]], roi: Tuple[int, int, int, int]) -> int:
    """Bbox-ları ROI içində say. roi = (x1, y1, x2, y2). center-of-box yoxlanır."""
    rx1, ry1, rx2, ry2 = roi
    n = 0
    for x1, y1, x2, y2 in boxes:
        cx = (x1 + x2) // 2
        cy = (y1 + y2) // 2
        if rx1 <= cx <= rx2 and ry1 <= cy <= ry2:
            n += 1
    return n


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--rtsp", required=True, help="RTSP URL of the CCTV camera")
    parser.add_argument("--kassa", type=int, required=True, help="Kassa ID (1..N)")
    parser.add_argument("--model", default="yolov8n.pt", help="YOLO weights")
    parser.add_argument("--interval", type=float, default=2.0, help="seconds between frames")
    parser.add_argument(
        "--roi",
        default="0,0,1280,720",
        help="ROI as x1,y1,x2,y2 (kassa qarşısındakı zona)",
    )
    args = parser.parse_args()

    if cv2 is None or YOLO is None or requests is None:
        raise SystemExit("Install: pip install ultralytics opencv-python requests")

    roi = tuple(int(v) for v in args.roi.split(","))  # type: ignore
    model = YOLO(args.model)
    cap = cv2.VideoCapture(args.rtsp)
    if not cap.isOpened():
        raise SystemExit(f"Cannot open stream: {args.rtsp}")

    print(f"[ai_service] kassa={args.kassa} roi={roi} backend={BACKEND_URL}")
    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                print("[ai_service] frame read failed, retrying…")
                time.sleep(1)
                continue

            results = model(frame, verbose=False)
            boxes = []
            for r in results:
                for b, c in zip(r.boxes.xyxy.cpu().numpy(), r.boxes.cls.cpu().numpy()):
                    if int(c) == PERSON_CLASS_ID:
                        x1, y1, x2, y2 = map(int, b)
                        boxes.append((x1, y1, x2, y2))

            count = count_people_in_roi(boxes, roi)
            payload = {"kassa": args.kassa, "queue_count": count, "ts": int(time.time() * 1000)}
            try:
                requests.post(BACKEND_URL, json=payload, timeout=2)
                print(f"[ai_service] -> {payload}")
            except Exception as ex:
                print(f"[ai_service] backend POST failed: {ex}")

            time.sleep(args.interval)
    finally:
        cap.release()


if __name__ == "__main__":
    main()
