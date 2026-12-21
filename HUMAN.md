# Animating Ember and Jade

Extract the complete project and open **V2.html**. Choose **Ember 3D** or **Jade 3D**, enter `wave then punch then kick` and play the sequence. Use **Bust** to inspect the hands and **Cinema** for footwork. Enable **Rig** and scrub to inspect joint motion. Clear **Rig** before exporting a clean WebM.

![Ember punching, Jade kicking and the running skeleton](rig.gif)

## How it works

Both designs share a body with 9,159 vertices and 18,268 triangles. The vertex and triangle counts cover the base body through the neck. The head, hair, layered clothing and accessories add geometry.

![Previous and current versions of Ember and Jade, left to right](character-review.jpg)

- **character.js** sculpts a head from curved cross sections. The face has modeled eye sockets, nose, lips and jaw, with drawn eyes and brows on a texture. Swept strands form the hair. The head follows the neck. A crossed coat, sleeves, bracers, shin guards, belt and scarf collar share the body skeleton.
- A wave triggers a smile. Punches, kicks and running trigger an effort expression. The renderer switches among cached textures for these expressions and blinks. This is a small authored set with no lip sync or expression recognition. The coat follows the skeleton and the scarf tails follow time. There is no cloth simulation.

- **human-data.js** holds the triangulated body, bind positions, parent indices, color regions and up to four bone influences per vertex.
- **performance.js** sets foot targets, body weight shifts and the timing of windup and recovery for timeline actions. Both Classic and Vary actions modes pass through this step on Ember and Jade.
- **skeleton.js** builds a Three.js SkinnedMesh with 46 bones. It normalizes weights, rotates the spine and limbs toward the timeline pose and curls 30 finger joints using one grip control. For timeline actions a two-bone inverse kinematics solver bends each knee toward its foot target. For imported video the lower ankle determines ground height, with an offset for jumps.
- **engine.js** renders the body and optional skeleton together with the scene. The existing action timeline or optional video tracking supplies the pose.

The rig needs WebGL. Classic falls back to Ronin. Single-camera tracking estimates depth and does not track individual fingers. Feet can slide and clothing can intersect the body during extreme poses. There is no external rig importer or facial capture.

## How to check footwork

Choose **Steady**, turn the camera to the side and enable **Rig**. A supporting ankle should stay in the same place relative to the tiles as the camera follows the body. Walk and run share up to 280 stage units of forward travel per sequence. Long sequences use shorter travel per action. The character closes the trailing foot at each clip boundary. Captured video follows its own joint directions and has no automatic foot locking.

## Source and license

The body and weights derive from MakeHuman Community's [base.obj](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) (2020) and [default_weights.mhw](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/rigs/default_weights.mhw) (2021). The source headers credit Data Collection AB, Joel Palmius and Jonas Hauquier and dedicate these assets under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). MotionSprout removes the original head and helper geometry, rescales and triangulates the surface, derives joint centers, remaps the weights to a smaller skeleton and adds color regions.
