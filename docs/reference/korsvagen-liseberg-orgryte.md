# Korsvägen, Liseberg, Slottsskogen's cottages, the Botanical garden and Örgryte

One report for the city planning office and two books of the city museum: [korsvagen] in colour (2013), [slottsskogen-hus] and [orgryte] in black and white (see [photos.md](photos.md)). **Seen** = in a
photo, **written** = in the text, (a) = assumed. Hex values are photo pixels. Compared in Standard on e3dbc7c at 14:00.

## Korsvägen
The photos are from about 2013. Since then the square has been dug up for the railway station under it, so the kiosk and paving may be gone; the houses round it stand (a).
- **The concrete road bridge that crossed the square in the game is gone** (5c85652, 1210,1195 facing yaw 316). In the photos all streets and tracks meet on level ground. The map data marks parts
  of Korsvägen and Örgrytevägen and three paths as `br: 1, lv: 1`, probably decks over the building pit (a). The station was still not open in December 2026 ([building sites](building-sites-2026.md)), and a temporary bridge does carry street and tracks between two open pits, level with the square: [the station sites](station-sites.md) has the photos. So lay every road inside x 1130 to 1260, z 1080 to 1260 on the ground.
- **Corner house of 1912** (1141,1124), the "castle" that closes the view from the south. Six floors: two of pale rough plaster `#c4c8c4`, then brown brick in patterns, `#a2846f` in sun; a rounded
  gable in the middle, bays, black iron balconies, pale green copper `#95b8ab`, a steep broken roof of dark red tiles. This page used to say "a corner turret with a dome": the photo of 2023 shows **none** ([below](#korsvägen-in-2023-from-four-places)). Drawn by Robert Aselius [korsvagen].
- **The block above it and those on Eklandagatan**, 1915 to 1935 (1098,1168; 1083,1186): written: all red-brown brick, six to seven floors, red tile roofs, stone portals. Seen: `#765750` in half shade.
  *Game*: right at Korsvägen since #674; Eklandagatan has white plaster on its east side ([below](#korsvägen-in-2023-from-four-places)).
- **Södra Vägen**, east side: pale smooth plaster with soft round shapes, yellow-white, green sheet roofs. **West side**, two blocks from Berzeliigatan to Carlandersplatsen (x 860 to 1110, z 990 to 1205): **dark red-brown brick on every street front, plaster in cream and white only in the yards**, one
  even line of eaves, red and orange tiles. *Game until December*: cream, yellow, white and brick by turns, like the houses in the yards.
  **Built since** (T40, `src/buildings/districts/korsvagen-west.js`) from [korsvagen], pp. 20, 23 (an oblique air photo) and 24, [lorensbergsparken-impact], pp. 27 and 28, the air photo of 2025 and the city's base map (heights of the roof edge):
  - *Corner of Berzeliigatan, 896,1007*: **brown hard-burnt brick**, `#614a3a` in shade, six floors, cut corners with ribs of brick, a **band of ochre pattern under wide eaves**, round arches in the ground floor with red window frames, brown-red tiles, dormers. Next to it, *877,1024*, **orange-red brick**, `#77493d` in shade.
  - *The southern block's corner, 1005,1145*: iron balconies in stacks. Its roof edge towards the park lies 6 m higher (35.4 m) than towards Södra Vägen (29.1 m) (m).
  - *East side, 1010,1031 to 1082,1077*: two white houses with iron balconies; a **beige one with a round corner under a low dome** and a steep top floor of grey sheet; across the side street a white one with a steep edge of orange tiles round a flat red roof. *Behind them* (1057,1046 to 1118,999) brown and red brick, white in the yards.
  - **Guesses (a)**: which exact shade of brick each house has; where on the wall the balconies sit; the ground floors on Johannebergsgatan and by the park. **Left out**: the small turret on the beige house's northern end, the curved gables on the white house's corner, the glass and copper dormers towards the southern yard; the roofs of five corner houses do not run on evenly into the next house's.
- **The blocks north of them, Engelbrektsgatan to Burgårdsgatan** (x 840 to 1125, z 735 to 1065), 1890 to 1930, written in [linne-hus]'s volume, printed pp. 82 to 84, with black and white photos: **Hedåsgatan and the east side of Wadmansgatan in dark red-brown brick**,
  sparse patterns, broken tile roofs, bays, iron balconies in stacks, round arches at the bottom of one house; Wadmansgatan 11 to 15, Tegnérsgatan's south side and Sten Sturegatan 3 to 11 of the 1920s, red brick or plaster under tiled roofs, the ground floor of number 11 in grooved brick;
  Berzeliigatan's eastern part and Södra Vägen's southern part smooth pale plaster or pale brick, rounded, under glazed tiles, slate or sheet. *Game until December*: white, cream, yellow, salmon and brick by turns.
  **Built since** (T40, `src/buildings/districts/hedasgatan.js`), 57 houses, heights from the edge of the roof in the city's base map, tiles or sheet from the air photo of 2025:
  - *Södra Vägen at Berzeliigatan, 955,974* (photo of "Södra Vägen 32–36", its place assumed): pale plaster, two darker floors at the bottom, a round corner under a roof like a bell, iron balconies beside it.
  - *Södra Vägen at Tegnérsgatan, 978,1000* ([korsvagen], p. 23): **orange brick**, a round turret with a grey cap on the corner, iron balconies, red roof. *South of Burgårdsgatan, 1105,1054* (same photo): brick towards the yard too, with white balconies.
  - *Berzeliigatan at Hedåsgatan, 1027,917*: a small round tower under a grey cap on the corner (air photo; the base map draws its curve).
  - **Guesses (a)**: the shade of each house; which houses have bays, balconies and arches, and where on the wall; brick or plaster on Tegnérsgatan, Sten Sturegatan and the two corners of Berzeliigatan's north side, house by house; the colours in the yards; pale brick at 1048,826; the walls of the 1950s offices at 856,889, 906,927 and 928,914, not on any photo.
    **Left out**: the broken roofs (drawn with one slope; on 13 houses with a plan too crooked for one that runs on, a roof of their own, up to 5 m off the neighbour's ridge), the small gable on Hedåsgatan's roof edge, the front hedges, the stone frames round the doors. A white tower with an onion dome in the photo "Södra Vägen 24–26" is not built: which corner it stands on is not settled.
- **Johannebergs landeri** (1128,1216; more [below](#johannebergs-landeri-side-by-side-row-172-fixed-since)), an old manor on a terrace: **two floors** of pale grey-white boards `#d5d0cb`, a long low front with a glazed veranda on posts under a gable with a half-round window, wide decorated
  eaves; big old ash trees and a rough stone wall round it. *Game then*: a white stone house on a foot two floors high, alone on a paved field. More photos, and the game as it was on 5e39bdfd: [Inside Liseberg](liseberg-inside.md).
- **Kiosk and waiting hall** in the middle (about 2003): walls of grey stone slabs, a thin flat roof reaching far out, glass, wooden benches, a square stone block with a large clock.
- Paving: small pale grey concrete stones `#a2a39e`, low granite walls.

### Lines for `SEEN` in `src/buildings/colours.js` (in the game since #674, at slightly other positions; those for the block of 1005,1145 gave way to `korsvagen-west.js`)
Tried together in a private copy of e3dbc7c: build passes, and from 1210,1195 both blocks match the photo's brown-red. A redder start value, `#a5674a`, came out orange, so **brick needs a duller hex than the photo shows**.

```js
{ at: [1141, -1124], style: 2, wall: '#8c6a55', brick: 1, roof: '#7a4a48', tiles: 1 },
{ at: [1143, -1094], style: 2, wall: '#8c6a55', brick: 1, roof: '#7a4a48', tiles: 1 },
{ at: [1098, -1168], style: 3, wall: '#7c594c', brick: 1, roof: '#a5533c', tiles: 1 },
{ at: [1080, -1149], style: 3, wall: '#7c594c', brick: 1, roof: '#a5533c', tiles: 1 },
{ at: [1083, -1186], style: 3, wall: '#7c594c', brick: 1, roof: '#a5533c', tiles: 1 },
```
Not solved by them: the two round gables and the bays of the corner house.

## Korsvägen in 2023, from four places
Source: [fair-report], the city's report of October 2023 on a new tower at the fair, photos in summer. **The pale tower with white spikes on its roof in its street views is drawn in, not built**; only what else is in the pictures counts here.
Three of the viewpoints are marked on its map, good to about 20 m; the one at the square (the cover) is estimated. *Game* = Standard on a8e7f1d1 from the same places, the trees on 43847963. Not compared in Cinematic.
- **The square, 1290,1180, 4 m up, facing yaw 312: the fair building is right, the corner house only in its colours (T40).** The fair building's bands of windows, the dark screen on its stair tower and the thin canopy on tall posts match.
  - **Corner house (1141,1124)**: no turret and no dome. The green copper is a **half-round shell set into a round-topped gable** towards Skånegatan; a second round gable, of brick, faces the square between two round bays that end in balconies. Black balconies one above the other on the corner. The two lowest floors are pale grey stone. *Game then* (see "Built since"): a green dome on the roof at the corner, no gables, pale stone on the ground floor only.
  - **The houses north of it on Skånegatan**: first a grey one, then dark red-brown brick, all under red tiles. *Game then*, about 1150,1060 to 1145,980: a second brown house, then ochre-yellow, pink-red, pale pink and cream ones.
  - The forecourt is laid with concrete stones, "red" in the text (w) but **pale pink-beige `#c8b9a6`** in sun; colder grey-white in the game (T16). Where the photo was taken stands a bank of high shrubs, in the game lawn (T46).
- **Built since** (T40, `src/buildings/districts/skanegatan.js`), from the photos in [korsvagen] and [fair-report], the elevation drawing in the first, and the air photo in [heden-air]. The corner house has its gable of brick between the two bays, a bay under
  a copper shell towards Skånegatan and another on Södra Vägen, open iron balconies at the corners, arches with round black awnings towards the square. North of it: grey-brown brick with two bays of green copper, three houses in dark brick (the third with
  three round roofs), then a curved gable, a round bay and the long house under slate. Opposite the arena three houses of pale plaster under green copper, with a copper top floor at the round corner and an onion roof at the northern end. On Södra Vägen a cream house with a curved gable and a yellow one with a green spire.
  Not seen (a): which bay, gable or balcony sits at which metre of the brick houses between 1150,1060 and 1133,938; the ground floors behind the trees; the fronts towards Burgårdsgatan and Tegnérsgatan. The curved gable is simpler than the real one, which has shoulders.
- **Skånegatan by the arena, 1160,792 facing yaw 165: arena and fair building right, the west side's houses not (T40).** Real, after the pale corner house with its green roof: dark red brick under a **grey** roof, then red-brown brick with bays and a turret. *Game then*: brick under a bright red roof, then cream and pink fronts.
  Along that side the tracks lie in grass at the edge of a broad lawn, with a clipped hedge beside them and large dense trees (T02, T46); the game has a row of much smaller trees before the houses, and less lawn.

### The hotel towers from the east, about 1575,1092 facing yaw 278 (T23)
**The towers are built since #1287**, looked at in Standard on 68a64dd1: dark mirror glass in small panes under a thin black grid with heavier uprights, flat tops, the glazed lift shaft one storey higher, the pool. Left: by day the lift shaft mirrors the sky grey-blue like the walls, only with larger panes and pale edges, real green glass. The hall is as described here, the footbridges are built (below).
Heights 75, 82 and 96 m (w), from west to east (a, as in the map data); in the game 77, 82 and 100.
- **By day the glass is a mirror**: the sky in it `#5177a5`, a cloud with sharp edges. Over it a **close, thin, dark grid**, every pane outlined, and three or four heavier dark uprights from top to bottom. Seen in evening light the same glass is nearly black ([tower-pool]).
- **Flat top.** The eastern tower's north-east end has two plain blue-grey faces, `#3e556d` and `#596c85` in shade, with only faint joints; dark glass on the top two or three floors there.
- A **green glass lift shaft** runs up the corner towards the street, **all the way to the roof**. The lower green edges beside it in the photo are the middle and western towers behind. The middle tower's pool hangs about 50 m up on its street side (a), as in [Haga café, Frihamnen](haga-cafe-frihamnen-bjorngardsvillan.md).
- *Game before #1287*: pale blue-grey sheets with white uprights far apart, no single panes; the roofs cut at a steep slant.
- **The covered footbridge over Örgrytevägen**, from the towers' foot to Liseberg: a **level tube of green glass in a grey-green steel lattice**, flat roof, on a square post beside the road. **Built since #1341** (88cd7bfe); before that an open, arched concrete bridge.
- **The hall by the river** (x 1415 to 1470, z 930 to 1070) has a yellow-brown wall under a **roof line that falls in a curve to the north**, about as high as in the game, 22 m (a); before it stand large old trees that hide nearly all of it. *Game* (88cd7bfe): still a white box; a row of larger trees since #1300 hides its lower half, the rest shows (just outside T40's box, so T42 or T40 (a); trees T02).
  **Built since** (T40, `src/buildings/districts/fair-hall.js`): yellow-brown brick under a flat roof 16.35 m up (m) that sweeps up another 4 m towards the street and hangs 8 m over it, a glass shaft on the river side,
  solar panels, and the low glass gallery under a leaning white roof (6.8 m at its outer edge, m). Heights off the base map, plan and roofs off the air photo of 2025, wall and curve off two street photos.
  Not seen, so a guess (a): the south front under the brim, and the closed west wall.
- Beside the road a **white steel footbridge** over Mölndalsån, its sides a lattice of slanting bars. **Built since #1341.**

### Johannebergs landeri, side by side (row 172, fixed since)
The manor stands on its terrace right above the square, the oldest houses here and the only ones of wood (w). [korsvagen], p. 22, three photos in late winter, about 2013 (a: a tower of Gothia Towers under a crane), and the city's aerial photo of 2025.
*Game* on 1e02b8447, Standard, from 1172,1218 facing yaw 272 and 1161,1236 facing yaw 303. Sides and lengths from the outlines on the map.
- **The plan is an L and a wing by itself.** The north wing (1109,1208 to 1134,1198), 26 by 12.6 m, has one gable towards Korsvägen; the east wing runs on from it to the south (to 1146,1227), 31.7 m along the square with the gable, 10.7 m wide. West of them, across a small yard open to the south, the separate wing of 1921 (1119,1229), 19.4 by 9.6 m. The game has both outlines.
- **Walls**: upright boards with battens, warm pale grey, `#d7d2cf` in sun, a flat band between the two floors; the south gables cream, `#dcdaca`. *Game*: smooth cream plaster with brown streaks, green doors. (The separate wing has upright boards in the game.)
- **The gable towards the square**, about 12 m wide: low, with a wide half-round window. Before it over the whole width **a veranda two floors high**: upstairs closed with large panes in five bays, a plain pale parapet below them, on square white posts; downstairs open, dark windows behind. It stands on a **wall of rough dark stone**, about 1.5 m high (a).
- **East wing, towards the square**: at least six windows a floor, the upper ones taller, a downpipe, the eaves lower than the gable's.
- **North side**, along a narrow asphalt path that falls towards the square: the upper windows tall, two panes over two taller ones, frames dark red-brown, in white surrounds under a **carved shelf**; above them, close under the roof, **a third row of small windows in pairs**. The eaves stand out about 1 m (a) on a rafter end each half metre or so, each with a turned drop, and a long slanting strut now and then. A dark red double door under a small gabled canopy with a lantern beside it, a plain dark red door farther up, a foot of rough grey stone where the ground falls.
- **South gables**: the east wing's has two windows a floor and a tiny one on top; the separate wing's a half-round one on top, and towards the yard five windows upstairs, below them a door in the middle with two windows on each side.
- **Roofs**: low, brown-red tiles, two pale chimneys; in 2025 a row of six roof windows on the north slope. *Game*: one low hipped roof in dull pink, small red chimneys.
- **The bank**: grass and leaves under very big old trees, a pale concrete wall along the street, part of it with upright ribs, `#504c47` in shade, then a clipped hedge. *Game*: lawn with patches of paving. Since the photo the ground south and east of the houses has become the pit of the railway station (aerial photo of 2025), so build the houses and leave the ground.

### Eklandagatan from Carlandersplatsen, 1211,1554 facing yaw 2 (Team B, T53)
The first open street photo of these two blocks. **Brick on both sides of the street, all the way down to Korsvägen**, even in height: mostly dark red-brown, the second house on the left dark grey-violet, the farthest on the right (about 1240,1375, a) bright orange-red. **Both corner houses have six floors**; the game has seven rows of windows at about the same height.
- **Left corner, 1196,1510**: bright orange-red brick `#c47f66` in sun, the corner itself square, with grooved brick. Ground floor with **round-arched shop windows**; pale surrounds round the windows, but plain dark frames on the top floor, above a dark cornice; on the Eklandagatan front, just past the corner, a many-sided bay from the first floor up; a **steep, slightly curved roof of dark blue-grey glazed tiles** `#2d394b` with small spires.
- **Right corner, 1246,1508**: brown-red brick `#9d7d72`, windows in **dark frames**, with stone surrounds only on the lowest floor, a stone balustrade above that floor, small black iron balconies, a green copper gutter; a **steep grey slate roof** `#656c75` with small round dormers. Farther down on this side a white shop front with arches.
- *Game*: on the left smooth rust-red walls, evenly spaced wide windows, no shops; on the right **white plaster with streaks**, further down cream and ochre; flat roof edges on both. **Since then** both have the brick and the steep roofs of the photo, the right one black balconies and dormers; the shops, the bay, the window frames and the balustrade are still missing.

## Liseberg, from outside
From the gate, close up, and from inside the park: [parks-and-liseberg.md](parks-and-liseberg.md). There the houses of the shop street are cream, not pink.
**The rule is written down: old or new, everything is pink and white in a light classical style, with green eaves.** **The photos show many exceptions** ([house by house](liseberg-inside.md)): the two old manor houses are grey-brown boards under red tiles, a cottage is tarred black, the mill dark wood, the pink villa has red tiles. The game mixed red boards, yellow brick, white plaster and grey sheds when this was written.
- **Main entrance** (about 1429,1146, facing Örgrytevägen): two square **pink towers with white edges, about 20 to 25 m high, 3 m wide and 10 m apart** (a, measured against the people below), a white grid and a sign between them, a small
  star on top of each. Under them a gate about 20 m wide with a pale green roof and white columns. In front a paved square, flagpoles in pairs, a crowd. Leave the park's name and logo out.
  *Game* from 1455,1098, 7 m up, facing yaw 208: right since #603 (5c85652): towers, gate, booths, flags and the pink hall.
- **Beside it** a long two-floor hall, pink `#6d656f` under cloud, with two rows of green eaves `#7d8d81`.
- **The hill behind** is a closed, dark wood of tall old trees. *Game* (again on 43847963): a wood of broad-leaved trees, right in kind, but lighter and more open: lawn shows between the trunks.
- From the air: roofs in pale green and grey, a round white restaurant, a glass dome.
- Suggested (a) for houses nobody has a photo of, inside x 1380 to 1780, z 1100 to 1640: white and dusty pink walls, green sheet eaves, no red boards. **Not for those named in [Inside Liseberg](liseberg-inside.md)**: this rule gave them their wrong colours (a).

## Slottsskogen: cottages three floors tall
The game guesses the height of houses without a class: many small ones get 10 m or more and become red blocks with three rows of windows. The book has a photo and a map number for each. The four old cottages are built by hand, see below.

| House | x,z | Height now, m | Real |
|---|---|---|---|
| Old police station | -1111,2293 | 4.1 | one floor, white, very steep tile roof, carved veranda with balusters |
| Restaurant by the big pond, 1936 | -1182,2661 | 10.8 | **apricot plaster, two floors** (seen in colour, [parks](parks-and-liseberg.md)), flat roof, a cube at one end, a long curved wing with a band of windows; now three floors of white and brown panels |
| Guard's cottage | -1262,2843 | 4.1 | one floor, tile roof, carved eaves; fits |

### The moved cottages
Seen in colour from every side on the pages under [slottsskogen-cottages], and from above in the city's aerial photo of 2025. Built by hand in `landmarks/smalandsstugan.js` and `landmarks/slottsskogen-cottages.js`; metres are measured in the photos (a).
- **Smålandsstugan**: black-brown upright boards with a strip over every joint, dark barge boards, a foot of pale stone. North half two floors under orange-red tiles, eaves about 4 m; south half one floor under turf with grass 30 to 50 cm long, eaves about 2.2 m; where they meet a thick, tapering white chimney with a dark cap. Windows small, blue-grey frames; two larger ones with many panes in the south gable. A bright blue door behind, an old door with crossed laths towards the yard.
- **Beside it**: the storehouse of lying logs on heaps of stone, turf roof, two broad plank doors and wooden steps, poles with hops before it; a well with a long lifting pole; the goats' shed with a lean-to; a flagpole; an iron arch with the cottage's name and "År 1750"; a fence of split rails round it all.
- **Bell tower**: Falun red. Three posts clad with shingles, three boxed struts on each long side and one at each end, a square hood of boards with a swept cap, a black ball and a weathercock. **About 16.5 m to the cock**: its shadow in the aerial photo and the ratio of the hood (5.9 m wide) to the struts in three photos agree. Swedish Wikipedia says 22.5 m; neither fits that.
- **Dalslandsstugan**: grey boards, white windows with six and nine panes, two low floors, brown-red tiles, white chimney south of the middle, brown door at the north end of the east side; a low shed behind; the same kind of fence.
- **Hallandsgården**: bright red boards, one floor and an attic, orange tiles, white barge boards, two porches with a gable and an opening like a keyhole on the west side; a millstone for a table.
- **Gräfsnäsgården**: red, not dark; two low floors, broad white boards on the corners and in the middle of the gable, brown-red tiles, three dark chimneys, a white gabled porch on posts. The low house beside the round lawn: orange tiles, four windows and a grey-green door.
- **The old police station** (-1110,2293), 1905 by J E Billing, now a museum: white battens on a stone foot, orange-red tiles, broad white barge boards, the north gable clipped, with a board "POLIS-STATION" and two shuttered windows. On the west front a door with red panes under a small gable with red sheet cheeks, then a flat arch over two red-barred windows with a shutter between them, then the short arm's steep gable with one arched window. A veranda with turned white balusters between them, wooden steps to the north. Eaves from the city's base map; the east and south windows are guesses. Built in `landmarks/slottsskogen-police.js` from [slottsskogen-police].

Not modelled: the dark log shed near Dalslandsstugan, whose place no source gave.

In all, 1,107 houses under 400 m² have no class and a guessed height of 9.5 m or more. Many are ordinary town houses, so a cap should cover parks and gardens only (a).

(The numbers were matched to the game by the book's map, so each position is assumed, except where the data has the name.)

## Botanical garden and Änggården
- **Entrance** (-994,2687 and -1004,2701, a): **two equal gatehouses of red brick**, one floor, with high hipped tile roofs, on each side of an iron gate between brick posts; strict symmetry, and behind it a long pool between stone paths.
  *Game* from -1035,2712 facing yaw 112: a red brick cube with a flat roof, a long house in pale grey boards behind a wire fence, and a car park with trees; no gate (again on 43847963). On 7dc4dff26 both gatehouses stand under tiled roofs, but in a lawn, still without a gate ([entrance](botanical-entrance-glasshouses.md)).
- **Office** beside it, 1925: two floors of red brick, pilasters between small-paned windows, a high hipped tile roof, flower beds up to the door.
- **Old manor**, 1813: one floor with a broken roof and a gable in the middle of the front.
- **Store house "Stolpboden"** (-739,2848): red-painted boards, tile roof, a small bell tower on one gable, an open gallery.
- **Villas** north of the garden: wood, one and a half to two floors, steep tile roofs, small-paned windows; stone walls, hedges and wooden fences round every garden. Some are tarred nearly black.
  *Game*: open lawn between the houses.

## Örgryte
Mostly right: small houses with red tile roofs among trees. Missing or wrong:
- **Every garden has an edge**: a low wooden or iron fence, hedges, bushes against the wall. *Game*: one lawn from house to house (2100,1000 from 120 m up facing yaw 20, again on 43847963). The trees are there, in belts along the roads and as small ones in the gardens; the edges are what is missing.
- **Row houses along Sankt Sigfridsgatan**, 1922 to 1928: two floors of upright boards in pale colours, a flat pilaster between neighbours, windows in six panes, **one dormer in the middle of each house with a pointed or round top**, paired chimneys,
  a decorated door up five or six steps, a small front garden with a fence.
- **Örgryte gamla kyrka** (1790,963): whitewashed, tile roof, and at the west end a **thick, square white tower as high as the ridge and half again, with a rounded copper hood**. Round it a churchyard with a stone wall and tall trees. *Game*: a small dark
  roof rider with a spike, on open lawn.
- **Örgryte nya kyrka** (2302,473), 1889: red brick, new gothic, pointed windows, buttresses, and a **slender tower whose spire is about as long as the tower** with small gables at its foot. *Game*: a heavy tower with round-arched windows; colour right.
