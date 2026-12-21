"""Run one pretrained model at a time. Only setup accesses the network."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import urllib.request
import webbrowser

ROOT = Path(__file__).resolve().parent
CACHE = ROOT / "models"
BASE = "https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/resolve/main/"
FILES = {
    "model_quint8_avx2.onnx": (BASE + "onnx/model_quint8_avx2.onnx",
        "b941bf19f1f1283680f449fa6a7336bb5600bdcd5f84d10ddc5cd72218a0fd21"),
    "tokenizer.json": (BASE + "tokenizer.json",
        "be50c3628f2bf5bb5e3a7f17b1f74611b2561a3a27eeab05e5aa30f411572037"),
    "pose.task": ("https://storage.googleapis.com/mediapipe-models/pose_landmarker/"
                  "pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
        "59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a"),
}


def asset(name, download=False):
    path = CACHE / name
    url, expected = FILES[name]
    if path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() == expected:
        return str(path)
    if not download:
        raise SystemExit(f"Missing or changed {name}. Run python motion.py setup.")
    with urllib.request.urlopen(url, timeout=120) as response:
        data = response.read(32_000_000)
    if hashlib.sha256(data).hexdigest() != expected:
        raise SystemExit(f"Checksum mismatch for {name}. No file written.")
    CACHE.mkdir(exist_ok=True)
    path.write_bytes(data)
    return str(path)


ACTIONS = {
    "walk": "walk forward at a leisurely pace",
    "run": "run fast and sprint forward",
    "wave": "wave a hand to say hello or goodbye",
    "duck": "crouch down low to dodge an obstacle",
    "jump": "jump into the air and land",
    "kick": "kick forward with one leg",
    "punch": "throw a straight punch with one fist",
    "idle": "stand still and wait without moving",
}


def match(text):
    import numpy as np
    import onnxruntime as ort
    from tokenizers import Tokenizer

    parts = re.split(r",\s*(?:then\b)?|\b(?:and\s+)?then\b", text.lower())
    if len(parts) > 8 or not all(s.strip() for s in parts):
        raise SystemExit("Enter 1–8 actions separated by commas or then.")
    if any(re.search(r"\b(?:not|never|without|don't|avoid)\b", s) for s in parts):
        raise SystemExit("Describe the actions to perform without negation.")
    tok = Tokenizer.from_file(asset("tokenizer.json"))
    tok.no_padding()
    tok.enable_truncation(max_length=64)
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    session = ort.InferenceSession(asset("model_quint8_avx2.onnx"), opts,
                                   providers=["CPUExecutionProvider"])

    def embed(s):
        ids = np.array([tok.encode(s).ids], dtype=np.int64)
        states = session.run(None, dict(input_ids=ids, attention_mask=np.ones_like(ids),
                                        token_type_ids=np.zeros_like(ids)))[0]
        vector = states[0].mean(axis=0)
        return vector / max(np.linalg.norm(vector), 1e-8)

    bank = np.stack([embed(s) for s in ACTIONS.values()])
    moves = []
    for phrase in parts:
        if phrase.strip() in ACTIONS:
            moves.append(phrase.strip())
            continue
        scores = bank @ embed(phrase)
        move = list(ACTIONS)[scores.argmax()]
        print(f"{phrase.strip()} -> {move} (similarity {scores.max():.2f})")
        if scores.max() < .25:
            raise SystemExit("Weak match. Rephrase using a supported action.")
        moves.append(move)
    return {"moves": moves}


def capture(filename):
    import cv2
    import mediapipe as mp
    from mediapipe.tasks.python import vision

    video = cv2.VideoCapture(str(Path(filename).resolve()))
    rate = video.get(cv2.CAP_PROP_FPS)
    if not video.isOpened() or not 1 <= rate <= 240:
        video.release()
        raise SystemExit("Use a readable local video with a known frame rate.")
    options = vision.PoseLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=asset("pose.task"),
                                          delegate=mp.tasks.BaseOptions.Delegate.CPU),
        running_mode=vision.RunningMode.VIDEO)
    frames = []
    try:
        with vision.PoseLandmarker.create_from_options(options) as model:
            for i in range(int(12 * rate)):
                if not video.grab():
                    break
                if i / rate < len(frames) / min(rate, 12):
                    continue
                ok, img = video.retrieve()
                if not ok:
                    break
                h, w = img.shape[:2]
                if max(w, h) > 640:
                    img = cv2.resize(img, (round(640*w/max(w,h)), round(640*h/max(w,h))))
                rgb = mp.Image(image_format=mp.ImageFormat.SRGB,
                               data=cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
                poses = model.detect_for_video(rgb, round(i * 1000 / rate)).pose_landmarks
                if poses:
                    # MediaPipe normalized depth grows away from the camera.
                    joints = [poses[0][j] for j in (11,12,13,14,15,16,23,24,25,26,27,28)]
                    frames.append([[p.x*w, p.y*h, -p.z*w,
                                    p.visibility if p.visibility is not None else 1.]
                                   for p in joints])
                else:
                    frames.append(None)
    finally:
        video.release()
    return filter_capture(frames, min(rate, 12))


def filter_capture(frames, fps):
    """Repair each landmark independently before smoothing and framing the take."""
    import numpy as np

    good = [i for i, f in enumerate(frames) if f is not None]
    if len(good) < max(2, len(frames) / 2):
        raise SystemExit("Too few detections. Try a well-lit, full-body video.")
    samples = np.asarray([frames[i] for i in good], dtype=float)
    poses = np.empty((len(frames), 12, 3))
    for joint in range(12):
        xyz = samples[:, joint, :3]
        finite = np.isfinite(xyz).all(axis=1)
        reliable = finite & (samples[:, joint, 3] >= .45)
        if reliable.sum() < 2:
            reliable = finite
        if reliable.sum() < 2:
            raise SystemExit("A joint could not be tracked. Keep the full body visible.")
        for axis in range(3):
            poses[:, joint, axis] = np.interp(
                np.arange(len(frames)), np.asarray(good)[reliable], xyz[reliable, axis])
    # Preserve rapid strikes while suppressing small detection jitter.
    original = poses.copy()
    speed = np.linalg.norm(original[2:]-original[:-2], axis=2, keepdims=True)
    torso = np.linalg.norm(original[:, :2]-original[:, 6:8], axis=2)
    weight = .29/(1+speed/max(1, np.median(torso)*.45))
    poses[1:-1] += weight*(original[:-2]+original[2:]-2*original[1:-1])
    xy = poses[:, :, :2]
    lo, hi = xy.min(axis=(0, 1)), xy.max(axis=(0, 1))
    scale = min(700/max(1, hi[0]-lo[0]), 240/max(1, hi[1]-lo[1]))
    poses[:, :, :2] = (xy - [(lo[0]+hi[0])/2, hi[1]]) * scale + [400, 320]
    depth = poses[:, :, 2]
    depth -= depth[:, 6:8].mean(axis=1, keepdims=True)
    poses[:, :, 2] = np.clip(depth*scale, -135, 135)
    print(f"Detected {len(good)}/{len(frames)} samples")
    return {"fps": fps, "poses": poses.round(2).tolist()}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["setup", "text", "scene", "video"])
    parser.add_argument("source", nargs="?")
    parser.add_argument("--no-open", action="store_true")
    args = parser.parse_args()
    if args.mode == "setup":
        for name in FILES:
            print("Verified", asset(name, True))
        return
    if args.mode in ("text", "scene") and args.source is None:
        args.source = input("Enter your scene or actions: ")
    if not args.source:
        parser.error("Provide a quoted prompt or a local video path.")
    if args.mode == "scene":
        clip = {"story": args.source, "moves": ["idle"]}
    else:
        clip = match(args.source) if args.mode == "text" else capture(args.source)
    template = (ROOT / "index.html").read_text(encoding="utf8")
    page = template.replace("/*MODEL_DATA*/null", json.dumps(clip, allow_nan=False).replace("<", "\\u003c"))
    dest = ROOT / "studio-local.html"
    dest.write_text(page, encoding="utf8")
    print(dest)
    if not args.no_open:
        webbrowser.open(dest.as_uri())


if __name__ == "__main__":
    main()
