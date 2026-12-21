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

[Local models](MODELS.md) run in motion.py. MiniLM selects an action sequence. Pose Lite produces 2D joint samples at up to 12 Hz. Both write studio-local.html using the shared editor template. The proposed 3D pose exchange remains future work.

## Ronin 3D

The renderer builds tapered polygon meshes between joint positions, projects each vertex through a perspective camera and checks per-pixel depth in a CPU buffer. The camera slider spans 180 degrees. Armor, horns and two trailing scarf strips share the same projection. The scene planner turns keywords and counts into a layout. The renderer caches static mesh color and depth buffers until the camera, framing or layout changes. The sky is a painted layer and weather is drawn over the scene.

Manual poses use the original side-view joint angles with lateral offsets. Imported poses use measured screen coordinates and estimated depth offsets. This approach keeps the performer centered and cannot recover true depth, hidden joints or full-body rotations from video. Both 2D characters remain available on slower devices.

## Ronin lighting and framing

The renderer softens the environment, layers atmosphere and reflected lantern highlights over it, and caches the result. Character outlines compare neighboring depth values against that cached surface. Lighting, particles and strike accents are stylized screen-space effects. Cinema crops the rendered frame for a timed push-in. Steady skips that crop. The camera slider still changes the 3D projection in both modes.

## Human character

Ronin 3D and Armored 3D share a motion timeline. The unmasked rig attaches the neck and head to the shoulder midpoint. Elliptical mesh sections define the torso and limbs. The split coat and head movement follow the playback clock, so scrubbing repeats the same pose. Portrait and Bust project character vertices around a moving shoulder target while the background stays cached. The face uses authored geometry and timed blinks. It does not infer identity or expression from a reference.
