# Chalmers, Näckrosen, Landala and Guldheden

The hills south of the centre, read off the city museum's book [chalmers] (see [photos.md](photos.md)). **Seen** = in a photo; **written** = in the book's text;
**assumed** is marked. Hex values are photo pixels. Compared in Standard on b147e21 at 14:00; Chalmersplatsen, Kopparbunken and Doktor Forselius backe also in Cinematic, with the same faults. **Since #557** the campus is brick with green edges and Kopparbunken a closed green hall (looked at on 09b77e8).

## Every tall house of flats has an office's glass wall
`classify()` in `src/buildings/classify.js` says `if (h > 27 ...) return MODERN` before it looks at the kind of house. So **all 132 homes over 27 m** (counted in `buildings.json`: classes
`apartments`, `residential`, `dormitory`) get the wall of a glass office: dark panes from side to side, speckled from afar. Seen in the game on Doktor Forselius backe, in
Landala's slabs and on Guldheden's point houses. The photos show plain walls in one colour with separate windows and stacked balconies, however tall the house is: cream, yellow or red
brick, red sheet, grey panels. Suggested (assumed): test the kind of house first, and give homes over 27 m the `LAMELLA` wall; check that Karlatornet and other named towers stay as they are.
The same function sends `university` to `STONE` or `LAMELLA`, which is why the campus looks like homes (next section).

## The campus looks like blocks of flats
Seen from the air and from the ground: **red-brown brick, flat or low roofs, and green copper on nearly every old house.** The game gives the houses with
class `university` (guessed height, no colour) the look of 1950s homes: yellow brick or white plaster, six floors, a grey stone foot, small square windows, stacks of balconies.
A cheap way in (assumed): for class `university` inside x 440 to 860, z 1540 to 2350, dark red brick, a green copper edge, no balconies, and the heights below. The
library is the exception, in yellow brick.

| House | Centre x,z | Height now, m | Real (floors seen or written; metres assumed) |
|---|---|---|---|
| Administration, long wing at the tram stop | 441,1946 | 16.7 | **3** floors, about 11 |
| Assembly hall and student union (one outline) | 456,2042 | 16.1 | **3** floors, about 13; the hall is one tall glass box, about 12 |
| School of architecture | 578,2155 | 17.0 | **5** floors, about 18, fits |
| Library | 703,1867 | 13.6 | office wing **3** floors, about 10; the book tower behind it is higher and has no windows |
| Kopparbunken, high-voltage hall | 812,2195 | 14.0 | one room, 10 to 12 at the edge of the roof, about 14 at the top (a car beside it as the scale) |

(a) = matched by street and shape, not by number.

