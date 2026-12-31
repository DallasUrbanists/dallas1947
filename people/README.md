# People 02

Private review stage only. A–D reproduce the first study. Choose C–F and Shoulders for matched comparisons of C/E and D/F. Use the two-person views for more detail. Seats are fitted to each baseline.

Run from the repository root in a clean checkout, with Blender 5.3 and Node 24.

```
blender --background --factory-startup --python-exit-code 1 --python people/makehuman.py
node people/build.mjs
node people/test.mjs
```

The Blender script retrieves five pinned CC0 files from [MakeHuman](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data) when missing. See the source map in makehuman.py for paths, local filenames and verified Git blob IDs. Prepopulate dist/ with the same five files to build offline. No add-on installation is needed. Inputs remain in ignored dist/. The generated standalone is dist/People_02.html. The main game build is independent.

E/F use the MakeHuman HM08 head, neck, shoulder girdle, arms and hands with the clothing helper fitted to a suit jacket. The Blender pass applies adult targets, normalizes deformation weights, lowers the arms and reduces the mesh. Browser playback uses simplified shoulder and elbow pivots with those weights. C/D supply the lower garment and leg system. Hats, hair and clothing details are illustrative. No new historical evidence. This is a shoulder comparison, not a validation of vehicle clearance, cloth collision or crowd performance.
