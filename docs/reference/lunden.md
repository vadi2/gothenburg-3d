# Lunden: courtyard blocks on both sides of Danska Vägen

The looks are in `src/buildings/districts/lunden.js`. Until T41's round 2 most of these blocks were drawn as five floors of red brick or white plaster under grey and mint sheet.

| Source | What it gives |
|---|---|
| City plan for homes at Karlagatan, planning description (goteborg.se, 37 pp.), pp. 9–12, colour photos | Built from the 1930s and 40s: closed or half-closed blocks, "often landshövdingehus, of three floors", ground floor of stone and the others of wood; alike in form, but many have new fronts and windows. Shops in a few ground floors, gateways to the yards |
| City museum, conservation programme part II, area 45 | Landshövdingehus on both sides of Danska Vägen after 1922, stone houses on the heights in the 1940s, one-floor test houses at Skillnadsgatan 1949–53, terraces on Pauli backe 1978 |
| Wikimedia Commons, "Roofs in Lunden, Göteborg.jpg", 2017 | From above: every roof is orange-red tiles |
| Wikimedia Commons, "De Geersgatan 4-6 Göteborg.jpg", 2021 | Three floors of dark red-brown brick, hipped red tiles, pale green balconies, red sheet on the gable end |
| City of Gothenburg's base map (CC0): roof edges and ground points | Eaves 9.1 to 11.6 m over the ground on most blocks |

**Karlagatan** (seen): ochre yellow from the ground up, a low grey foot, white or brown windows, dark wooden garage doors in the ground floor on the slope; gables towards the park with an attic window; tiles without dormers for the most part.

**Which other block is yellow and which pale is a guess**, and so is De Geersgatan's brick for its neighbours at 2519,-364 and 2559,-382.

## Blocks that climb a hill
The map has one outline for a whole block, and so one eaves line. The real houses step down the street. Nine blocks are cut into 80 pieces in `pipeline/split_blocks.py`, where the roof edges in the city's base map jump in height or in line. Ground under each block, and how deep its upper end stood in the ground at three floors:

| Block, x,z | Climbs | Was buried |
|---|---|---|
| 2241,-631 between Svensksundsgatan, Karlagatan and Sankt Pauligatan | 18 m | 13 m |
| 2145,-666 Mäster Johansgatan | 16 m | 11 m |
| 2186,-574 Wrangelsgatan | 15 m | 10 m |
| 2354,-464 Danska Vägen | 12 m | 7 m |
| 2168,-459 Lundgatan | 11 m | 6 m |
| 2148,-634 | 10 m | 5 m |
| 2140,-326 Karlagatan | 9 m | 4 m |

2213,-286 and 2238,-444 are cut too. The pieces have the look of their block: which house has which colour is not checked.
