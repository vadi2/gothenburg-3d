# Houses in Masthugget, Majorna and Sandarna that stood too high or too low

The heights here are the roof edges in the city's base map (CC0), and the ground is the foot of the walls in the same map. All in metres over the sea; the game's zero is 2 m over it. The shapes seen from above come from
the city's aerial photo of 2025 (CC0), storeys from OpenStreetMap where it has them. **Nobody has checked these houses against a photo from the street.**

| House (x, z in the game) | Roof edge | In the game before | Source of the parts |
|---|---|---|---|
| Hall by the river, between Andréegatan and Första Långgatan (-1360, 761) | 24.8 in the middle; wings 5.2 to 9.3 | one box, 7 m high | base map; OpenStreetMap has 24.5 m as its height |
| Low row on Tredje Långgatan by Masthuggstorget (-1321, 929) | 12.3 | 28.9 m high | base map |
| Two low houses in the yard behind it (-1255, 890) and (-1251, 898) | 11.6 | 28.9 m high | base map |
| Roof garden on the south side of the block (-1243, 980) | 11.8 | 19.5 m high | base map, aerial photo |
| Garden deck at Nordostpassagen (-1158, 1700) | 34.5, level with the ground to the west | a house of four floors | base map, aerial photo; the entrances 61A to 71 are on the storey below (OpenStreetMap, level 0) |
| Works at Knipplagatan (-3510, 2838) | 36.0, 36.7 and 33.3 | a house of four floors | base map |
| Low part of Dalheimers hus (-2886, 1949) | 27 | ground and height from elsewhere than the survey | base map |
| Oljekvarnsgatan 8 to 14 (-1941, 1457) | 30.1 | ground and height from elsewhere than the survey | base map; five storeys in OpenStreetMap |

**Measured:** outlines, roof edges, ground. **Assumed:** the colour and material of every wall, the windows, that the high part of the hall has none, and what the hall is used for.

The footpaths across the garden deck are taken out in `pipeline/paths_at_new_houses.py`: they run on its roof, and the game, which has one level of paths, cut tunnels through the flats below for them.
