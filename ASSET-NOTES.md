# Original visual assets

Generated with the built-in OpenAI image generator for Iron Wilds, October 2026.

- frontier.png: top-down starting industrial outpost amid temperate nature and ruins; used as main-menu concept art.
- buildings.png: transparent 5 × 4 atlas containing command bunker, warehouse, smelter, lab, extraction tower, logistics tower, sentry, vehicle tower, generator, solar panels, wind turbine, accumulator, steelworks, electronics plant, chemical plant, materials refinery, reactor, wall, gate and repair tower.
- world.png: transparent 5 × 4 atlas containing oak, pine, dead tree, bush, rock, iron/copper/coal/quartz/oil deposits, explorer, mining crawler, rover, jeep, tank, combat bot, machine enemy, mutant, bandit and salvage.

Style brief: original dystopian industrial 2D game sprites; overhead camera, readable dark outlines, weathered slate machinery, rust, amber hazard markings, teal friendly lights, natural muted vegetation. Square world tiles and building footprints. No external art packs or font services.

The runtime detects alpha-connected sprite regions and caches normalized sprites, avoiding neighboring-cell bleed and per-frame image-filter costs. Certain building types and vehicle attachments use additional code-drawn details.

## Update 0.2

`characters.png`: one generated 4 × 4 transparent animation sheet containing an eight-frame explorer walk cycle and an eight-frame bandit walk cycle. The existing shipped atlas was supplied as a design reference to the built-in OpenAI image generator.

Prompt brief: preserve the olive explorer/beige helmet and brown bandit/dark cap, strict overhead camera, rifle facing right, same scale, eight distinct alternating steps per character, transparent equal-size slots with generous padding, no scenery or labels.

The runtime applies one scale to the whole sheet and detects each helmet/cap anchor before caching frames. Ground textures, weather, footprints, tool swings and tree sway are drawn directly by the renderer rather than generated images.

## Update 0.3 — generated ground materials

Seven opaque 4 × 4 texture atlases were created with the built-in OpenAI image generator, one complete atlas per material family. Prompt set: strict overhead 2D hand-painted ground, matching the weathered industrial game, 16 equal cells, distinct low-scale material detail, no objects, no gutters, no labels or beveled borders.

- terrain-grass.webp: dense grass, mixed soil, small pebbles and dry meadow variants.
- terrain-forest.webp: moss, leaf litter, needles, roots and damp earth.
- terrain-desert.webp: sand, ripples, gravel and dry cracked soil.
- terrain-wetland.webp: damp vegetation, mud, reed fragments and shallow puddles.
- terrain-tundra.webp: lichen, pale grass, frost, gravel and snow patches.
- terrain-water.webp: still water, ripples, submerged sand/gravel and deeper water.
- terrain-infrastructure.webp: gravel, concrete, asphalt and rusty steel floor materials.

Each atlas contains 16 generated variants (112 total). Runtime caches use a fixed grid, shared texture scale, seeded multi-cell variation and edge masks. PNG originals were preserved in the generation outputs; project copies were encoded as WebP at quality 92 to keep the standalone download practical.

## Update 0.4 — enemy animation

Two transparent 4 × 4 sheets, `enemy-machine.webp` and `enemy-animal.webp`, were generated using the shipped world atlas as a design reference. Each contains eight movement poses, four attack poses, two hit poses and two death/collapse poses. The brief specified the same overhead camera, character proportions, equal grid cells, generous transparent padding and no labels or scenery.

Original generated PNGs remain preserved in generation outputs. Project copies use WebP quality 94 with alpha preserved. Runtime normalization applies one shared scale and center to each sheet; cached white silhouettes provide hit flashes. Existing bandit walk frames receive event-driven recoil, flinch and collapse transforms.

## Update 0.5 — render-only presentation

No new external or generated art was introduced. Existing ground atlases supply foundation concrete beneath cached procedural seams, bolts, weathering and hazard paint. Existing building/tree alpha silhouettes produce cached directional shadows. Animated fans, antenna details, cargo crates, vehicle lights, dust and impact sparks are code-drawn. A softened flashlight beam is cached once; nighttime light pools are render-only. HUD surfaces use CSS gradients, borders and local system typography.

