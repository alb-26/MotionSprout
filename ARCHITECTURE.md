# System architecture

[Overview](README.md) · [Experiment design](RESEARCH.md) · [Milestones](ROADMAP.md)

## Current implementation

```mermaid
flowchart TD
    A[Local HTML form] --> B{Valid commands?}
    B -->|No| C[Show input hint]
    B -->|Yes| D[Timed action sequence]
    D --> E[Joint positions and limb angles]
    E --> F[Canvas 2D]
    F --> G[Live preview]
    F -->|Save| H[MediaRecorder]
    H --> I[Local WebM download]
```

In [index.html](index.html), parse validates the action list, start schedules frames against the browser clock, and draw maps elapsed time to a pose. Two equal leg segments connect hip and foot through a calculated knee position. The clip uses one output canvas and a cached landscape canvas and stores encoded chunks in memory until download. Eight commands last 12 seconds at normal speed or 24 seconds at half speed. Background tabs may drop frames.

## Proposed model boundary

```mermaid
flowchart TD
    A[Action list] --> B[Procedural solver]
    C[Free text] --> D[Optional local CPU model]
    D --> E[Map joints and sample times]
    E --> F[Pose validator]
    B --> F
    F -->|Valid| G[Shared renderer]
    F -->|Invalid| H[Report frame and joint]
    G --> I[Video export]
    G --> J[Quality measurements]
```

The proposed interchange format stores a schema version, fps, ordered joint names, parent indices and frames of XYZ coordinates in metres with Y up. A root has parent -1. Reject cycles, nonfinite coordinates and changing joint counts. For the first comparison, project XY through one fixed camera and use the same character scale for both methods.

Run inference in a separate local process and import a pose file after it exits. This keeps model memory separate from rendering and avoids a listening server. Never send prompts to an online fallback. Keep the current HTML usable if the optional model cannot load.

## Implemented model paths

[Local models](MODELS.md) run in motion.py. MiniLM selects an action sequence. Pose Lite produces projected joint samples with estimated relative depth at up to 12 Hz. Both write studio-local.html using the shared editor template. The proposed 3D pose exchange remains future work.

## Ronin 3D

The renderer builds tapered polygon meshes between joint positions, projects each vertex through a perspective camera and checks per-pixel depth in a CPU buffer. The camera slider spans 180 degrees. Armor, horns and two trailing scarf strips share the same projection. The scene planner turns keywords and counts into a layout. The renderer caches static mesh color and depth buffers until the camera, framing or layout changes. The sky is a painted layer and weather is drawn over the scene.

Manual poses use the original side-view joint angles with lateral offsets. Imported poses use measured screen coordinates and estimated depth offsets. This approach keeps the performer centered and cannot recover true depth, hidden joints or full-body rotations from video. Both 2D characters remain available on slower devices.

## Ronin lighting and framing

The renderer softens the environment, layers atmosphere and reflected lantern highlights over it, and caches the result. Character outlines compare neighboring depth values against that cached surface. Lighting, particles and strike accents are stylized screen-space effects. Cinema crops the rendered frame for a timed push-in. Steady skips that crop. The camera slider still changes the 3D projection in both modes.

## Human character

Ronin 3D and Armored 3D share a motion timeline. The unmasked rig attaches the neck and head to the shoulder midpoint. Elliptical mesh sections define the torso and limbs. The split coat and head movement follow the playback clock, so scrubbing repeats the same pose. Portrait and Bust project character vertices around a moving shoulder target while the background stays cached. The face uses authored geometry and timed blinks. It does not infer identity or expression from a reference.

## V2 rendering path

V2.html selects the WebGL backend in the shared editor. The local [Three.js 0.160.1](https://www.npmjs.com/package/three/v/0.160.1) browser build is distributed unchanged with its [MIT license](vendor/three.LICENSE). The classic browser script supports opening the extracted files directly.

The scene and pose builders feed triangles to engine.js. Two batches store the environment and two store the performer. Each pair separates lit surfaces from flat colors such as eyes. Stage geometry is cached by layout and camera settings. The renderer reuses typed arrays and uploads the active actor ranges per frame.

The perspective camera tracks the selected lens. Hemisphere fill, a directional key, rim lighting, a 512-pixel shadow map, fog and local glow sprites light the set. The WebGL image is copied into the editor canvas, where weather and action effects are added before video capture. The sky, glow halos and contact shadow are illustrative effects.

The offline WebGL smoke test exercises Chromium software rendering, export and disabled-WebGL fallback. It does not measure performance on a physical GPU. Renderer selection is independent of the Python inference backend.

## Skinned characters

Ember and Jade use a shared 46-bone skeleton in WebGL. See the [character guide](HUMAN.md) for skinning, input limits and mesh provenance.

## Environment and motion updates

The WebGL stage creates a tiled canvas texture once. Wet, snowy and dry surfaces use different roughness, metalness and bump settings. The cherry grove uses instanced branches, canopies and drifting petals. It keeps the foreground clear by rounding the grove orientation to the nearest tree spacing as the camera rotates. Trees can shift at angle boundaries. Classic retains its original scenery.

Full renders at 800 × 400. Lite reduces face and hair tessellation and renders at 560 × 280 before compositing into the same output canvas. The offline Chromium software-rendered cherry preset at time 0.47 with Ember and generated motion used 66,342 main-pass triangles in Full and 38,334 in Lite. These counts measure geometry, not frame rate. Playback limits redundant paints and retains elapsed-time timing. The browser caches up to 32 [sampled motion clips](MODELS.md#built-in-motion-generator).


## Stage motion and tracking

For Ember and Jade, performance.js maps each timeline slot to stage coordinates. It derives step anchors from sequence distances and time, so jumping to a frame requires no replay. The solver uses bind-pose limb lengths, lowers the pelvis for reach, and aims each thigh and shin through the solved knee. Arm flexion blends in angle space. The camera and ground shadow share the forward travel offset.

Video poses follow a separate path. motion.py filters low-confidence samples per joint, smooths motion with speed-dependent weights, and centers depth on the hips. The browser interpolates depth for 3D and discards it for 2D. Earlier two-coordinate recordings retain the lateral depth approximation. The test_performance.py fixture uses synthetic landmarks and covers both formats. Check real tracking separately with test_models.py and a local clip.

## Independent text-to-video experiment

wan.py sends UTF-8 prompt text to a local stable-diffusion.cpp process with the Wan 2.1 1.3B diffusion transformer, UMT5 encoder and Wan VAE. It bypasses the action parser and browser renderer. A model failure ends the run without a procedural fallback. See [setup and evaluation](WAN.md).
