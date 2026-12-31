# Cycle paths

How the city's cycle paths are in reality, from open data and the city's aerial photo of 2025, and how to check them in the game.
Coordinates are the game's x, z in metres. `node tests/bike-routes.mjs out --list` prints every fault left on the main routes.

## Which source to believe
| Source | Licence | Use it for |
|---|---|---|
| **OpenStreetMap** (24 December 2026) | ODbL, share-alike | Where a path is, one-way or not, divided from walkers, crossings. It lies exactly on the aerial photo, and paths opened in the same month are in it |
| **Aerial photo 2025**, `ortofoto/wms/v1`, layer `orto_2025`, opengeodata.goteborg.se | CC0 | Width, lines, red fields, arrows. Still sharp at 16 pixels a metre: single dashes can be measured. No layer for 2026 |
| **Base map** (Baskarta), opengeodata.goteborg.se | CC0 | Kerb lines ("med kantsten" and "ej kantsten"), railings, walls, lamp posts |
| **Crossings** (`tsobjekt_*`), open.geodata.tkgbg.se | none stated | To compare with only: 609 crossings for walkers and cycles, 395 raised, 167 paths carried on across a side street, 193 over tracks, and which have signals |
| **"Cykelbanor"**, open.geodata.tkgbg.se | CC0 | **Nothing.** It is from 2018, still has the old Göta älvbron and lies beside the paths in the photo elsewhere |
| NVDB (the copy on the same server) | not checked | The cycle network layer is empty there |

OpenStreetMap gives a measured width for only about 20 km. For the rest, measure between kerbs in the base map, or in the photo.

## The whole city, by OpenStreetMap
- About 258 km of cycle path inside the map. 113 km have a part of their own for walkers, 119 km are shared without division.
- **Asphalt nearly everywhere**, 2 km of paving slabs, and less than 1 km of red asphalt. Red is for crossings and warnings, not for whole paths.
- 26 km are one-way. Lanes painted in the street: 7 km.
- Crossings: rows of white squares, often beside a zebra crossing. Some 290 points on crossings are mapped with a coloured surface as well, which on Hisingsbron and around it is red asphalt.
- Signed routes: Sverigeleden 28 and 29, a national route 1, one along the harbour, one for tourists. In the game: generic signs without a logo.

Compared with OpenStreetMap on 24 December 2026, 13 stretches had no path in the game, 1.0 km in all: Packhuskajen to Sankt Eriksgatan and on towards Nordstan,
Lindholmsallén to Lundby Hamngata, round the tower by the river and north of the new station. They come from `pipeline/new_cycle_paths.py`, as does Lindholmsallén's
path in its new place. Left out on purpose: the one along Lundby Hamngata, because the game still has that street in its old place.

### Lanes painted in the street
4.2 km of street: 3.5 km of lanes of their own (each side counted) and 1.2 km with only bikes painted among the cars (Redbergsvägen, Västra and Östra Hamngatan,
Drottningtorget). `pipeline/bike_lanes.py` takes them from OpenStreetMap, `src/core/bike-lanes.js` paints them.
- In the aerial photo a lane is 1.4 to 1.7 m wide, from the kerb to an **unbroken** line; clearest at Viktor Rydbergsgatan (728, 1318), on both sides. Much of
  the paint is worn, and at some places nothing can be made out. The game has 1.5 m everywhere.
- On Carl Skottsbergs Gata (-1149, 2869) the lane is on the left and runs against the cars.
- Viktor Rydbergsgatan from Stenhammarsgatan up to Götaplatsen (641, 1174) to (726, 1115): OpenStreetMap has a path behind the kerb on the south side. The aerial photo of 2025 shows a painted lane, with a row of parked cars between it and the kerb, and a
  second row at the north kerb. The path is drawn as that lane, the rows are bays (`layby`), and the painted line is in `MORE` of `pipeline/bike_lanes.py`. In a bay beside a path or lane in the same direction cars now park in the whole city; before, they kept 1.4 m from it.
- A painted bike is left out where a street or its kerb would cover half of it.
- Not in the game yet: the lanes across bridges (Vasabron, Viktoriabron, Residensbron), which draw their own lines.

