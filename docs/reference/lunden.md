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

## Round the park and on Pauli backe
In `src/buildings/districts/lundenPark.js` and `src/features/landmarks/lunden-water-tower.js`; the areas of the garages and the terraces are in `PLACES` in `src/buildings/suburbs.js`. The atrium houses are in `src/buildings/districts/lundenPatio.js`, their courts in `src/yards/lunden-courts.js`.

| Source | What it says |
|---|---|
| City museum, *Moderna Göteborg*, vol. 3 part 3, pp. 144–151, colour photos | **Prästgårdsängen**, 1965 (the conservation programme says 1967–68), architect Johan Tuvert: three slabs of eight to nine floors, copper-clad walls, balcony fronts of dark pebble-faced concrete, a ground floor of concrete panels; upright piers and gables of the same concrete, a green storey set back on the roof (photo). **Atrium houses** (Ragndal & Tuvert): walls of red brick, closed to the street but for a few small windows, black boards above, roofs of felt sloping one way. **Pauli backe**, 1978, White: dark brown brick, white joinery, flat roofs of gravel |
| City museum, conservation programme part II, pp. 64–69, black and white photos | **Old Lundenskolan**, 1914, Eugen Thorburn: a cellar floor of granite, dark red-brown brick, small panes; its gymnasium, 1926, two floors of the same. **New Lundenskolan**, 1946: three joined wings of two to three floors in yellow brick. **Skillnadsgatan**, 1949–53, Erik Friberger: 13 test houses, nearly all of one floor with upright boards and roofs of felt, one of two floors in plates of asbestos cement. **Water tower**, 1930, Thorburn: about 45 m, plastered, eight sides, piers on the corners, a heavy cornice |
| Wikimedia Commons, "Lundens vattentorn-1-2026.jpg" and "-2-2026.jpg" | The tower from below, in colour: grey plaster, walls set back between the piers, a closed tank above them, a dark crown with level ribs, a stepped ledge near the ground, one wall with a column of windows |
| City of Gothenburg, aerial photo 2025 (CC0) | Dark flat roofs on the slabs, atrium houses and garages; grey gravel on Pauli backe; orange tiles on the schools; grey felt on Skillnadsgatan; one atrium house (2508,345) under green copper. The other 43 have felt in many greys, some greenish. On all of them the northern 4 to 4.5 m stand a step higher; 16 have a row of small pale roof lights south of that step, many have hoods of vents, and small green copper roofs reach out over the lanes. Most courts are paved or decked with timber, two are filled by a pool under a blue cover, one (2630,282) has a glass roof, and three houses carry solar cells. **Lundenhallen**: a dark flat roof over pale yellow walls without windows, wings with orange tiles north and west of it. South of it three light pavilions with ribbed roofs, on no map we have |
| City of Gothenburg, base map | Roof edges of the sports hall 45.7–46.7 m above the sea, of its wings 43.5–44.4, ground 34.6–38: one house on our map, two in `pipeline/blocks/lundenhallen.py` |

**Guesses:** the colours of the test houses (the photos have none); which wall of the tower has the column of windows, and its heights between foot and top (read off a photo from below, to about a metre);
boards on the garages; how much higher the atrium houses' northern wings are (1 m); their vents and the green roofs over the lanes stand in the same places on every house, the photo shows them moved about by a few metres; the pavilions (`pipeline/school_pavilions.py`): two floors and a link of one, from their shadows and how far the walls lean in the photo, to about a metre, and the colour and windows of their walls; the plaster of the hall's wings; brown concrete on the shop at 2406,282 (its neighbour in the photo) and on the low house beside it at 2455,281.
**Still different:** the slabs' windows stand in long rows with copper between them, ours are single; on the longer side of the eight-floor slab the piers run over some windows, because it has 34 bays and the other side 32; the atrium houses' roofs slope a little, ours are level; the solar cells on their northern wings (2610,330 and 2625,243) are missing; the yard on its parking deck is a lawn; the test houses had plain
windows and one has an open ground floor;
two of them (2834,94 and 2802,129) get slopes on all sides instead of a gable.

## Round Kärralundsgatan's northern end
Dormers, chimneys and roof windows of twelve blocks of flats, x 3195 to 3346 and z -543 to -416 (no dormers on 3202,-470), in `src/buildings/districts/lunden-tops.js`.

| Source | What it says |
|---|---|
| City of Gothenburg, aerial photo 2025 (CC0) | Where each dormer, chimney and roof window is, and the colour of the dormers' sheet: pale green on 3255,-509, 3286,-516, 3316,-485, 3289,-449 and 3309,-416, cream on 3225,-492 and 3274,-478, red on 3346,-453, 3231,-460 and 3241,-543. 3289,-449 is hipped at both ends |

