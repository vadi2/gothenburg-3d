# Would "3D Builds" make the game more realistic?

**Yes, for two kinds of thing: manufactured objects that the rider passes at 3 to 45 m, and parts that are repeated all over the city,
such as the trim around windows and the wood of a tree. It does not beat a photograph: people, paving and whole house fronts stay as they are.
It makes shapes and nothing else, so the photographed surface still has to come from our own library.**

Tried on 23 December 2026 (T34). In the game now: the park bench (3,415 of them), the stop shelter (406), the wood of the upright lime trees near the
rider, and a kit of house trim on Västra Skansgatan in Haga. Tried and left out: a whole house front, a person, kerbs with paving and tram track.

3D Builds is Claude's CAD tool: you write a design as text in millimetres, it builds exact solids and exports STL, STEP or 3MF.

## Bench and stop shelter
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
noise; draw calls are the same. No graphics card was at hand to measure real frame rates. Both files were fetched after the game was playable then. In Cinematic they wait behind larger
downloads, and the old models show until then.

Before (left) and after:

**Before | After** Bench, Gustaf Adolfs torg, Standard, 13:00

![Before and after: Bench, Gustaf Adolfs torg, Standard, 13:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds/20261223124215-6044.jpg)

**Before | After** Stop shelter, Norra Hamngatan, Standard, 13:00

![Before and after: Stop shelter, Norra Hamngatan, Standard, 13:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds/20261223124218-6108.jpg)

**Before | After** Bench, Cinematic, 13:00 (only streets, houses and furniture loaded)

![Before and after: Bench, Cinematic, 13:00 (only streets, houses and furniture loaded)](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds/20261223124221-6175.jpg)

## House, tree, person and ground
The first version of this page said that 3D Builds "does not help houses, trees, people or ground", without a try. So here is one of each, as good as
the tool and an hour allow. **That was wrong for houses and trees, and right for people and ground.** All at 10:00.

| | What was built | Triangles, near / simpler | Download | Against what the game has | **My pick** |
|---|---|---|---|---|---|
| House, whole front | Sprängkullsgatan 7–13, 1886–89: scored plaster below, boards with battens above, all windows, door, cornice | 14,400 / 11,500 | 274 kB | Real depth, but one house only, and dead glass: the game draws rooms, lamps and curtains behind its windows | today's |
| House, **kit** | Window boards, sill on brackets, gable, flat hood, portal, moulding, cornice, rainwater pipe | 8,800 / 6,000 for a front of 5 bays | 58 kB for all houses | Real edges and shadows around the windows that the game draws anyway | **the kit** |
| Lime tree, with our leaves | Trunk with roots and knots, 15 limbs, 45 twigs, along the skeleton the game already had | 9,400 (was 618) | 98 kB | Limbs that bend and swell into the trunk instead of straight sticks. The same from 13 m on | **the new wood** |
| Lime tree, bare | The same with 345 fine twigs | 71,300 / 30,300 | 697 kB | The best-looking of all, but the game is in summer | keep for a winter |
| Person | Adult in a wool coat with hands in the pockets, scarf, knitted cap | 20,300 / 6,400 | 203 kB | A good shop-window dummy: from 10 m it passes, at 3.5 m the skin and cloth are even paint, and it cannot walk | the photographed people |
| Kerb, dropped kerb, gutter, grating, steps | Granite in the real sizes, 100 mm setts | 9,500 for 6 m | 136 kB | Barely another picture: today's kerb stones are photographed granite too. Judged side by side; mine never lay exactly on the kerb line. The steps looked right, for whoever needs some | today's |
| Tram rail with its groove, in setts | Profile 113 mm wide, 36 mm groove | 85,400 for 6 m of track | 991 kB | Better at 3 m, invisible at 10 m, and 14,000 triangles for each metre | today's |

Before (left) and after:

**Before | After** House kit up close, Västra Skansgatan, Standard, 10:00
![Before and after: House kit up close, Västra Skansgatan, Standard, 10:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds-2/20261223151953-9455.jpg)

**Before | After** House kit, Västra Skansgatan, Standard, 10:00
![Before and after: House kit, Västra Skansgatan, Standard, 10:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds-2/20261223151956-9519.jpg)

**Before | After** House kit, Västra Skansgatan, Cinematic, 10:00
![Before and after: House kit, Västra Skansgatan, Cinematic, 10:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds-2/20261223151959-9583.jpg)

**Before | After** Lime tree near Haga, 3 m away, looking up, Standard, 10:00
![Before and after: Lime tree near Haga, 3 m away, looking up, Standard, 10:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds-2/20261223152002-9647.jpg)

**Before | After** Lost: a whole modelled front (pink), Sprängkullsgatan, Standard, 10:00
![Before and after: Lost: a whole modelled front (pink), Sprängkullsgatan, Standard, 10:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds-2/20261223152011-9759.jpg)

