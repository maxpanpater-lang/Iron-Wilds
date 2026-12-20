# Iron Wilds — Frontier Protocol

Explore a procedurally generated world, automate mining and freight, and defend your outposts while restoring the Meridian network. Single-player browser game in English and German.

## 3.5.1 • Performance

[Offline HTML](https://github.com/maxpanpater-lang/Iron-Wilds/releases/download/v3.5.1/Iron-Wilds-v3.5.1.html) · [itch.io ZIP](https://github.com/maxpanpater-lang/Iron-Wilds/releases/download/v3.5.1/Iron-Wilds-itchio-v3.5.1.zip)

The adaptive resolution option now responds to slow browser frames as well as game work. When rendering falls behind during movement the world buffer can temporarily drop to 80% or 55% on each axis. Text and controls stay at native resolution. Detail returns when the camera settles. Turn adaptive resolution off for fixed quality. The minimap skips distant terrain and resource counts, and the terrain worker ignores duplicate work in progress.

### Adding visual effects

- Use `Renderer.budget` for cosmetic detail. Keep simulation, targeting, collision, warnings and input independent of the quality tier. Respect user settings including disabled effects.
- Tier 0 draws full detail. Tier 1 reuses a low-resolution cloud canvas. Tier 2 can omit expensive secondary passes while tracking. Use `refresh(ageMs, intervalMs)` for a cached overlay and keep drawing the last valid texture between updates. Invalidate it on seed, camera bounds, zoom and settings changes. Bound its dimensions and avoid per-frame allocations.
- Run the Exploration performance workflow to compare the tag v3.5.0 and the candidate on the same runner. It reports median, p95 and p99 milliseconds in that order. The browser regression test keeps the 85 ms p95 limit for streaming. Run Offline visual check with the soak input enabled for two hours of foreground samples. Heap readings are Chromium estimates, excluding GPU memory.

## 3.5.0 • Industrial Wasteland

[Download the offline HTML](https://github.com/maxpanpater-lang/Iron-Wilds/releases/download/v3.5.0/Iron-Wilds-v3.5.0.html) · [itch.io ZIP](https://github.com/maxpanpater-lang/Iron-Wilds/releases/download/v3.5.0/Iron-Wilds-itchio-v3.5.0.zip)

Open the downloaded HTML in a desktop browser. Export your save from the previous copy first, then import it in the new one. For itch.io, upload the ZIP intact as an HTML game.

Look for rust at tier I, bolted steel at II, neon rails at III, segmented armor at IV and animated lights at V. Lights depend on power. Some small utility structures do not use the armor overlays.

Upgrade structures through five tiers. Energy storage unlocks tier IV and Precision materials unlocks tier V. Streetlights need one unit of grid power. Watch the production belts, cranes and cargo to see where goods are moving. Remote ruins can contain steel and circuits. Adjust Industrial effects in Options to reduce the additional animation load.

## 3.4.0 • Ashfall

Cool industrial daylight and emissive trim. Falling debris and fires are cosmetic. Switch off Ash and debris in Options, or use reduced weather for static sites only.

## 3.3.0 • Living Skies

Wind-driven cloud banks, shadows, morning mist, passing light and storm flashes. Adjust cloud density and shadows in Options. Reduced weather disables flashes and uses one layer.

This patch refreshes terrain visibility on zoom and exploration, fixes German notifications and gives the resource strip more room on narrow screens. Reflections can be enabled on Low, with a single pass. The distant overview skips reflection detail to reduce rendering work.

Industrial neon sprites, moving sun shadows, wind, wet reflections and four graphics presets. In Options, adjust shadows, reflections and building glow independently. The offline HTML and itch build use the same local game assets.

The Blender 4.5 scene art/Neon-Dusk.blend has camera markers at frames 65, 145 and 191. Run Blender in background mode with -P art/neon.py from the project directory to regenerate the reference renders. Use -P art/atlas.py -- works and -P art/atlas.py -- field to regenerate the in-game sprite sheets. Save custom edits elsewhere before regenerating.

## 3.1.0 • Impact

Enemy hit reactions and destruction sequences, boss detonations and material-specific harvesting effects for hand tools, extractors and pumps. Effects are cosmetic and expire automatically.

## 3.0.0 • Foundry

Two Blender sprite sheets bring a shared industrial look to construction, unit movement, enemies and resource deposits. The simulation still draws live weapon, power and status effects. See art/ in the source archive for the Blender scenes and render scripts. Run scripts/browser-300.mjs with Node after building to capture a staged lighting comparison.

## 2.5.0 • Frontier Atlas

Press M for the map. Territory shows faction influence and captured camps. Secure home first, clear all guards and hold the area for 20 seconds. A combat patrol or the player within 7 tiles counts, as does a powered combat tower, vehicle base or radar within 10. Enemies within 9 tiles can interrupt control. Each sector lowers raid probability by 5% up to 25%. First capture drops supplies.

Signals lists explored ruins beyond 48 tiles. Ash fields and glass barrens contain industrial salvage. Other ruins can reveal radar contacts for 150 seconds, treat wounds or lower enemy attention. Hold E to open a cache and continue to collect the contents.

Omega is an optional series of three assaults. Hold two sectors, secure home and research precision. Confirm each wave individually when ready. Each has 180 seconds of warning. Break the Warden's armor after a strike, stop Echo before it accelerates and separate Sovereign from its escorts. Collect rewards at HQ. Completing the series boosts combat tower damage by 10% for this run.

Deutsch • M öffnet die Weltkarte. Gebiete zeigt den Einfluss der Fraktionen. Nach Sicherung der Heimatbasis ein Lager räumen und 20 Sekunden halten. Spieler und Kampfpatrouillen zählen bis 7 Felder, aktive Geschütze, Fahrzeugbasen und Radar bis 10. Feinde im Umkreis von 9 Feldern können die Kontrolle brechen. Pro Gebiet sinkt die Raidchance um 5 %, höchstens 25 %. Die erste Eroberung bringt Beute.

Signale zeigt erkundete Ruinen ab 48 Feldern. E zum Öffnen und Bergen halten. Für Omega zwei Gebiete halten und Präzision erforschen. Jeden Angriff einzeln bestätigen. Die Vorwarnung dauert 180 Sekunden. Nach jeder Welle gibt es Beute am HQ. Nach drei Siegen verursachen Geschütze 10 % mehr Schaden.

## Field Command

Open Build → Attack & defense. Select a vehicle tower, tank depot or drone carrier. Pick a mission and click inside the command circle on the world map. Add patrol points one at a time (up to eight). Toggle Joint command on each participating base before issuing a shared order. Recall clears patrol points. Escort follows the closest convoy or freight truck in range. Recon reveals terrain without attacking. Select an artillery sector within reach to redirect automatic fire.

Carriers include an initial flight. Keep a powered drone factory supplied with iron and copper nearby for replacements. Vehicles return home when empty. Route ammo or shells to their home building and supply medical stations with water. Changing field kits costs 6 steel and 2 circuits. Radar shows contacts as dots and the forecast approach as an orange arrow. The bunker absorbs damage to nearby structures.

Deutsch: Bauen → Angriff & Verteidigung. Fahrzeugturm, Panzerdepot oder Drohnenträger wählen, dann einen Befehl und einen Punkt im Einsatzkreis auf der Weltkarte auswählen. Für Gruppenbefehle alle beteiligten Gebäude markieren. Bis zu acht Patrouillenpunkte einzeln hinzufügen. Rückruf löscht die Route. Eskorte folgt dem nächsten Konvoi oder Ferntransporter in Reichweite. Aufklärung erkundet ohne Angriff. Die Artillerieleitstelle deckt den gewählten Sektor.

Ersatzdrohnen brauchen eine versorgte Drohnenfabrik in der Nähe. Fahrzeuge laden am Heimatgebäude nach. Dorthin Munition oder Granaten liefern, zur Sanitätsstation Wasser. Modulwechsel kosten 6 Stahl und 2 Schaltkreise. Radarkontakte erscheinen als Punkte, die Angriffsrichtung als orangefarbener Pfeil. Der Bunker übernimmt einen Teil des Gebäudeschadens.

Build with Node 26 and Python 3. Run npm ci, npm run build, node --import tsx scripts/verify-210.ts, then python package-release.py. The optional GitHub Actions workflow builds artifacts without publishing a release.

## Play 3.5.0

Download **Iron-Wilds-v3.5.0.html** from [Releases](../../releases) and open it in a desktop browser. The HTML includes the game, artwork and soundtrack. For hosting, extract the HTML5 ZIP and serve its contents with index.html at the root.

Move with WASD, hold E to interact, press B to build, R to research, I for inventory and P for the campaign. The ⋯ menu contains operations, expeditions, survey and options. Export your save before changing browser or switching between hosted and local play.

## Changes in 2.0.3

- Restored mouse and keyboard access to the extra commands. Escape dismisses the active menu first.
- Fixed lingering world tooltips over the HUD and the empty research label.
- Manufacturing checks the space required after ingredients are used and accounts for incoming deliveries.
- Solar panels switch to idle at night. Fuel timers stop at zero.

## Development

Use Node.js 24 and Python 3. Run `npm ci`, then `npm run dev`. Use `npm run build` and `python3 package-release.py` for the downloadable HTML and hosting ZIP in the sibling deliverables folder.

Run `npm run test:v2`, `npm run test:patch`, `npm run test:polish` and `node --import tsx scripts/verify-203.ts`. After building, run `node scripts/browser-203.mjs` with Playwright Chromium installed or set IW_CHROME to your Chromium executable.

See [the player guide](V2-GUIDE.md), [asset notes](ASSET-NOTES.md) and [Phaser license](PHASER-LICENSE.md).
