# MotionSprout

**Type a sequence of actions, preview a character, and save the clip offline.** MotionSprout explores how much animation an older laptop can produce without a dedicated GPU, a server, or paid inference.

## Choose a workflow

- **Pretrained text-to-video** uses Wan 2.1 to generate frames directly from a prompt. Run **wan-setup.cmd** once, then **wan-render.cmd** on x64 Windows. This experimental CPU workflow downloads about 4.2 GB and has not been tested on the target 8 GB laptop. [Setup and benchmark](WAN.md)
- **Editable animation** runs in **V2.html** without downloads after extraction. Choose from eight actions and vary the performance. This renderer provides explicit control over poses and staging.

## Updated character models

![Earlier render on the left and new character on the right](character-review.jpg)

The left column shows the earlier models. The right shows the new Ember and Jade. Open **V2.html** and choose **Portrait** for facial details or **Bust** for the coat and hands. Try `idle, wave, punch` to compare expressions. The two designs share the same anatomy and rig. The Classic renderer keeps the earlier Ronin and Armored designs.

## Character motion

![Ember runs across the courtyard, kicks, then punches](performance.gif)

Open **V2.html** and try `run, kick, punch` with **Ember 3D** or **Jade 3D**. Use the **Steady** lens and a camera angle near 63° to see the footwork. Both characters travel across the stage, shift weight onto the supporting leg and prepare for jumps and strikes. The camera follows their movement. [Rig and motion details](HUMAN.md)

## Vary a 3D take offline

![Ember waving among falling cherry petals at sunset](grove.png)

