# Local model studio

[Home](README.md) · [Architecture](ARCHITECTURE.md)

## Text-to-video

[Wan CPU experiment](WAN.md) runs separately from the browser editor and optional motion.py models.

## Built-in motion generator

Select a 3D character and **Vary actions** in the motion menu. This works offline without Python. The scene parser or optional MiniLM matcher supplies action names. A seeded low-rank Gaussian model samples a whole motion for each slot. The same action, slot and seed reproduce the trajectory. Video capture bypasses generation.

The bundled **motion-data.js** contains a mean and six principal components for each of eight actions. **train_motion.py** fits them with NumPy from 320 synthetic examples per action using varied timing, reach, strength, lift and follow-through. Run `python train_motion.py` with NumPy installed to rebuild the data. **generate.js** interpolates 33 samples of torso offsets and limb angles and reconstructs joints with fixed segment lengths. The renderer then applies its guard pose and character rig.

The model can vary familiar motions. It has no training on human recordings or free-form language. It cannot invent new action categories or choreograph interactions. Foot sliding and self-intersections remain possible.

## Windows quick start for optional models

1. Extract the [project ZIP](https://github.com/alb-26/MotionSprout/archive/refs/heads/main.zip) into a writable folder. Install 64-bit Python 3.12 with the Python launcher.
2. Run **setup.cmd** online once. It creates a local virtual environment and installs Python packages. It also downloads about 28 MiB of model assets and checks their SHA-256 digests. Allow extra disk space for packages.
3. Disconnect if desired. Double-click **studio.cmd** and type `sprint forward then leap into the air then wave hello`. Alternatively, drag a video you own onto **studio.cmd**.
4. The generated **studio-local.html** opens in your browser. Press Play, scrub, or save WebM. Clear returns to manual controls. The next run replaces this HTML, so save a copy first if needed.

## Command line

In a Python 3.12 virtual environment, run the first two commands online. The remaining commands use only local assets.

```sh
python -m pip install -r requirements.txt
python motion.py setup
python motion.py text "sprint forward then leap into the air then wave hello"
python motion.py video "my-clip.mp4"
```

Use --no-open to write the page without launching a browser. Opening index.html directly still runs the manual studio.

## What the models do

- [MiniLM](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) uses quantized ONNX weights on CPU. Separate up to eight English phrases with commas or “then”. Exact commands pass through. Other phrases use cosine similarity against eight action descriptions. Each clause is truncated to 64 tokens. Scores below 0.25 stop the run. Common negative commands are rejected. This heuristic can misclassify unfamiliar actions or negation. Check the selected moves before export.
- [MediaPipe Pose Landmarker Lite](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker) tracks a single person. Use a steady camera and keep the entire body visible. The importer samples up to 12 seconds at up to 12 Hz, tracks 12 joints with estimated depth and fits them to the canvas. Low-visibility joints are interpolated independently when enough reliable observations exist. Adaptive smoothing preserves more of fast movements. The importer fills gaps and rejects clips missing over half the detections. Occlusion, fast turns, camera movement and variable frame rates can distort the result. The characters use simplified limb mapping. The unmasked ronin’s head turns and blinks procedurally. Facial motion is not extracted from video. No audio or source frames are embedded.

Neither path synthesizes arbitrary new motion from prose. The model files come from the upstream providers and retain their own terms. The MIT license covers project code. No accounts or paid endpoints are required. Keep the generated file private if its motion is sensitive.

## Verification

On Linux x86-64 with Python 3.12, the example mapped to run, jump and wave. A controlled two-second camera pan across a [MediaPipe sample](https://storage.googleapis.com/mediapipe-assets/pose.jpg) yielded 24 detections in 24 samples. This checks the pipeline only. Real action accuracy and performance on older Windows hardware remain unmeasured.

With the browser test dependencies from the README, run `python test_models.py "my-clip.mp4"` after setup. It overwrites studio-local.html, checks both pages offline and validates WebM headers. Run `python test.py` for the manual editor.

## Scene prompts

Open index.html directly or run `python motion.py scene "A warrior jumps in a forest with 12 pines at night"`. This path uses the same offline scene grammar in both cases. It bypasses MiniLM. To combine scene edits with a model result, use the scene box on the generated page. Omit actions to keep the existing sequence. The browser uses procedural geometry and does not train or download a 3D model.