### Beside a street
OpenStreetMap's line of a path is up to 2.5 m beside its middle, and then half of the path lies on the carriageway: 25.5 of 221 km did on 24 December, by more than 0.3 m. Göteborgs Stad has the edges of its paths
and the kerbs of its streets in the base map (Baskarta, CC0, the same lines that the widths come from), to 0.3 m. `pipeline/path_edges.py` puts a path in the middle between its two edges where they are as far apart as the path is wide
(96 km), and behind the kerb where only that is known. 50% of those 96 km were within 0.3 m of the middle before, 93% are now. The place where a path crosses a street slides along the street with it, and so do the zebra,
the squares for bikes and the signal there. `tests/bike-routes.mjs` holds the paths to 110 such places.
- Not used: two edges of carriageways as a pair (there is a lane between them), kerbs that only round a corner, and stretches under 8 m. A path drawn on the carriageway side of the kerb stays: two of three such places looked at in the photo are lanes on the street.
- 21 km still overlap, after the streets themselves were moved to the middle between their kerbs (T45). In the places that were looked at the path is right and the street is not: it has one width for all of its length, or its line is still beside the middle.
- For example, the path of Kungsladugårdsgatan (-2129, 3039) runs behind a strip of grass, and that of Örgrytevägen (1407, 1100) begins at the kerb.
- A cycle path of slabs (5 km, among them Linnégatan's) or gravel (7 km) is a "path" with a width in `roads.json`. By a kerb it rises like one of asphalt (`src/core/path-rise.js`).
- What lies between the kerb and the path: at 12 places in the city's aerial photo of 2025, a gap of less than about 0.8 m is kerb or paving, never grass. From about 1.2 m on it can be a real strip of grass, as on Tröskaregatan (-1901, -1981).
  So beside a path of asphalt the game paves a gap of 0.2 to 0.8 m, with the path's asphalt (`strips` in `path-rise.js`): about 24 km on one side or the other. The kerbstone itself covers a smaller one. Which stones lie there is in no open data that we know.
- Where a street covers the path beside it, one of the two lies wrong only on a part of its length: the map's line wanders by up to 3 m between the measured kerbs. `pipeline/streets_off_paths.py` puts every part of such a street in the
  middle between its kerbs, and where the street already lies right, it moves the path out to the kerb, but no more than 0.3 m past the path's own measured edge. A street covered 18.5 km of cycle path by more than 0.3 m before, and 11.5 km after it. Kungsportsavenyen is left out: there bikes ride on the carriageway along the kerb, and behind the kerb stand the trees. Towards a lay-by the street moves no further than to the cars, and not at all where the lay-by lies between it and the path. It goes no more than 0.4 m over the kerb on the other side, but for about 100 m in short pieces. What is left: 2.0 km where the street is drawn wider than its kerbs are apart, 3.5 km where it fits between them, 3.2 km with one kerb measured and 2.7 km with none.
- That step first missed three things (31 December). The survey often has the kerb between street and path only as the edge of the **path** (3072), and then a kerb beyond the path was taken for the street's: now the path's own edge counts (Hjalmar Brantingsgatan, 1.6 m).
  A path that is drawn on the carriageway, short of a kerb further out, moves out to that kerb (Skanstorget, 2.5 m), but not one that ends there: that may be a lane of the street, as on Redbergsvägen (2091, -865). And a street that is narrower for a while, at a tram stop or a crossing, is cut there, and that part gets the width between its own kerbs: `pipeline/street_parts.py`, 30 parts, such as Ekedalsgatan (-2251, 2242), 3.4 m instead of 5.5.
  By eye: Molinsgatan, where cars stand on the photo of 2025 in the place of the map's path, and all share the strip of 2.3 m behind the kerb (the street is 11.5 m wide there, not 10); Vasaplatsen, Per Dubbsgatan, Karl Gustavsgatan, and Landsvägsgatan, whose lane is 3.3 m wide beside the path in Haga. Between house and kerb the city has measured 2.7 m on the west side of Stora Badhusgatan at (-455, 155), 4 m on its east side and 3.4 m by Rosenlund (-686, 542): the paths are as wide as that there. Also Berzeliigatan by Götaplatsen, Norra Allégatan (7.7 m between its kerbs) and Eklandagatan (9.6 m). 9.2 km are left, a third of it at junctions, 126 m of it Kungsportsavenyen, where it is right.
- Those steps move every point of a path by itself, and left the line jogging 10 to 30 cm to one side and back, which its white line shows. `pipeline/calm_paths.py` takes such points out: 460 of them (31 December).
- A path crosses most kerbs at a slant. Its sections are turned along the kerb there (`slanted` in `src/core/path-rise.js`), so that it goes down in one line; square to the path, its one half was down in the street already while splinters of paving lay over the other.
- Where a path goes on in another width, or with another width to walk on, edges and lines run over along a slope of 5 m for each metre, 2 to 8 m long: `src/core/path-joints.js`, 211 paths. The measured widths stay as they are. Four times the side to walk on
  changed over in the middle of a path, which no real one does: `f` in `pipeline/seen_streets.py`.
- Where a line divides the path, the city's two edges often lie round the side for bikes alone: 2.4 m apart as a rule, with half a metre of paving between it and the kerb, and people on foot on the other side. `pipeline/path_edges.py` looked for edges
  as far apart as the whole path, found none, and guessed 4.6 m from the kerb, about 1 m beside the real line. `pipeline/ride_side.py` puts the side for bikes between those edges: 28 paths, 4.6 km, on Övre Husargatan, Stigbergsliden,
  Polhemsplatsen, Södra Vägen and elsewhere. In the photo two of them have grass on both sides of the edges (-2957, 3440), (-3628, 133): there everybody shares 2.3 and 2.6 m. One has a row of trees beside it (1782, -835): 2.5 m for bikes only.
- The same misreading where those two edges were 2.6 to 3.7 m apart: they were taken for the whole path, and bikes got 1.8 m of it. `pipeline/whole_paths.py` finds two signs: a third measured edge beside the two (then the one in the middle is the line), or
  two edges less than 3 m apart. 37 paths, 3.3 km, among them Södra Vägen (2.3 to 2.4 m for bikes, 3.0 to 3.4 m to walk on), the east side of Övre Husargatan (3.0 and 1.7 m), Sprängkullsgatan (2.5 and 2.0 m) and the path along Mölndalsån
  (up to 3.6 and 3.3 m). Each was compared with the aerial photo of 2025, on which some lie in deep shadow; about 25 other places with the same signs have grass, planting or a crossing there, or can't be made out, and stay as they were. Along Mölndalsån the
  city's height scan has the path level up to the brink, 4 m from the water: `BRINK` in `pipeline/level_streets.py`.
- Twelve more stretches, 1.1 km in all, were drawn 3.2 to 3.4 m wide while the city's two edges of the whole path lie 4 to 6 m apart: the longest at (-1633, -140), (-3247, 608), (-3630, -78), (-2792, 491) and (1610, 1048). `whole_paths.py` cuts a path where that
  begins and ends. All were compared with the aerial photo of 2025; part of the first and all of (-2792, 491) lie in shadow there, so only the measured edges say it.
- Skånegatan past the arena, (1159, 792) to (1101, 336): 2.4 m of asphalt for bikes beside the planting, then 3.4 m of slabs up to the houses. North of z 524 there are 5.2 m between the planting and the other edge, or the wall of the house (the city's aerial photo of 2025; `SEEN` in `pipeline/seen_streets.py`).
- Sprängkullsgatan's west side is of slabs all the way from (-594, 1491): a photo from the street (KartaView, 10 December 2024, looking south from (-536, 1366)) shows parking bays, setts with trees and pale paving to the wall, without a line or a painted bike.
- What the side to walk on is made of: OpenStreetMap says it for most divided paths (`footway:surface`). On about 10 km it is slabs or setts beside asphalt for bikes, among them Skånegatan, Södra Vägen and Valhallagatan. In the aerial photo of 2025 that side is paler and greyer than the
  asphalt on most of them. `pipeline/walk_sides.py` marks them, and the ribbon in `src/features/roads.js` is laid in two halves. The white line between them stays; people painted on the ground are left out there.
- Where that side is red in the photo it is a reddish asphalt: Linnégatan on both sides, Övre Husargatan by Linnéplatsen (-760, 1747), Södra Vägen by Burgårdsgatan (1044, 1088). OpenStreetMap calls some of it slabs.
- Linnégatan's east side at (-862, 1446), from a photo of 28 April 2025, from the kerb: a strip of setts with trees, lamps and parking machines, grey asphalt with a bike and an arrow painted on it, a white line, and reddish asphalt up to the gardens. The city's measured edge, 3.1 m from the
  kerb, is that white line, not the edge of the path. From the air (2025) the strip by the kerb is about 1.2 m, the asphalt for bikes 1.9 m and the red side 2.4 m wide: `DIVIDER` in `pipeline/ride_side.py`, and `wk` in `roads.json`,
  the width of the side to walk on where it is not the usual 2 m.
- Sprängkullsgatan's west side from the university's entrance (-461, 1242) to Pilgatan (-395, 1149), from photos of 28 April 2025: slabs from the kerb to the wall, no asphalt for bikes and no line, though OpenStreetMap says so. Trees, benches and bike stands stand in a strip
  of 1.4 m along the kerb, everybody rides and walks on the 2.4 m behind it. The city has measured both. It is a "path" of slabs in the game (`SEEN` in `pipeline/seen_streets.py`).
- Stora Badhusgatan before Merkurhuset (-655, 389) to (-686, 433), from the aerial photo of 2025: a one-way lane of asphalt along the kerb, 1.6 m wide, then eight trees 6.2 m apart, then slabs up to the glass, where people walk.
- On either side of most main streets lies a path for bikes in one direction: Linnégatan, Första Långgatan and Stora Badhusgatan among them. OpenStreetMap has it as "oneway:bicycle", yes on 26 km and no on 25 km. `pipeline/one_way_paths.py` marks 103 paths, 25.6 km, that
  the game had in both directions until 30 December: no dashes down the middle, arrows, and nobody rides against the others.
- KartaView (https://kartaview.org) shows photos from the street with their place and date, without an account. Used to look at only: nothing of it is in the game.

### On a hillside
A path is cut level into the hill. In the game it lay on the hill as it was: until 25 December 18.8 of 233 km tilted more than 12% from edge to edge, 8 km more than 20%, and at Klippan (-2656, 1163) one edge was 4 m above the other.
`pipeline/level_streets.py`, which does this for streets, now gives cycle paths a bed too, with rock or grass running up and down beside it; 1.6 km are left. The bed is as high as the ground down the path's middle, or as the
city's scan where the 16 m grid is about a metre off: paths lie 0.22 m from the scan on average, 0.26 m before. Streets and tracks come first and stay as high as they are, though the edge of the lanes or a rail
moves by more than 0.3 m on about 1 km of 1029 where a path runs against it. A path up to 1 m beside a street lies at its height, one further off may
lie higher or lower. `tests/street-tilt.mjs` counts it. Run the script again when paths move.

### Under a street
Until 25 December a cycle path ended at every underpass and began again behind it. `pipeline/underpasses.py` reads the floor off the city's laser scan (Höjdmodell 2022, CC0): the scan has the road on top, and the path in front of either
mouth. 20 of the city's short tunnels for bikes and walkers are measured that way: `fl` in `roads.json`, the height of the floor at both ends in dm. `level_streets.py` digs the paths in front down to it, and `src/core/underpasses.js` cuts the
tunnel out, 2.4 m high inside, with ways up of at most 15%; `src/features/tunnel-mouths.js` builds it as it builds the highways' tunnels. Its roof covers every lane, track and path above it; where the drawn tunnel is too short for that it
gets up to 14 m longer. 12 of them can be ridden through: Klippan (-2573, 1144), Oscarsleden (-3303, 1922), Högsboleden (-2805, 3585), Per Dubbsgatan (-790, 2125), Ullevigatan (1407, -16), Boråsleden (2526, 2234), the E6 at Sofierogatan (1840, 1585), Lundbyleden (-707, -1349)
and (-512, -1538), Munkebäcks Allé (3448, -1628), and two for walkers, (-3690, 2937) and (-2743, 1546). `tests/underpasses.mjs` holds them to it.
- Since 26 December also beside Banehagsgatan, (-3444, 2077): the street has its own tunnel there, dug first, and the path makes room for it (`src/core/trenches.js`). Solhusgatan and Otterklintsvägen, streets without a path beside them, are dug the same way.
- Seven are measured but not built. At four a street or another path lies across the ramp before it has come up, or the path ends down there: (2246, 2458), (-3690, -1530), (-3414, -1080) and (2235, -2484).
  At the other three the tunnel can't be made long enough to come out from under what lies above: it would take more than 14 m, the path in front is too short, or several paths meet at the mouth: (-3373, -1008), (-3956, -2342) and (3469, -1910).
- Streets above and in front of a measured underpass lie at their measured height (`level_streets.py`), except near a bridge or the mouth of another tunnel, where the ground stays as it was: (2246, 2458), (3469, -1910) and (2235, -2484).
  The E6 at Sofierogatan lay 5 m too low until 25 December, and had no room for a path under it.
- The scan is not clear, or older than the underpass, at (-3672, -57), (-1961, 3664), (548, 3061), (-813, 2355), (1689, 2278), (-842, -1460), (-548, -1503), (2197, -2068), (1993, -2029), (3474, -1859) and (4204, -877), and for the
  footways at (-1241, 1245), (2397, 843), (-3846, -709), (-1887, -1526) and (2231, -2312). There the path still ends.
- (-548, -1503) under Hamnbanan and its slip road: the photo of 2025 has ramps from about x -583 to -563 and from -531 to -505. The scan has level ground there on both sides of the bank, so the floor is not known.
- No photo was compared: walls and portals are plain concrete everywhere, though some are tiled or painted.

### Beside a house
OpenStreetMap draws a divided path as one line, often 1 to 2 m from the wall, and the city has measured only a part of the widths. Until 24 December the edge of a path lay
inside a house for 2.8 km in the whole city. `pipeline/path_room.py` moves such a path between the wall and the kerb or track. 1.0 km is left, mostly
where wall and street leave too little room (the street in the game is too wide, or the path is narrower than drawn), and a little at corners and at points shared with a street.
A shelter or shed of up to 15 m² counts as a wall only if it stands more than 1 m from the path's line. The script makes a path narrower only if nobody measured it and it is short of room for 30% of its length (six paths).
- In the aerial photo the usual 4.6 m is about right for divided paths elsewhere: 4 to 5.5 m on most of the longest ones. Only read a width by eye where the photo is clear; on seven clear paths the city has measured, the
  eye was within 0.4 m, a program that looks for edges was off by 0.7 m in the middle case and by up to 3.6 m.
- Toltorpsgatan is an exception: 3.2 m for all of its 1.3 km, with the gardens' fence right beside it (photo of 2021, the one of 2025 ends before Mölndal).
- Mölndalsvägen, (1920, 2462) to (1938, 2515): the line runs right along the front of a new block. In the photo of 2025 the paved path lies up to 2 m further out; how wide it is can't be read in the shadow, the 4.2 m are a guess.
- For example, two paths go through a gateway under a building: at (1078, 1449) under Humanisten and at (1614, 1755) under the hotel by Liseberg. The path at (1131, 1503) goes through a small tower by mistake: the photo does not show where it runs.

## Hisingsbron
Measured in the aerial photo of 2025, the same as the widths in OpenStreetMap. From the railing inwards to the road:

| | West side | East side |
|---|---|---|
| In all, railing to kerb | 6.5 m | 4.5 m |
| Walkers | 1.8 to 2 m, **outside**, by the railing | outside, by the railing |
| Line between | white, unbroken | white, unbroken |
| Cycles | 4.4 m, both directions | the rest, both directions |
| Surface | dark asphalt | dark asphalt |

- Before the lifting span: a **field of red asphalt about 3.5 m long** across the cycle part, and a white stop line. Seen at both ends on the east side and at the south end on the west side.
- A low raised kerb separates the path from the road, with the lamps along it. The railing is white. Trams and buses run in the middle.
- In the game since 24 December: `src/bridges/bike-deck.js`, as above. The bays by the pylons, where the walkers' part widens, are there too.

### At the south end
- West path: (160, -680) to (196, -579).
- Norra Sjöfarten, (137, -538) to (-3, -440): 3 m of asphalt for cycles, slabs for walkers.
- The path past the new Central Station **opened on 12 and 13 December 2026**: (281, -442) to (486, -604), and (292, -478) to (224, -436).
- Being built, to open the same month: (190, -384) to (281, -442).
- The quay, (-459, 59) to (-270, -306): asphalt, both directions, divided; on by (-167, -369) to (-130, -397).

### At the north end
- West path: (-82, -1046), (-205, -1235), (-265, -1360).
- East path: (-58, -1062), (-135, -1176), (-251, -1445), across the street at (-226, -1487).
- To Frihamnen: (-183, -1189) to (-323, -1045). Underpass at (-508, -1535).
- Along Ringön a pair of one-way paths, (-201, -1500) to (1250, -2116).

## Signs and symbols where paths begin
- Round blue signs, 60 cm: **D4** a bike (bikes only), **D6** walkers above a bike (everybody shares it), **D7** walkers and bike on either side of a white line,
  each on the side where they belong ([Transportstyrelsen](https://www.transportstyrelsen.se/sv/vagtrafik/trafikregler-och-vagmarken/vagmarken/pabudsmarken/)).
- The city's handbook ([Cykeln i staden](https://tekniskhandbok.goteborg.se/Arkiv/2013-1/__site/Content/File/Program_4_Cykeln%20i%20staden_Handbok%20f%C3%B6r%20utformning%20av%20cykelstr%C3%A5k%20i%20G%C3%B6teborgs%20stad.pdf), pages 23 to 25):
  at least 40 cm from a pole to the asphalt; painted bikes and walkers where paths meet and begin; arrows only on paths for bikes alone; no paint needed on shared paths out of the centre.
- No open data says where each sign stands. The game puts one where a path begins at a street (`src/features/street-path-signs.js`, some 680), and paints
  symbols 5 m in and every 90 m (`paintPathSymbols` in `src/core/bike-lanes.js`): the 90 m are a guess.
- **Lights.** Where OpenStreetMap has traffic lights within 6 m of a crossing, walkers and bikes have their own, red above green, on the far side of the street
  (`src/features/street-cross-signals.js`, some 400). They hang on the pole of the traffic light where it stands within 3.5 m. Green comes 1.5 s after the cars get red. Cyclists wait for them; people on foot do not yet.

## Where paths cross streets
OpenStreetMap says what is painted at nearly every crossing (`crossing:markings`). Compared with the aerial photo of 2025 at 72 places on
24 December 2026: right about zebras, bare crossings and red asphalt; `dots`, `dashes` and `yes` are all white squares for bikes.
`pipeline/crossing_marks.py` puts it into the furniture layer.

- Squares of 0.5 m, one every 1.1 m, along **both** edges of the path. With a zebra beside it: **one** line, on the side away from the zebra.
- Red asphalt, faded to pink, fills the path across the street at about every third crossing for bikes.
- Of 3,519 crossings 1,696 have a zebra and 975 squares, 466 of them both; 1,232 have no paint. The game painted a zebra at all of them.
- Where bikes and walkers cross side by side, bikes are mostly on the side of the junction. The game does so everywhere until the paths say it themselves.

## How many ride there
- The city counted 5,130 cyclists a day on Vasagatan in 2006 and 4,630 in 2007, 3,680 on the old Göta älvbron, 3,600 on Ullevigatan and 2,800 on
  Örgrytevägen in 2006, on weekdays in summer ([Cykelåret i Göteborg 2007](https://tekniskhandbok.goteborg.se/Arkiv/2016-1/__site/Content/File/Cykeltrafik_3_Cykelåret%20i%20Göteborg%202007.pdf)).
  Read from a search result, not from the report itself.
- Weekdays in 2018, the mean of the whole year, summer is higher: Vasagatan 3,600, Övre Husargatan 3,500, Götaälvbron 3,000, Ullevigatan 2,800, Nya Allén 2,400, Slussbron, Sprängkullsgatan and Delsjövägen 2,200, Dag Hammarskjölds boulevard 2,100,
  Järnvågsmotet 1,900, Älvsborgsbron 1,700, Långedragsvägen 1,600, Lindholmsallén 1,400, Säröleden 700 ([Trafik- och resandeutveckling 2019](https://tekniskhandbok.goteborg.se/wp-content/uploads/Trafik-och-resandeutveckling-2019_2020-04.pdf), page 19).
- The game (`src/features/cyclists.js`) takes a tenth of a day for the busiest hour: about one cyclist every 35 m on the paths in the centre at 7:30 and 17:00,
  fewer further out, down to 700 a day far from it, few at night, half as many in rain.
- They ride on every path that leads somewhere, 184 km. `tests/cyclist-rules.mjs` lets 1,500 of them ride for two minutes each, spread over the whole city; `tests/cyclists.mjs` watches five places with traffic and people.

## The main routes in the game
`tests/bike-routes.mjs` follows 17 lines, 32.7 km, taken from OpenStreetMap by `pipeline/bike_routes.py`. On 24 December, before any repair and
once paths were as wide as they are, met kerbs and decks without a step, and stood free:

| | Before | Now | Worst |
|---|---|---|---|
| No path or lane within 5 m of the real one | 856 m | 234 m | north bank at -1013, -939, 212 m; the underpass at -536, -1503 |
| Narrower than 2 m, or than 1.5 m if one-way | 27.3 km | 36 m | Skånegatan at 1051, 301, 18 m |
| Steps of over 6 cm | 260 places | 10 places | a hump in the ground beside a bridge end on Dag Hammarskjöldsleden; the highest step, 43 cm, at -378, -1502 |
| Wall or water in the way | 2 or 3 places | 1 place | 1598, 1079, and that is a passing tram |
| Something standing on it | 33 places | 4 places | masts at 1187, 1107, -863, 2343 and 2085, 2832; a fence at -4000, 1487 |

"Now" is 25 December. The 212 m on the north bank are not a gap in the game: the map has a temporary path there, across a building site, and the game keeps the whole path beside it.
A lane painted on the street for bikes only counts as a path since that day.

**Below the end of a bridge** a path used to run over a hill 1 to 4 m high and into a wall. `pipeline/level_streets.py` kept the ground still below the first 8 m of every deck; now
only below the first 2 m, and up to 8 m nothing may rise (`LANDS`). And a deck was solid down to the ground wherever it is lower than 2.5 m: 37 streets and paths went through such a wall, 14 of
them cycle paths. It stands open now where someone passes below with 2 m of room (`src/bridges/passages.js`).

**Where a bridge ends** the path used to jump 11 to 45 cm, for three reasons. All three are repaired, the first two in `src/bridges/plan.js`, the third in `ctx.heightAt` of `src/features/bridges.js`:
the deck kept its full thickness of 14 to 19 cm above the ground up to its last metre, while a path on the ground lies 8 cm up; a river
bridge rested on a smoothed ground, up to 13 cm off the real one; and the deck went on as a level floor for 2 to 3 m past its end, over
ground that falls away.
- **Rondo, Liseberg's northern entrance (1520, 1107)**, aerial photos of 2023 and 2025 (CC0) and the base map: bikes pass on the pavement of Örgrytevägen, before the hedge. Along the hall lies planting 2 to 4 m deep, with a stair at (1516, 1110) as the only way through; OpenStreetMap draws the cycle path there.
- **Streets over the path beside them** (26 December). `pipeline/street_widths.py` gives a street the same width to both sides of its middle, and one-sided or unmeasured streets a width by guess. So 156 pieces of street,
  15 km, lay 0.3 to 3 m over the cycle path beside them. `pipeline/kerbs_by_paths.py` puts the kerb on that side where the city measured it, islands, yards and lines without a code counted too; in Mölndal, which the city did not
  measure, where the path begins. 87 pieces, 10 km, are repaired, among them Guldhedsgatan, Aschebergsgatan and Krokslätts Parkgata; the largest were compared with the city's aerial photo of 2025, where they lie inside its area.
