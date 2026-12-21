# Experimental CPU text-to-video

MotionSprout has two separate ways to make a clip. V2.html plays editable 3D actions. The Wan runner passes the entire text to a pretrained model and generates video pixels locally. It does not read the character mesh, timeline or scene from V2. A character name in a prompt cannot guarantee the same identity across shots.

## First run

Use a writable project folder and 64-bit Python 3.12. Setup downloads about 4.2 GB. Leave at least 5 GB free for installation plus room for results. System memory and disk space are different. 8 GB of system RAM may be tight alongside Windows and other apps. Close large applications first. Stop with Ctrl+C if the machine becomes unresponsive or starts sustained paging.

On x64 Windows with the Python launcher, run **wan-setup.cmd** online once, then **wan-render.cmd** for a draft. On x64 Linux with a compatible system runtime or in a Windows terminal, run the following from the project folder.

```sh
python wan.py setup
python wan.py check
python wan.py benchmark --preset probe
python wan.py render "Anime close-up of an adult violinist lowering her bow as the stage lights fade."
```

Only setup downloads files. It checks SHA-256 digests and keeps the runtime archive and model files under models/wan. The runner verifies the cache before each run. If a large transfer fails, run setup again. Verified files are reused. Incomplete files restart from zero.

| Preset | Resolution | Frames at 16 fps | Steps | Use |
|---|---|---:|---:|---|
| probe | 160 × 96 | 5 | 4 | Check loading and export only |
| draft | 256 × 144 | 9 | 14 | Small visual experiment |
| shot | 432 × 240 | 17 | 24 | More expensive comparison |

Use `--seed 42` to hold the random seed fixed or `--threads 2` to limit CPU threads. All presets run below the upstream 480p recommendation. Expect quality loss and very short clips. Faster previews and long-form continuity are open problems.

Each run creates a private local **takes** subfolder with clip.webm, prompt.txt, runtime.log and run.json. Open the WebM in a browser. The prompt and logs may contain private text. Keep them out of version control. The basic output check reads the WebM header. It cannot establish frame count or animation quality.

## Evaluation

Hold the preset and prompt fixed. Run `python wan.py benchmark --threads 8` on the reference machine and record the CPU, available RAM, elapsed time and peak memory. Inspect the first, middle and last frames. Check for a single recognizable subject, head turn toward camera, moving scarf, snowfall, stable face and consistent background. A different image or pixel variation alone does not count as the requested movement. Repeat with multiple seeds before drawing quality conclusions. Run `python test_wan.py` for wrapper tests without model downloads.

## Sources

- [Wan2.1 T2V 1.3B](https://huggingface.co/Wan-AI/Wan2.1-T2V-1.3B) and [Wan generation instructions](https://github.com/leejet/stable-diffusion.cpp/blob/master/docs/models/wan.md)
- [stable-diffusion.cpp CPU runtime](https://github.com/leejet/stable-diffusion.cpp/releases/tag/master-1281-b76a6c3)
- [Q4_K_M diffusion weights](https://huggingface.co/calcuis/wan-1.3b-gguf), [Q3_K_S text encoder](https://huggingface.co/city96/umt5-xxl-encoder-gguf) and [Wan 2.1 video decoder](https://huggingface.co/Comfy-Org/Wan_2.1_ComfyUI_repackaged)

The external downloads retain their upstream terms. See wan.py for exact revisions, sizes and checksums. The model files and runtime binaries are excluded from this repository.

## CPU trial, 21 December 2026

We changed only the prompt between two drafts. Both use seed 42, eight CPU threads, 14 Euler steps, guidance 6, flow shift 3 and the same negative prompt. The host reported an AMD EPYC 9V74 and 9.7 GiB system RAM on Linux. These are single trials on the development host. They do not establish performance on Windows or the target Intel laptop. Timings exclude download, integrity checks and archive extraction.

### Scarf

> Hand-drawn cinematic anime close-up of an adult swordswoman with short black hair and a red scarf. She slowly turns her head toward the camera. Wind blows her hair and scarf. Snow falls against a blue mountain sky. Clean ink outlines, stable camera.

![Scarf trial](examples/scarf.gif)

[Original WebM](examples/scarf.webm) · 81.44 seconds. All nine 256 × 144 frames decoded at 16 fps. The red scarf, dark hair and mountains are recognizable. The face changes, the framing crops the head, and the turn and falling snow are unclear. The process accounting reported 2,394,012 KiB maximum child RSS. This is an observation for one memory-mapped run, not a minimum RAM requirement.

### Paper crane

> A single white origami paper crane spreads its wings and flies upward over a dark green pond. Ripples spread across the water beneath it. Hand-painted Japanese anime, wide shot, locked camera.

![Paper crane trial](examples/crane.gif)

[Original WebM](examples/crane.webm) · 77.7 seconds. All nine frames decoded. The green background and a pale shape appeared, but the crane, flight and water ripples are not clearly identifiable.

### Decision

Both runs produced 0.56 seconds of video. The different subjects show prompt sensitivity. Neither clip clearly performs the requested action. This configuration fails the speed and action goals and is experimental. The short duration, low resolution, quantization, seed and step count could all affect quality. These trials cannot isolate which factor dominates. Keep the 3D editor for controllable previews. For the next quality test compare the same prompt and seed at higher resolution while holding frames and steps fixed, and repeat across seeds before selecting a default.
