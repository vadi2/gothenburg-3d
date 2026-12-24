# Korsvägen, Liseberg, Slottsskogen's cottages, the Botanical garden and Örgryte

One report for the city planning office and two books of the city museum: [korsvagen] in colour (2013), [slottsskogen-hus] and [orgryte] in black and white (see [photos.md](photos.md)). **Seen** = in a
photo, **written** = in the text, (a) = assumed. Hex values are photo pixels. Compared in Standard on e3dbc7c at 14:00.

## Korsvägen
The photos are from about 2013. Since then the square has been dug up for the railway station under it, so the kiosk and paving may be gone; the houses round it stand (a).
- **The concrete road bridge that crossed the square in the game is gone** (5c85652, 1210,1195 facing yaw 316). In the photos all streets and tracks meet on level ground. The map data marks parts
  of Korsvägen and Örgrytevägen and three paths as `br: 1, lv: 1`, probably decks over the building pit (a). The station was still not open in December 2026 ([building sites](building-sites-2026.md)), so something temporary may really stand there; I have no photo of it. Suggested (a), for the square as it is meant to be: lay every road inside x 1130 to 1260, z 1080 to 1260 on the ground.
- **Corner house of 1912** (1141,1124), the "castle" that closes the view from the south. Six floors: two of pale rough plaster `#c4c8c4`, then brown brick in patterns, `#a2846f` in sun; a rounded
  gable in the middle, bays, black iron balconies, a corner turret with a **pale green copper dome `#95b8ab`**, a steep broken roof of dark red tiles. *Game*: right since #674.
- **The block above it and those on Eklandagatan**, 1915 to 1935 (1098,1168; 1083,1186): written: all red-brown brick, six to seven floors, red tile roofs, stone portals. Seen: `#765750` in half shade.
  *Game*: right at Korsvägen since #674; Eklandagatan has white plaster on its east side ([below](#korsvägen-in-2023-from-four-places)).
- **Södra Vägen**: pale smooth plaster with soft round shapes, yellow-white, green sheet roofs.
- **Johannebergs landeri** (1128,1216), an old manor on a terrace: **two floors** of pale grey-white boards `#d5d0cb`, a long low front with a glazed veranda on posts under a gable with a half-round window, wide decorated
  eaves; big old ash trees and a rough stone wall round it. *Game*: a white stone house on a foot two floors high, alone on a paved field.
- **Kiosk and waiting hall** in the middle (about 2003): walls of grey stone slabs, a thin flat roof reaching far out, glass, wooden benches, a square stone block with a large clock.
- Paving: small pale grey concrete stones `#a2a39e`, low granite walls.

### Lines for `SEEN` in `src/buildings/colours.js`
Tried together in a private copy of e3dbc7c: build passes, and from 1210,1195 both blocks match the photo's brown-red. A redder start value, `#a5674a`, came out orange, so **brick needs a duller hex than the photo shows**.

```js
{ at: [1141, -1124], style: 2, wall: '#8c6a55', brick: 1, roof: '#7a4a48', tiles: 1 },
{ at: [1143, -1094], style: 2, wall: '#8c6a55', brick: 1, roof: '#7a4a48', tiles: 1 },
{ at: [1098, -1168], style: 3, wall: '#7c594c', brick: 1, roof: '#a5533c', tiles: 1 },
{ at: [1080, -1149], style: 3, wall: '#7c594c', brick: 1, roof: '#a5533c', tiles: 1 },
{ at: [1083, -1186], style: 3, wall: '#7c594c', brick: 1, roof: '#a5533c', tiles: 1 },
```
Not solved by them: the turret, the gable, the pale ground floors, and the flat top of the corner house.

