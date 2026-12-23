# Would "3D Builds" make the game more realistic?

**Only for some things: manufactured objects that the rider passes at 3 to 45 m, where the shape is what gives the game away. There it is
clearly worth it, but it makes shapes and nothing else, so it does not help houses, trees, people or ground, and the photographed surface
still has to come from our own library.**

Tried on 23 December 2026 (T34) with two objects, both now in the game: the park bench (3,415 of them) and the stop shelter (406).

3D Builds is Claude's CAD tool: you write a design as text in millimetres, it builds exact solids and exports STL, STEP or 3MF.

## Comparison
Same place (Gustaf Adolfs torg), same cameras, 13:00.

| | Today's bench | 3D Builds bench | Poly Haven bench (CC0) | Today's shelter | 3D Builds shelter |
|---|---|---|---|---|---|
| Triangles, Standard | 2,860 | **1,718** | 630 | 2,248 + 36 glass | 4,446 + 108 glass |
| Triangles, Cinematic | 2,860 | 4,588 | 630 | 2,248 + 36 glass | 8,948 + 112 glass |
| Triangles as exported, before the converter | | 66,428 | | | 74,946 |
| Download | 0 (code) | 70 kB, all levels | 276 kB, mostly photos | 0 (code) | 133 kB, all levels |
| Draw calls | 1 | 1 | 1 | 2 (+ light) | 2 (+ light) |
| Looks like Gothenburg's | no: tube iron, fresh orange | yes: the city's own "rounded and classic" model | no: a farmhouse kitchen bench | no: flat box, blue stripe | closer: thin curved roof, round posts, light box |
| Surface | even paint | our wood photo, weak grain | **best of the three**: scanned wear | even paint | even paint |
| **My pick** | | **this one** | | | **this one** |

There is no CC0 shelter at Poly Haven. A ready-made scan has the better surface, a CAD model the right shape: **look for a scan first, and
build only what must look like Gothenburg's and is not there**.

**Speed.** Load time +3% (3 pairs; under 5% is noise). Frame time next to the bench -3%, by the shelter +4%, across the street +3%, with software rendering, so also
noise; draw calls are the same. No graphics card was at hand to measure real frame rates. Both files are fetched after the game is playable. In Cinematic they wait behind larger
downloads, and the old models show until then.

Before (left) and after:

**Before | After** Bench, Gustaf Adolfs torg, Standard, 13:00

![Before and after: Bench, Gustaf Adolfs torg, Standard, 13:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds/20261223124215-6044.jpg)

**Before | After** Stop shelter, Norra Hamngatan, Standard, 13:00

![Before and after: Stop shelter, Norra Hamngatan, Standard, 13:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds/20261223124218-6108.jpg)

**Before | After** Bench, Cinematic, 13:00 (only streets, houses and furniture loaded)

![Before and after: Bench, Cinematic, 13:00 (only streets, houses and furniture loaded)](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds/20261223124221-6175.jpg)

## What it cost
- **Time.** Bench: 4 builds, under a minute from the first line to the finished shape. Shelter: 2 builds, about a minute. Each build takes 2 to 4 s. Finding
  the real dimensions, the converter and the wiring took far longer, about a quarter of an hour, and are mostly done once.
- **Usage.** The designs are small: 6 kB of text for the bench, 11 kB for the shelter. The tool's instructions are the main cost, about 105 kB to read
  once per session (an estimate: 25,000 to 30,000 tokens). So build several objects in one session. The weekly meter read 27% before and after.

## What we expected, and what we found
| Expected | Found |
|---|---|
| No textures or texture coordinates | True for STL. The converter makes them for boards, along the grain; metal gets its photo from the side, in the shader |
| Far too many triangles | True: 16,000 for ten bolts. Simplifying with the normals kept takes 88 to 97% away; at 3.5 m I saw no corners in the curves |
| Rounded edges are its strong side | True. They catch the light in the close pictures, and cost little once simplified. From 8 m on, only outline and colour are left |
| Wrong for houses, trees, people, ground | Not tried. It describes solids by exact dimensions, and those are not what they lack: `reference/worst-first.md` asks for surface, variety and plants |
| Much work for each object | No, less than writing boxes by hand. Finding out what the real thing looks like is the work |

