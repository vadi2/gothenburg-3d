# Norra Guldheden: towers, slabs and Guldhedstorget

The housing fair "Bo bättre" of 1945 on the hill south of Sahlgrenska's road. Read off the city museum's book (vol. 2 part 1, PDF pages 168 to 183,
<https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_2_del_1.pdf>) and the city's aerial photos (Ortofoto 2015 to 2025, CC0).
**Written** = in the book; **photo** = read by eye off a photo; **guess** is marked. Positions are x, z in metres.

## A trick: the aerial photo shows the walls too
The city's photos of different years were flown along different lines, so a tall house leans another way in each. WMS
`https://opengeodata.goteborg.se/services/ortofoto/wms/v2`, layers `orto_2015`, `2017`, `2019`, `2021`, `2023`, `2025` (there is no 2022 or 2024).
In Norra Guldheden **2021 shows the south fronts in the sun**: colour of the walls, balconies and their sides, solar panels. 2025 shows the north
fronts in shade between z 1580 and 2110, and south fronts further down. So a wall's colour can be read without a picture from the street.

## Towers outside the bend of Raketgatan, north and east of it
At -211,1732 · -145,1734 · -85,1737 · -6,1722 · 52,1768 · 111,1817 · 139,1887. Written: 7 floors on a T-shaped plan, red brick, steep tiled roofs with a ridge,
no eaves; balconies half let into the wall, with sides of corrugated sheet; a low brick house with a tiled ridge of its own in the middle of the roof; entrance
between heavy brick piers. Written: some have been washed over. Photo 2021: five are pale pink, those at -85,1737 and -6,1722 redder.
Photos 2021 and 2023, the same on all seven: on the south front of the stem (12 m) a stack of balconies at each corner, windows between them; on the short south wall of each
arm (8 to 9 m) one stack next to the stem, the outer half closed; two bays up the north front.
**In the game:** plan with the bays, roofs, box on the roof, colours, balconies and windows of the south fronts. **Missing:** piers at the entrance (which side it is on is not known).
**Guess:** how deep the balconies are (0.45 m before the wall), the door beside the window.
To the north, seven of them have two bays bowed from the ground to the eaves: on every floor a band of glass over a pale front, a flat white half-moon on top (the photo of 2023 leans so that it shows the north fronts).

## Towers inside the bend
At -51,1776 · -119,1784 · -197,1781 · 0,1775 · 56,1824: white in 2021, hipped orange tiles with eaves, a reddish box on the roof, balconies along the south front.
Five floors: 15.3 to 16.2 m to the eaves, and five rows of balconies to the south in the photo of 2021, of windows to the north in that of 2023, not the seven floors of the book. Two kinds: those at -119,1784 and 0,1775 have two stacks of balconies to the north, a stack at each end of an 18.7 m front, two rows of
windows between, and a stack each on the short south walls beside it; the other three have two narrower stacks on a front of 17 m that is otherwise closed. **Guess:** the depth, 0.9 m.
At -48,1945: yellow brick. Written: yellow brick, a moulded band under the eaves, tall stair windows. No lift house on the roof but four red chimneys, no balconies, seven uneven rows of windows to the north (2023 and 2025).

## Slabs
| Where | Floors | Wall | Roof |
|---|---|---|---|
| Dalheimers gata, Dan Broströms väg and round about | 3 | yellow brick with a patterned cornice | hipped orange tiles |
| Lövskogsgatan, Ängemarken, Fricksgatan | 3 | red brick | hipped brown tiles, solar panels on eight of them (2025); new orange tiles at -202,2136 · -196,2094 · -211,2175 · -209,2231 |
| Lövskogsgatan, four towers at -351,1919 · -296,1911 · -268,1958 · -317,1971 | 6 | pale yellow brick | hipped, **green copper**. Balconies: two stacks to the south, one near the north end of the west side, one on the east side (2021) |
| Four towers round -254,2050 | 6 | clad in pale sheet | hipped, brown-red tiles in 2021, new orange ones in 2025. Red balconies near the north end of the west and the east side, none to the south |

