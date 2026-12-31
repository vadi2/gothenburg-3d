# Water and quays

The river's colour under cloud, in the evening and in sun: [The river front](river-front.md#the-rivers-colour-t17).

Seen [canal]:
- Canal water is **olive-black** (`#3d4543`) where it mirrors walls and trees, blue-grey (`#718aa0`) where it mirrors sky. Small wind
  ripples, long soft reflections of the walls, white only behind boats. The game's canal is an even pale blue-grey
  (`#6e8994`) from bank to bank: right for the sky reflection, but walls and trees are not mirrored and nothing turns dark.
- Walls are **large granite blocks**, pinkish brown: `#9b8066` lit, `#816b55` darker. Rows of about 40–60 cm (estimated from people),
  not all equal. A dark wet band with green growth at the waterline, weeds in joints, pale lime runs.
- The water lies about 2–2.5 m below the street (estimated). In the game it looks much closer to street level (100,62, looking west; not measured).
- One side has a low granite edge with **granite bollards and chain**, trees and hundreds of parked bikes; the other has a green-black
  tube railing above the wall, then the tram stop.
- Tour boat: long, flat, open, off-white with a yellow line, no roof, full of people in rows.

Vallgraven [moat]: grass banks down to a rough stone wall, willows and limes over the water, stone bridge with balusters.

River quays [packhuskajen, fishermen]: granite edge, wide flat steps down to the water, granite posts with chain, black iron mooring posts.

## The river
Seen [opera-dusk, majorna-air]:
- From the air by day the river is **nearly black**, a little blue-green, and smooth, with long V-shaped wakes; no visible waves.
- At dusk it mirrors the sky almost completely (`#969a9c`), and red walls and white masts appear as long broken stripes under the objects.
  The game's river has steep, high-contrast ripples and hardly mirrors the opera at all.
- The south shore west of Masthugget is ferry terminal, parked lorries, large asphalt areas and pontoon quays, then the road, then houses.

## At night
Seen [canal-night, night-ljus, night-guide]:
- The canal is **smooth and nearly black**, `#141416` to `#362e28`, with long unbroken gold streaks (`#a86e2f`) under every lamp and window, and red
  or blue ones under signs. The river by Älvsborgsbron does the same: yellow and white streaks from shore to shore, straight down towards the viewer.
- By Feskekörka the water is still enough to mirror the whole building.
- Game at -190,108 facing east, 22:30: blue water with strong small ripples in Standard, darker in Cinematic; in both only two short broken
  streaks, although a dozen lamps and hundreds of lit windows stand along the far side. Calmer water and a streak per light would do most of it.
- Around the canal: walls lit warm `#bb8441` from below, a light line along some eaves, the granite quay wall lit only near lamps.

By day the canal in Cinematic is now dark grey-green, close to the photo; Standard is still light blue (seen from above at -5,-20).

## The canal in full sun, and the Mölndalsån in Gårda
Seen [vastlanken]: Stora Hamnkanalen from the middle, looking both ways on a clear day. Away from the sun the water is **dark blue** `#304251`; under sunlit
houses it turns **brown** `#7a675b`, a blurred stripe as wide as the house, drawn out towards the viewer. Fine even ripples, no white. Walls `#968377` in sun.

Seen [garda], Åvägen: a slow narrow river, near black with small ripples, whole trees mirrored in it. West bank: lawn and big trees down to the water. East bank, by the street:
- a **solid granite parapet** `#a29d9b` about 0.6 m high (estimated), top flat and wide enough to sit on;
- on it a square granite block with slanted sides every 3 m or so (estimated), joined by a **heavy black chain**;
- then a footway in the Göteborg pattern: two lines of smooth slabs `#b5b4af` with three or four rows of small setts `#938d85` between, moss along the parapet;
- black cast-iron lantern posts, then a sett strip and parked cars.

Game at 1507,850 facing north: light blue water `#6e8387`, a low plain kerb where the parapet should be, footway on the house side only, and a barge with
containers on a river that real boats of that size cannot be expected on (assumed).

## Piers and marina pontoons
Not from photos: the map (OpenStreetMap by way of Overture) has 163 piers as outlines or lines, and 155 of them stand in water:
`src/bridges/piers.js` draws 125 as piers on piles, `src/bridges/pontoons.js` the 30 floating ones of Sannegårdshamnen.
Known from the map: where they are and their shape. **Assumed**: timber up to 6.5 m wide and concrete above that, 0.2 m over the quay, 2.4 m wide where the
map has only a line, a pile every 4 m. Some are floating pontoons in reality, or have a railing. The boats beside them are made up (`pipeline/build_boats.py`).

