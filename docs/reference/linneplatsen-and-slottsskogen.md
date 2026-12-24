# Linnéplatsen, the entrance to Slottsskogen, and Annedal's edge

Read off the city museum's report of April 2024 [linneplatsen] and one photo from the park [slottsskogspromenaden] (see [photos.md](photos.md)). **Seen** unless
marked; (a) = assumed. Hex values are photo pixels, windows left out. Compared in Standard on b147e21 and e3dbc7c at 14:00; Cinematic still to be done.

**Since #557** the 150 houses are yellow-brown brick and Malmgården has its pointed caps (looked at on 09b77e8). The first section is kept for the facts.

## One pink on 150 houses
The map data gives `#FF9E6B` as the wall colour of **150 houses** (109 of them class `apartments`); only the grey `#778899` is used more. `extrude.js` tones it down to about
`#d4ab96`, and the houses come out as pink plaster. In the photos the two such houses at Linnéplatsen are **yellow and yellow-brown brick**:
`#9b9484` (Bäckebron, distant, soft sun) and `#978871` (the house of 1985, sun). Fourteen of the 150 stand round Linnéplatsen, 27 in the square x 1600 to 2000, z -800 to -400.
Suggested: treat exactly this value as pale yellow-brown **brick**, about `#a8967a`, varied a little per house. Seen for two houses, assumed for the other 148.
**Tried in a private copy of e3dbc7c**, in `extrude.js` before `else if (b.fc)`; the pink is gone round Linnéplatsen and the houses look like brick:

```js
else if (b.fc === '#FF9E6B') { col.set('#a8967a').offsetHSL(0, 0, (j - 0.5) * 0.08); brick = true; }
```

## Lines ready for `SEEN` in `src/buildings/colours.js`
`at` is metres east and north, as in that file. The colours are for a wall in sun, a little lighter than the pixels because the photos are partly shaded (a).

| House | Line | Also needed |
|---|---|---|
| Malmgården | `{ at: [-946, -1818], style: 2, wall: '#b3a596', brick: 1, roof: '#98655b', tiles: 1 }` | corner towers, see below |
| Bäckebron | `{ at: [-906, -1756], style: 2, wall: '#a89f8a', brick: 1, roof: '#956264' }` | cut corner, dormers |
| House of 1985, west part | `{ at: [-843, -1825], style: 3, wall: '#a08f74', brick: 1, roof: '#7a4038' }` | rounded, glazed bays |
| House of 1985, east part | `{ at: [-798, -1791], style: 3, wall: '#a08f74', brick: 1, roof: '#7a4038' }` | 28.9 m high, so a glass office today: `style` prevents that |
| Natural history museum | `{ at: [-1035, -1921], style: 2, wall: '#9a6248', brick: 1, roof: '#b5633a', tiles: 1 }` | tower |
| Psychology institute | `{ at: [-758, -1924], style: 3, wall: '#8a5340', brick: 1 }` | four to five floors, now six |

**Tried together in a private copy of e3dbc7c** (build passes, seen from -845,1885 and -895,1895): every point lies inside its house, and Malmgården comes out right in colour and roof.
What they do not solve: the house of 1985 keeps a flat top, so its roof colour does not show; the psychology institute stands on a bare grey foot two floors high, because the ground slopes there.

## House by house
**Malmgården**, 1913, from -845,1885 facing yaw 304. Six floors and an attic, on a gently curved front.
- *Real*: pale brown brick, `#c6b8ab` facing the open sky, `#978a87` in shade. Steep roof of red tiles `#98655b`. **Pointed copper caps, pale green `#9daaa1`, on octagonal
  corner bays**, a stepped gable between two of them. Ground floor with round stone arches, red doors and shops. White windows with small panes, in pairs and threes. Black iron balconies.
- *Game*: plain dark red brick, flat top line, no towers. The map colour `#85552E` causes the dark red.

**Bäckebron**, 1924, on the corner of Linnégatan (-906,1756). Six floors, yellow brick, red sheet roof with a row of dormers and chimneys, corner cut off with a crown on top.
Narrow front gardens with clipped small trees. *Game*: pink plaster.

**Slottsskogsledet's rounded house**, 1985 (-843,1825 and -798,1791), from -895,1895 facing yaw 38. Nine floors and an attic. The front is one long inward curve; at both ends and between the
parts stand **dark glazed bays from top to bottom**. Two ground floors in smooth pinkish stone. Dark red sheet roof in a mansard. *Game*: pink plaster, separate windows, no bays.

**Naturhistoriska museet**, 1916 to 1923 (-1035,1921). Red-brown brick on a foot of rough granite, pitched tile roofs round a closed court.
**Its mark is the middle tower: green copper onion domes one above the other, a lantern, and a tall thin spire with a gilded top.** A second, low five-sided tower has a copper dome.
A flat-roofed brick wing of 1977 (`#af886e`, sun) stands to the south. Around it an oak wood with boulders. *Game*: a palace with pale stone frames and a small box on the roof, no tower.

