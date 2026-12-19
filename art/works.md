Iron Wilds / Works • Blender 4.3.2
The transparent 2048 × 2048 atlas has eight columns. Use the zero-based keys in src/works-atlas.ts, each cell is 256 × 256 pixels. Turret bases use independently aimed weapon overlays at runtime.
Open the blend to edit models. Rebuild the original from the project root using blender -b -P art/atlas.py -- works. This regenerates both the model file and the atlas, so save custom edits separately.
