# The works, the bus depot, the school and the hotel by the golf course on Hisingen (T65)

x -2000 to -1000, z -4380 to -3450, and x -1700 to -1000 north of that to the edge of the game's ground. Some of the buses and part of the football ground lie a little further east, to x -940. Until 26 December plain boxes of `outskirts.js` on bare ground; only the terraces of Håkansdal in the north-west (x below -1905, z -4380 to -4080) were there, which are T73's.
The houses are made by `pipeline/western_villas.py` from `pipeline/far/hokalla.json` and are in `pipeline/far/hokalla-houses.json`. The looks of the large ones: `src/buildings/districts/hokalla.js`. Yards, cars and what stands in the yards:
`src/yards/far/hokalla.js` and, for the goods in the yards and the garden by the offices, `hokalla-goods.js`; the pitches for football, tennis and padel, with their goals and nets, are in `public/data/pitches.json` (T46). The buses: `src/traffic/bus-depots-north.js`, placed by `src/features/standing-lorries.js`.

## Measured or read off
- **Outlines and eaves**: the city's base map and its height model. **Roofs, solar cells, yards, bays, courts, stacks, buses**: the city's aerial photo of 2025 (CC0), to about half a metre.
- **The school** (-1500, -4520): an old brick house under tiles, a hall for sports, a low wing with four boxes of light on its northern slope, and a house of 12 m with six north lights. Circles are painted on the yard round trees and round patches of rubber.
- **The works between the street and the main road** (-1600 to -1450, -4450 to -3850): flat pale and dark roofs, two under solar cells, one hall in the shape of a cross; machines for hire round three white tents; two halls for tennis with a clay court and three pale ones outside.
- **A course for miniature golf** with 19 lanes (-1712, -4010) and a house under orange tiles beside it.
- **The hotel** (-1320, -4060): a square house of 16 m, a low one of dark sheet in the north, lawn on the roofs between them, a pool in the yard; a house with stonecrop on its roof across the road (-1218, -4118). The golf course's own house (-1267, -4300) has solar cells on all parts but one and a round southern end.
- **The bus depot** (-1500 to -1265, -3840 to -3590) and three more yards for buses south and east of it: 137 buses, each where it stood.
- **The yard for stone** (-1210, -3640): stacks in rows across it, bays for sand and gravel in its south-eastern corner. The ground is grey and reddish gravel; more rows in `src/yards/far/hokalla-and-backa-grounds.js`. Drawn as pallets of paving stones and as heaps; white bags stand among them in the photo.
- **The football ground** (-1040, -3650): two pitches of dark green artificial turf with white lines, one of grass north of them, and the long flat club house with solar cells.
- **The villas** west of the main road and on the hill (-1920, -3530): roofs read one by one.

- **Ground that the map calls works** is lawn in the photo for the most part along the main road: `pipeline/outer_lawns.py` makes 1002 of 14,790 squares of 8 m grass or meadow, x -2000 to 1000, z -5144 to -2544.
- **The six houses at the wood** (-1645, -3590): three pairs with paved terraces behind and in front, low walls round the middle pair and along the drive, rough stone under the garden across it: `src/yards/far/hokalla-six-houses.js`. In the photo each terrace is level; the game's ground is one even slope there, so they lie on it.
- **The gravel plot** (-1598, -4490): red and grey fields, a way in from the main road. **The hall** (-1698, -4462): dark roof, gravel yard with a long shed south of it. **The two big halls** (-1573, -4117), (-1546, -3987): dark grey felt.

## Guesses
- **Every wall**: no photo of them was at hand. Colours, brick, windows and doors are made up.
  The white halls have their gate on the side that opens on the yard in the photo; how large it is, is a guess too.
- Heights of what stands in the yards, and each single piece in a heap or a row of stacks: only where the row runs is read off. How high the masts and the fences are.
- **Five houses the survey does not have**: a small dark one north of the hall by the main road (-1694, -4489), the white hall (-1549, -4108), a dark shed (-1394, -4244), a long grey one (-1127, -3601) and a small pale one (-1452, -3675). Their outlines are read off the photo, their heights are judged by their shadows.
- That the pale shelter by the stone yard (-1174, -3718) is round, and what the orange and yellow machine at (-1179, -3601) is.
- That the pallets of the stone yard all hold cut stones, and which end of a trailer is its front.
- In which bays the cars stand; how many there were in a row was counted. The buses are all 12 m long and in one colour each; the real ones are 13 to 20 m, most of them bent in the middle, nearly all white or blue.
- Garden paths from the gates to the doors are not in the open data and are left out; drives are there.