**Annedalskyrkan**, 1908 to 1910 (-761,2236). Brown brick on grey granite with pale bands, near black against the sky. **A row of steep gables along the side**, a round
apse, and a tall square tower that ends in a dark, rounded copper cap with clocks and a small lantern. *Game*: red brick, a green pointed spire, a plain long wall.

**Plikt- och prövningsverket**, 1995 (-777,2025), from -838,2015 facing yaw 100. **Four floors**, smooth cream slabs about 1 m wide with thin joints `#b3aaa1`, rounded corners, a continuous band of windows on top,
a curved entrance set back under it. *Game*: six floors of dark glass bands and red-brown brick.

**Psykologiska institutionen**, 1995 (-758,1924). Four to five floors of red brick, dark arched windows on top, a stair behind glass. *Game*: yellow brick, six floors.

**Änggårdsplatsen's row houses**, 1915 to 1922 (about -745 to -860, 2440 to 2496). One floor and an attic under a **mansard of tiles, orange in sun, brown-red `#834632` on the steep lower part**;
pale yellow plaster, white windows with small panes, a stout brick chimney per pair of houses, skylights, a low wall and front gardens.
*Game* (-800,2560 from 45 m up facing north): on 43847963 one long house in **dark red boards with white corners** under a plain ridged roof of orange tiles with skylights (flat and grey before), a hedge and a few shrubs along the wall, no chimneys, no mansard, no front gardens (T52).

**Café at the pond** (-902,2040). One floor, slightly curved. Lying boards, **pale turquoise-green `#557f88`**, flat roof, a band of windows right under it, a veranda to the pond. In front a
minigolf course: bright green felt, dark red-grey boulders. *Game*: a dark house with a grey pitched metal roof.

**Kiosk at the tram stop** (-851,1962). Yellow-orange boards `#906e47`, a dark blue band, a wide corrugated roof that turns up at the edges, roller shutters with graffiti.

## The square and the park
- **Linnéplatsen**: an oval of grass in the middle with pale grey-green masts and traffic lights; the second roundabout is paved with setts. A row of trees before Malmgården.
- **Entrance to Slottsskogen**: a straight asphalt road, **8 to 10 m wide** (a, from people on it), grey `#999aa7`, with a pale edge of kerb or setts. **Large trees close on both
  sides, some of them dark red beeches**, big round planters, globe lamps. *Game* from -938,1935 facing yaw 30 (again on 43847963): a plain asphalt road, about half as wide (a), without kerb, planters or beeches; single trees stand well back on lawn, two of them spruces.
- **Park lamps**: a white ball on a thin dark green mast.
- **The slope below the museum**: old oaks, trunks up to 1 m, crowns closed; under them bare earth and leaf litter, little grass.
- **Karlsrodammen**, the pond (-895,2130 facing yaw 8): still, brown-olive, `#898677` where it mirrors a pale sky and bushes; reeds, willows and shrubs hang over the edge; a wooden jetty.
  *Game*: grey-blue, a bare edge, nearly white from the air.
- **Small things**: red-brown stained picnic tables, white wire litter bins, information boards, e-scooters at the gate; street signs in blue enamel with white letters on a pale grey post.

## The hedge labyrinth (T46)
By Museivägen, about x -1115, z 2070. From the city's aerial photos of 2023 and 2025 at full sharpness (`orto_2023`, `orto_2025`), and labyrinthlocator.org:
- About 26 m across, a mosaic of 2000 by Lisa Larsdotter in the middle, always open.
- Seven round lanes, about 0.7 m wide, trodden ground, 2.4, 4.1, 5.4, 7.0, 8.4, 9.9 and 11.4 m from the middle. OpenStreetMap has them and the openings between them as footways.
- Between them clipped evergreen hedges 0.7 to 1 m wide. How high, no source says: the shadow gives about 1.7 m.
- Ways in from the north-east, north-west and east. A second hedge goes round the west and south sides, and a gravel path between the two.
- Not in the game yet: the dead ends inside the lanes, the mosaic, and the way in to it through the innermost hedge (not on the map).

## The animal park (T46, 24 December 2026)

Fences: the city's survey (Baskarta, "Staket"): 2.5 km round the pens on the ridge, 0.5 km round the children's zoo. In the south 0.2 km of wall ("Mur")
closes the pens; that a fence stands on it is assumed. Animals: points and boards in
OpenStreetMap, and the list of species on the city's page about the park. World x, z of each:

| Animal | Where | Animal | Where |
|---|---|---|---|
| Fallow deer | -1659, 2210 | Gute sheep | -1552, 2357 |
| Red deer (board) | -1686, 2204 | Harbour seals, Säldammen | -1470, 2580 |
| Elk | -1603, 2418 | Humboldt penguins | -1787, 2487 |
| Linderöd pigs | -1613, 2366 | Swedish yellow ducks | -1776, 2493 |
| Helsinge sheep, hens | -1611, 2348 | Öland geese (board) | -1643, 2535 |

Gotland ponies are ridden at the children's zoo, in the ring at -1395, 2492. **Not known:** how many there are of each, the height of the fences (2 m
is a guess, the wooden rails 1.1 m too), what the fences and walls round the penguins look like (the survey has lines there, not used yet), and where the reindeer, goats, rabbits and peafowl on the city's list live: they are not in the game.