## Korsvägen in 2023, from four places
Source: [fair-report], the city's report of October 2023 on a new tower at the fair, photos in summer. **The pale tower with white spikes on its roof in its street views is drawn in, not built**; only what else is in the pictures counts here.
Four of the viewpoints are marked on its map, good to about 20 m; the one at the square is estimated. *Game* = Standard on a8e7f1d1 from the same places. Not compared in Cinematic.
- **The square, 1290,1180, 4 m up, facing yaw 312: right now.** The brown brick corner house with its dome, the white fair building with bands of windows, the dark screen on its stair tower, the thin canopy on tall posts all match. Real: the forecourt is laid with **red concrete stones** (w), pale in the game (T16); where the photo was taken stands a bank of high shrubs, in the game lawn (T46).
- **Skånegatan by the arena, 1160,792 facing yaw 165: right**, arena and white fair building. Real: along the west side the tracks lie at the edge of a broad lawn with large dense trees (T02, T46); the game has less green and hardly a tree there.

### The hotel towers from the east, about 1575,1092 facing yaw 278 (T23)
Heights 75, 82 and 96 m, west to east (w); in the game 77, 82 and 100.
- **By day the glass is a mirror**: the sky in it `#5177a5`, a cloud with sharp edges. Over it a **close, thin, dark grid**, every pane outlined, and three or four heavier dark uprights from top to bottom. Seen in evening light the same glass is nearly black ([tower-pool]).
- **Flat top.** The eastern tower's north-east side is smooth pale grey `#3e556d` in shade, without the grid; only the top two floors there are dark glass.
- A **green glass lift shaft** runs up the corner towards the street, ending about ten floors below the top (a). The middle tower's pool stands out as a small green box about halfway up the picture.
- *Game*: pale blue-grey sheets with white uprights far apart, no single panes; the roofs cut at a steep slant.
- **The covered footbridge over Örgrytevägen**, from the towers' foot to Liseberg: a **level tube of green glass in a grey-green steel lattice**, flat roof, on a square post beside the road. *Game*: an open, arched concrete bridge with a railing (T10).
- **The low hall by the river** has a yellow-brown wall under a **curved roof line**, and before it a dense row of large old trees that hides nearly all of it. *Game*: a tall white box with grey streaks, no trees (T40 (a), trees T02).
- Beside the road a **white steel footbridge** over Mölndalsån, its sides a lattice of slanting bars (T10).

### Eklandagatan from Carlandersplatsen, 1211,1554 facing yaw 2 (Team B, T53)
The first open street photo of these two blocks. **Brick on both sides of the street, all the way down to Korsvägen**, dark red-brown and even in height.
- **Left corner, 1196,1510**: bright orange-red brick `#c47f66` in sun. Ground floor with **round-arched shop windows**; pale surrounds round the windows; a many-sided bay up the corner to Eklandagatan; brick bands, a dark cornice; above it a **steep, slightly curved roof of dark blue-grey glazed tiles** `#2d394b` with a small spire.
- **Right corner, 1246,1508**: brown-red brick `#9d7d72`, six rows of windows in **dark frames without surrounds**, a stone balustrade over the lowest floor, small black iron balconies, a green copper gutter; a **steep grey slate roof** `#656c75` with small round dormers.
- *Game*: on the left smooth rust-red walls, evenly spaced wide windows, no shops; on the right **white plaster with streaks from end to end**; flat roof edges on both.

## Liseberg, from outside
From the gate, close up, and from inside the park: [parks-and-liseberg.md](parks-and-liseberg.md). There the houses of the shop street are cream, not pink.
**The rule is written down: old or new, everything is pink and white in a light classical style, with green eaves.** The game mixes red boards, yellow brick, white plaster and grey sheds. Only the big wheel is there.
- **Main entrance** (about 1429,1146, facing Örgrytevägen): two square **pink towers with white edges, about 20 to 25 m high, 3 m wide and 10 m apart** (a, measured against the people below), a white grid and a sign between them, a small
  star on top of each. Under them a gate about 20 m wide with a pale green roof and white columns. In front a paved square, flagpoles in pairs, a crowd. Leave the park's name and logo out.
  *Game* from 1455,1098, 7 m up, facing yaw 208: right since #603 (5c85652): towers, gate, booths, flags and the pink hall.
