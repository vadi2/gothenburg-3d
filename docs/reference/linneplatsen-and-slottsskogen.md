# Linnéplatsen, the entrance to Slottsskogen, and Annedal's edge

Read off the city museum's report of April 2024 [linneplatsen], one photo from the park [slottsskogspromenaden], and the city's report for the new tramway, November 2025 [linne-tram-report], with larger photos of a clear day in early spring (see [photos.md](photos.md)). **Seen** unless
marked; (a) = assumed. Hex values are photo pixels, windows left out. Compared in Standard on b147e21 and e3dbc7c at 14:00; Cinematic still to be done.

**Since #557** the 150 houses are yellow-brown brick and Malmgården has pointed caps (looked at on 09b77e8), which were a mistake on this page: see Malmgården below. The first section is kept for the facts.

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
| Bäckebron | `{ at: [-906, -1756], style: 2, wall: '#a89f8a', brick: 1, roof: '#956264' }` | cut corner, dormers |
| Natural history museum | `{ at: [-1035, -1921], style: 2, wall: '#9a6248', brick: 1, roof: '#b5633a', tiles: 1 }` | tower |

**Tried together in a private copy of e3dbc7c** (build passes, seen from -845,1885 and -895,1895): every point lies inside its house. (Malmgården's colour and towers in that try were wrong, see the table and below.)
What they do not solve: the house of 1985 keeps a flat top, so its roof colour does not show.

**Built as models since 25 December** (T47): Malmgården and the kiosk in `src/features/landmarks/linneplatsen.js`, the house of 1985 in `linneplatsen-1985.js`; their lines are gone from `SEEN`.
Guesses in them: the exact distances between windows, both houses' yards, Malmgården's side up the hill, the lower floors along Övre Husargatan. The *Game* lines below for these three describe the time before.

## House by house
**Malmgården**, 1913, from -845,1885 facing yaw 304. Six floors and an attic, on a gently curved front. **Corrected on 25 December** after the larger photos in [linne-tram-report], pages 31, 32, 37 and 42:
this page used to say pale brown brick and two pointed caps on corner bays, and the game was built from that.
- *Real*: **dark red-brown brick**, `#51433d` in shade, `#78625c` where the open sky lights it, on a granite foot. Steep roof of dark red tiles `#573f3d` in shade, with small dormers.
  **One square brick tower**, a little right of the middle of the front seen from the square: it stands out from the wall, rises about two floors above the eaves and carries an eight-sided top with a ring of dark windows and a low pyramid of green copper `#7b8b8b`.
  At the north end of the front **slim bays** with the same window ring and a small copper pyramid, lower than the roof ridge; at the south end a bay with a dark glazed top, without copper.
  Darker red bands of brick at the fourth and fifth floor. Ground floor with round arches in the same brick, red doors, shops. Small white windows in pairs and threes, some with round tops, no surrounds. Black iron balconies on the bays.
- *In sun* ([linneplatsen], page 30, seen from Rosengatan's corner): pinkish grey brick `#e3d9d1`, `#696368` in shade, tiles `#9d695f`; the ground floor of rough pale stone up to the arches; between the two slim bays towards Linnégatan **four balconies with parapets of pale stone**; dark red brick under the bays. Architect Hj Zetterström. *Game*: these colours, the parapets and the red brick since 26 December; the rough stone is still missing.
- *Game* (0bc3686a, from -862,1868): pale beige brick with bands, pale stone ground floor and white corner stones, **two tall pointed hoods** like a castle's.

**Bäckebron**, 1924, on the corner of Linnégatan (-906,1756). Six floors, yellow brick, red sheet roof with a row of dormers and chimneys, corner cut off with a crown on top. In sun the wall is warm yellow, `#c7b285` to `#e5d1aa`; the `#a89f8a` in the table above is too grey ([seen since](annedal-crossing.md#linnéplatsen-again-t47s-repairs-on-48eefa65)).
Narrow front gardens with clipped small trees. Architect M Erichs; plaster on the yard's side, windows of six panes ([linneplatsen], page 30, with a photo of both fronts in sun, wall `#dfc897`, roof `#c56b70`).
Along Linnégatan **two shallow bays** from the second to the fifth floor, on them the wide balconies of the top floor; beside the corner a column of small balconies on the three upper floors; tall shop windows and a door of varnished wood on the ground floor.
*Game*: built as a model since 26 December (T47), `src/features/landmarks/backebron.js`.
**The two houses of 1904** (-745,1716 and -774,1753) by J Andersson, same report, page 31, with two photos: described in [Annedal](annedal.md). *Game*: built as a model since 26 December (T47), `src/features/landmarks/slottsskogsledet.js`.

**Slottsskogsledet's rounded house**, 1985 (-843,1825 and -798,1791), from -895,1895 facing yaw 38. Nine floors and an attic. The front is one long inward curve; at both ends and between the
parts stand **dark glazed bays from top to bottom**. Two ground floors in smooth pinkish stone. Dark red sheet roof in a mansard. 
In more detail from [linne-tram-report], pages 31 and 39: yellow brick `#bfa173` in low sun, `#eac794` in full sun. The bays are five-sided, about 5 m wide (a), black frames round clear glass, a black band at each floor; they go through the roof and end in a dark red sheet hood.
Between bays the windows stand in upright strips of three: two windows with a grey-green panel under each and in the middle a glazed door with a black rail. Roof `#76433f` to `#a1686f` in sun, very steep, one floor high, rows of windows let into it, thin red antenna frames on top.
At street level two floors in pale smooth stone `#a49c89` with a long row of cafés, dark awnings, wine barrels as tables.
*Game* (0bc3686a, from -888,1872 and -868,1905): yellow-brown brick now, but plain rows of single windows with white frames, no bays, a level roof edge without the red storey, a grey foot half a floor high.

**Naturhistoriska museet**, 1916 to 1923 (-1035,1921). Red-brown brick on a foot of rough granite, pitched tile roofs round a closed court.
**Its mark is the middle tower: green copper onion domes one above the other, a lantern, and a tall thin spire with a gilded top.** A second, low eight-sided tower (five sides stand free) has a copper dome.
A flat-roofed brick wing of 1977 (`#af886e`, sun) stands to the south. Around it an oak wood with boulders. *Game* (T23, December): modelled after these photos in `src/features/landmarks/natural-history.js`, with both towers, the gallery, the wing of 1977, the whale's tail over the entrance and the boulder.
From Konstepidemins väg (-806,1862 facing yaw 256) the real tower and its spire stand clear above the oaks, in the middle of every view from the square ([linne-tram-report], pages 33 and 42). In the game the domes and the spire now stand clear above the trees there too.
The dome alone is about as wide as the brick tower under it; dome, lantern and spire together about 20 m (a, from the photo).

**Annedalskyrkan**, 1908 to 1910 (-761,2236). Brown brick on grey granite with pale bands, near black against the sky. **A row of steep gables along the side**, a round
apse, and a tall square tower that ends in a dark, rounded copper cap with clocks and a small lantern. *Game*: rebuilt after its measured roofs, see [annedalskyrkan.md](annedalskyrkan.md).

**Plikt- och prövningsverket**, 1995 (-777,2025), from -838,2015 facing yaw 100. **Four floors**, smooth cream slabs about 1 m wide with thin joints `#b3aaa1`, rounded corners, a continuous band of windows on top,
a curved entrance set back under it. *Game* (T47, December): modelled in `src/features/landmarks/linneplatsen-offices.js` after the report's page 41 and the aerial photo: recess and bulging glass over the entrance, terrace in the west, glass vault and planted low roof. The side towards the hill is a guess; no sign, no flags.

**Psykologiska institutionen**, 1995 (-758,1924). Four to five floors of red brick, two wings with low gables round a glazed court [psykologen], darker courses every 0.6 m, white frames and sills, solar panels on both wings (aerial photo of 2025).
In the court south of it three open shelters under solar panels. *Game* (T47, December): modelled in the same file, with the paved ground in front and in the court. How many windows the long sides have is a guess.

**Änggårdsplatsen's row houses**, 1915 to 1922 (about -745 to -860, 2440 to 2496). One floor and an attic under a **mansard of tiles, orange in sun, brown-red `#834632` on the steep lower part**;
pale yellow plaster, white windows with small panes, a stout brick chimney per pair of houses, skylights, a low wall and front gardens.
*Game* (-800,2560 from 45 m up facing north): on 43847963 one long house in **dark red boards with white corners** under a plain ridged roof of orange tiles with skylights (flat and grey before), a hedge and a few shrubs along the wall, no chimneys, no mansard, no front gardens (T52).

**Café at the pond** (-902,2040). One floor, slightly curved. Lying boards, **pale turquoise-green `#557f88`**, flat roof, a band of windows right under it, a veranda to the pond. In front a
minigolf course: bright green felt, dark red-grey boulders. *Game*: a dark house with a grey pitched metal roof.

**Station building of the old railway to Särö, now a kiosk** (-851,1962), 1961 (w). One floor on a high dark foot, wedge-shaped plan between bus lane and tracks (w). Walls of smooth sheet in **strong orange-yellow**, above them a **deep blue band**,
over it all a wide flat roof of corrugated sheet that stands out 2 to 3 m all round (a) on thin black posts, its edges a little turned up. Grey roller shutters, short steel stairs to the doors. Colours read earlier off a shaded photo: `#906e47`.
*Game* (0bc3686a, from -835,1985): a box of upright brown boards with tall shop windows all along both visible sides, no blue band, no roof edge at all.

## The square and the park
- **What the square looks like as a whole** ([linne-tram-report], pages 33, 37 and 42): masts everywhere, a dozen tapering pale grey ones with a web of thin wires between them; hanging white bell-shaped lamps, one or two to a post; large trees only at the edges.
  Footways of concrete slabs, about 35 by 35 cm (a), worn to brown-grey, with single strips of setts between footway and road; traffic islands of setts with a granite kerb; black posts with an orange top. *Game*: white setts under the shelters, round-crowned small trees all over the middle.
- **Linnéplatsen**: an oval of grass in the middle with pale grey-green masts and traffic lights; the second roundabout is paved with setts. **The roundabout at (-811,1889) is paved all over in the aerial photos of 2021 and 2025, without grass**: [from above](linne-haga-majorna-from-above.md). A row of trees before Malmgården.
- **Entrance to Slottsskogen**: a straight asphalt road, **5 to 6 m wide** (measured in the aerial photos; from people on it this page guessed 8 to 10), grey `#999aa7`, pale further in ([from above](busy-places-from-above.md)), with a pale edge of kerb or setts. **Large trees close on both
  sides, some of them dark red beeches**, big round planters, globe lamps. *Game* from -938,1935 facing yaw 30 (again on 43847963): a plain asphalt road without kerb, planters or beeches; single trees stand well back on lawn, two of them spruces.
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