## The old bridges in town
Read on Swedish Wikipedia, one article per bridge; no pictures, unless it says so. Colours are not described there.
- **Kungsportsbron**, 1901: two flat arches (segments of a circle), Bohuslän granite, balustrades with balusters, cast-iron candelabra; 45 by 23 m. The granite is [reddish brown](moat-bridge-and-vasaplatsen.md). In the game since T17's
  round 23. The lamps are off a photo of 2025; one stands where the map has each of the six.
- **Vasabron**, 1907: girders in two spans on one pier, 18 m wide, wrought-iron railings; rebuilt 2019 with the old look. Grey-green riveted girders that deepen towards the pier, a coved edge
  with small brackets, six thin rails with pale green plaques and round medallions, a tall mast over the pier with the name on it, round-topped granite stones.
- **Tyska bron**, 1863: iron girders in three spans, 40 by 9 m, eight lamp posts and railings of cast iron. Read off the city's document of 2025
  ([photos](photos.md): `canal-walls-2025`): all its iron pale green; between big pillars of granite, as high as the railing and each with a lamp of one lantern, a straight girder at the southern end and a flat arch
  with crossed bars in the middle; the railing has a cross with a diamond over it in each panel, below a thick darker rail. The aerial photo of 2025 has the piers 15 m from the northern quay and 13 m from the southern.
  **Built** in `src/bridges/old-green.js`, with the next four. Assumed: the northern span like the southern.
- **Fontänbron**, at 71,41: iron, 1864, widened since, one span (Swedish Wikipedia). It is about 40 m wide: the outer edges run from 51,40 to 53,51 and from 90,27 to 93,38 (aerial photo of 2025). Nearly level. On its western side
  (`canal-walls-2025`, p. 16) a flat green arch, crossed bars in its corners, pillars of granite with lamps, a railing with crosses only in its upper half. Assumed: the eastern side alike.
- **Brunnsparksbron**, at 127,25: a footbridge of 1990 with four lamp posts, 5 m wide; a flat green girder, a railing like Fontänbron's with a low frame below the crosses. Before and behind it, at 112,28 and 143,19, a green beam
  of steel lies from one quay to the other between two buttresses. In the game these lie higher, or the tour boats would not fit below.
- **Fredsbron**, at 175,11: for people on foot, 9 m wide, lamp posts of an old model at its ends; crosses and diamonds in its railing, square stones at the corners.
- **Palacehusets personalbro**, at 236,-8: about 3 m wide, two lamp posts. Assumed: that it looks like the others.
- **Kämpebron**, 1925: an arch bridge, heads of warriors and lions in relief on railings and abutments. **Built** in `src/bridges/kampe.js`: one arch with a keystone, green railings, warriors, stars and lions; its pavements lie a kerb above the road.
- **Stora Bommens bro**, "Osthyveln", the outermost bridge, at -475,83 in the game, where the canal meets the river: the city's first swing bridge, of about 1860, for the harbour railway, with
  two tracks from 1894. Its floor was replaced about 2015 and no longer turns; the old outer girders and railings stay on it as scenery. For people on foot and bikes. Read off photos of 2019 and 2025
  ([photos](photos.md): `bommen-2019`, `canal-walls-2025`): sage green plate girders, shallow at the ends and about 1 m deep in the middle; a railing of panels, each with a cross below a strip of mesh; on its
  inside a railing of galvanised steel; below the middle a drum nearly as wide as the bridge with a ring of wheels, on a ring of stone and a low apron; old piles with two heavy timbers on the
  side towards the town; the deck nearly level. The map in the city's document gives about 36 by 13 m. **Built** in `src/bridges/bommen.js`. Assumed: heights, the row of piles north of the drum.
- **Residensbron**, the next one, at -434,90: a road bridge taken into use in 1963, two roadways of 8 m with 3 m between them, 1.8 m clear in the middle and 1.2 m by the quays (Swedish Wikipedia, "Stora Bommen").
  In the photos of 2025: a plain band of concrete, nearly flat, a dark green railing of close upright bars, ends of dressed granite. **Built** in `src/bridges/residens.js`. The two are easily taken for each other:
  the outer one was called Residensbron too after 1894.
- **Rosenlundsbron**, 1999: the riveted lattice girders of the swing bridge from 1921 are its railings; a pier of natural stone in the middle. **Taken down in May 2019 until the railway works end** (written, [station sites](station-sites.md)): don't build it now.
