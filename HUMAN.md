# Animating Ember and Jade

Extract the complete project and open **V2.html**. Choose **Ember 3D** or **Jade 3D**, enter `wave then punch then kick` and play the sequence. Use **Bust** to inspect the hands and **Cinema** for footwork. Enable **Rig** and scrub to inspect joint motion. Clear **Rig** before exporting a clean WebM.

![Ember punching, Jade kicking and the running skeleton](rig.gif)

## How it works

Both designs share a body with 9,159 vertices and 18,268 triangles. The body ends at the neck. The studio attaches a stylized head and adds hair, a sash and a moving scarf. Vertex colors define the fitted clothing.

- **human-data.js** holds the triangulated body, bind positions, parent indices, color regions and up to four bone influences per vertex.
- **skeleton.js** builds a Three.js SkinnedMesh with 46 bones. It normalizes weights, rotates the spine and limbs toward the timeline pose and curls 30 finger joints using one grip control. The lower ankle determines ground height, with an offset for jumps.
- **engine.js** renders the body and optional skeleton together with the scene. The existing action timeline or optional video tracking supplies the pose.

The rig needs WebGL. Classic falls back to Ronin. Single-camera tracking estimates depth and does not track individual fingers. Feet can slide and clothing can intersect the body during extreme poses. There is no external rig importer or facial capture.

## Source and license

The body and weights derive from MakeHuman Community's [base.obj](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) (2020) and [default_weights.mhw](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/rigs/default_weights.mhw) (2021). The source headers credit Data Collection AB, Joel Palmius and Jonas Hauquier and dedicate these assets under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). MotionSprout removes the original head and helper geometry, rescales and triangulates the surface, derives joint centers, remaps the weights to a smaller skeleton and adds color regions.
