# Suburbs: Lunden, Gårda's hill, Kallebäck, Gamlestaden, and Högsbo in the southwest

What the 1950s to 1980s look like outside the centre. The photos are from [ostra] (see [photos.md](photos.md)); most were taken in March or on dull days, so
greenery is under-reported and colours are flat. Hex values are photo pixels. **Seen** unless marked assumed.

**Fixed in #483, checked on 1a51b93:** Pauli backe, the atrium houses and Prästgårdsängen got dark brick, white edges, flat roofs and window bands. The slabs' copper and
piers, and the houses that fell outside the areas, came later, see [lunden.md](lunden.md). Still open there: the yards are open lawn with old-town lanterns instead of beds, hedges and globe lamps. What follows is how it was before.

**Wrong in the game:** every one of these places is drawn with old-town parts. Terrace houses, slabs and offices all get a stone base, small upright windows
with broad surrounds and a red or green pitched roof. What is missing is the period: **flat roofs, long bands of windows, panels, dark brick and dense hedges**.

## Five places, against the game
Compared at 14:00 in both quality levels, on `main` 72def62.

| Place | Game position | Real | Game |
|---|---|---|---|
| **Prästgårdsängen**, three slabs, 1965 | 2398,99; 2442,206; 2465,-26 | 8–9 floors. Long sides in **unbroken bands**: copper-clad strips `#4d5e62` between rows of windows. Gables and upright strips of **brown pebble-faced panels** `#6d635f`. A green copper edge round the flat roof `#6b7b77` to `#899e9c`, ribbed ground floor `#625954` | One slab wine-red brick, one cream plaster, five floors, small single windows |
| its yard | about 2420,120 | A garden on top of a parking deck: red-brown asphalt paths `#9c8a83`, clipped bushes in large beds, a few conifers, **white globe lamps on 3–4 m posts** | Open lawn with flowers, a gravel path, black old-town lanterns |
| **Atrium houses**, Prästgårdsgatan, 1960s | 2400 to 2650, 290 to 340 | **One floor**, red brick `#58342c` below, black upright boards above, roofs sloping one way in two levels; green copper canopy on dark posts over a plain wooden door; lanes of setts `#998e83`; hedges to shoulder height | Two-floor wooden houses with a stone base, white, cream and dark red |
| **Pauli backe**, Högalyckan, 1978 | 1950 to 2060, -330 to -210 | Terraces stepping up the hill in **dark brown brick** `#473936` with **white boards** on bays, balconies and roof edges `#9c9ba0`; flat roofs; wide white windows; tall brick chimneys; white sheds at the street; a concrete retaining wall `#43403a`; bushes hanging over everything | Boxes in white, yellow, mint and red wood with red and green hipped roofs; hardly a bush |
| **Däckshuset**, Smörgatan, Kallebäck, 1960 | 3023,3048 | Three concrete decks with an unbroken white front `#d6d6d6` each, and on them **small wooden houses in different colours**: black, dark yellow `#7c6333`, red; grey corrugated screens `#616262`, black garage doors `#353535` with white numbers | Built since: `src/features/landmarks/friberger-deck.js`, see `kalleback.md` |
| **SKF's office**, Kristinedal | 2584,-2200 | Four floors of glass in a grid of **red sheet frames** `#5e342d`, a steel spiral stair on the front, brick stair towers; stands on a **grass bank** above brown water `#40321d` | A windowless grey-beige sheet hall on paving, water light blue `#526b6b` |

The outline and place of all of them are right, so a wall style, a roof shape and a floor height per area would do most of it. In order of how often the kind
occurs in the city (assumed): long slabs with bands of windows, brown-brick terraces with white boards, low atrium houses, deck houses.

## Parts to reuse, by period
East of the map's edge, so not in the game themselves, but the same kinds stand in many districts inside it (assumed: Guldheden, Johanneberg,
Högsbo; for Högsbo see below).

**1950s, three to four floors**
- Long bent or curved blocks that follow the hill, in plain **red-brown or yellow brick**, from foot to eaves in one material. Low red-tiled roofs; from the air nearly
  all of them are orange-red, with a row of cars or garages inside the bend.
