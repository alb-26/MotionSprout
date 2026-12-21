# Can an 8 GB laptop generate useful character motion offline?

[Overview](README.md) · [Architecture](ARCHITECTURE.md) · [Roadmap](ROADMAP.md)

## Objective

Test whether a pretrained motion model can expand the range of recognizable actions on an older Intel laptop while keeping preview and export free of remote services. The reference target is Windows with 8 GB of system RAM and no dedicated GPU. Record actual specifications before testing.

## Hypothesis and comparison

A model that predicts joints can support actions outside the eight-command vocabulary while leaving the renderer unchanged. The principal risks are memory pressure, slow CPU inference, unfamiliar joint layouts and sliding feet.

Use the current procedural demo as a control. Investigate [MoMask](https://github.com/EricGuo5513/momask-codes) as a candidate because its authors describe CPU execution and BVH export. CPU support alone does not establish performance on this machine. Review the [paper](https://arxiv.org/abs/2312.00063), source, weight, body model and dataset terms separately before integration. Record versions, checksums and redistribution rights. Exclude any component requiring payment or incompatible with the intended use.

## Experiment

1. Record CPU model, available memory, browser, OS, power mode and software revisions. Disconnect networking after setup. Keep camera, character, resolution and clip duration fixed.
2. Compare walk, run, jump, duck, wave and idle with equivalent single-action sentences. Test two unseen instructions separately, “take two steps backward” and “raise both hands”. Report unsupported commands explicitly. Never count a rejected command as a successful generation.
3. Make one cold start and five warm runs per condition. Use seeds 0–4 where supported. Measure load time, inference time, export time, peak process-tree working set and minimum available system RAM. Stop a run after 120 seconds or on sustained paging. Log every timeout.
4. Decode each export and count frames. For each planted foot, measure horizontal drift during manually marked contact divided by standing height. Report medians and worst cases. Rate motion independently of image sharpness.
5. Ask three consenting reviewers to label shuffled silent clips without seeing the prompt. Include an “unclear” choice. Publish only aggregate scores and original demo material.

## Decision criteria

Proposed targets for a three-second clip are median warm inference under 60 seconds, peak process memory below 5 GiB, at least 1 GiB system memory available, and two of three reviewers recognizing each novel action in at least four of five trials. Require at least 90% of requested frames and no more than five percentage points of added foot drift relative to the control on shared actions.

If memory fails, try serial loading or a smaller licensed model. If timing fails, profile generation separately from rendering. If motion fails, revisit retargeting before changing model weights. Publish negative results. One laptop cannot establish compatibility across all Intel systems.

## Results to publish

Record one row per trial with hardware, revision, backend, action, seed, cold or warm start, load seconds, inference seconds, export seconds, peak MiB, minimum free MiB, decoded frames, drift, recognition and failure reason. The [model smoke tests](MODELS.md) cover classification and pose tracking. See the [initial direct video trials](WAN.md#cpu-trial-21-december-2026). The target-laptop study remains pending.

## Anime production study

Can an artist reuse the same original character across three cuts without redrawing the entire sequence? After the CPU experiment, test a walk into frame, a close-up reaction and a jump landing. Keep one layered character design, palette and rig across shots. Compare full-rate playback with poses held for two frames at 24 fps. Keep camera movement independent of pose timing.

Measure editing time, manual pose corrections, visible layer gaps and silhouette changes at each cut. Ask reviewers to identify the action and flag changes in costume or face. Publish the original test assets, timing data and failure cases. This study is planned. The current demo renders three selectable characters.