**The large blocks from above** (city's aerial photo of 2025, heights from its base map; `docs/reference/open-geodata.md`). The map draws each as one house; `pipeline/blocks/chalmers.py`
cuts them along the real roofs, and `PARTS` in `src/buildings/districts/chalmers.js` says what each part is:
- *Sven Hultins gata* (620,2245): the school of architecture under a **glass pyramid** 27 m wide (its height, 8 m, is a guess), a court between low houses with green copper roofs, a slab of about 20 m with
  solar panels, then towers of 12 to 17 m with low corridors of 4 to 7 m along them. Roofs dark grey.
- *The towing tank* (608,2139): about 255 m long and 14 m wide under a **white, rounded roof**; west of it a wide white hall, a row of small vaults, and offices under green and brown hipped roofs.
- *Mechanical engineering* (664,2039): workshops under **red-brown sheet**, four rows of **green copper** side by side, a dark slab of 19 m with solar panels to the east, another dark block as high to the north-west.
- *Electrical and computer engineering* (732,2162): a square of 17 m round a court, with a **long house with rounded ends lying across it**, a little higher; a dark laboratory to the south.
- *Not in the game yet*: solar panels, skylights, the glass on the laboratory's roof, the rounding of the small vaults (flat here).
The heights are the roofs' level on the base map above the city's laser-scanned ground, which the game stands on too.

## House by house
**Chalmersplatsen**, from 350,1968 facing east:
- *Wing on the left*: brick `#603d35` in shade. Windows upright, about 1.2 m wide, **in close, even rows of 14**, white frames with a white panel on top; **small grey awnings
  that tilt out**, half of them down. Copper edge `#5b6f6e`, turned down about 1 m over the wall. No balconies.
- *Gate in the middle*: a low passage under a hanging room clad in near-black slate; big letters on it (leave the name out). Copper roof.
- *Hall on the right*: a **frame of pale concrete `#9fa1a3` round one glass wall** of ten upright panes, mirrored sky in it, dark entrance under it. Closed brick wall beside it.
- *Ground*: pinkish setts or bricks `#868390` to the left, grey-blue slabs `#8e9cb3` in front of the hall, white stone cubes in a row, a flagpole, black lamp masts with two or three spotlights,
  six bikes at simple hoops, lawn with a long low bench of rough granite blocks and a wooden seat.
- *Game* then: yellow brick with red balconies, white plaster beside it, a shop front, six floors. On 1e02b8447, Standard: the wing in dark brick with close rows of white windows, green copper gate; the hall has its pale frame round dark upright panes, partly behind a tree from here.

**Student union**, from the square with the white frame, about 480,2005 facing southwest (first noted as 515,2030; the gable of 1952 can only stand to the left from here): brick `#684232` with **pale stone squares set in at every corner of the frames**; two large openings with
red curtains behind, a glass balcony. To the left the steep gable of the first union house of 1952: orange-red brick `#7c4832`, a lopsided roof of **dark grey glazed tiles `#7e808a`** nearly down
to the ground floor. Ground: large pale slabs `#c3bab0` with bands and rings of small setts, bare trees standing in the paving. The game has a lawn with a grove here.

**School of architecture**, from 505,2128 facing east: square plan, brown-red brick `#674f43` shade, `#8c705d` lit. Three rows of square windows close together, **a thin
row of windows right under a flat copper edge**, ground floor recessed behind upright green slats. Lawn stepped in curved low stone edges, a row of small trees along the front.

**Kopparbunken**, from 852,2228 facing northwest. The best small landmark up here, and the outline is right in the data:
- A **closed hexagon wrapped in green copper**: strips about 0.5 m wide running upright, `#566c61` to `#5b7468`, single strips darker or browner than the next.
- **A thick rib up the middle of each side** (not at the corners: checked on the enlarged photo) stands about 1 m out from the wall and carries on over the roof to meet the others in the middle. The walls lean inwards.
- The roof is a low dome, paler `#c3d1d2` (sky in it), above a row of small dark vents. One brown-black door porch, no windows.
- *Game*: orange-red corrugated sheet with window bands, upright walls and a flat top.

**Library**, on Chalmers tvärgata: office wing in yellow brick `#5d5944` in shade (about `#8c8053` in even light, assumed) with climbing plants, white square frames nearly touching; beside it a white-framed reading room with
black upright boards, thin roof hanging out. Asphalt path with a low kerb on each side, large clipped bushes, a tall lamp with an upturned cone. **Written**: three parts, a one-floor glazed hall with the reading room, behind it a closed book tower
with a storey set back under a roof that falls inwards, and a plain wing of offices; an extension in the north came later. **Measured** from the photo (camera solved from the plan, 2 px off): hall 3.4 m, reading room 7.4 m, wing 7.6 m, brick of the tower 11 m, its roof about 15 m. Modelled in `src/features/landmarks/chalmers-library.js`; still missing: the climbing plants, the bushes and the kerbs.

**Chemistry houses along Gibraltargatan** (written): red brick with **square windows at every three metres**, stepping down towards the homes opposite; the terrace walls are copper.

**Hotel tower**, 1233,1970, from 1150,2000 at 28 m: roof edge 82.8 m above the sea, 39.5 m over the ground at its lowest corner by the laser scan, pale and dark bands (`#7f949e` and `#172d3f`), a **white short end** `#fdfdf7` with a column of green panels: so in the game since 25 December. **Measured:** the wing in the north is 24 m lower, a strip of 4 m
along Eklandagatan 34 m lower (`pipeline/blocks/johanneberg.py`); their walls, and that the northern end is like the southern one, are guesses. Missing: the dark closed top floor. The large painted faces across the front are a work of art: leave them out.

**Student homes at Olofshöjd**: about thirty three-floor houses round yards, 1968. Orange-red brick `#aa6b46` sun, `#bd8360` in raking light; **closed gables without a window**; white
windows in groups; bay windows in brown copper; a dark brown band `#3f3630` as roof edge; concrete ground floor where the land falls. Not compared with the game.

## Näckrosen
From the ground both houses are red brick, white and cream plaster in the game: [Inside Liseberg, Näckrosen](liseberg-inside.md).
From the air, early autumn (compare from 960,1120, 110 m up, facing south-southeast):

| House | Centre x,z | Real | Game |
|---|---|---|---|
| Music and drama school | 933,1186 | Several sloping planes of **pale metal**, like a folded sheet; yellow brick walls | One flat pale blue roof with a few boxes on yellow brick (1e02b8447). In the aerial photo of 2025 the pale blue-grey sheet is right, but it has raised strips in steps in the west and a long passage under glass in the east; the school is being extended ([building sites](building-sites-2026.md)) |
| Former court of appeal | 1025,1236 | Pale **green copper** roof round the court | Red tiles before; a pale green mansard on 5e39bdfd |
| University library | 1102,1312 | **Flat, nearly white roof** with a court or light well in the middle | Red pitched roof before; pale and flat-looking on 5e39bdfd |
| Humanities | 1086,1428 | Low, brown-grey flat roofs in steps towards the lawn | Right shape and flat; taller and more even |
| Languages tower | 1124,1504 | Yellow brick slab, **7** floors (written) | 22.7 m, fits |

**Trees**: seen from the air, crowns touch each other all round the library, the court house and the pond, so that only the big lawn is open. The game has single
trees on grass, and between the houses at 1000,1180 and 1180,1200 **bare paving** where the photo has dense planting.

## Landala Egnahem

About 90 houses on the hill between Chalmers and Doktor Fries torg (x 270 to 560, z 2180 to 2480), 1913 to 1922, planned by Albert Lilienberg after Carl Westman's drawings; a national heritage
area. From the "Kulturmiljöutredning" for Doktor Allards gata (WSP, pages 11, 14 to 16 and 21) and the air photos in it and in the city plan. `src/buildings/districts/landala.js` follows it:

- Boards with narrow battens (*enkel lockpanel*), **all dark brown**, foundations of rough grey stone, single pantiles in red to orange. Dark window surrounds, **white small-paned windows**, often in pairs high
  up in the gables; doors in green under carved porches of heavy timber, sheds in muted earth colours.
- Straight and broken gable roofs by turns, small dormers, one brick chimney on the ridge. Double houses lie under one ridge. Skjutbanegatan's row (1917, four families each) has broken roofs and stands higher.
- Around them pines and birches on bare rock, grey stone walls, dark picket fences and hedges close to narrow bending streets (9 m). Not in the game yet: porches, fences, pines, green doors.

## Landala
Written, not seen close up: slabs of 1969 to 1973 in red brick above and yellow brick towards the centre; south of Kapellplatsen **corridor houses of raw concrete with exposed stone and ribbed parts, open
balconies running the whole length** (329,1610 by place, assumed), and eleven slabs on a car-park deck against the rock, with yards free of cars. The heights are in the data (16 to 21 m). In the air photo the old blocks to the
west of Aschebergsgatan have orange and dark red roofs, as in the game.

## Guldheden
**Doctors' houses on Dr Linds gata**: four slabs of seven floors on a rock above the hospital, visible from far away. Centres -3,2814; 51,2827; -19,2877; 28,2915; the height 25.8 m is right.

| | Photo | Game (from 30,3010, 70 m up, facing north) |
|---|---|---|
| Walls | **All four alike**: red sheet `#af4832`; in the gable an upright strip of white bands and dark windows in the middle, a third of its width | One red, two yellow, one white |
| Long sides | A grid of raw concrete balconies, every bay, all floors | Red balconies on some |
| Roof | **One flat dark plane** `#4a4c56`, thin edge, a small hatch or two | Pitched, with dormer-like boxes and gables |
| Foot | Pale concrete storey on the rock | Thin stone foot |
| Ground | Forest right up to the walls; bare rock **pink-grey** `#8c7963` on the slope to the south, in tongues between the trees | Lawn with single trees; rock blue-grey |

Next to them the point houses of Syster Estrids gata (217,2875 and the row) have low **orange tile roofs** and walls either pale yellow or brick red, one colour a house. The game has the roofs right.

**The curved slabs on Doktor Forselius backe**, 827,3196 and 745,3236, five to eight floors, from 800,3130 facing southeast:
- Not glass: **panels of pale grey-beige `#bcb6b4`** with visible joints about every 3 m, one or two darker; ground floor dark grey-green `#444641` with doorways and passages through the house.
- Balconies in stacks, **fronts of blue `#3f7887` or green `#77a15d` glass**, mixed floor by floor, white rails, white side walls. Green copper downpipes between the stacks.
- Windows single, white-framed, one large and one small beside each other. Paths of asphalt, tall birches and willows in the yard.
- *Game*: a mirror-glass office front bent in an arc, from the ground up, for the reason given at the top.

**Studio houses for the art school** on Syster Estrids gata: three floors, built into the foot of the rock under the water tower. Dark grey plaster `#6e7172` over brown-pink `#64534a`, dark red sheet `#5b3c3b` under a band of windows,
a glazed skylight raised in the lopsided roof, grey-green garage doors. Measured in the photo: the closed floor is about 3.2 m high, the red band 3.5 m with windows of 1.95 m, the roof jumps up 3 m some 5.6 m in from the street.
Towards the rock (written, not seen): terraced homes on two floors with simple timber fronts and gardens. The model is `src/features/landmarks/estrid-studios.js`; the step in the long southern row is a guess.

**Block by block** (written, city museum's conservation programme, volume 2 part 1, PDF pages 175 to 183, https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_2_del_1.pdf; built 1949 to 1953).
The table in `src/buildings/districts/guldheden.js` follows it:
- *Doktor Fries torg*: two parallel rows of **three** floors, shops and loggias at the ground, rendered above with recessed balconies in pairs, low sheet roofs without eaves. The square lies a little
  lower than the shops and is laid in **stone slabs in a chequered pattern**, with a pool on its east side (the sculpture in it is a work of art: leave it out).
  Measured in the city's aerial photo of 2025, from the eastern corner of the northern row (321.4, 2554.5), u along the row, v across the square: slabs of 0.71 m, dark and pale in turn, set along the houses,
  u 0.6 to 64.5 and v 5.1 to 19.3; plain paler slabs from there to both rows of shops. The basin, u 7 to 16.6 and v 6.1 to 17.2, has dark stones of about 0.3 m round it, level with the slabs, a cream floor and no plants.
  No flower tubs in 2025: those on the old photo are gone. Two pale bars of 1.3 by 3.5 m at u 29 are probably ramps to the walks before the shops. Not built: here the walks are not higher than the square.
  `src/features/doktor-fries-torg.js`, `pipeline/doktor_fries_basin.py`.
- *Doktor Belfrages gata*: one block 180 m long, slightly bent, seven floors, render with paler stretches; balconies of corrugated sheet. Six parts, each with its eaves a metre higher than the one north of it (95 to 100 m above the sea), and
  at the northern end of five of them a cream bay of 8 m that stands out 0.7 to 1.1 m and ends in a pointed gable (base map and photos of 2017 to 2025). The render is salmon, the tiles pale orange, the balconies grey. Cut so in `pipeline/blocks/guldheden.py`. The ground floor to the street is
  an open loggia with glazed doors of wood (written in the book on the city's housing). **Guess:** that the loggia has a pillar between every two windows; its pillars stand 0.35 m before the wall, since the game cannot hollow one out.
- *Syster Estrids gata, three white slabs* (205,2925): roofs of pale sheet in steps, higher over the middle; balconies in stacks to the south and west; the northern fronts open onto a terrace (photos of 2017 to 2025).
- *Guldhedsskolan's row of classrooms* (148,2267), S Frölén, 1960: six bays like teeth to the south-west, 7.3 m each, large windows under slopes of green copper; the roof brown felt without a pale edge (photos of 2021 to 2025, PDF page 171).
- *Guldhedens studiehem* (486,2834 and 482,2803), V Mattsson, 1954: yellow brick, two gabled parts under brown tiles, the southern one about a metre higher (its shadow), no balconies; a box under pale felt in its eastern slope and a porch under green copper to the street (photos of 2017 to 2025).
- *Row houses above Dalheimers gata* (187,1826; 191,1872; 170,1786): light red brick under pale blue sheet; to the west wide dormers over white balconies, small ones to the east (the northern house has one broad one there) (photos of 2017 to 2025).
- *Slabs at Dalheimers gata* (-169,1859; -141,1902; -99,1931): brick of a pale, creamy yellow, white balconies along the whole back; the first has two bay windows to the street (photos of 2019 and 2023).
- *Doktor Saléns gata*: seven point houses in **yellow brick** under low sheet-metal hipped roofs without eaves, and two rows of three to four floors, one with studio windows to the park.
  - The rows are the house bent round a yard (139,2339) and the four parts from (151,2399) to (178,2441). In the photo of 2019 their walls have the colour of the towers'. Both have orange tiles, red chimneys behind the ridge and balconies: white ones to the yard, cream ones to the street.
    The studios (160,2402) are three low rooms along the eastern foot of the row, two of them with skylights (photos of 2021 to 2025); their height is a guess.
- *Towers at Raketgatan*: chimneys round the lift house on the ridge, two on the pink and red ones, five on the white ones; the lift house is under red sheet, pale on (52,1768), tiled on (111,1817) and (139,1887). A terrace is cut into the northern slope of four of them (photo of 2025).
- *Guldhedsskolan's new hall* (-1,2206): dark blue-grey sheet, not tiles (photo of 2025).
- *Doktor Heymans gata*: point houses of eight to nine floors in two parts, coloured render, sheet roofs.
- *Syster Ainas gata, Doktor Liborius gata*: nine point houses of nine floors, two halves shifted sideways under low roofs that slope opposite ways; glass from top to bottom at the stairs.
- *Doktor Liborius gata*, the comb (632,2699) and the long angled row (604,2852): **three** floors of **red brick** under **hipped tile roofs**, five half-closed courts; eaves with visible rafters, a few small windows with
  decorative bars. In the photo (PDF page 183) dark balconies stand in the middle of the end walls, one a floor. The map draws the comb as one house and the ground falls 11 m along it: `pipeline/split_blocks.py` cuts it into
  the eleven rectangles it is made of. Each roof stands at a height of its own, stepping down the hill: seen in air photos in the two city documents below.
- *Doktor Bex gata* (396,2779): 200 m round five half-closed courts, three to five floors, hipped tile roofs; **the outer ends of the wings are higher and stand out as volumes of their own**, five floors against four in the photo
  (PDF page 179), pale balcony fronts, chimneys. In the game three floors and four. The brick is a grey, olive yellow (`#8f8368` to `#958a72` in an air photo), the tiles orange-red, with many small chimneys along the ridges.
- *Doktor Westrings gata 21, "Borgen"* (498,3257), 1952: a **closed hexagon of yellow brick**, 125 flats, four floors, salmon-red tiles on a ridge all the way round, a wooded rock and a playground inside. New outer
  brick in 2016 ([the housing company's paper](https://goteborg.se/wps/PA_Pabolagshandlingar/file?id=22570)). Round it, from the south fronts in the city's aerial photo of 2025: **red brick** on Syster Emmas gata (492,3153 under tiles;
  422,3245 under brown ones, with a pale sheet at each bend), the long row on the east side (603,3220) and the four short houses beside it.
- *Doktor Wengbergs gata* (344,3182 and three rows south of it): a horseshoe, red brick ends, a low roof of **pale grey-white sheet**, stacks of pale balconies.
- *Doktor Weltzins gata* (668,3029; 616,3092; 634,3070): **white render** under orange tiles with many small red chimneys, a wood in the middle; one row of red brick (653,3049).
- *By the roundabout* (271,3259): white, six small gables with stacks of white balconies towards the south-east, tiles with blue-grey boxes of sheet. It steps down the slope in three parts with a white gable at each step, eaves at 81.0, 76.7 and 74.9 m in the game (base map). Left: the six small gables.
- *Doktor Westrings gata, point houses* (400,2985 and three more): **crossing ridges with a small lantern in the middle**, dark red brick, three floors and one under the roof (written, PDF page 180). Built so in the game, without the balconies up in the gables.
- *Four slabs above the valley* (831,2970; 869,3023; 909,3074; 952,3123): white, each under one slope of dark grey that falls 2.3 m to the west (photo of 2025, base map). A low shop under grey sheet at the foot of
  the first, and a row of garages. **Guess:** balconies, the shop's walls.
- *Geovetarcentrum* (-46,2076 and -27,2103): the western half under dark red sheet, a street of glass 4.5 m wide, the rest under grey, and its northern wing one floor higher (photo of 2025, base map). Walls pale yellow in
  the photo; **guess:** that they are brick.
- *Doktor Allards gata*, from air photos in the city plan "Detaljplan för äldreboende med mera vid Doktor Allards Gata" (planbeskrivning, pages 9 to 11 and 19) and its
  "Kulturmiljöutredning" (page 37):
  - **Neuberghska, the care home** (605,2538), 1993: render in a flamed, pale red (page 14), three to four floors; the wings under ridged roofs of red-brown tiles, between them and round the court lower parts under blue-grey sheet;
    a round tower with a sheet cone at the north-west corner (not in the game).
  - **The students' wedge** (560,2584): five floors of grey-green panels with small windows, the south-east end lilac-white, one nearly flat white roof with a field of solar panels (not in the game).
  - **Teknikparken** (670,2532): 220 m long, pale, strips of glass, a green roof, dark boxes on it.
  - **Mossen's slabs** (735,2730): grey, a pale band and a dark strip of windows on every floor, dark roofs.

### Johanneberg Science Park, Sven Hultins gata

See [science-park.md](science-park.md).

### A Working Lab, Sven Hultins plats, 677,2380

Tengbom, 2019: `src/features/landmarks/working-lab.js`. **Seen** (the architects' and the magazine Trä's photos and section): red glass in bands, 27 bays to the street, a hall of glass from the
second to the fourth floor over bays 8 to 14, the entrance under it, three floors that step back, deep red `#b02308` in daylight. **Measured:** plan and roof edge of the front, 15.0 m above
the ground, in the city's survey; the steps, 4.6, 3.5 and 4.5 m to the street and about 2.6 m at the ends, in the aerial photo of 2025 with its lean taken out, and against the section; sedum on the
terraces, solar panels and roof lights in the photo. **Assumed:** the back, which rises five floors before the first step in the section; which panes are lit.
The game's ground runs from 43.5 to 45.7 m round it, the survey's is level at 47.0 m: the plinth is hidden or shows by up to a metre at the corners.

### Chalmers from the air: panels, roof lights and yards

**Seen** in the city's aerial photo of 2025: the solar panels on nine roofs and the two rows of roof lights over the hall between the old wings of Vasa hospital
(`src/buildings/districts/campus-panels.js`, with how far each house leans in the photo, read off its roof edge against the survey), and the yards of asphalt and slabs
(`YARDS` in `pipeline/asphalt_yards.py`, traced to about 2 m). **Not yet right:** the square south of chemistry has reddish slabs, the game's yards are all asphalt; the walks by the hospital wings lie half in shadow in the photo, their edges are guesses.

## Avenyn, two houses from 1960
Not placed on the map: the book gives numbers 21 to 23 and 34, the data has none.
- *21 to 23*: a concrete grid `#7e8489` filled with brown panels, tall narrow windows and deep balconies, six and seven floors, thin green copper line at the top.
- *34*, a corner: **smooth white-grey stone slabs** `#bcb8af` with fine joints, five floors with deep corner balconies and small bays, a dark glazed ground floor all along.

**The schools of Guldheden** (seen in the city paper's photos of June 2025, https://vartgoteborg.se/p/internationella-skolan-pa-guldheden-ar-klar/, and read in the city museum's book, printed pages 171 and 172).
The seminary of 1950 (27,2226 and 38,2161) and Guldhedsskolan of 1960 (178,2201 to 214,2269, with its low wings) are red brick with pale joints under orange tiles, green copper on the edges of the gables. The new house of 2025 (-1,2206)
is red-brown brick, four floors, windows in the gables too, dark tiles; before it (12,2171) a hall of grey boards whose upper 2.6 m are glass between grey posts a good metre apart. In the yard one pavilion (64,2198) has a wall of red brick,
the others cream boards; by the pitch dark grey boards (131,2175) and a pale one (153,2190). Mossebergsskolan (324,2803) is red brick or render, red brick to the south.
The shop row on Doktor Bex gata (484,2902), 1950, H Orlando: one floor in nine steps down the street, large windows that lean forward, each in a pale frame with cut upper corners. In the game: `src/features/landmarks/bex-shops.js`. Roofs of red sheet with a thin vent on each wide shop, four windows in the southern end wall, asphalt all round (aerial photos). **Guess:** the walls' brown, the back.