- Windows are **wider than high**, white, two or three panes, without surrounds.
- Balconies set into the front in a stack, with **white sheet fronts**, one stack per stair.
- The ground floor facing a slope is grey rough concrete with small cellar windows and white hatches.

**1950s centre with shops**
- One slab of seven floors in grey-beige plaster with **corrugated balconies in yellow and brown, mixed at random**; single-floor shops along the foot under a thin
  canopy, awnings in different colours; next to it a low row of dark brick shops with a green copper roof edge.
- In front: a lawn edged with one row of setts, a boulder, benches with green slats, a paved circle. Two tall white flagpoles.

**Terraces of the 1940s and 50s**
- Two floors, plastered, **every second or third house another pastel**: pink, light blue, pink. One long tiled roof with wine-red dormers and chimneys.
- A strip of garden of 2–3 m with bushes between wall and footway, a few steps with an iron railing, bins beside them. Cars along the whole kerb.

**Between the houses**
- Tall birches, oaks and pines, left standing in groups; bare rock with moss coming through the ground. Lawn is worn to earth under the trees.
  The rock, on pp. 154 (Rosendal) and 169 (Björkekärr) of [ostra]: low humps, knee to chest high (a), of grey gneiss in tilted layers, smooth on one side and broken off in ledges on the
  other, with flat scraps of the same rock level with the ground beside them, yellow-green moss on top and thin dry grass or needles around. In the game since the T28 round on yard rocks: where the
  Geological Survey's soil map has bedrock at the surface (27 % of the map), at invented spots.
- Lawn reaches the shrubs along the walls. In the game `pipeline/estate_lawns.mjs` sees to that wherever post-war homes stand more than 1500 m from the centre; round shops the ground stays paved.
- Car parks end in a **trimmed hedge** towards the lawn (browser-finds.md, R4). In the game since the T28 round on car parks: behind four in five rows of bays near post-war homes, clipped or loose shrubs.
- Paths are asphalt with a strip of **red-brown gravel or slabs** along one side, a low granite edge, and patches and cracks everywhere.
- Lamps: grey steel posts, 3–5 m, with a white globe or a flat dome.

## Högsbo, in the southwest corner
Seen [majorna], PDF pages 58 to 65; compared at 14:00 in Standard on c88141e. The map ends at z 4141, so Flatås, Järnbrott, Högsbo hospital and Frölunda torg lie outside it. Heights are known here and right.