The map has one house in the bend at -161,2028. The aerial photo and the heights on the base map show two: a slab of three floors at -173,2022 (edge of the roof 66.9 m above the sea, ground
56.0 to 56.2, so 10.7 m, balconies to the west), and across its end a low house at -159,2045 (60.3 m, ground 55.8 to 57.0, so 3.9 m) with orange tiles and three broad dormers to the north.
**Missing:** solar panels, and the row of screens along the south side of the low house.

## Guldhedstorget
- **The square** (photo): 39 × 40 m of nine pale stone fields, 9 m each, with bands of reddish slabs between. It was a lawn with holes in the game, because the map
  has the nine fields (and a tiny tenth in the middle) as holes in the square; `pipeline/guldhedstorget_square.py` closes them, `src/features/guldhedstorget.js` lays the bands.
- **The restaurant** at 35,1960 (written, and a photo of 1946 in the book): roughcast, steep slate roof reaching over an open veranda behind a low stone wall, pillars of
  flat stones, pointed dormers, an oak door with half-round steps. Photo: six dormers in pale copper, flat-roofed kitchens behind. Built as a model,
  `src/features/landmarks/guldhedstorget.js`. Scaled in the old photo: eaves 2.9 m, ridge 8.2 m. **Guess:** the back of the hall, the walls and windows of the kitchens, the size of the chimneys, the inside of the veranda.
  Before the low wall a clipped hedge, from the steps to about 3 m before the wall's end (aerial photo of 2025); two benches stand before it there. That all of the map's benches along it do, with their backs to it, is a guess.
- **The pavilion** beside it (written): six sides, a flared pointed roof, a spire of 1945, boards towards the square and slanting bands in the render.
- **Two rows of shops** at 37,1995 and 11,2037 (written): 3 floors, pale roughcast, hipped tiles, ground floor all glass towards the square. The game puts shops of its own there.
  Upper floors towards the square: French windows with railings (written). **Guess:** one in every bay, white frames. **Missing:** glass from end to end.
- **The collective house** at 77,1970: 7 floors, new pale plaster (photo). **The point house** at -35,2028: 9 floors of 1962, yellow brick, flat roof of pale sheet; at the 24.4 m of the map the game draws 8.
- Around it (photo): the nursery school at -93,1824 with a wing on either side; row houses under stepped grey-blue sheet at 187,1826 and 191,1872. Geovetarcentrum is in [chalmers-and-guldheden.md](chalmers-and-guldheden.md).

A thing to know: level surfaces of a landmark get a blue tint from the sky. A dark roof needs a warmer paint than the photo shows (#6e604c gives grey).

## Solar panels
Photo of 2025: fields of panels on the slabs round Ängemarken (both slopes of the six that run north, the southern slope of -150,2224 and -99,2243), on the western slope of -173,2022, on the low
house in the bend, on the three stepped houses round -72,2019, on the allotment gardens' hall at -229,2289 and in Guldhedsskolan on 196,2237, 82,2176 and 64,2198. Where each field starts and ends is read by eye; the six slabs share
one pattern, though the photo has a few gaps that differ. **Left out:** a small new roof with panels at -20,2243, which our data does not have.

## Houses cut by the edges of their roofs
Base map, `pipeline/blocks/guldheden.py` and `anggarden.py`: the point house at the square, -30,2025 (24.2 m) and the shops at its foot under a paved terrace (4.1 m); the bent house at Doktor Westrings gata, 550,2978, with
low white parts at 563,2954 and 552,2990; the row at 544,3160 and its terrace; the house at 575,3135 and a lower one under felt; the nursery, -93,1824 (2.9 and 5.9 m). **Guess:** the height of 563,2954 (3.5 m, no roof edge in the map).