## First Edition 1.0 — story art

`story.webp` is a new wide introductory illustration made with the built-in OpenAI image generator. Prompt: a lone olive-clad explorer with a beige helmet overlooks ruined highways, rusted factories, fallen pylons and abandoned machines; a small new outpost with amber lamps, solar panels, a truck and green restoration beacon gives a hopeful focal point. Muted slate green, rust and warm morning light, detailed hand-painted dystopian industry, wide composition, no text or UI.

The original generated PNG is preserved; the project asset is a WebP quality-92 encoding. Story text is rendered separately in the interface for complete EN/DE localization. Restoration stations reuse the existing science-building atlas with a code-drawn green beacon; recovered ground uses deterministic native plant details, not new harvestable resource nodes.

## Update 1.1 — Colossus and environmental audio

`boss-machine.webp`: original generated transparent 4 × 4 atlas of a heavy six-legged Meridian Colossus, weathered slate armor, rust, twin forward cannons and orange sensor lights. Prompt specified strict overhead right-facing view, eight walk poses, four recoil/fire poses, two hit poses and two collapsed wreck poses, fixed scale/center, equal cells, generous transparent padding, no scenery or labels. Built-in image generation; original PNG preserved; project encoding WebP quality 94 preserves alpha. Runtime reuses the shared sixteen-frame normalization pipeline.

Biome audio uses original seeded noise buffers, filters and short oscillator envelopes in Web Audio. No external samples, music, audio services or network requests are used. Wind and smoke use code-drawn cached cloud textures and simulation-time animation.

## Update 1.3 — settlement props

`settlements.webp`: original generated transparent 4 × 4 atlas, made with the built-in image generator. Sixteen overhead objects: tent, shack, restored home, cistern, garden, nursery, lamp, crates, barricade, abandoned power plant, laboratory, depot, truck wreck, radio beacon, greenhouse and barrels. The prompt requested the existing weathered industrial style, slate/rust surfaces, amber lamps, small gardens, equal grid slots and transparent padding without scenery or labels.

The original generated PNG is retained separately. Project encoding uses WebP quality 94 with transparency preserved. Runtime normalizes and caches the sixteen static props. Residents, enemy attachments and convoy vehicles reuse existing assets and procedural animation. The broader final visual redesign is deferred to the next update.

## v1.12 additions

- `iron-base.mp3` and `iron-base-2.mp3`: the two user-supplied Iron base recordings, preserved as supplied.
- `boar-den.png`: newly generated transparent environment art, used as a natural wildlife nesting site.
- Combat effects: generated at runtime using Web Audio, with no network or audio-sample dependency.

## Mountain bedrock 1.25 — 4 November 2026

Final project asset: `src/assets/mountain-bedrock.png` (1254 × 1254). Created with the built-in OpenAI image-generation tool, then copied unchanged into the project. Runtime Canvas compositing supplies slate/desert/tundra coloring, continuous contour masks and lighting; the generated source asset remains unchanged. No external asset pack is used. A.R.I.-7 uses a code-drawn SVG, CSS animation and local synthesized signals.

Generation prompt:

Use case: stylized-concept. Asset type: a production-ready seamless square bedrock surface texture for a top-down 2D post-apocalyptic industrial exploration game. Create one full-frame 1024x1024 tileable texture of weathered dark grey slate and fractured natural bedrock viewed EXACTLY straight down, orthographic. Entire image filled with continuous natural rock. Rich detailed hand-painted semi-realistic 2D game art, matching detailed top-down forest ground and industrial building sprites. Many irregular intersecting broad eroded slabs and small stepped stone ledges, thin dark fault fissures, mineral streaks, chipped sharp edges, subtle gritty pores, fine scree caught in cracks, varied geological layering. Predominantly desaturated cool grey with a very slight olive undertone, sparse muted warm iron staining; surface midtones around RGB 105,110,104. Soft restrained upper-left lighting gives small surface relief without dramatic black shadows. Consistent medium-small scale throughout; enough natural variation that repetition is unobtrusive. Opposite edges must match seamlessly. No outlines around paving blocks, no tiles, no cobblestone road, no regular grid, no low-poly triangles, no flat metal, no smooth empty patches, no objects, no terrain surroundings, no grass, no snow, no glowing ore, no buildings, no perspective, no horizon, no borders, no labels, no text, no UI.