**Before | After** Lost: today's photographed people (left, 19:15) and the modelled person (right, 10:00), Cinematic
![Before and after: Lost: today's photographed people (left, 19:15) and the modelled person (right, 10:00), Cinematic](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds-2/20261223152015-9826.jpg)

**Before | After** Lost: tram track with setts, Standard, 10:00
![Before and after: Lost: tram track with setts, Standard, 10:00](https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/claude-t34-3d-builds-2/20261223152018-9890.jpg)

- **What decides is repetition.** Eight parts of trim, 1,400 triangles together, dress every house; one modelled front dresses one.
- **Let the model do the edges and the photo or shader the face.** The kit wins because the windows stay the game's own. The front lost by replacing them.
- **Sculpting works.** The tool has a second way of building, `sculpt`, for shapes that melt into one another. Trunk and coat came out right the first time.
- **A front modelled by hand comes first.** The kit began on Sprängkullsgatan, until T23 modelled that very block (#484). It moved to Västra Skansgatan by
  changing two lines, which is its strength: it needs no work for each house.
- **For T07:** `ctx.houseKit.dress(test)` in `src/features/house-kit.js` puts the kit on every wall for which `test(wall)` says yes: old wooden, stone and
  landshövdinge houses. It reads the walls back from the finished geometry and repeats the shader's measures, so a change of window sizes in
  `facade-shader.js` must be made there too. Next would be a colour for the trim from the house's own paint, then street by street.
- **For T02:** `growWood` in `src/features/trees/close-up.js`. It dresses the upright lime. The forked lime (#526), which came while this was made, and birch could follow the same way. The bare tree's fine twigs are in `models/cad/lime-tree/fine.part.txt`.
- **For T16:** if tram tracks are ever done again, a rail with a real groove costs only 56 triangles a metre. The setts are what is too dear.

**Speed.** Load time +2% (3 pairs; under 5% is noise), and 156 kB more to fetch, after the game was playable then. On the dressed street about 210,000 to 260,000 triangles more
(+3 to 4%) and 30 draw calls, shadows included; elsewhere nothing. Frame time there, with software rendering: 107 ms without and 117 ms with the kit on average over three
views, single views +4 to 18%. No graphics card was at hand, so measure that before dressing whole districts. The new wood of a lime adds at most 37,000 triangles where limes stand close.

## What it cost
- **Time.** Bench: 4 builds, under a minute from the first line to the finished shape. Shelter: 2 builds, about a minute. Each build takes 2 to 4 s. Finding
  the real dimensions, the converter and the wiring took far longer, about a quarter of an hour, and are mostly done once.
- **The second round.** About two hours for four things and their pictures, of which building took under two minutes: 5 s for the house, 17 s for the person, 40 s for the tree.
  Three rounds each at most. The weekly meter, shared by all sessions, went from 29% to 31%.
- **Usage.** The designs are small: 6 kB of text for the bench, 11 kB for the shelter. The tool's instructions are the main cost, about 105 kB to read
  once per session (an estimate: 25,000 to 30,000 tokens). So build several objects in one session. The weekly meter read 27% before and after.

## What we expected, and what we found
| Expected | Found |
|---|---|
| No textures or texture coordinates | True for STL. The converter makes them for boards, along the grain; metal gets its photo from the side, in the shader |
| Far too many triangles | True: 16,000 for ten bolts. Simplifying with the normals kept takes 88 to 97% away; at 3.5 m I saw no corners in the curves |
| Rounded edges are its strong side | True. They catch the light in the close pictures, and cost little once simplified. From 8 m on, only outline and colour are left |
| Wrong for houses, trees, people, ground | Half true, see above: right for people and ground, wrong for the trim of houses and the wood of trees |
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
| 1 | The house kit on more streets: the rest of Haga, Husargatan and Majorna first, then the stone town with its own hoods | Thousands of fronts are still flat; the parts are made | T07 |
| 2 | Tram bogies, doors, couplings and pantograph | The city's signature, seen from the platform | T10 |
| 3 | The bike: hubs, cranks, brakes, basket | Always in the picture; only what T04's photographed rider does not cover | T04 |
| 4 | Street lamp heads and the Haga lantern | 29,494 lamps; the lantern's post is too thick today | T18, T16 |
| 5 | Traffic signals and tram signals | Close at every stop, all hoods and brackets | T16 |
| 6 | Green tube railings with ball-topped posts | At every tram stop; few in the game | T16 |
| 7 | Litter bins and granite bollards | 1,578 in all; the pale granite ones are missing at Gustaf Adolfs torg | T16 |
| 8 | Bike racks and bike-share docks | Repeated in rows, near the rider | T16, T04 |
| 9 | Bridge railings, and the heavy chains along Mölndalsån | Long, near, repeated | T17 |
| 10 | Ferry fittings: bollards, davits, windows | Only from the quay | T12 |

Car wheels stood second here. T14 has made five designs in code (#525): they turn and steer as part of the car's own mesh, which a separate model cannot.

## How to
1. **Find the real thing**: `docs/reference/`, then tekniskhandbok.goteborg.se. Write down dimensions and colours. Never commit the photo or drawing.
2. **Design it** with the artifact type "3D Builds" (it stays private). Its instructions say how to run it. One part file per material, z up, front at -y, origin on the ground.
   No weapons, no brands. `frame`, `part` and `use` are reserved words. Round only edges that a rider sees; skip threads and insides.
3. **Keep the text** in `models/cad/<name>/`, without `*.mesh.txt` and `manifest.txt`, and export one STL per body (`--body boards --stl boards.stl`). STL files stay out of the repository.
4. **Say what becomes of it** in `models/cad/<name>/game.json`: a material for each body, where copies stand, and how many millimetres each level may be off.
   Good values: 0.5, 2 and 10 mm; `null` leaves a body out. Sculpted bodies need `"smooth": true`, or thin parts keep every triangle: the tree
   went from 130,000 to 20,000. Then:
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