1. Extract the [project ZIP](https://github.com/alb-26/MotionSprout/archive/refs/heads/main.zip) and open **V2.html**.
2. Choose **Cherry grove** or type `A fighter jumps then kicks in a cherry blossom grove at sunset with a gate and six lanterns` and click **Build scene**.
3. Set **3D motion** to **Vary actions** and play. **New take** changes the seed. Keep the seed and sequence to repeat a take. [How the local model works](MODELS.md#built-in-motion-generator)
4. Try **Lite** on older integrated graphics. It renders the 3D scene at 560 × 280, simplifies blossoms and removes shadow maps and surface bumps. The final canvas and WebM remain 800 × 400.

## Skeletal animation

![Ember punching, Jade kicking and the running rig](rig.gif)

Open **V2.html**, choose **Ember 3D** or **Jade 3D** and try `wave then punch then kick`. Toggle **Rig** to see the 46 bones while scrubbing. Turn it off before exporting a clean clip. [Character guide and credits](HUMAN.md)

![MotionSprout studio with move buttons and a scrub timeline](studio.png)

### Scene sampler · three settings and four shots

![Temple, snowy forest and rainy city](preview.gif)

[Download the project](https://github.com/alb-26/MotionSprout/archive/refs/heads/main.zip) · [Research proposal](RESEARCH.md) · [Architecture](ARCHITECTURE.md) · [Roadmap](ROADMAP.md)

## V2 · WebGL renderer

Extract the [project ZIP](https://github.com/alb-26/MotionSprout/archive/refs/heads/main.zip) and open **V2.html** in a desktop browser. Keep the entire extracted folder together. No package installation or server is needed for rendering.

![WebGL studio with the animated fighter in a sunset courtyard](webgl.png)

- Select **WebGL · V2** in the renderer menu of any 3D project, including a newly generated studio-local.html from the optional Python tools.
- Try the temple, snow forest, cherry grove and rainy city presets. Switch between Bust, Portrait and Cinema, rotate the camera, and export WebM.
- **CPU · Classic** remains the default in index.html. Opening V2.html requests WebGL and falls back to Classic when unavailable. The two 2D characters always use Canvas.
- WebGL can use integrated graphics when available. It may use software rendering, depending on your browser and driver. Compare both renderers on the same shot before choosing one.

Ember and Jade share one skinned body. If WebGL is unavailable the studio switches to Ronin 3D.

## Two optional pretrained CPU models

[Windows setup and model guide](MODELS.md) · Run **setup.cmd** once, then open **studio.cmd** for English prompts or drop a video onto it to animate a character. MiniLM matches existing actions. MediaPipe follows a performer. Both operate locally after setup.

## Make a six-second clip

**Ronin 3D** is an original unmasked fighter with amber eyes, layered hair and a split coat. Choose **Armored 3D** for the earlier helmeted design. Both share the same action timeline.

For a close look, enter `Portrait of a warrior standing in a temple at night. Front view.` Choose **Bust** for a wider composition or **Cinema** for full-body motion. **Steady** removes the camera push on strikes. Drag Camera to inspect the profile. Changing the lens affects the exported video.

Open **index.html**, write an English scene prompt and click **Build scene**. Try “In a snowy forest at night with 18 pines and 6 lanterns, a warrior walks then jumps. Side view.” The four preset buttons provide editable examples. Read the scene summary and action timeline to see what was recognized.

The offline parser assembles meshes from a fixed vocabulary. Choose temple, forest or city. Specify counts up to 6 pagodas, 3 gates, 32 pines, 24 towers and 12 lanterns. Use “no lanterns” to omit them. “On the left” or “on the right” shifts the group. Daylight, sunset, night, rain, snow, side view and front view are supported. Unsupported details may be ignored. Scenery-only edits keep current moves. Captured motion stays intact.

The Ronin, tiled platform, railings, mountains, pagodas, gates, lamps, towers and trees have depth. Drag Camera to change the perspective. The sky and precipitation are drawn as layers. Ronin and Armored stay centered during locomotion. Courier and Explorer use a separate 2D landscape.

1. Extract the ZIP and open **index.html** in a recent desktop Chrome or Edge browser. You can disconnect from the internet.
2. Enter `run, kick, punch, wave` and press **Play sequence**.
3. Select **Save WebM**. Keep the tab visible while it replays and downloads the silent video. If the button is missing, the browser lacks the required recording support.

Use **Clear** to start fresh, then tap moves to build a clip. Drag the timeline to inspect a pose or click any segment to jump to its start. Play resumes from the cursor. Export always records the full sequence without the controls.

Choose one to eight actions separated by commas or **then**. At 1× each lasts 1.5 seconds. Select Ember 3D, Jade 3D, Ronin 3D, Armored 3D, Courier or Explorer, then choose 0.5×, 1×, 1.5× or 2× for playback and export. Changing either setting pauses the timeline. Try `idle then run then jump` to see how the character runs into a leap.

| Actions | Motion |
| --- | --- |
| walk, run | Travel across the scene at two speeds |
| kick, punch | Extend a front kick or straight punch |
| jump, duck | Lift or lower the body |
| idle, wave | Breathe or raise a hand |

## What runs today

The offline editor combines a fixed vocabulary, optional statistical motion sampling, Canvas 2D and a bundled WebGL renderer. It cannot understand arbitrary prose or generate photorealistic footage. See the model guide for the optional Python tools.

**Verification.** In offline headless Chromium on Linux, the four-action example produced 141 of 144 target frames at 800 × 400 in one run. The GIF above samples three scenes separately. The recorder requests 24 fps, and actual frame delivery depends on the device. The target Windows laptop remains untested.

## Reproduce the smoke test

Only contributors running tests need Python and Playwright. Run these commands from the extracted folder with internet available for initial setup.

```sh
python -m pip install playwright numpy
python -m playwright install chromium
python test.py
python test_webgl.py
python test_performance.py
```

The test opens the local page with browser networking disabled, checks input handling and rendering, and verifies a WebM download. Set CHROME_BIN to override the Chromium executable.

## Contribute

Open an issue with your CPU, RAM, OS, browser version, command sequence and observed result. Remove personal paths and private footage. Improvements to foot placement, accessibility and reproducible measurements are welcome.

[MIT license](LICENSE) · No third-party models or datasets are bundled.

## Where this is going

MotionSprout aims to become a free, offline anime studio for artists using original characters. The first production goal is a three-shot scene where the artist can change timing, poses and camera framing without losing character consistency. The current demo covers six selectable characters. The [anime production study](RESEARCH.md#anime-production-study) describes how we plan to test the next steps.
