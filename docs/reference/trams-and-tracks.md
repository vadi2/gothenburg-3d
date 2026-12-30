# Trams and tracks

**Fixed in #367** (checked 23 December in both levels): the blue is now light, with cream above and a dark window band. Still wrong: the bed of setts under
the tracks, see below. The real blues:

| Car | Light | Blue in the photo |
|---|---|---|
| New low-floor (510, 516) | Sun from the side | `#2e7eac` to `#3082b1` |
| Older articulated (325) | Full sun, front | `#4299cd` to `#67cbfc` |
| 1960s car (848) | Cloudy | `#1579a4` to `#1881ab` |

Seen [jarntorget-trams, storan]. A paint colour around `#2f86b5` should land in this range (assumed; test in the game's light).
- **Split:** blue below the windows, **cream-white** (not pure white) from the window line up, including the roof edge. Window band dark
  only on the newest cars. Old cars: rounded cream front, single headlights set low, small round-cornered windows, a grey roof.
- The car's number is on the front, line number in the destination box above. Older cars carry wide advert panels: use invented ones.
- Destination sign: nearly the full width of the front. On its left a box in the line's colour with the number, then the place in amber or yellow-green; behind only the number box. The car's number is also on the rear, roughly 17 cm tall (judged by eye), white on the blue. Older cars hang one large black mirror from an arm at the front corner on the door side; the newest have none.
- Face of the newest cars: a black panel under the windscreen, with a silver line over the swept headlight units that dips down between them. Two lamps and a round marker per unit, two more markers in the windscreen's upper corners, a double wiper. In the bumper a joint below each unit, one across, and two small reflectors.
- Face of the older, long-serving type (car 372): three flat facets, each with its own pane in black rubber with round corners; the sign in a box above that juts out a little. In front two round lamps close together in the middle and the car number on the slanted corner. Behind: upright red lamp plates (white over red), a small sign with only the number, a red stripe along the roof edge. A deep blue bumper runs round the corners. Doors: four narrow folding leaves, blue from top to bottom even where the side is cream, two tall rounded panes in each, black seals between, a yellow edge below.
- One car on the canal photo is mostly white with dark glass, so not every tram is blue.
- **Side of the newest type** (car 490) [railway-news.com 2020 and urban-transport-magazine.com 2019, looked at only]: one strip of glossy brown-black glass from the blue up to the cream, with separate panes let into it, about 30 cm
  apart, round corners, every second one with a flap at the top. The signs hang *behind* the glass of a window. The driver has a tall door of dark glass right behind the cab window. The blue is smooth, without joints: only a few small hatches
  and orange markers. The cream edge of the roof is one round moulding, sides and front, and between the mouldings dark blue-grey boxes cover most of the roof. Over each bogie a blue cover in two parts stands out from the side with slanted
  edges; only the feet of the wheels show. Bellows light grey. White cameras in place of mirrors. The front blue lies in the same shade as the sides.
- **M31** (cars 327, 379) [ftp.funet.fi and urban-transport-magazine.com, looked at only]: the three front panes sit in one black frame without white between them, a cream cooler stands on the roof above the driver, one pantograph with a single
  arm, adverts up to the edge of the cream. The low middle section [the same photo of car 327]: the cream reaches down to about 1 m round tall windows and slants up at both ends, as do the
  outermost windows; one double door in the middle with a long pane per leaf and an orange strip along its top; smooth sides, a skirt that stands out below 0.47 m. The pantograph is on the front section, its knee ahead. All drawn since T10 round 68; the heights
  are measured against the skirt and the blue edge of the photo, and the section is longer than the real one (9.6 m), because all three have the same length in the game. Its inside is assumed.
- Roofs carry grey boxes and one pantograph, brown dust around it. Skirts are dirty near the wheels.
- Car width 2.65 m is a good ruler in photos (assumed standard figure).

**Tracks.** Järntorget: rails lie in worn concrete slabs, asphalt and old reddish paving with patches, **not one even bed of setts**.
Avenyn: asphalt. Stigberget: **asphalt from kerb
to kerb with the rails cut into it**, a double white line between the tracks and cars driving on them [stigberget]. Before #438 in the game all these
streets have a bed of setts (also Karl Johansgatan, -2895,1558). Three photographed streets, no sett bed in any. Rail heads shine, grooves are black, and the surface beside them is darker with rust-brown dust.

Where Vasagatan crosses Avenyn [avenyn-vasagatan] the tracks do lie in **pinkish-grey stone** `#b7aca8` in straight rows, for the length of the crossing only; asphalt starts again after it.

Marklandsgatan, on the viaduct [five photos, 2020 and 2026, tramtravels.com/stop/marklandsgatan, looked at only]: rails cut into **worn grey asphalt**, with cracks
along them, mended rectangles and puddles, weeds along the fence. At the stop the asphalt between the rails is red-brown. Grey railings on both sides. Drawn since T10 round 27.

**Other tram bridges** [the city's aerial photo of 2025, CC0, all of them looked at]: ballast with sleepers, also at the stops up there (Vågmästareplatsen, (-2835, -1238)) and over Säveån and
beside the motorway at (-768, -1218). Asphalt only at Marklandsgatan (from x = -2002 eastwards), at Axel Dahlströms torg, by the Central Station and over the motorway at Ullevi, on the bridges that are streets, and where
the path crosses at (-1315, -1487).
Until T10 round 56 all of them had asphalt. The lists are `STREETLIKE` and `LOOSE_OVER_WATER` in `src/features/track-beds.js`.

**Stops and own ground** [the city's technical handbook, tekniskhandbok.goteborg.se, read only: standard drawings 3543 Q and 3582 I]: street track is a concrete plate with
**asphalt on top, level with the rails**, at stops too; 1435 mm between the rails, two tracks at least 3.4 m apart, one surface from track to track. Outside streets
the track lies in ballast on sleepers. **Which stops are paved** [the city's aerial photo, 2025, CC0, 76 stops on their own ground looked at]: 27 have flat paving between the platforms, as light as the street and only a little redder (red over green 1.10 to 1.12 in linear light, the street 1.01 to 1.06), the
others lie in ballast or grass like the track around them (the list is in `src/features/track-beds.js`; left as they were: two in Mölndal, outside the photo, and a few in deep shadow or under trees). Squares
are flat too: the same pinkish paving goes on between the rails, no setts. All three curves of the triangle at (3440,-1190) are grass. Drawn since T10 round 45; before, every stop had two rounded banks of setts.
**Tracks in the street** [the same photo; every stretch of up to 70 m that the game had in ballast looked at, and the longer ones between x -2000 and 2000, z -900 and 2100]: the map often has no carriageway
under tram lanes, junctions, roundabouts and yards, so the game laid ballast there, also in Nya Allén, on Stigbergsliden, Guldhedsgatan, the street past Svingeln, Burggrevegatan and in both depots. All of
that is asphalt: 9 km of single track, and on 26 December 16 km more, a good part of it under the roofs of the depots. The list is `src/features/trams/street-tracks.js`; only what is plain to see is in it. Not clear in the photo, and left in ballast: (-1360,863), (1893,996),
(73,1995), (-2638,1290) and Lindholmen's new tracks, which were being built when it was taken. The longer ones outside that rectangle were looked at on 26 December, where a street or a yard is near
(Mölndal on the photo of 2021): most lie in ballast as in the game. Left in it on purpose, for sleepers show in the photo: the street on Guldheden from z 2317 to 2387, the tracks between the fences at Marklandsgatan,
the south-western way into the depot on Ringön (-460,-1540), the yard at (2263,-1921). At (-3448,2729) trees hide the ground, but paving goes in and comes out on both sides of them. Not looked at: ballast far from any street.
**Between the tracks** at Mariaplan, at the junction (-3262, 1990), in the depot in Majorna and up to Hisingsbron at (-225, -1222) the photo shows asphalt, not lawn: `JUNCTIONS` in `pipeline/asphalt_yards.py`, which unlike `YARDS` reaches up to the carriageways.
South-west of the first two the tracks do lie in gravel.

**Missing tracks** (25 and 26 December). Overture has a way that is both tramway and bus lane only as a road. OpenStreetMap has eight of them, 900 m in all, and `MISSING` in `pipeline/planned_tracks.py` adds
them: both tracks of Norra Hamngatan from Brunnsparken to Drottningtorget, the track to the west in Stampgatan from (588, -44) by the station to there, and Järntorget towards
Stenpiren. Första Långgatan west of x -925 keeps its gravel: on the photo the ground beside the rails is browner there than the asphalt further east.

**Crossings** [the same, "Övergångar över spår", 2023-10-24]: the surface between the tracks is black or grey asphalt; across the path a **yellow line** (slabs or thick paint); bollards 90 cm high,
NCS 8502-Y (nearly black), at its middle and as far out as possible at both ends, with a yellow reflector that shows a tram. Drawn since round 45 (`src/features/tram-crossings.js`) where a
footpath crosses track on its own ground. The sheet does not say how far from the rails the line lies: 2.3 m from the middle of the track is assumed. That every such crossing has one is assumed too.
Next to stops the aerial photo shows **broad, faded yellow bars** parallel to the rails, across all tracks, for example at (-2031,3321), (-2766,2309) and (2947,682): about 0.7 m wide, one every metre
(measured in the photo, 1 pixel is about 0.2 m). Not every stop has them; drawn at each footpath within 45 m of one, not on cycle paths
(the crossing at (-2031,3321) is one on the map, so it has none in the game).

**Platforms.** Cream edge stones, white ribbed strip, glass shelter, railing on the street side, blue stop signs, many waiting people.
**Stop signs** [the Marklandsgatan photos above]: a wide dark board, about 1.3 m by 0.45 m (judged by eye), at head height and a half: a light blue square `#38a3cd` with the
platform's letter in white on a black disc, beside it up to four lines, each number in its line's colour with the destination in white. Posts are thick and nearly black. The
operator's logo under the letter is left out in the game. Drawn on every platform since T10 round 38,
since T76 with the lines that really stop there and the letter it has on OpenStreetMap; the board is higher where more than three lines stop, up to five (assumed); where the game has no platform the sign stands at the nearest free place, its board along the track if it would hang over a street. No sign where no line stops. Not drawn yet: black-and-yellow posts at the end of the platform, dark brick-red paving.
**Long roofs** [the same photos]: over the whole platform, on both sides of the tracks and doubled on the south side: milky plastic sheets bent over thin black ribs, a nearly black steel frame, one row of
thick square posts, arms rising from each to both eaves. Drawn since T10 round 44 (`src/features/trams/barrel-roof.js`), 2 m wide (two of them stand 2.1 m apart), 3.05 m up to the eaves and 0.42 m of rise, all by eye.
**Wires.** Dense at Järntorget: a web of crossing spans with small ring-shaped junctions, against the sky from every direction.

More on Avenyn [bf A2, A5]: tracks flush in asphalt that is browner between the rails (`#999089`), long dark cracks beside the rails and
rectangular patches. The older tram in sun: blue `#7bcefd`, cream-white `#fffbef`, yellow step edges, black window surrounds with round corners, rivets and
hatches in the skirt, slight dirt low down.

**Tram bridges and what is below**: by Axel Dahlströms torg the bridge (map level 1) crosses a parking house whose height the map does not give; the game
guessed 13 m, later 8.8 m, and trams drove into its wall. It is one low storey now, dug into the slope (`pipeline/blocks/axel_dahlstroms_torg.py`); how it looks is assumed, no photo was
found. Where raised tracks cross or part, their decks are brought to one height (`src/bridges/tram-decks.js`); where one still lies up to 0.5 m higher, the rails lie on that (`onTop()` in `src/features/bridges.js`).

**Curves and switches**: a branch leaves its main track in the same direction and bends away at about 25 m radius in streets; the map draws a corner there. `pipeline/smooth_tracks.py` lays
such curves in the data (T10 round 39), and `street-wear.js` bends the rails between the points. Not drawn: the tongues, the frog and the point heating box of a real switch.

**Rails close up**: in asphalt or setts a steel head about 7 cm wide with a 4 cm groove on the inner side, the street running right up to them. In gravel and grass a plain head without a groove. Drawn so since T10 round 40. On the asphalt of the viaducts too, and bent through the curves there, since round 42 (`src/core/rail-curve.js`).

**Stops at night** (T10 round 52, no photo by night looked at): white strip lights under the roofs, the boards lit from within, and a lamp on the nearest tram pole where a platform had none within 13 m. All three are a guess after what such stops have.
**The ground at stops** (T10 round 53): the map has the roofs but not what they stand on, so 52 of 190 stood in the grass. `pipeline/stop_ground.py` lays asphalt under them and up to the platform (`stop-ground.json`); squares and setts stay. That it is asphalt is a guess.
**Stops on a viaduct** (T10 round 61; the city's aerial photo of 2025): only two of the 222 places where trams stop lie high up, Eketrägatan and the one by the footbridge at (-1290,-1486). At both, a pale platform runs
along either side of the tracks, its railing about 3.6 to 4.1 m from the middle of the track, with one roof of about 10.5 m by 1.6 m against the railing. Eketrägatan's are reached by stairs in the west and a path in the east, the other's from
the footbridge, which crosses the tracks on the level. `pipeline/tram_stop_decks.py` adds them as footways on the first level, so the viaduct gets wider there; the stairs and paths of the map ran into the tracks and end on the platforms now.
Whoever is up there asks with their height: `ctx.platformAt(x, z, y)`; without one it means the ground below. Test: `tests/viaduct-stops.mjs`. **A guess:** the height, 0.3 m above the deck as at other stops, and the look of the shelters. The masts of the wires go by their own height too: solid on the deck, and not in the street below.

**Trams beyond the map** (T10 rounds 64 and 66): they run their whole lines, over the tracks of `beyond-rails.js` and through the tunnels between them (`tunnels` in `public/data/tram-lines.json`), and turn where the line really ends. Only what lies outside
the land of the game is left out: lines 4, 8 and 9 to Angered, 1 and 7 for a moment by Tynnered, 11 to Saltholmen, 6, 7 and 11 between Kortedala and Bergsjön. The stops out there are the platforms of OpenStreetMap.
- **Tunnel mouths** (`src/features/far-tunnels.js`): Kortedala (3801,-4600), (3922,-5050), (3757,-4099), (3740,-4318), Frölunda torg (-3567,6238), (-3272,6048). The land has no cuttings, so each stands free: a front of concrete, dark behind it, and where a hill rises behind, a slope over it.
  Two short underpasses of the line to Biskopsgården (`OPEN` in `pipeline/beyond_rails.py`) are crossed on the level instead. **A guess:** the turning loop below Frölunda torg (`LOOPS` in `pipeline/tram_lines.py`), and the look of all six fronts.
- **Bridges over them** leave 5.2 m (`TRAM_ROOM` in `src/bridges/plan.js`). Mölndalsbron rises by about 3.4 m over the loop (`riseOver` in `outskirts.js`) and has a deck, railings and columns (`far-bridges.js`); **a guess:** where the columns stand, and how thick the deck is.
- **Streets that cross:** the rails lie in the surface; two tracks side by side lie level. No bays for parked cars on tracks.
- Where a track begins or ends on another, both need the same point, or trams cannot change there (`joints` in `pipeline/beyond_rails.py`): line 2 missed its loop in Biskopsgården (-4383,-2200) because of that.
No wires out there yet. The line to Frölunda by Axel Dahlströms torg and a track near Linnéplatsen were closed to trams since the first version ("a car park", "a house"); nothing stands on them now, so trams run there too. Tests: `tests/trams-beyond.mjs`, `tests/tram-lines.mjs`.

**Tracks beyond the map** (T10 round 65, `beyond-rails.js`): rails and a proper bed on all 138 km, where only the first 500 m had them. Seen in the aerial photo of 2025: ballast with slopes on open ground, one bed under tracks that lie side by side,
rails in asphalt through yards, squares and streets (no ballast there). A road or path that crosses above on a bridge does not count as such a street. Bridges begin at the tops of the two banks and stand on pillars, with room below; one with less than 2.5 m below it is
drawn as ordinary track, because the land of the game lacks the cut there (Kviberg, (3545,-3232)). Tracks that Overture tags as tunnel but that lie in the open at the station of Mölndal are in the data (`COVERED` in `pipeline/beyond_rails.py`).
**Guesses:** the pale concrete and parapets of the viaduct in Biskopsgården are from the photo, its thickness and the distance of its pillars are not; nor are the pillars of the railway's bridges. The heights are those of the game's land, evened out over 30 m each way for trams and 60 m for trains, and 8 m in asphalt.

**Shelters**: a stop within 10 m of a shelter of the map, on the same side of the street, gets none of the game's own (`street-details.js`); 81 stood within 5 m of one before.

## The lines, from 13 December 2026
[The operator's line map of that day and its news page on the change; OpenStreetMap's 24 route relations, ODbL, as of 20 December 2026; T76, 27 December.] Twelve lines, every one as often as the next (8 minutes apart in the
peaks, 10 by day), so the game has trams on each in proportion to its length. Number box and digits in the line's colour:

| Line | From | To | Colour, digits | Runs by |
|---|---|---|---|---|
| 1 | Tynnered | Östra Sjukhuset | white, dark | Stenpiren |
| 2 | Högsbotorp | Biskopsgården | yellow, dark | Seminariegatan, Vasaplatsen, Grönsakstorget, Brunnsparken |
| 3 | Marklandsgatan | Kålltorp | blue, white | Mariaplan, Järntorget, Vasaplatsen, Valand, Brunnsparken |
| 4 | Mölndal | Angered | green, white | Korsvägen, Valand, Brunnsparken |
| 5 | Länsmansgården | Östra Sjukhuset | red, white | Lilla Bommen, Brunnsparken, Korsvägen, Virginsgatan |
| 6 | Länsmansgården | Kortedala | orange, dark | Järntorget, Sahlgrenska, Korsvägen, Scandinavium |
| 7 | Tynnered | Bergsjön | brown, white | Sahlgrenska, Vasaplatsen, Brunnsparken |
| 8 | Frölunda | Angered | purple, white | Sahlgrenska, Korsvägen |
| 9 | Kungssten | Angered | light blue, dark | Järntorget, Grönsakstorget, Brunnsparken |
| 10 | Guldheden (Doktor Sydows Gata) | Lindholmen | light green, dark | Chalmers, Valand, Brunnsparken, Lilla Bommen |
| 11 | Saltholmen | Bergsjön | black, white | Fjällgatan, Stenpiren, Brunnsparken |
| 12 | Mölndal | Lindholmen | turquoise, dark | Korsvägen, Scandinavium, Drottningtorget |

Left out: line 13 (five trips on weekday mornings, one way only) and the museum trams. **The stops Lana and Ekedal closed on 13 December 2026**; the map still has them. It also has places where no line stops (Älvsborgsplan, the
reserve stops by Vasa Viktoriagatan, a third pair at Brunnsparken, two at Marklandsgatan, one at Wavrinskys Plats): on tracks of a line they are out of `STOPS` in `src/features/trams.js`, or its trams would stop there.
`pipeline/tram_lines.py` fetches the lines, `src/features/trams/lines.js` finds each on the game's tracks, both ways, and `tests/tram-lines.mjs` rides them. A new timetable: change `LINES` in the script and run it.
**One track for both ways**: the bridge over Slakthusgatan (2262,-2470), on the way to Angered. The data has it in one direction only; `SINGLE` in `trams.js` adds the other, and one tram waits for the other there.
Sources: [line map](https://www.vasttrafik.se/globalassets/media/kartor/linjenatskartor/sparvagn/480580_sparvagn-stombuss-bat_a3.pdf), [closed stops](https://www.vasttrafik.se/om-vasttrafik/nyhetsarkiv/forandringar-i-sparvagnstrafiken-hallplatserna-ekedal-och-lana-dras-in/),
[how often](https://www.vasttrafik.se/globalassets/media/dokument/styrelsehandlingar-och-protokoll/moten-2025/13-juni/nr-11.1-trafikplan-2026_rev.pdf) (page of the trams), OpenStreetMap relations 5455642 and 5455643 (line 1) and those in the script.

## Railway beds from above
[The city's aerial photo, 2025, CC0, twelve places from Olskroken to Sävenäs and Backaplan looked at.] A track bed is a warm brown, 0.3 to 0.4 times as bright as a sunlit street beside it, brownest between the rails; the sleepers are hardly lighter
than the stones, and the rails are thin brown lines. The concrete edges of a railway bridge are 1.3 to 2 times as bright as its bed. Between two tracks up to 11 m apart lies ballast or grey gravel, never grass, and no bush.
The game lays the bed and the ballast between the tracks in `src/features/track-beds.js` (railway up to `YARD`, trams up to `BESIDE`; not on a road, on a bank or over a track in its cutting), and `trees.js` plants nothing there.
The rest of a yard, between and beside its tracks, is grey stone, not lawn: darker than a street in the sun, lighter than old ballast (brightness in the photo 139, against 168 and 122 of 255). `pipeline/rail_yards.py` reads it off the photo into the ground (`landuse.json`, `yard: 24`): 62 ha of
stone, partly under the ballast of the tracks, and 1.6 ha of grass where the photo is green. Where the photo is blank (Mölndal) it changes nothing. What stands under a viaduct on its own stays as it was. After new tracks or a new photo run it again; `tests/rail-yards.mjs` looks at ten places between tracks.
At Olskroken seven tracks had no gauge in the map, so they got no wires, and the three of them on the viaduct no deck: they lay on the ground under it. Two disused sidings there are left out (`pipeline/planned_tracks.py`). A track that parts from a bridge over water at a switch starts at its height, and if it is a bridge too and
runs right beside, it keeps that height (`raise()` in `src/bridges/raised.js`; `tests/tram-decks.mjs` compares both sides of every switch).
The tram's bridge over Slakthusgatan (2264, -2500) lies in ballast as well, like nearly all tram viaducts (see "Other tram bridges").
The detailed map ends at z -2538, on that bridge. Beyond it `src/features/beyond-rails.js` lets all five tracks go down from the height of the bridge by 1.5 % until they meet the ground, in ballast between two concrete walls: the railways by about z -2600, the trams by z -2760. How the land out there really carries them has not been looked up.

## Pavement where streets cross the tracks
A pavement is laid along each street wherever nothing else covers the ground, so scraps of it, raised and with kerbstones, were left between two tracks and in the middle of junctions (Järntorget, Lindholmsallén, Varbergsgatan). `pavedScraps` in `street-details.js` leaves out those shorter than 4 m that lie between two tracks, or within 3 m of a track where the ground is paved anyway. A corner of grass beside one track keeps its kerb. Test: `tests/track-scraps.mjs`.

## The turntable in Sävenäs (3086,-2023)
City's aerial photo of 2025 and its survey of the ground (T10, 25 December). A round pit, 10 m from the middle to the wall, with a pale ring of concrete about 0.75 m wide round it and a floor of brown earth 1.5 m below the yard.
The bridge lies about 11 degrees north of east on the photo; in the game 8, where it meets a track of the map at either end. It has one track in the middle, a walkway of grey sheets some 2 m wide north of it, a pale narrow one south of it, a hut or cabinet at the north-eastern end and a landing with something dark on it at the south-western end.
Tracks lead from the pit to the wall of the roundhouse, so none of them ends at a buffer stop. Eleven of them are on the map, and two more tracks lead away from the pit; the photo shows a few more in the south, half under asphalt, which the game does not have.
**A guess:** girders, pivot and wheels under the bridge, the railings, the look of the hut, and the gates (4.3 m high, 3.5 m wide, 2.9 m where two tracks lie close).
**Left out:** a small sunken landing in the wall in the north-west (3076,-2027), and the engines and vans that stand in the yard on the photo.

## The coaches on the sidings at Marieholm
[The city's aerial photo of 2025, straightened along each track; T10, 26 December.] West of the main line, x 2170 to 2240, z -3440 to -2880, about 110 old coaches, vans and wagons stand on nine sidings, many coupled close, with a steam engine by the level crossing
at z -3045 and a shed about 5.5 m wide and 149 m long over the westernmost track, its roof two thirds rust and one third pale sheet. Most coaches measure 22 to 23 m, most vans 7 to 14 m, all about 3 m wide. Where each begins and ends and the colour of its roof
are in `src/features/trams/yard-wagons-list.js`. The ground is grey stone, reddish gravel west of the shed. **A guess:** the colours and windows of their sides, the type of the engine, what lies in the open wagons, and the shed's walls and doors.
