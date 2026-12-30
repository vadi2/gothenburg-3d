# Houses in Masthugget, Majorna and Sandarna that stood too high or too low

The heights here are the roof edges in the city's base map (CC0), and the ground is the foot of the walls in the same map. All in metres over the sea; the game's zero is 2 m over it. The shapes seen from above come from
the city's aerial photo of 2025 (CC0), storeys from OpenStreetMap where it has them. **Nobody has checked these houses against a photo from the street.**

| House (x, z in the game) | Roof edge | In the game before | Source of the parts |
|---|---|---|---|
| Hall by the river, between Andréegatan and Första Långgatan (-1360, 761) | 24.8 in the middle; wings 5.2 to 9.3 | one box, 7 m high | base map; OpenStreetMap has 24.5 m as its height. The survey's outline is 283 m² smaller than the one the map had |
| Low row on Tredje Långgatan by Masthuggstorget (-1321, 929) | 12.3 | 28.9 m high | base map |
| Two low houses in the yard behind it (-1255, 890) and (-1251, 898) | 11.6 | 28.9 m high | base map |
| Roof garden on the south side of the block (-1243, 980) | 11.8 | 19.5 m high | base map, aerial photo |
| Garden deck at Nordostpassagen (-1158, 1700) | 34.5, level with the ground to the west | a house of four floors | base map, aerial photo; the entrances 61A to 71 are on the storey below (OpenStreetMap, level 0) |
| Works at Knipplagatan (-3510, 2838) | 36.0, 36.7 and 33.3 | a house of four floors | base map |
| Low part of Dalheimers hus (-2886, 1949) | 27 | ground and height from elsewhere than the survey | base map |
| Oljekvarnsgatan 8 to 14 and Djurgårdsgatan 47 (-1941, 1457) | 30.1 in the middle, 31 to 31.8 at the east end, 32.9 at the west end | one house, whose street side was a bare base 3 m high | base map. Its six stair sections step along the slope; the cuts lie half-way between the entrances, which are OpenStreetMap's address points (they lie in the middle of the house; that the doors are on the street is assumed), and the eaves of each are read off between the corners that the map has. OpenStreetMap has five storeys for all of it; drawn at 14 A and B, where the eaves are 2.8 m higher, and four elsewhere, where there is room for no more. Balconies along the yard: aerial photo, their form is assumed |

The slope up from the street is real at Dalheimers hus and Oljekvarnsgatan (the survey's ground, 17 to 23 m over the sea at the latter): the upper side of the first stands 4 to 6 m in the hill, that of the second up to 4 m.

**Measured:** outlines, roof edges, ground. **Assumed:** the colour and material of every wall, the windows, that the high part of the hall has none, and what the hall is used for.

The footpaths across the garden deck are taken out in `pipeline/paths_at_new_houses.py`: they run on its roof (the one that goes on along the ground to the north keeps that part), and the game, which has one level of paths, cut tunnels through the flats below for them.

## The garden deck at Nordostpassagen and the yards below it (-1158, 1700)

`src/yards/nordost-deck.js`, since 29 December. **Seen** on the city's aerial photo of 2025, to about half a metre: the walk of pale slabs along the deck, the beds beside it, slabs across to four doors of the long house, a pale roof over each door, the
wide part in the south with lawns, beds and slabs; below it two yards of sand with grass, playhouses and toys, dark roofs over the two ways to the entrances in the wall (the map's footways run right under them), and bare soil and slabs south of them. The four half-round bays along the wall are in the city's survey (drawn as low steps of a box, not round).
**Measured** on the laser scan: the walk lies 33.7 m over the sea (the game has it at 34.4, just under the roof edge of the table above), the ground east of the wall about 29.5 m, so the wall is some 4 m high. The game's hill used to climb it halfway: `COURTS` and `FLAT` in `pipeline/level_streets.py` lower that.
**Assumed:** every height of playhouses, roofs, sails, beds and shrubs, the posts, the railing along the edge (the photo shows a thin line), that the playhouses are of brown boards, and which toy is which.

## Four courts between the houses by Majviken (-2640, 1330)

`src/yards/majviken-decks.js` and `pipeline/blocks/majviken_decks.py`, since 30 December. The map had one house of 3 by 3 m there, a scrap left of the base map's outlines, and lawn round it.
**Seen** on the city's aerial photo of 2025, to about half a metre: a paved court with a long glazed room along the red-brick house, tables and round tubs; a sedum roof with paths of red; a small court with a white hut under a red roof;
a large court with a round pool, a floor of boards with tables, beds, three hedges and rough green up the hill, and a white wall along its western edge; the ramp from Karl Johansgatan's side down to the first one's foot.
**Measured** on the base map, less the game's 2 m: outlines, and the paved court 14.6, the sedum roof 16.2, the large court 19.6 m.
**Assumed:** the height of the small court (14.6, from the shadow the sedum roof throws on it), the heights of everything that stands there, the railings, the boards round the beds, the low wall between the hill and the southern corner of the sedum roof (the hill of the game lies up to 2 m above it there), and that the ramp ends at the door of a garage.
Nobody has checked it against a photo from the ground.