- **Nobody sees furniture closer than 3.2 m** (shelters 1.6 m): `core/lens-fade.js` takes it out of the picture. Screws and millimetres are wasted; outline, proportions
  and colour are what counts. Half of the bench's gain is its right colour, which needed no CAD at all.
- The surface is now the weakest thing about both. The library has no weathered bare wood: `wood-panel` is newly painted.
- Real dimensions were easy to find: Gothenburg's technical handbook has drawings of its furniture and its stops.

## The path-traced renderer (`renderer/`, T27)
**More than in the game, for things near its camera.** Real bevels give the bright edge lines that a path tracer is good at, and triangles are cheap there: 40 bytes each,
stored once however often the thing stands, so the full bench takes 0.2 MB of the 128 MB. It exports the running game in Cinematic, vertex colours included, so I expect it to
get both objects by itself; I read its code but did not run it. It has the same limit: shape without surface, so give each material a photo by its name.

## Worth redoing, best first
| | Object | Why | Task |
|---|---|---|---|
| 1 | Car wheels: rims, tyres, brake discs | In every street picture, near the camera, round | T14, T28 |
| 2 | Tram bogies, doors, couplings and pantograph | The city's signature, seen from the platform | T10 |
| 3 | The bike: hubs, cranks, brakes, basket | Always in the picture; only what T04's photographed rider does not cover | T04 |
| 4 | Street lamp heads and the Haga lantern | 29,494 lamps; the lantern's post is too thick today | T18, T16 |
| 5 | Traffic signals and tram signals | Close at every stop, all hoods and brackets | T16 |
| 6 | Green tube railings with ball-topped posts | At every tram stop; few in the game | T16 |
| 7 | Litter bins and granite bollards | 1,578 in all; the pale granite ones are missing at Gustaf Adolfs torg | T16 |
| 8 | Bike racks and bike-share docks | Repeated in rows, near the rider | T16, T04 |
| 9 | Bridge railings, and the heavy chains along Mölndalsån | Long, near, repeated | T17 |
| 10 | Ferry fittings: bollards, davits, windows | Only from the quay | T12 |

## How to
1. **Find the real thing**: `docs/reference/`, then tekniskhandbok.goteborg.se. Write down dimensions and colours. Never commit the photo or drawing.
2. **Design it** with the artifact type "3D Builds" (it stays private). Its instructions say how to run it. One part file per material, z up, front at -y, origin on the ground.
   No weapons, no brands. `frame`, `part` and `use` are reserved words. Round only edges that a rider sees; skip threads and insides.
3. **Keep the text** in `models/cad/<name>/`, without `*.mesh.txt` and `manifest.txt`, and export one STL per body (`--body boards --stl boards.stl`). STL files stay out of the repository.
4. **Say what becomes of it** in `models/cad/<name>/game.json`: a material for each body, where copies stand, and how many millimetres each level may be off.
   Good values: 0.5, 2 and 10 mm; `null` leaves a body out. Then:
   ```
   npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
   node scripts/cad-to-game.mjs models/cad/<name> <folder with the STL files>
   ```
5. **Draw it**: `cadParts(ctx)` in `src/features/cad-parts.js` reads a level into one geometry with vertex colours and lays the photos on. Load it with
   `ctx.later(name, job, { standard: true })` and keep the old model until it is there; `createNear` in `furniture.js` shows how.
   Use level 1 in Standard, 0 in Cinematic, 2 from afar.
6. **Compare** from 3.5 m and from 10 m. If it does not clearly win, leave it out.

## Licence and sources
Anthropic's [consumer](https://www.anthropic.com/legal/consumer-terms) and [commercial](https://www.anthropic.com/legal/commercial-terms) terms (read 23 December 2026) give the user the outputs
and ask for no credit. `public/credits.html` names the tool all the same.
Dimensions: [Stadens möbler, riktlinjer](https://tekniskhandbok.goteborg.se/Arkiv/2016-1/__site/Content/File/2M_3_Stadens%20Möbler%20Riktlinjer_hq.pdf) (bench "Rundad och klassisk", 180 × 60 × 82 cm, seat at 45 cm) and
[drawing 3590](https://tekniskhandbok.goteborg.se/wp-content/uploads/3590-K-Hpl-Plattform-med-och-utan-vanthall.pdf) (platform with shelter). Our shelter is shorter than the drawn one
(3.8 × 1.4 m between the posts, real about 4.5 × 1.5 m), because it keeps the place and the collider of the old one.
