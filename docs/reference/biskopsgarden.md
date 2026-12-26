# Biskopsgården, Länsmansgården and Svartedalen beyond the edge of the map

x -4500 to -2600, z -3200 to 700: the part of Hisingen that `build_city.py` cuts off. Until 25 December the game drew a plain box there for every house. Now it has the 1531 outlines of Overture Maps
(`pipeline/beyond_edge.py`, strip `northwest`): the eaves of 1369 measured in the city's base map, the roofs in the colour of the aerial photo of 2025, and a look for each of the 202 big ones and 52 pieces of terraces
(`src/buildings/districts/biskopsgarden.js`).

## Seen in the aerial photo of 2025 (compared with 2019)

| Where (x, z) | What |
| --- | --- |
| Seven towers (-4400,-1299 to -4464,-1050) | 26 by 26 m with notched corners, 26 to 31 m high, dark flat roof with one long lift house; ochre fronts with upright bands of narrow windows |
| Six more (-4349,-925 to -4246,-854) | the same plan, 22 to 32 m, white to pale cream; solar cells on three; the one at (-4290,-826) stood in scaffolding |
| Slabs of three floors (-4302,-1175 and round it; -4459,-879) | about 11 m, low gabled roof of red-brown sheet, peach end walls, white balconies, up to 144 m long |
| The same in Länsmansgården (-4400,-3147 to -4342,-3002) | dark grey sheet with solar cells on the west side, cream end walls |
| (-4450,-2679), (-4406,-2708), (-4366,-2744) | grey-green sheet, walls of a pale red-brown, white balconies |
| Four slabs of 22 m (-4066,-3074; -4062,-2985; -4058,-2897; -4086,-2806) | two under pink sheet, two under red-brown, cream walls |
| (-4301,-1932), (-4248,-1489), (-4306,-1623) | long bent houses under orange tiles, about 11 m |
| Slabs of 20 to 27 m (-4230,-1794; -4196,-1642; -4183,-1542; -4169,-1465) | flat, dark or grey-green, a row of lift houses, white walls |
| Four round a green (-4354,-532; -4296,-566; -4260,-509; -4307,-439) | seven floors, stepped fronts, white; balconies to the east or south |
| The square at (-4440,-570) | one and two floors, flat grey roofs with edges of green copper |
| (-3984,-3150) and round it | angled houses under orange tiles, pale red walls |
| (-2705,-2698), (-2669,-2645), (-2611,-2595) | angled blocks of three floors under red tiles, a hipped roof |
| Terraces (-3012,-2891 to -2883,-2752) | two floors, cream walls, flat dark roofs, each a step from the next, green caps on the chimneys (not drawn) |
| Rows of about 2020 (-4020,-1771 to -3988,-1637) | two floors, white, pale grey sheet |

## Streets and the square (T16, 25 December)

- 1,952 streets and paths with the widths, pavements and crossings of Overture Maps, OpenStreetMap and the city's survey of kerbs (`pipeline/beyond_edge_streets.py`), instead of the bare ribbons of `outskirts.js`.
- Bays along the aisles of car parks the game works out itself. Trees that the map has between them, within 8 m of the lane, are left out: cars stand there in the game.
- Vårväderstorget (-4445,-580): reddish slabs with a pale grid from wall to wall between the shops (`pipeline/varvaderstorget.py`; the game has its usual setts and slabs there), asphalt on both sides.
- Still grass: yards and forecourts that are on no map, playgrounds and pitches. The square's benches, beds and round seats are missing.

## Left out, or lower than the map has it

24 outlines have no house in the photo of 2025: lawns, playgrounds, a school's pitches, car parks (`GONE`). Three parking decks would have come out 13 m high from their size (`LOW`).

## Not known

- One big house stands across the western border, (-4519,-2343); it is still six boxes (`ACROSS` in `src/features/outskirts.js`).
- Walls that show in no photo from above have the colour of those that do; that some are brick is judged by the colour alone. No photo from the street was at hand: Wikimedia Commons answered 429.
- 162 heights are guesses by size (sheds 2.5 m).
- The balconies' colour and the storeys of the ground floors.

## The west of Tuve (x -4000 to -3250, z -3450 to -3200)

Read off the city's aerial photo of 2025; outlines from Overture Maps, heights from the city's survey (22 of 186 not measured and one measured wrongly: 15 judged by their shadow, to about 0.3 m, the rest by their size).

- Villas on both sides of the through road, which has a slower street along each side. The tiled roofs, red and orange, are the minority: most are dark grey sheet or felt. Thirteen have solar panels.
- At (-3307, -3256), between the road and a side street: a shop with a restaurant, a dark wing with a ridge and a lower grey one with a flat roof, seven places for cars before it.
- (-3619, -3448): only the foundation of a house in 2025. No house in the game.
- By (-3630, -3235): a playground with sand, a round red surface and a green court beside it. Not in the game yet.
- Not known: the colours of the walls, doors and windows. No photo from the street was found.
