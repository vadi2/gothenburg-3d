# Änggården's row houses and pairs, home by home

197 homes in 51 rows and pairs between Fyradalersgatan, Änggårdsgatan and Torild Wulffsgatan. In the game: `src/buildings/districts/anggarden-rows.js` (colour, roof, dormers) and
`src/features/anggarden-doors.js` (doors, steps, canopies). The pair at -1163,3125 is one house on the map and in the list. Not in it: Änggårdsplatsen, the rows of 1939 along the main road, the villas.

Sources: the city's aerial photos of 2015, 2017, 2019, 2021, 2023 and 2025 (CC0, in the credits already), and the city museum's conservation programme for Gothenburg, volume 1, part 2,
printed pages 242 to 246 (its text and black-and-white photos, used as reference only).

## Measured on the aerial photos

- **Roofs.** One ridge along the street over each row and each pair, also where the map draws every half deeper than it is wide. Rows and pairs with hipped ends: 15 of the 51; all others are gabled.
- **Two rows that turn a corner**, at their western ends, by Storängsgatan: from -1158,3006 to a wing at -1196,2965, and from -1180,3038 to a wing at -1232,3013. The ridge turns with them, the outer corner
  and the end of each wing are hipped. The first of them is one outline on the map. It is cut (`pipeline/blocks/anggarden_corners.py`) in five places, to about a metre: at four a chimney stands on
  the ridge, the fifth, at -1162,3002, is only seen in the tone of the tiles.
- **Dormers.** One for each home, under reddish sheet: on both slopes, or one to the street and two to the garden (1 row), or only towards the garden (11 rows), or none (1 row), or on all but the first and last home (1 row). In pairs they stand about 1.9 m from the wall between the halves.
- **Walls.** Where a wall stands in the sun and leans into view, its colour was read in up to six years: how much yellower than grey. Below 2.5: white, 133 homes (seven of them, the northern corner row, only read by eye in 2023). From 2.5 in at least two years:
  cream, 14. From 6: pale yellow, 7. None of those read is grey, green or pink. The method only accepts bright walls, so a dark one would come out as "not readable", not as dark.
- **The street side** of every row: the long wall nearest to a street in the game's own map.

## Measured by the city's survey

- **Where the doors are.** The survey (Baskarta, CC0) has the stairs of buildings, 107 of them at the long walls of these homes: 79 in front, for 75 homes, and 28 behind, for 21. `pipeline/anggarden_stairs.py` reads them, and the door stands
  in the window bay nearest to its stair, so up to 1.8 m off (2.5 m for one of the two in front of the pair at -1163,3125, as each half has its own). Of two stairs in front of one home, one within half a metre of the neighbour's wall is not used. Behind the southern corner row four houses have two or three.

## Written or seen in the conservation programme

- **1920s:** two floors of wood, hipped tiles, upright boards, windows in strong surrounds, prominent entrances. Fyradalersgatan 36: a dark panelled door under a glazed bar, white pilasters, a curved
  pediment on a cornice, dark steps with rails. Fyradalersgatan 44: a triangular pediment. Neighbours differ in tone.
- **1930s:** gabled, upright boards with battens, plain surrounds, little decoration. Fyradalersgatan 66 to 72: a flat canopy over each door, about six steps with iron railings.
  Änggårdsgatan 6: a flat hood on a plain surround, a door with five panes lying one above the other, a lantern beside it.

## Guessed

- The colour of 39 homes that no photo shows in the sun, nearly all in rows that face east or west: white, every third cream. They have a capital letter in the list.
- That every hipped row has the entrances of the 1920s and every gabled one those of the 1930s: the programme shows a few of each.
- Where the survey has no stair, which bay a door is in (the middle one of three, the left one of two; at the outer ends of a pair), the colours of the doors, which pediment is curved, and the plain doors to the gardens.
- The number of steps follows from the ground in the game: a railing from half a metre up, and they turn along the wall where they would end in a street or path. Where a path runs close to a door the landing is only 0.5 to 0.9 m deep.
