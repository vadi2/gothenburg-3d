# Västra Torpa and the houses round Björkekärr's middle

For `src/buildings/districts/vastra-torpa.js`, `torpa-bays.js`, `torpa-hospital.js` and `torpa-school.js` (T67). Coordinates are x east, z south, in metres.

## Sources
- **[A]** The city's aerial photos of 2017, 2021 and 2025, from straight above (Göteborgs Stad, CC0). Outlines and heights: the city's base map and height model.
- **[B]** Danielsson, Wannerskog, Femenías, Thuvander, *Case Torpa* (Chalmers, project ReBo, 2014),
  [publications.lib.chalmers.se](https://publications.lib.chalmers.se/records/fulltext/240706/local_240706.pdf). Text and photos, for reference only: pages 1, 34, 46, 49, 77, 79 and 80.
- **[C]** *Moderna Göteborg*, Göteborgs stadsmuseum, volume 3, the pages on Sävenäs, Björkekärr and Robertshöjd.

## Read off [B]
| What | How it is |
|---|---|
| The rows | About 29 slim slabs of three floors, saddle roofs of red tiles. The western ones of yellow brick, the eastern ones in pale yellow render |
| Brick | Dull yellow-brown, stone by stone from pale terracotta to warm beige: not golden |
| Bay windows | Three-sided, white, in three lights, on a stepped corbel of the wall's own material, with a thin cap of yellow sheet. One over the other on all three floors, on sunny long sides and some gables |
| Ground floor | Half a flight of stairs up, on a pale plinth with cellar windows |
| Balconies | On some of the flats only. Fronts of pale sheet |
| Torpa's square | Two houses of 1947 with rough stone round the shops, the third from the middle of the 1950s with an arcade. A passage through the ground floor of one leads to the flats |
| The nursery on the green, 4186,-1869 | A long low house of yellow boards under a saddle roof |

## Read off [A]
- No roof windows on any row, and a chimney every ten metres or so.
- Where a row has a stack of balconies: the list in `vastra-torpa.js`, house by house. One each, only 4146,-1905 has one at both ends. The other rows show none from above. [B] has a photo of a row with many; which one is not known.
- The four slabs by the main street (4016,-1740 to 4046,-1682): flat, blue-grey sheet, white fans in the middle, balconies on the western end wall only.
- Colours of all roofs, the wings of schools and homes in the woods, solar panels, boxes and glass lanterns on the halls.

## The old hospital, the office and the school
For `torpa-hospital.js`, `torpa-school.js` and `pipeline/blocks/torpa_hospital_office.py`.
- **The hospital for lung diseases, 3986,-695 to 4066,-729.** Most of it built 1911 to 1913 to drawings by E. Torulf, partly paid from Sven Renström's fund: the main building of stone, the smaller houses
  of wood, in a large park ([Göteborgs stadsmuseum](https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_2_del_1.pdf), part II, page 79). From the base map: outlines and the height of the eaves of
  its nine parts. From [A]: orange tiles, hipped heads, a long gabled wing, dormers, terraces on the ground floor, low houses under red sheet. Not built: the cross gables on the long wing, the middle head and the eastern wing, and the eastern wing's dormers.
- **The office with the glass roof, 3972,-1919 to 4027,-1905.** From the base map: six parts and their eaves. From [A]: dark grey hipped sheet roofs (the wide middle is flat inside its slopes in the game), one large lantern of glass; a second, small one is not built.
- **The curved school, 4156,-1019 to 4186,-1055.** From [A]: the entrances are in the yard, in two blocks that step forward. The terrain is 1.5 m above the first floor there and 2 m below it at the road.
- The colour of the render of all three is a reading of thin pale edges in [A].
- The dark hall at 3925,-1626 is the back of the works in front of it, on the edge of a wood: no door and no path shows from above, so it has none.

## The stepped house, the pair of flats, the school in the wood and the arched hall
For `torpa_slope.py`, `torpa_two_houses.py` and `missing_houses.json`.
- **The stepped house, 4180,-807.** Base map: its outline; the garden at 52.7 m and the road at 63.5 m above the sea; eaves at 55.7 to 59.8 m at the garden and 66.3 m at the road. [A]: three steps under orange roofs, a wing along the road.
  The game's ground climbs only about 6 m there, so the steps in the game are lower than the real ones.
- **Two houses with a link, 4001,-1800 and 4020,-1820.** Base map: outlines and eaves. [A]: flat grey roofs.
- **The school, 4180,-980.** Base map: outline and eaves. [A]: three roofs with valleys between them.
- **The red brick house, 2498,-1930.** [A]: a hipped red roof, small dormers in a row.
- **The arched hall, 3586,-2131.** [A]: its outline, 30 by 11 m, and its round pale roof. Its height is a guess.

## Guessed
- Which windows of a row have bays: the drawings in [B] give one to each living room, the game puts them at two of every four windows on the southern long side (the western one of a row that runs due north and south). None on the gables yet.
- Red brick on the schools, homes and nurseries at 4134,-1291; 4130,-1247; 4188,-1271; 4373,-1263; 4387,-1226; 4348,-1200; 4410,-1198; 4178,-980: no photo found, their walls are in shade from above.
- The white of the slabs' walls, and all walls that only show their upper edge from above.
- Red brick on the works' three halls.
- That the school has plain doors and low windows at the road.
- The windows and gates of the arched hall, the balconies of the pair of flats and of the stepped house, and the walls of all of them but the brick house.

## Not done
- The solar panels on the bent home, 3972,-1520: the game lays them only on a straight roof.
- Yellow-brown chimneys instead of red ones, the course of slanted bricks under the eaves, the stone round the shops and the arcade on the square.
