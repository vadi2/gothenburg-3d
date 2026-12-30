# Courtyards of the inner city

How the ground between the houses of Haga, Linnéstaden, Vasastaden, Majorna, Masthugget, Stampen and Lunden, and in the closed blocks of Hisingen, Olskroken, Redbergslid and Gamlestaden, is made (T42; the latter T28, `pipeline/inner_yards.py`, `src/yards/courts.js`, `src/yards/court-plants.js`).

**From data**
- What is a yard: ground from which at least three quarters of all directions end at a house wall before a street (outlines of the houses and the
  streets of the map). Yards the map knows (gardens, playgrounds, squares) stay as mapped.
- Lawn, gravel or paved: the city's aerial photo of 2025, taken before the leaves came out. Green is lawn. Grey in the sun stays paved. The rest is gravel, but where the game already draws grass that grass stays unless the photo clearly shows gravel.

- Outside the yards the game knows paved ground only every 32 m. Between a paved point and one of grass it draws ragged blots of grass on the slabs; `pipeline/inner_paving.py`
  therefore paves the points in between where the photo shows hardly any green or brown (1195, in the script's box `SOUTH`, which takes in Lindholmen, without Team B's districts); the rest stay ragged. Where the photo shows grass on ground that would be drawn as paving, a strip of grass
  lies there (439 strips, 6.2 ha: the oval yard on Kungshöjd, the verge by the opera, lawns at Lindholmen). Where it shows wide grey ground that would be
  drawn as grass, or as gravel with weeds (what the game invents on paved land far from houses), asphalt does (169 pieces, 62 ha: Frihamnen's piers, the bus yard at Gullbergsvass,
  the field and the car parks on Heden, Ullevi's forecourt). It closes over the rows of cars and up to the kerb, the wall and the water, but not over
  anything green of more than 120 m². In the shade of a house asphalt is told from grass by its blue: only the sky lights it (`COLD`); where it is darker still, nothing is laid. Not over the cuttings where highways and railways go underground, and not in Team B's districts. The strips add no trees of their own: those stand
  where the photo shows crowns. The hedges, shrubs and sheds the game invents round houses everywhere may stand on them (60 rows of plants do).

- Walls, fences and hedges stand where the city has surveyed them (`INNER` in `pipeline/plot_edges.py`; Baskarta), walls as high as the scanned ground says. A "wall" that stands up less than 0.1 m, between
  sides whose ground differs less than 0.5 m, is an edge in the paving and is left out; those of 0.1 to 0.3 m keep their height. Where the game's path lies over a wall that runs along it, the wall stands beside the path.
  The survey does not tell what a fence is made of or how high it is: that is invented. By a villa
  (15 m) and in allotments each garden has its own kind, away from homes (works, offices, schools) it is steel mesh, everywhere else a black iron railing. Loose pieces under 5 m (steel: 10 m) are left out. Hedges and shrubs the game
  invents along paths and bays still stand beside them where there is room.
  Left out: lines more than 25 m from a home, and what the game already draws from another source (bridges, highways, quays, cemeteries, preschools, pitches).
  Where the survey shows a yard closed all round, it can't be entered by bike: a dozen small ones, the largest 460 m² at (-943, 1533).
  Where a wall or a railing ends on another one they meet (`meeting()` there, 29 December); before, each stopped 0.8 m short. The short wall by itself at (-1546, 1258) was one of those: it runs from the corner of the wall beside it.

- Building sites and cleared land (`pipeline/building_sites.py`): the map knows where they are, and the game laid them with slabs. 76 areas, 62 ha, in the whole city
  but Team B's districts, have what the photo shows: grey crushed stone (30 ha: Packhusplatsen, Skeppsbron, Frihamnen), reddish stone (27 ha: Gullbergsvass) or grass (5 ha), and new asphalt at (-2227, -539). Steep ground keeps its rock and turf.
  Scrub looks straw-coloured in the photo, before the leaves came out, and is grass here. The containers, huts and heaps on them are invented, as before.

- Hisingen, Olskroken, Redbergslid and Gamlestaden (`NORTH`): 86 yards, 9.4 ha, whose rim is walls of blocks of flats or offices for at least three quarters
  (`ROUND`, `BLOCKS`), with no gap wider than 30 m (`OPENING`). Between open rows of flats, villas, schools, halls and works nothing is laid: there the photo's
  lawns end in ragged edges beside lawns the game already has. The dark ends of the yards are paved or gravel: brightened, the photo is
  blue-grey there, while lawn in the same shade is still green.

- Wide grey ground is also laid on Hisingen north of y = 1600 and west of x = -3190, out to the edge of the map (`MORE`; 78 pieces, 12.5 ha). Beyond the edge the game has no real streets, so nothing is
  laid there but the quay under Älvsborgsbron. The grey gravel over the tram tunnel at Eriksberg is left out too (`BARE`). Industrial land is left alone: terrain.js draws it as worn asphalt already.
- Masthuggskajen from the terminal in Majorna to Stenabron: asphalt from the edge of the quay to Emigrantvägen, as in the photo (`QUAY`, one outline drawn by hand, 5.5 ha).
  Its surveyed fences are of steel (`TERMINAL` in `pipeline/plot_edges.py`), which is a guess from their thin line in the photo.

**Assumed**
- Building sites east of x = 3900 are left to who added them (`EDGE` in `pipeline/building_sites.py`).
- Dark shrubs in the shade are as blue as asphalt there and count as that: a bed of about 140 m² at (-2428, -1323) is drawn as asphalt, and perhaps
  some rough ground below Karlatornet (-1655, -360). Such a slope at Eriksberg is left out by hand (`SLOPE`).
- On the quay west of Masthugget (-2868, 1154) the photo shows some fifty containers and trailers in rows. The game puts rows of containers there: how many and where is invented. The surveyed fences there are left out, as the game would make garden fences of them.
- Asphalt that is left on a building site looks like grey stone in the photo and is drawn as that. A patch of one stone under 2000 m² takes the colour of the stone round it.
- Grey gravel and asphalt look the same in the photo. The field on Heden may be gravel in part.
- About a tenth of the yards' ground is too dark in the JPEG photo for `inner_yards.py` to tell. In the inner city `pipeline/shaded_yards.py`, to be run after it, reads that ground from the PNG: under the
  sky's light alone grey ground turns blue, by (green - blue) / brightness, and gravel does not. Checked against ground the map knows: 18 of 19 dark car parks between houses pass as hard, and so would five of some 45 dark lawns.
  It changed 115 of 1059 yards: 2.93 ha of asphalt that was gravel or setts, 0.04 ha of lawn. Slabs are as grey as asphalt and are drawn as that too, which is assumed; small beds and play things inside are lost.
- What is too dark even for that, or lies outside the inner city: gravel, unless the game already draws grass, which stays, or it lies on a hillside, which keeps its grass and rock.
- In Team B's districts the yards laid before the split stay exactly as they were; nothing new is laid.
- At Linnéplatsen the ground round the kiosk and in front of the houses of 1985 is paving in the photos [linne-tram-report]; setts like those of the square, and the line where it ends at the streets, are a guess.
- Setts or gravel: the photo cannot tell. About a third of the level pieces have setts.
- Everything that stands or grows there (sheds for bins, bicycle stands, frames for beating carpets, benches, tables, lilacs, strips of shrubs along
  the walls) is a typical yard, not that very yard.

**Left out**
- Heden, Ullevi and the blocks inside the moat (yards of offices, mostly paved), Chalmers and Guldheden (T35).

**Still missing:** cellar stairs; what stands on the hard ground (kiosks, posts, markings).

## Yards read by hand (T42, 26 December 2026)
**Shade is readable.** The city's photo service gives PNG at 8 cm a pixel (`layers=orto_2025&format=image/png`); divide it by its own blurred brightness where that is low, and walls, beds and cars show in yards
that look black. In JPEG copies the shade is only noise. The hue is still off: read shapes there, not colours.

| Yard (x, z) | Real | How it is made |
|---|---|---|
| Bastionsplatsen (322, 320), at Stora Nygatan | Two low walls, 11.9 x 0.5 m and 11.8 x 0.4 m, 0.2 to 0.7 m high (the city's survey); a low hedge behind the western one | `traced-fences.js`; 0.5 m high all along; that they are for sitting is assumed |
| (499, 926), Vasastaden | Two lawns with grey slabs round them; a long low planting on the second | `front_lawns.py`; a clipped hedge for the planting |
| (-487, 1064), Haga | A ball court, pale green, inside a fence | `pitches.py`: artificial turf; the lines and goals are the game's |
| (29, 1285), Annedal | A garden 4 m down between walls with three places of slabs, a paved way above it with planted beds | `front_lawns.py`; what grows in the beds is invented |
| (-770, 1660), Linnéstaden | A lawn of some 260 m² in the deep shade of the houses, a clipped hedge zigzagging along its south side | `front_lawns.py`, `traced-fences.js`; the hedge's height is a guess |
| (889, 893), off Avenyn | A long wall; smooth asphalt above it, a lawn and old paving below | `asphalt_yards.py`, `front_lawns.py`, `traced-fences.js`; the wall's height over the asphalt is a guess |

## Open ground read by hand (T42, 29 December 2026)
Car parks, gravel and cleared fields where neither the map nor `inner_yards.py` was right: outlines in `pipeline/seen_ground.py`, rows of cars in `traced_bays.py`, both off the photo of 2025. Things to know:
- Fine grey stone and worn asphalt look the same on the photo. Under rows of parked cars (155, -595) asphalt is assumed, and so are painted bays there: the photo shows low bars between the rows, no lines.
- The pear-shaped "pond" by Nordostpassagen (-1145, 1543) lies empty on the photo, half of it full of sand. It may hold shallow water in summer; the game has it dry.
- `terrain-yards.js` scatters containers over industrial land and building sites by chance; its list `EMPTY` holds places where the photo shows none.
- A path through a yard of asphalt gets slabs or a grassy edge unless it is in `BLACK` in `seen_streets.py` ("s": 8 in `roads.json`): then the yard is all there is.

## Yards read off the photo, 29 December

Ground: `pipeline/seen_ground.py`; trees: `pipeline/yard_trees.py`; rubber and toys: `src/yards/seen-yards.js`. Where things are is seen on the city's aerial photo of 2025, to about a metre. Which toy it is, the sort of each tree and all heights are guesses.

- **The oval court on Kvarnberget** (-443, 331): a pale strip of slabs along the house, a walk of reddish gravel, a lawn with large trees round a knoll 5 m high (laser scan), two round places with dark ground, a play yard of sand. The south lay in the shadow of the house: that it is asphalt is a guess. Its walls and fences are the city's survey (`OVAL_EDGES`); that the fences are of iron is a guess.
- **Schoolyard on Bangatan** (-1640, 1411): only the row of trees in the south; the ground and the toys are `src/yards/masthugget-play.js` (T39).
- **Yard behind the long house at Nordostpassagen** (-1222, 1700): gravel, 5 to 11 m wide, level at 39.5 m over the sea, with the rock standing about 10 m high behind it (laser scan). The scan's grid lets the rock begin 2 m too early; `FLAT` in `pipeline/level_streets.py` puts its foot where the photo has it. The game had the hill come down to the wall of the house.
- **The strip on the edge of Heden** (556, 600): reddish gravel with birches and benches between two pale paths. The game had asphalt.
- **Beds before the red brick house in Annedal** (-443, 1370): shrubs on brown earth between the house and the drive. Those farther south (-447, 1388) lay in shadow: that they are planted is a guess, their outline is the city's survey.
- **South of the car park by Valhalla** (1390, 576): asphalt and a small lawn, up to the football ground.
- **The blue playground by Lilla Bommen** (40, -575): asphalt between low walls, beds, a game of five squares painted in white, everything else blue. The game had a lawn. Half of it lies in the shadow of the white house on the photo: the toys there are the least certain, and that the long blue band in the east lies flat, like paint, is a guess.