## v1.26 enemy emplacement atlas

src/assets/enemy-turrets.png is an original generated transparent 1774 × 887 sprite atlas: four empty fixed foundations above four independently rotating right-facing gun heads. Art direction: strict overhead, weathered olive gunmetal, copper cabling, rust, hazard markings and small hostile red lamps. Shapes are compact autocannon/circular bunker, twin cannon/heavy ammunition platform, rotary/tripod and coil barrel/capacitor platform. Runtime alpha-projection slicing uses actual silhouette bounds rather than an even grid; pivots are explicitly aligned to bearings. Prepared canvases are reused. Variants derive from existing persisted enemy/home IDs. The packaged standalone embeds the image and requires no art downloads.

## v1.27 procedural audio and loot art

Action samples are original local PCM synthesis in src/action-audio.ts (noise/body, mechanical transients, short reflections, final click-preventing fade). Motor buffers are synthesized and cached in src/machinery-audio.ts. No external audio samples or voice service are used. src/loot-presentation.ts prepares four original cached Canvas loot drawings: scrap, ammunition, technology and relic cases. These add no asset downloads. Existing user-supplied background music and biome layers are retained.

## V2.0 cache atlas

Asset: src/assets/abandoned-caches-v2.png (1536 × 1024 RGBA). Original built-in image generation, copied into the project from generated_images/exec-8dbb5904-f5f9-429a-b42b-09f4334510a2.png. Six cells: three closed depots and their three open empty counterparts. src/cache-render.ts crops the real alpha silhouette inside each grid cell and aligns all variants to the same footprint. Open inventories are a small dynamic overlay; empty cases have no overlay and their technical display is dimmed. Procedural drawings remain as an immediate loading fallback. No generated asset is referenced outside the packaged project.

Final generation prompt: "Use case: stylized-concept. Asset: ONE production transparent 2D top-down game sprite atlas for Iron Wilds dystopian industrial reclamation game. Exactly SIX isolated objects in a spacious 3-column 2-row layout, no text or labels. Top row: 3 CLOSED abandoned supply caches. Bottom row: corresponding 3 OPEN EMPTY caches, same footprint and orientation, lid hinged back, visibly empty dark interiors. Variants column 1 rusty military olive supply locker on cracked half-buried small concrete plinth with loose copper cables; column 2 overgrown mossy industrial depot box with vines and damaged frame; column 3 sealed old technical cache with a small dim mint-green terminal, conduit tubing, faded yellow hazard stripes. All are compact large chest/locker structures, roughly rectangular, not buildings with roofs. CRITICAL true vertical overhead camera, exactly looking down as for a top down strategy game, not isometric, no visible horizon or strong perspective. Detailed weathered hand-painted industrial game asset shading, muted olive gunmetal and dark sage gray, brown rust, subtle warm metallic catches, restrained green light. All 6 whole silhouettes fit fully inside their cells, large generous transparent gaps and outer margins, consistent scale, all objects oriented the same way, lids open toward TOP. Very readable at 96 pixels in game yet richly textured at source size. Background genuinely transparent; no background scenery, captions, inventory items, people, checkerboard or grid. Ground plates stay small attached to each cache; shadows compact. Original art, no logos."

Meridian facility scenes compose the existing original settlement sprites with new code-native foundations, pylons, status lamps, restoration vegetation and returning crews. Command-relay and interdiction-mast art are original Canvas drawings. Existing building, character, terrain, enemy and music assets retain their earlier provenance.
