Iron Wilds / Field • Blender 4.3.2
The transparent 2048 × 2048 sprite sheet has eight columns. Use the zero-based keys in src/field-atlas.ts, each cell is 256 × 256 pixels. The first four rows contain eight movement poses per actor. Units face positive X. The other rows contain vehicles, vegetation, resources, bosses, camps and debris.
Open the blend to edit models. Run blender -b -P art/atlas.py -- field from the project root to regenerate the original files. Save custom edits separately.
