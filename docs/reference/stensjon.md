# Stensjön (Mölndal, beyond the map's south-eastern corner)

x 3420 to 4560, z 4735 to 5168, and x 4640 to 4760, z 4750 to 4840: Stensjökyrkan, and the villas, terraces and flats round it. Until 25 December nearly every house here was one of the plain boxes of `outskirts.js`.
Houses: `pipeline/stensjon.json`, 257 houses, the church in five pieces and 114 garages and sheds (put in by `pipeline/krokslatt_sheds.py`), looks: `src/buildings/districts/stensjon.js`.

## Read off sources
- **Outlines and places**: Overture Maps, not checked against a photo: the free aerial photos of the City of Gothenburg end at about z 4750. Sheds under 12 m2 are left out.
- **Stensjökyrkan**, (4003, 4951), built in 1973 to drawings by Kjell Malmqvist, extended in 1986 and 2005. From the national register of buildings (text of 2002 to 2005, four photos and the measured drawings of 1978, used as
  reference only) and the parish's own history: yellow brick; a square nave under one steep slope of copper, highest over a closed wall to the south-east; the bell of 1674 in an opening at the southern end of that wall; a
  glazed hall with green frames to the north-west; the parish rooms of 1986 under hipped roofs of red tiles, one floor at each end and two in the middle; the folded wall towards the street of 2005 (on the map).
- Which houses are flats, terraces and a school: OpenStreetMap.

## Guesses
- **All villas**: height, roof, colour and material. The houses of one size along the short streets north and north-east of the church are drawn as one kind, low brick villas of about 1970 with dark roofs; all others are a mixture of the
  ages and colours usual here, by lot.
- **The flats** at (4360, 5029), (4030, 5016) and (4395, 5036): three floors, yellow brick, red roofs. **The terraces** at (4047, 5085): two floors, brick, six homes of 6.2 m each, their doors in pairs on the side of the street (the sheds there leave a gap every 12.4 m).
- **The large house** at (4036, 4902), a nursery or a school: brick, one high floor, a flat roof. The restaurant at (4464, 4868) likewise.
- **Ten blocks** round (4720, 4790), the last of Stensjöberg: drawn like the cubes north of them, two floors, white or dark, flat roofs.
- The church's heights: from the drawings, on the game's ground, which is flatter than the real one. The cross over the nave and the copper's dark edge are missing, and the roof of the glazed hall is flat instead of sloping.
- Doors stand where the game puts them.

## The yards
`pipeline/mapped/stensjon-villas.json`, written into `src/yards/far/stensjon-villas.js` by `python3 -I pipeline/mapped_places.py data-raw public/data stensjon-villas`. It also covers the cubes of Stensjöberg, x 4460 to 4636, z 4612 to 4760.
`"standing": 1` there means that the houses stay as they are, in `buildings.json`: only what lies between them is made.
- **From OpenStreetMap**: the car parks, the walks and the small streets.
- **Guesses**: which villa has which drive, its path to the door, the hedges between the gardens and how many cars stand on the car parks. The free aerial photos show only the northern edge.
- The doors and the gates of the garages are those the game draws, in `pipeline/mapped/doors/stensjon-villas.json`. Changed a house? Then `node pipeline/drawn_doors.mjs stensjon-villas` first.
- A drive goes from the gate to the nearest street, as wide as the garage where there is room; the two garages by the school have theirs to the walk there.
- A path goes from the door with the shortest way to a street or a walk, round the corner of the house if it must. Only the block at (4691, 4790) has none: its shortest would be over 20 m, side by side with those of its neighbours.

## The northern edge
`src/yards/far/stensjon-north.js`, x 4004 to 4401, z 4386 to 4734: the tall flats, the school, the preschool, the villas beside them and the six new houses on the meadow. Drawn by hand on the city's aerial photo of 2021 (CC0), which ends
near z 4750; change it in the file itself.
- **From the photo**: the upper deck and the three lower courts of the flats, the car parks and their rows of bays, the turning loop and the sand yard of the preschool, the delivery yard, the drives of the villas, the slab paths, the green islands.
- **Guesses**: how many bays are taken, the way from the street to each of the six new houses (built after the photo), and which play things stand in the sand yard.

## Left as they were
What lies south of z 5168, where the height grid of the city ends (stensjon-south.md), and the **streets, paths and trees**, which are Team A's.