- **Beside it** a long two-floor hall, pink `#6d656f` under cloud, with two rows of green eaves `#7d8d81`.
- **The hill behind** is a closed, dark wood of tall old trees. *Game*: lawn with single spruces.
- From the air: roofs in pale green and grey, a round white restaurant, a glass dome.
- Suggested (a): inside x 1380 to 1780, z 1100 to 1640, white and dusty pink walls, green sheet eaves, no red boards.

## Slottsskogen: cottages three floors tall
The game guesses the height of houses without a class: many small ones get 10 m or more and become red blocks with three rows of windows. The book has a photo and a map number for each.

| House | x,z | Height now, m | Real |
|---|---|---|---|
| Gräfsnäsgården, two houses | -1032,2249; -1021,2228 | 10.0; 10.4 | long log house, dark boards, **two low floors**, about 6 m (a), white corner boards and window frames |
| Hallandsstugan | -1041,2479 | 13.9 | **one floor** and an attic, long, two small porches, about 5.5 m (a) |
| Smålandsstugan | -1070,2341 | 7.1 | one low cabin with a turf-like roof and a whitewashed chimney, joined to a store on two floors |
| Dalslandsstugan | -1008,2418 | 7.0 | two low floors, upright boards; fits |
| Old police station | -1111,2293 | 4.1 | one floor, white, very steep tile roof, carved veranda with balusters |
| Restaurant by the big pond, 1936 | -1182,2661 | 10.8 | **apricot plaster, two floors** (seen in colour, [parks](parks-and-liseberg.md)), flat roof, a cube at one end, a long curved wing with a band of windows; now three floors of white and brown panels |
| Guard's cottage | -1262,2843 | 4.1 | one floor, tile roof, carved eaves; fits |

In all, 1,107 houses under 400 m² have no class and a guessed height of 9.5 m or more. Many are ordinary town houses, so a cap should cover parks and gardens only (a).

(The numbers were matched to the game by the book's map, so each position is assumed, except where the data has the name.)

## Botanical garden and Änggården
- **Entrance** (-994,2687 and -1004,2701, a): **two equal gatehouses of red brick**, one floor, with high hipped tile roofs, on each side of an iron gate between brick posts; strict symmetry, and behind it a long pool between stone paths.
  *Game* from -1035,2712 facing yaw 112: a red brick cube, a grey-blue wooden house and lawn; no gate.
- **Office** beside it, 1925: two floors of red brick, pilasters between small-paned windows, a high hipped tile roof, flower beds up to the door.
- **Old manor**, 1813: one floor with a broken roof and a gable in the middle of the front.
- **Store house "Stolpboden"** (-739,2848): red-painted boards, tile roof, a small bell tower on one gable, an open gallery.
- **Villas** north of the garden: wood, one and a half to two floors, steep tile roofs, small-paned windows; stone walls, hedges and wooden fences round every garden. Some are tarred nearly black.
  *Game*: open lawn between the houses.

## Örgryte
Mostly right: small houses with red tile roofs among trees. Missing or wrong:
- **Every garden has an edge**: a low wooden or iron fence, hedges, bushes against the wall. *Game*: one lawn from house to house (2100,1000 from 120 m up facing yaw 20).
- **Row houses along Sankt Sigfridsgatan**, 1922 to 1928: two floors of upright boards in pale colours, a flat pilaster between neighbours, windows in six panes, **one dormer in the middle of each house with a pointed or round top**, paired chimneys,
  a decorated door up five or six steps, a small front garden with a fence.
- **Örgryte gamla kyrka** (1790,963): whitewashed, tile roof, and at the west end a **thick, square white tower as high as the ridge and half again, with a rounded copper hood**. Round it a churchyard with a stone wall and tall trees. *Game*: a small dark
  roof rider with a spike, on open lawn.
- **Örgryte nya kyrka** (2302,473), 1889: red brick, new gothic, pointed windows, buttresses, and a **slender tower whose spire is about as long as the tower** with small gables at its foot. *Game*: a heavy tower with round-arched windows; colour right.