**Guesses:** all heights; what the dark northern slope of 3195,-521 carries: read as five wide dormers between low walls, it lies in shadow; that the eastern part of 3289,-449 has one terrace cut into its northern slope.
**Still different:** the colours of the walls are not checked here; the eastern part of 3289,-449 is a house of its own with a higher roof; the low walls across the roofs of 3241,-543 are missing.

## Round Räntmästaregatan
Dormers, terraces cut into the slope, roof windows and chimneys of the four blocks at 2419,-726, 2522,-721, 2434,-671 and 2519,-663, in `src/buildings/districts/rantmastaregatan-tops.js`; their courtyards in `pipeline/rantmastaregatan_yards.py`.

| Source | What it says |
|---|---|
| City of Gothenburg, aerial photo 2025 (CC0) | Where each thing on the roofs is, and the colour of the sheet: red and pale on the block to the north-west, red on the north-eastern, cream and pale on the south-western; the south-eastern has terraces and roof windows only. The yards are lawn with a paved strip along the houses, a few terraces and paths |

**Guesses:** all heights; that the terraces have a wall of windows behind them; the southern part of every yard, which lies in the shade of its houses in the photo: taken for lawn but for the paths across the two eastern yards.
**Still different:** the colours of the walls are not checked here; trees, sheds for bicycles and furniture in the yards are not the real ones.

## On the hill round Ulfsparregatan
In `src/buildings/districts/lundenHill.js`; the block at Nobelplatsen and the long house on Sankt Pauligatan are cut in `pipeline/blocks/danska_vagen.py`.

| Source | What it says |
|---|---|
| City plan for homes at Överstegatan, SBF-2023-00064, planning description for adoption, pp. 11–13, colour photos | **Ulfsparregatan**: slabs of the 1940s in plaster, orange tiles. 2824,-513 (a street sign in the photo gives the place): from the south pale, yellow, cream, orange, yellow over a grey foot; 2805,-462 pale, then orange further north; 2840,-449 a pink gable, a front in orange and pale; 2776,-383 yellow over a pale ground floor, dark roof, no balconies. **Hogenskildsgatan and the inner end of Överstegatan**: 1960s, dark red brick, two pale floors put on top in the 2010s, balconies with grey glass, the end wall bare concrete up to the new floors. **Lilliegatan**: 1960s, dark red brick, bare concrete at the ends, concrete balconies. **2018**: towers of nine floors with pointed gables; the gable white with white balconies, the side to the street black with windows only |
| City of Gothenburg, aerial photo 2025 (CC0) | Which roofs are dark and which orange; pale flat roofs on the two houses that were built higher; 2748,-306 has two slopes, not the flat roof it was read as. The towers' ridges run along the street, balconies on their gables. Pale walls on Danska Vägen and Sankt Pauligatan, yellowish at Nobelplatsen; pale balconies on both sides of the block at Nobelplatsen and of the long house on Sankt Pauligatan, none seen on 2372,-590 |
| City of Gothenburg, base map | Roof edges: the block at Nobelplatsen 37.8 m above the sea and the flat house at its north-west end 27.5; the long house on Sankt Pauligatan 44.3, 47.1 and 50 m |

**Guesses:** that 2882,-486 is painted by stairwell too (it has the same red boxes on its roof), and where each colour begins on 2805,-462 and 2840,-449; that 2744,-403, 2748,-306, 2720,-333 and 2740,-602 are plastered, and their colours; that all four towers look like the one in the photo;
how high the brick goes on the two raised houses (two floors of 2.8 m below the roof); the shades on Danska Vägen and Sankt Pauligatan, which come from thin strips of wall in the aerial photo; the colour of the low house at Nobelplatsen; where exactly balconies hang.
**Still different:** the red boxes on the roofs of Ulfsparregatan and the dormers on 2372,-590 are missing; the towers have balconies only on the northern gable; on the raised houses the end wall is grey all the way up (the two new floors should be pale there, with windows), and the pale ground floor under the brick is missing; Lilliegatan's balconies are set into the front, and its end wall has an upright strip of relief.

**Two preschools** (issue #1392; the city's aerial photo of 2025). 1880,97: red roof, three fields of solar cells on the slope to the south-east, a gravel yard below it. 2802,253: a flat planted roof, brown-green in spring; asphalt with patches of green rubber between
its wings, then sand to play in with gravel round it, and a shed under blue-grey sheet at 2794,295. The yards are `src/yards/lunden-play.js`. Assumed: the walls, their colours and windows, on both; that the green is rubber and not artificial grass.
