# People 04 · Cast catalog

Private review only. Each pair shows one in-game Poly Molly actor at left and the MakeHuman adaptation at right. The four mobile actors each have six colorways. The player starts with variant 2 (zero-based), the other three with variant 0. Ruth and the motorman have one look each and can use every motion. motion.js fills missing Poly Molly clips from the compatible felt-hat and suit rigs respectively. Drive uses seated hips with independent steering, arm reach and a six-second wheel loop for every pair. The wheel illustrates automobile driving. Actual game assignments and streetcar controls remain unchanged. Walk and Drive start automatically unless reduced motion is preferred. Each pair can be enlarged from the grid. Seats are fitted to the pose.

Run from the repository root in a clean checkout, with Blender 5.3 and Node 24.

```
blender --background --factory-startup --python-exit-code 1 --python people/makehuman.py
node people/build.mjs
node people/test.mjs
```

The Blender script retrieves five pinned CC0 files from [MakeHuman](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data) when missing. See the source map in makehuman.py for paths, local filenames and verified Git blob IDs. Prepopulate dist/ with the same five files to build offline. No add-on installation is needed. Inputs remain in ignored dist/. The generated standalone is dist/People_04.html. The main game build is independent.

All six replacements use the MakeHuman HM08 head, neck, shoulder girdle, arms and hands with the clothing helper fitted to a suit jacket. The Blender pass applies adult targets, normalizes deformation weights, lowers the arms and reduces the mesh. Browser playback uses simplified shoulder and elbow pivots with those weights. The People 02 comparison supplies the lower garment and leg system. Hats, hair and clothing details are illustrative. No new historical evidence. This is a cast comparison, not a validation of vehicle clearance, cloth collision or crowd performance.