| Place, camera | Real | Game |
|---|---|---|
| **The woods**, from the air, -2300,4100 at 230 m facing north | The hills between the houses are **closed forest**, dark pine and birch `#374537` (shade `#263328`), crown to crown, with patches of bare grey rock. Houses stand in clearings; only the yards have lawn `#647c4d` | **Again on 43847963: largely right.** Belts of closed wood run between the houses; open lawn is left on the hill at the upper left, and no bare rock shows from here. Before, my camera left trees out, so the count that follows may explain less than I thought: the data has 16 mapped trees per hectare here and marks 23 % of the ground as wood (x -2700 to -1950, z 3300 to 4100), and `trees.js` fills woods to 70 per hectare. Closed forest has some 250 to 300 (assumed: crowns 6 to 7 m wide that touch). Overture's satellite layer `land_cover` may know the missing woods (assumed) (T02) |
| Roofs there | Two kinds: 1950s long blocks with **red-brown tiles**, 1960s slabs with **black, almost flat** roofs `#354b63` (sky in them), with a pale gable end. New ones white-grey | Wine red and slate mixed house by house |
| **Six slabs at Marklandsgatan**, nine floors: -1902,3819; -1849,3902; -1809,3987; -1775,4082; -1912,3722; -2020,3758; camera -1796,3812 facing yaw 275 | **Yellow brick** `#a3906a`, small square white windows in pairs, balcony fronts, roof edge and roof boxes of **green copper**. The two in the north are unchanged (-1926,3722 and -2020,3758 by position, assumed), the others partly re-clad | Grey concrete grid with square windows; the northern one red brick |
| **Heating plant** in front of them, -1757,3885, 1960 (first given as -1843,3810: wrong; the aerial photo and Baskarta show it here, and the chimney at -1751,3892, 39 m high) | A landmark: one tall room with a **sloping front of glass** in white frames, pipes and boilers visible inside, roof of **six saw-teeth in a fan with copper edges** `#95a98c`; beside it a round **brick chimney** `#997660`, about 3 m thick and well above the slabs. Lawn and bushes round it | A three-floor grey office with glass bands; no chimney |
| **Högsbo church**, -2165,3987, hall -2163,4029; camera -2098,3992 facing west | **Raw concrete with crushed stone showing** `#736e67`, 1966: a closed cube without windows about 13 m high, lower flat blocks beside it, glass only at ground level; a **free-standing bell tower** of the same concrete, two slabs with a slit right through, open at the top, at the north-east corner of the church (-2143.5,3968.8; 5.9 by 3.4 m, 30 m high in Baskarta). Roofs nearly white `#bdc3c3` from the air | A plaster gable church with five round-arched windows, 1900 style; the parish hall a white block of flats; no tower |
| **Pennygången**, -3138,3717 to -2897,3760 and the long bent blocks north of it (-3152,3572 and around); camera -2972,3772 facing yaw 318 | Three to four floors in **level bands**: pale grey concrete or sheet, and between it a band of **ochre-yellow sheet** `#ab7c4b` holding white windows of different widths; black downpipes; entrances as deep openings with trellis; a nearly flat dark roof with vents in a row. Yard: asphalt path, clipped hedges along the wall, sand pit, table and benches, pines | Dark red brick with single white windows, grey ridge roof, lawn to the wall |
| **Pennygången towards the yards** | On a photo of a yard from 2013 (Chalmers report): the same level bands, but **pale grey-white panels** between white windows, a few of them green; the ground floor in **dull brick-red boards** down to the lawn, with white windows and garden doors; no entrances. That every yard looks like this is assumed | Ochre on all sides, entrances and a stone base towards the yard |
| **The long bent block** of Pennygången, 1 km long | The ground under it falls 15 m. `pipeline/split_blocks.py` cuts it into 21 parts that step down the slope; that it steps, and where, is assumed | One floor height for all of it: in the west the ground floor under the grass, in the east 5 m of bare wall below it |
| **Växelmyntsgatan**, south of it, -3241 to -2838, 3812 to 4075 | Blocks of about 1960, rebuilt from 1995 to 2001, **each by another architect** ([Chalmers 2015](https://publications.lib.chalmers.se/records/fulltext/222658/222658.pdf), pictures 13 to 17). *Measured* (T57): the height at the eaves (Baskarta), and shape and colour of every roof (aerial photo of 2025). -3220,3812 *Idas gård*: off-white, **dark red ground floor**, pale grey-green sheet. -2975,3874 *Fredrikas gård*: cream walls, terracotta ground floor, a white roof that reaches far out. -3152,3834 and -3166,3897: cream with **ochre ends** under steep brown roofs. -3100,3890 and -3029,3902: long, low felt roofs, and in the north a square end block one floor higher under a white hipped roof. -3212,3951 and -3144,3967: white under white sheet. -2907,4075: rust-orange under orange tiles. *Assumed*: which picture belongs to -3152 and -3166, the walls of the four brown-roofed blocks in the east, the brick of the end blocks, and slopes (from where the photo shows a north side in shadow) | Nearly all alike: plaster on a brick-red floor, one height, brown or grey roofs; an L that is two houses, and end blocks a floor too low |
| **The atrium homes** south of Växelmyntsgatan, -3268 to -3049, 4016 to 4125 | 76 homes of 1962 on one floor, built in pairs like a **T** (seven rows) and round shared walls (one row): white walls to the lanes with hardly a window, large ones to the garden inside, sheet roofs that fall from the high north wall. *Measured*: place, plan and fences (Baskarta), roofs and lawns (aerial photo of 2025); *from an air photo taken far away*: white walls. *Assumed*: windows, doors, porches, the height and colour of the fences, the trees. `landmarks/hogsbohojd-atrium.js` | The right outlines, but as plain blocks, and paving instead of gardens |
| **The new blocks** on Pennygången's old car park, about 2020: horseshoe -2871,3631 with two point blocks inside, and -3043,3572 with its neighbours | Seven to nine floors, **pale or pinkish brick to the street, sage green `#80857b` to the yard**, dark balconies ([the developer's pictures](https://www.stenafastigheter.se/bostader/kopa-bostad/hojden/exteriora-bilder/)). The western group has no picture: assumed alike | Dressed as Pennygången of 1960, the point blocks cream plaster on granite |
| **Houses in the courts** of Pennygången, 40 to 135 m², one in each | On the plan in the Chalmers report; low in its air photo. Colour and use are assumed | Two to four floors: red boards with flaking paint, brick |
| **Högsbotorp**, the slabs west and north of Axel Dahlströms torg, -2715 to -2175, 3630 to 4108 | Three floors, four in the pale block of Riksdalersgatan (OpenStreetMap), 1951 to 1955, *"byggnader i tegel med omsorgsfull gestaltning"*, brick houses that follow the slope of the ground ([the city's pre-study](https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/B1F2CBBAAC4278C0C1258A69003FBB06/$File/02%20Forprovningsrapport.pdf), said of Riksdalersgatan). *Measured* (T57): where they step and each height at the eaves (Baskarta; `pipeline/blocks/hogsbotorp.py`), the roofs, gabled, of brown tiles and orange ones in the north (aerial photo of 2025). From OpenStreetMap: brown or pale orange walls on five houses. *Assumed*: brick west of Riksdalersgatan too, red wherever the map says nothing, the balconies in the south-west | Every piece in a colour and material of its own, one height for houses that step down 8 m; a shop and two rows of garages as high as the houses |
| **Bankogatan**, five point houses of 1952, -2419,3929 to -2506,4105 | Red or yellow brick, hipped red-brown tiles **over each wing** (book, aerial photo). The stairwell in pale render with large eight-sided windows, a glazed wooden door in stone below (book, p. 205): in the north-east inner corner, which the surveyed roof edge cuts off by 1.1 m on all of them (a sixth, -2522,4151, stands beyond the edge of the map) and where a path from the street ends (aerial photo). *Assumed*: which is red, one window a floor, the size of windows and door, all these colours. Missing: the brick cornice, that the entrance is wide and set back, that the balconies are partly sunk | One pyramid over the whole plan; the fifth house not told apart |
| **The terraces round Tolvskillingsgatan**, -3385 to -3210, 3490 to 3825 | Rows of 1961 ([an advertisement](https://www.erikolsson.se/homes/Radhus-5rum-Tolvskillingsgatan-4A-Hogsbohojd-Goteborg-kommun-6009724)), **two floors, wooden facades, a cold store beside the entrance** ([another](https://www.maklarhuset.se/bostad/sverige/vastra-gotaland/goteborg/tolvskillingsgatan/473194)). *Measured* (T57, `pipeline/blocks/hogsbohojd_rows.py`): the roof of every row and of its stores, eaves at 4.7 to 5.3 m, stores 2.1 to 2.7 m (Baskarta); low dark grey sheet, fenced gardens on the other side (aerial photo of 2025). *Assumed*: the pale paint, the colour of the stores, the ridge in the middle | One block as wide as homes and stores together, five metres high all over |
| **The slabs north of Marklandsgatan**, -2122 to -1987, 3482 to 3625 | *Seen* in the aerial photo of 2025: three with the sloping green edge (-2077,3482; -2030,3531; -1987,3584), two flat and grey, one (-2084,3599) under white felt with solar panels, its top floor drawn back behind terraces. All roofs lie equally high (Baskarta). *Assumed*: yellow brick as on the slabs south of the street | Plain blocks of any colour |
| **The long terrace** on Kapplandsgatan, -2215,4075 | About 30 homes in staggered units under a low, dark grey ridge. *Measured*: plan, steps and heights (Baskarta; the map's outline is turned by two degrees). *Assumed*: grey-brown brick, windows | One block of 170 m on one level |
| **The new blocks** between Guldmyntsgatan and Riksdalersgatan, -2537 to -2389, 3721 to 3895 | About 2020. *Measured* (T57, `pipeline/blocks/hogsbotorp.py`): walls, wings and heights (Baskarta; before, one height for each block, up to 5.9 m off at its lowest wing). *Seen* in the aerial photo of 2025: three point houses, each of two halves whose roofs fall away from the seam; two blocks round yards in red, cream and tan; a care home under pale blue-grey sheet; a brick block, its east half lower. *Assumed*: windows, balconies, and the walls no photo shows | Whole blocks at one height, red and yellow brick by chance |
| **The villas of Högsbotorp**, -1903 to -1662, 3468 to 3767 | *Seen* in the aerial photo of 2025: ridges, gables and wings of 32 houses (`districts/hogsbotorp.js`), and five low roofs of brown sheet. *Assumed*: which pale tone each wall has, boards on the five, how steep the roofs are | Plain gabled boxes, many in strong colours |
| **Parking deck** behind Silvermyntsgatan, -2320,3585 | Two storeys, 110 m long with a bend, the upper one level with the yard. *Measured*: outline, both floors, walls and stair (Baskarta). *Seen* in the aerial photos: lamps and the wall across. *Assumed*: that the lower storey is open between pillars. Missing: its lower way in, and the cars. `landmarks/silvermynt-deck.js` | A closed grey hall with windows |
| **Parking deck** on Riksdalersgatan, -2561,3892 | Two open levels on a slope, the upper one a floor above the street. *Measured*: outline, both levels, walls, the way up between them (Baskarta). *Seen*: the bays (aerial photo of 2025). *Assumed*: the gate in the east wall, where a drive ends; the levels stand 1 m apart, not 0.6 m, to be clear of the game's hill | One block 7 m high with lift shafts on its roof |
| **Wing behind the slab** on Marklandsgatan, -1933,3692 | *Measured*: eaves 6.3 m over the ground, the slab's 25.7 m. *Seen*: a pale green sheet roof, the slab's own dark grey. *Assumed*: yellow brick | As high as the slab |
| **Low part round the end of a slab** on Riksdalersgatan, -2593,4018 | *Measured*: outline, and its roof 10 m below the slab's eaves. *Seen*: a pale flat roof. *Assumed*: walls | As high as the slab |
| **School yards**: Sjupundsgatan -2735,3880 and the preschool north of it, Dalaskolan -3870,3200 | *Seen* in the aerial photo of 2025, traced in `pipeline/asphalt_yards.py`: asphalt from wall to wall; sand and wood chips round the playgrounds are drawn as asphalt too | Lawn with paths |
| **Kastmyntsgatan**, -3363 to -3301, 3914 to 4051 | Twenty linked houses of 2014 ([the builder](https://www.mynewsdesk.com/se/egnahemsbolaget/pressreleases/nu-byggs-det-smaahus-i-hoegsbohoejd-igen-879832)), two floors under a roof that falls from one end to the other, a garage with a terrace between them. *Measured*: place, height, garages (Baskarta). *Seen*: solar panels and flues (aerial photo of 2025), white ends and dark brown sides ([drawings from before they stood](https://www.mynewsdesk.com/se/egnahemsbolaget/events/markvisning-hoegsbohoejd-maandag-30-sept-kl-17-18-43910)). *Assumed*: the sides no drawing shows. `landmarks/kastmyntsgatan.js` | Gabled boxes |
| **South of the edge of the map**, z 4140 to 4480, x -2960 to -1600 | The rows, courts and point houses go on to Lantmilsgatan. *Measured*: most eaves (Baskarta, `pipeline/beyond_edge.py ... southwest`); the curved house on Axel Dahlströms gata is six floors, and the rows step down the hill (`pipeline/blocks/beyond_hogsbo.py`, cut where the outlines step). *Seen* in the aerial photo of 2025: roofs, and the walls that face south. *Assumed*: that the other walls are the same, windows, balconies, the colour of the sixth house on Bankogatan (`districts/beyond-hogsbo.js`) | Grey boxes with painted windows |
| **Ground between the houses** of Pennygången | Lawn up to the shrubs along the wall (photo of a yard from 2013 in the Chalmers report). The map has only some of the lawns: `pipeline/court_lawns.py` fills in the rest, and their edges and young trees are assumed | Bare paving wherever the map is blank |
| **Axel Dahlströms torg**, -2341,4002; camera -2360,4024 facing yaw 200 | Seen in photos (sources below the table): *Axelhuset*, two floors, with brown shop fronts under a thin canopy, a row of low panes, a white band, tall glass in red-brown frames; a straight stair of concrete on red legs and a red lift with glass; a marble wall by Endre Nemes at the end (1955, 9.30 x 8.40 m, some sixty kinds of marble). A tower of 15 floors in cream render with balconies let in between white fins (1956). White rendered houses with small windows round the rest | **Built** (T35 round 14): `landmarks/axel-dahlstrom.js`, and the houses in `districts/hogsbo.js`. The low shop at the north end of the eastern slab (measured) and the orange roof of the small house in the square (seen) since T57. The pattern of the marble is our own. Still different: the square rises 2.5 m along the front, in reality it is flat; lanterns, benches and flower tubs |

**Roofs after the city's aerial photo of 2025** (T35, `districts/hogsbo.js` and `hogsbohojd.js`): the slabs at Marklandsgatan have a sloping metal skirt about
2.4 m wide round a flat grey middle, still green copper on -1926,3722, -2062,3815 and -1849,3902, and north of the street on -2077,3482, -2030,3531 and -1987,3584; pale grey sheet with a dark middle on the other slabs south of the street. The two long courts
-2044,3927 and -2039,4049 have bright orange tiles (their walls are not seen in a photo). The garages between
the blocks on Växelmyntsgatan have hipped red-brown roofs, the two rows further south ridged ones in dark brown; for the blocks see the table.

Axel Dahlströms torg: by Sven Brolid and Jan Wallinder, 1953 to 1956. Photos on [goteborgslokaler.se](https://www.goteborgslokaler.se/handelsplatser-och-fastigheter/vara-handelsplatser/axel-dahlstroms-torg/), [gibca.se](https://www.gibca.se/en/gibca-extended/archive/gibca-extended-2021/actors/hogsbo-bibliotek-konstnar-lars-emback) and [Wikipedia](https://sv.wikipedia.org/wiki/Axel_Dahlstr%C3%B6ms_torg). The map gives Axelhuset the height of its neighbour, 19.6 m.

**Order by effect:** forest, slabs in yellow brick with copper, Pennygången's bands, church and tower, heating plant with chimney.

## Kvillebäcken, new blocks north of the river
From one air photo of 2015 [kvillebacken], taken from the west over x -1310 to -1060, z -1825 to -1530. It was not finished then: two plots were still building sites.
- *Real*: blocks of about 2010 to 2018 round planted courts. **Mostly flat roofs** (some pitched, see "Kvillebäcken block by block"), dark grey `#4e5a64` or brown-green sedum `#61594b`, with small plant rooms. Walls white and pale grey, some dark
  red or black, top floors set back, balconies in rows. Towers of about 10 to 14 floors (a, counted from windows) along the creek. A long glass office with a sedum roof along the railway ("Glaciären" in the data, -1190,-1531).
  To the south stand old factories in red brick, one with a saw-tooth or stepped gable row.
- *Game* (-1480,-1660 from 150 m up facing yaw 82; -1262,-1520 facing yaw 10): #601 (5c85652) gave it flat grey and planted roofs and white, grey and dark fronts; since 24 December block by block, see below. Before #601, flats of the 1940s with red tile roofs.
- *In the data*: 42 houses in that square, **25 without a height on the map**; all are measured by now (`pipeline/set_heights.py`).

**Two blocks with an address of their own (24 December, after the AFRY page, the city's aerial photo of 2025 and an energy declaration):**
- **Cyklisten** (2013, 75 flats), Rundbäcksgatan 1, 3 and 5: pale beige plaster, 8, 7 and 6 floors stepping down to the west. To the yard two stair bays of five
  floors and an east end of full height that steps forward, windows framed in ochre, olive and plum, pairs of a narrow and a small window beside a grey-beige panel, a steel flue. Street side not found: balconies seen from the air.
- **Klätterträdet** (2015, 81 flats), Borstbindaregatan 1 and 3: known by the roof garden with a greenhouse, 400 m2 on the five-floor wing. White plaster, grey
  stone foot, loggias with yellow, wine-red, olive and sea-green walls, a grey block of two floors on top, 8 floors to the east. After the builder's picture, not a photo.

## Garden pools
The map has 51 unnamed pools under 60 m². The round ones are 2.8 to 6.6 m across, the usual sizes of steel pools that stand on the lawn; the others are rectangles of about 7 x 4 m and a few
with bends. The game draws them in `src/yards/pools.js` (T28). Decks, loungers, ladders and covers are made up. Six are left out: on a roof, under a house or without room beside a street.

## Preschool yards
**Built by T28** (`src/yards/preschool.js` the fence, `soft-ground.js` the sand, `play.js` what stands where): all 91 preschools on the map have a fence and their play things on sand.
What the city itself writes, in [its programme for preschools](https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/AF1D9D5A7CF4F141C1258BB80049D4CA/$File/7%20Bilaga.pdf) (pages 19 and 34 to 38; written for new ones) and [its policy for playgrounds](https://tekniskhandbok.goteborg.se/wp-content/uploads/1D_97_lekplatser.pdf) (1997):
- **A fence of at least 1.6 m round the whole yard**, with nothing to crawl under and nothing to climb on beside it. Fences inside the yard may be lower.
- **Two kinds of sand**: one to build with in the sandpit, a sharp one to fall on. Asphalt and concrete under play things had to go; sand and wood chips are topped up. Many old edges are railway sleepers.
- Swings, if any, stand inside a low fence of their own with a gate, and are for several children at once. **Not built.**
- A loop for tricycles that crosses nothing else; sheds for prams, tricycles and toys; play houses one can see into; growing boxes; shade over the sandpit; the prams of the parents under a roof outside the fence. **Not built.**
- The yard is open to everybody when the preschool is closed: the gates in the game stand open.
- Assumed (a), not read anywhere: welded mesh of 5 x 20 cm between steel posts 2.5 m apart, moss green, grey or bare; where the gates are when no path on the map crosses the outline.

## Sävenäs waste plant
A **tall, slim, pale chimney** with a pale block of boxes at its foot and three short dark pipes beside it, seen over trees from kilometres away. Its place in the game's
data was not found, and it may lie outside the map.

## Kvillebäcken block by block (24 December)

Roofs: the city's aerial photo of 2025. Floors of the modelled houses: OpenStreetMap; the others stand at their measured height. Fronts: the pages of the architects and engineers (Fredblad, Kjellgren Kaminsky, AFRY).

- **Trädriket** (2015): Jöns Rundbäcks plats 1 to 3, Rundbäcksgatan 6, Solventilsgatan 7. Boards in shifting reds to the street, pale plaster and
  oak frames at the ground, box windows, glazed stairs, white bar railings, sedum on pitched roofs. Pink-brown brick next door to the north.
- **Grangläntan** (2015): four houses between Långängen and Borstbindaregatan, placed by their roofs (two pitched with sedum, two flat). Blue-green
  plaster from pale to dark, paler and darker brick, balconies of gold-coloured expanded metal.
- **HSB** (2018): white plaster, top floor in seamed sheet, grey brick at the doors. The two houses with white roofs at Penselgatan and Långängen: a guess
  from the tower over the creek with balconies to its south in the architects' photo.
- Not found: the walls of the other blocks. Orange balconies on both blocks west of Gustaf Dalénsgatan south of Solventilsgatan, seen from the air.
