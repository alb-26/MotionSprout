# MotionSprout

**Type a sequence of actions, preview a character, and save the clip offline.** MotionSprout explores how much animation an older laptop can produce without a dedicated GPU, a server, or paid inference.

![MotionSprout studio with move buttons and a scrub timeline](studio.png)

### Example export

![A 3D ronin runs, kicks, punches and waves](preview.gif)

[Download the project](https://github.com/alb-26/MotionSprout/archive/refs/heads/main.zip) · [Research proposal](RESEARCH.md) · [Architecture](ARCHITECTURE.md) · [Roadmap](ROADMAP.md)

## Two optional pretrained CPU models

[Windows setup and model guide](MODELS.md) · Run **setup.cmd** once, then open **studio.cmd** for English prompts or drop a video onto it to animate either character. MiniLM matches existing actions. MediaPipe follows a performer. Both operate locally after setup.

## Make a six-second clip

Ronin 3D opens by default. Drag **Camera** to rotate the view from either side through the front. The fighter uses shaded 3D geometry against a static illustrated skyline. The camera tracks the character in place. Use Courier or Explorer for lighter 2D playback.

1. Extract the ZIP and open **index.html** in a recent desktop Chrome or Edge browser. You can disconnect from the internet.
2. Enter `run, kick, punch, wave` and press **Play sequence**.
3. Select **Save WebM**. Keep the tab visible while it replays and downloads the silent video. If the button is missing, the browser lacks the required recording support.

Use **Clear** to start fresh, then tap moves to build a clip. Drag the timeline to inspect a pose or click any segment to jump to its start. Play resumes from the cursor. Export always records the full sequence without the controls.

Choose one to eight actions separated by commas or **then**. At 1× each lasts 1.5 seconds. Select Ronin 3D, Courier or Explorer, then choose 0.5×, 1×, 1.5× or 2× for playback and export. Changing either setting pauses the timeline. Try `idle then run then jump` to see how the character runs into a leap.

| Actions | Motion |
| --- | --- |
| walk, run | Travel across the scene at two speeds |
| kick, punch | Extend a front kick or straight punch |
| jump, duck | Lift or lower the body |
| idle, wave | Breathe or raise a hand |

## What runs today

The standalone HTML editor uses a fixed vocabulary, joint geometry and Canvas 2D. It has no neural weights, telemetry, build step or external dependencies. It cannot understand arbitrary prose or generate photorealistic footage. See the model guide for the optional Python tools.

**Verification.** In offline headless Chromium on Linux, the four-action example produced 143 decodable frames at 800 × 400 in one run. The GIF above is a reduced preview. The recorder requests 24 fps, and actual frame delivery depends on the device. The target Windows laptop remains untested.

## Reproduce the smoke test

Only contributors running tests need Python and Playwright. Run these commands from the extracted folder with internet available for initial setup.

```sh
python -m pip install playwright
python -m playwright install chromium
python test.py
```

The test opens the local page with browser networking disabled, checks input handling and rendering, and verifies a WebM download. Set CHROME_BIN to override the Chromium executable.

## Contribute

Open an issue with your CPU, RAM, OS, browser version, command sequence and observed result. Remove personal paths and private footage. Improvements to foot placement, accessibility and reproducible measurements are welcome.

[MIT license](LICENSE) · No third-party models or datasets are bundled.

## Where this is going

MotionSprout aims to become a free, offline anime studio for artists using original characters. The first production goal is a three-shot scene where the artist can change timing, poses and camera framing without losing character consistency. The current demo covers three selectable characters. The [anime production study](RESEARCH.md#anime-production-study) describes how we plan to test the next steps.
