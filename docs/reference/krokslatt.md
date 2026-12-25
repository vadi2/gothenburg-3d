# Krokslätt: the valley at Mölndalsvägen, and Olofshöjd above it

Read off "Aerial photo of Gothenburg 2013-10-27 161", "Vy över Krokslätt och Johanneberg i Göteborg" (2021), "Krokslätt från kallebäck" (2017),
"Thorburnsgatan 4", "Göteborg, Olofshöjdsgatan-1" and "Göteborg, Gyllenkrooksgatan-1" on Wikimedia Commons, and the city museum's book on the modern
city. Used as reference only. The camera of the air photo stands at about x 2420, z 2560, 330 m up, looking at x 1560, z 2130: with a lens of 42 degrees
the game shows the same picture, so each house can be paired with its outline.

| Place (x, z) | Seen |
|---|---|
| The curve (1690, 2171) | eight floors of yellow brick, upright strips and a band under the eaves in orange-pink render, a red ledge over the ground floor (the city's base map has it: a ground floor 5.5 m high that stands out about 2 m, with a red roof of its own), a low roof of light brown tiles. Seven sections, 22 m high from the garden, all with one height of the eaves; on the aerial photo of 2025 pale strips lie over the roof between them, and a flat-topped room stands on the street side of each. Two smaller houses of the same kind behind it |
| Shops at Mölndalsvägen (1630, 2011) | one floor with a white edge along the tracks; behind it two slabs of yellow brick with dark balconies and dark roofs, seven floors |
| Slabs further north (1567, 1896 to 1463, 1707) | yellow-grey brick with white balconies under red tiles; two of orange-brown brick under brown-red roofs; a grey-brown one |
| The office across the street (1731, 2020) | six floors of yellow brick, roof: see [krokslatt-north.md](krokslatt-north.md) |
| Works by the river (1810, 2172) | two houses of beige brick with a hall of dark glass between them; south of them a beige one with a flat roof; roofs: see [krokslatt-north.md](krokslatt-north.md) |
| Gyllenkrooksgatan (1422, 1911) | red-brown brick, seven and six floors, pale flat roofs; three low floors down towards the street. White houses west of it, and small grey, blue and white ones on the slope |
| Thorburnsgatan 4 (1733, 2314) | three floors: red-brown brick below, grey boards above, dark red dormers |
| The rest of that block | yellow, then white with dormers in the north; cream with white balconies in the south; the corner towards the crossing dark red, six floors, black roof |
| Block at 1777, 2372 | from the west round by the south: yellow, cream, yellow, off-white, mint, white. The last three have dormers in red sheet |
| Block at 1840, 2350 | ochre with dormers; ochre over white with a brown roof at the corner; cream; white; cream |
| Blocks south of them | pink round a lawn, the south side pale with white balconies; mint; ochre with a brown roof; west of them yellow brick, and one of red brick |
| Olofshöjd (1560, 2205) | red-orange brick, three floors, on a floor or two of grey concrete with bands of windows; roofs orange-red with one long slope behind a thin high edge |

**Heights** are the measured ones ([heights.md](heights.md)), the eleven cut pieces included. They corrected the count from the photo: the blocks south of
Thorburnsgatan have three floors over a basement with windows, not four. The curve is built by hand (`src/features/landmarks/krokslatt-arc.js`): two rows of windows in the ground floor's 5.5 m, seven above.

**Assumed.** Where one house ends in the two blocks that the map draws as one outline (cut in `pipeline/split_blocks.py`); all sides that face away from the camera; that nothing
has been painted since 2013. The curve's walls towards the garden: windows, doors and balconies are counted off the shadows on the aerial photo, not seen from the ground.

**Still wrong in the game.** Where the ground falls away steeply at Olofshöjd, a second, bare floor of concrete stands below the one with windows. The dark red corner house gets five and four floors from its height; the photo shows about six. The villas west of Olofshöjd are mostly white, cream or pale yellow under red tiles, fewer are red than the game shows. The blocks
further south, at Fredriksdalsgatan and Varbergsgatan, are not done.
