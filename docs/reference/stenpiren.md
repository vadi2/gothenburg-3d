# The travel centre at Stenpiren

In the game: `src/landmarks/stenpiren.js`. First notes on it: [harbour.md](harbour.md).

Sources, all reference only (copyright):
- [plan] The architect's site plan and aerial drawing, Sweco, at https://archilovers.com/projects/222809/stenpiren-transport-hub.html. The plan has the glass walls and,
  as a broken line, the edge of the roof. Laid over the map data its four corners fit within 0.3 m.
- [photo] Photos on the same page and at https://www.swecogroup.com/portfolio/architecture/stenpiren/

## Read off the plan
| What | Map position (east, north) |
|---|---|
| Glass corners | -536.2,-113.3 (at the pier); -576,-101.6 (north); -578.7,-111.6 (west); -555.2,-133.6 (south) |
| Roof corners | -531.1,-111.5; -578.4,-98.1; -580.9,-110.6; -554.5,-142.2 |
| Portals | 11.3 to 16.3 m from the western corner on the square's side, 11.4 to 16.4 m from the southern corner on the tram side; they stand out 1.4 m |

So the roof reaches 8.6 m past the southern corner, 5.4 m past the one at the pier, and hardly 2 m on the water side.

## Read off the photos
- **Glass** 5.9 m high, clear, dark mullions about 1.4 m apart with one crossbar at 2.9 m. White round columns and thin crossed rods inside.
- **Roof edge:** a thin bright rim, then a white metal border that slopes in under the roof, in sheets of about 3.6 m; then slats of pale wood, square to each wall, with small square
  lamps. A line of light runs along each fold from the glass corner to the point. Heights of the edge, with the glass as yardstick: south 8.1 m, pier 7.4, west 6.8, north 6.9 (within half
  a metre or so; two photos disagree about the southern point by more than a metre).
- **On the roof:** grey, three folds that meet at a dark vent; rows of solar panels on the three large planes.
- **Pier side:** glass round the corner, then rough grey granite blocks with narrow tall windows.
- **Inside:** a wooden pillar that widens into the ceiling, café with a dark frame, shop.
- **Outside:** the name on the roof's edge on two sides, a round clock over each portal, box balls in wooden tubs, closed beige parasols.
- **Sign posts** of rusty steel, shaped like a crane, about 8.5 m, with the pier's name up the leg and light under the arm. Eight in the drawing; the game has the five on the pier.

Unknown or guessed: where exactly the sign posts stand (spacing from the drawing), the windows in the granite, all furniture. The operator's badge beside the name is left out.

## The pier's ground and the Delaware monument (30 December, rows 218 and 219)
From the city's aerial photos of 2021 and 2025 (air, to about half a metre) and one photo of January 2019, [delaware]. Coordinates here are x, z (z south). Seen unless marked: (w) written, (d) our map data, (a) assumed.

**The monument** at (-603.5,87), 13 m from the pier's western corner (map: -603.7,87.4, d). A copy of Carl Milles' work of 1938 in America, here since 1958, away from 2014 to 2016 while the terminal was built (w). *Game*: nothing.
- **A pillar of bronze sheet, green all over**, `#627b6e` to `#778782`, about 2.4 m across, about 7.5 m high (w); by its shadow the whole thing is 9 to 10.5 m high. Not square: wide faces with narrow ones between them at the corners. Two level seams divide it into three. The lowest third is stained nearly black in places, `#1c1c1f`, with long dark runs; here the dirt belongs to it.
  On the faces small figures in low relief, alone or in groups of three or four, about a person's half size, scattered, with much empty sheet between.
- **On top a sailing ship on a wave**: the wave is one long smooth lens, about 4 m long (air), wider than the pillar and tilted, over it a small ship with full sails, leaning back, three humps of sail and one far out over the bow. The bow points west to south-west, out to sea. Together about 40 % as high as the pillar shows below.
- It stands without a step straight on the slabs, a strip of small dark stones round its foot.
- Milles died in 1955, so the work has been out of copyright in Sweden since 1 January 2026 (a). It may look like the real one, but model it by hand, not from somebody's scan or photo texture. The reliefs may stay plain shapes.

**The ground is three different floors, not one** (air, both years):
| Where | Floor |
|---|---|
| **The northern half, the whole length of the pier** | **Old setts, warm red-brown to grey**, `#8c766a` in dull light, `#b1a5a0` from the air in sun, no bands, no pattern to be seen. From the quay's edge to the line (-603,80), (-600,81), (-581,85.6), (-570,90), (-556,94.5), (-539,97.5), (-522,103.8), then up to the quay at about (-492,96). 13 to 15 m wide |
| **The pier's western end**, west of the line (-598.5,83) to (-600,95), south of the setts | Large plain pale slabs, `#a8acae`, no bands. The monument stands here |
| **South of the setts**, from there past the terminal's northern side to the road at about (-505,110) | The slabs with dark bands like a barcode, as in the game. The strip is about 13 m deep at the pier's end, hardly 10 m by the terminal, and widens again east of it |
| West and south-west of the terminal | Pale slabs with only four or five long, thin dark lines, parallel to the terminal's long south-western side |
| Across the road, north of Skeppsbrohuset, (-495 to -460, 106 to 123) | The same barcode slabs, south of them plain pale slabs |

*Game*: the barcode runs over the whole pier up to the northern quay's edge and to the western end (`src/core/pier-paving.js`, one outline from `pipeline/pier_square.py`). Across the road lies a dark brown floor with a grid of pale lines.

**The rusty sign posts**, seven of them in a row on the border between setts and slabs (air): (-570,90), (-555,94.5), (-537.5,98.8), (-521,103.6), (-503,109), and two across the road, (-484.5,113.8) and (-468,118.5). *Game*: the first five, each within a few metres; the two across the road are missing.
**At (-525,118)** stands a round green pillar with a wider, domed head, about 1.8 m across and 5 m high (a, from its shadow, both years). What it is I could not find out.

Compared in Standard only, on 99aea72a0: -593,101 facing yaw 323 (where the photo was taken); -560,100 facing yaw 70; straight down from 200 m at -545,110.
