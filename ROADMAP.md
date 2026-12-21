# Development roadmap

[Overview](README.md) · [Research protocol](RESEARCH.md) · [Architecture](ARCHITECTURE.md)

| Stage | Deliverable | Exit check |
| --- | --- | --- |
| 0 · Complete | Offline procedural preview and WebM recording | Six commands render and a sample video decodes in Chromium |
| 1 · Next | Windows hardware baseline | Publish device details and repeatable measurements for the example sequence |
| 2 · Pose exchange | Extract drawing from pose generation | Round-trip a known pose, reject malformed frames and replay without timing changes |
| 3 · CPU experiment | Evaluate pretrained motion with local files | Publish dependency terms, measurements and a decision against the research criteria |
| 4 · Motion quality | Add foot locking and transition blending | Compare drift and recognition on the same prompts before and after each change |
| 5 · Output quality | Add resolution choices and optional 3D retargeting | Compare identical motions at 400p and 720p and document export time and memory |
| 6 · Release | Package a free offline build | Verify a clean offline launch, export and fallback with model files absent |

Stage 3 may rule out a candidate. Keep stages 4 and 5 available to users of the procedural renderer. Higher resolution can sharpen edges, while motion errors need separate fixes.

## Longer-term goal · Original anime shorts

Build an offline editor for creators working with their own characters. First separate character artwork from the motion rig. Then add held poses, mouth shapes, camera tracks and shot ordering. Test the workflow by exporting a three-shot scene with a consistent character, adjustable timing and no network access. Full episode production remains an open research goal.

## CPU baseline update

[Two pretrained models](MODELS.md) now cover action selection and video tracking. Stage 3 still requires evaluation of generative motion on target hardware.

## Current experiment

The browser now samples variations of eight actions from synthetic training data. Benchmark Full and Lite with the same seed on the target Windows laptop. Evaluate foot drift across seeds and record frame delivery before choosing a default quality level.

## Pretrained video baseline

[Wan CPU trials](WAN.md#cpu-trial-21-december-2026) exercise an independent prompt-to-video path. Next, repeat across seeds on the target laptop and compare visible action fidelity, identity and speed against the research targets. The browser's synthetic variation tests do not measure these qualities.
