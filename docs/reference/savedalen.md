# Sävedalen (Partille), x from 5800 east (T67), west of it (T56)

Outside the city: no survey of houses or ground, and the aerial photo of 2025 stops at the border. What is known, and from where:

| What | Source | How sure |
|---|---|---|
| Outlines, streets, walks, car parks | OpenStreetMap, partly through Overture Maps | they lie 1.3 m too far south beside 133 surveyed houses of Sävenäs; left so, as all of them do. In the photo of 2021 roofs lie up to 6 m beside them, mostly to the south: that is how the houses lean there, not where they stand |
| Shape and colour of roofs, which wall of a garage has the gate | city's aerial photo of 2021 (CC0), by program; every roof then looked at by eye, about 250 put right. That photo is washed out: east of x 5800 `pipeline/roof_tone.py` brings its colours to the tones of the photo of 2025, from which most of the city has them, by 879 roofs read off both | good, but a single roof can be off by a shade; dormers to half a metre; 47 of 64 gates, the others look to the street |
| Eaves of villas | off their shadows in the photos of 2015, 2017 and 2021, `pipeline/shadow_heights.py` | with villas it had not seen, 76 % within 1 m, half within 0.52 m (heights dealt out by lot: 48 % within 1 m) |
| Walls of villas, their windows and doors, paths, drives without a garage, hedges | made up: doors and paths go to the street of the house's number | guesses |
| East of Björkekärr, x 5600 to 5800 (Gothenburg): hedges; drives and patios of the villas; the patios of the five rows by the street | the city's survey (`far_hedges.py bjorkekarr-villas`); traced on the photo of 2025; one depth of 2.6 m for all | hedges measured, traces to about 0.5 m, a guess where trees shade it |

## Sävedalens kyrka (6229, -2358)
- Axel Forssén, 1959, consecrated by bishop Bo Giertz on 30 November (parish: svenskakyrkan.se/partille/om-savedalens-kyrka). A frame of concrete faced with red brick, all roofs of slate, a tower on the north-western side of the nave, a sacristy in the south, later offices in the same style (Swedish Wikipedia).
- Photos: the nave has a ridge from end to end; the tower stands before its northern wall with a ridge across, its shadow ends in a gable. By the length of that shadow its ridge is about 15 to 17 m up, the nave's about 13. South of it a house with a hipped roof, east of a court paved in red three low houses with nearly flat grey roofs.
- Not known: the windows. In the game they are tall and narrow. That is a guess.

## Ugglums skola (6110, -2430)
- Photo of 2021: two old wings under hipped roofs of red tiles with dormers on the northern slope of one and along the other, about 8 m to the eaves by their shadows; a long house north of them under grey sheet; a hall with a pale roof; and a new house in the south that was being finished, with builders' sheds round it. The map still has two older houses there.
- Green ball court of 34 by 22 m with a row of shelters along its northern side, a place to play with sand, swings and logs, a car park of three rows south of it.
- Not known: when it was built, and what its walls are made of. Yellow render on the old wings and yellow brick on the long house are guesses.

## Bockemossen, Vallhamra torg and the care home (z -2000 to -1500)
- Bockemossen, Broängsvägen, Getekullsvägen and Utåkravägen (6215 to 6355, -1825 to -1600): slabs of flats of two floors under shallow roofs of dark grey corrugated sheet, gables of a pale pink (photo of 2021, which shows them for it leans). Balconies stand on the south and west sides. Rows of garages with flat black roofs. The rest of the walls, and how many doors there are, are guesses. Seven more slabs are left out, as they reach beyond x 6366, where the ground of the game ends: four lie wholly out there, three (6350, -1755; 6359, -1720; the long one at 6352, -1653) stand partly on it.
- Brattåskärrsvägen 97A to E (5880 to 6015, -1630 to -1590): houses of one to three floors joined to each other, all under pale orange roofs, with lifts between two wings and a car park at the entrance. That it is a home for the old is a guess from its shape; so are its yellow brick walls, and the floors are read off the shadows. Solar cells, in the photo of 2021: on the southern slope of the western house, and on most of the low house at the entrance, whose roof may slope a little; drawn flat.
- Vallhamra torg 8 (6279, -1520): built in 2017, six floors, Brf Gulsippan (an advert of a flat, hemnet.se). White walls and balconies in the photo. The square grew from 2013 to 2019, its second stage has 150 flats in six houses by Krook & Tjäder and won Partille's building prize of 2019 (mynewsdesk.com/se/partillekommun). Whether no. 8 is one of these six is not known.
- Three older slabs with steep tiled roofs at (5822 to 5935, -1531 to -1518), and a row of homes at (5815, -1591): roofs off the photo, walls guessed.
- The rows round the home for the old (5640 to 5820, -1645 to -1540; photo of 2021): white edges across the roofs show where a row steps down the slope. The three homes at (5767, -1638) and the four at (5799, -1625) step at every home, the row at (5788, -1592) in the middle, the one at (5663, -1548) after its northernmost home. The two rows by the towers have three homes of 9 m, by their sheds and balconies. How deep they stand in the slope is a guess: so that the front doors lie near the ground, which is steeper in the game than it was levelled for them; the southernmost garden door of the row at (5640, -1555) lies in it. Cut by hand in `savedalen-west-houses.json`: cut them again after a new run of `western_villas.py`.

## The square, Ljungkullen and Fröjas backe (z -1500 to -1000)
- Vallhamra torg: the high house at (6257, -1471) has 13 floors. Partille writes of "det nya tretton våningar höga bostadshuset mitt på Vallhamra torg" (mynewsdesk.com/se/partillekommun, "Bostäder och handel med bästa torgläge i Vallhamra") without its address; it is the one that leans farthest in the photo of 2021, by 13 to 14 floors. That it is 39 m high is 13 times 3 m. The slab west of it with a supermarket below has about five floors, the shop among them, the houses round the square five and six: counted by how far they lean, to within a floor. White walls, brown-red plants on the roofs and pinkish balconies on the high house: photo.
- The square's ground: asphalt from wall to wall with two planted strips, a lane between the new houses, parking east of the third of them. Traced on the photo of 2021 to about a metre. That it is asphalt and not slabs is a guess: the photo only shows grey, and marked bays.
- The older centre (6124 to 6257, -1460 to -1399): one outline on the map. In the photo a long house under a low pinkish roof, flat roofs on both sides of it, and a wing of one floor under brown tiles round a court, with a clinic and a pharmacy (map). Drawn as six pieces; two floors for the long house are a guess.
- Ljungkullen (6085 to 6365, -1395 to -1190): built in 1968, three floors (energy declarations and adverts of nos. 1, 3 and 5). Twelve slabs under low dark roofs with pale yellow gables; four that step down to the south, three floors, then two, then one, with a terrace on each step. Service houses of one floor between them, a parking deck at (6205, -1249): outline, stair houses, rows of bays and where the cars stand off the photo; in it the northern half lies half a floor higher, in the game it is level. The big house beside it (6294, -1269), pale green sheet with two courts in the roof, is not named on the map: drawn as a plain hall.
- Fröjas backe (5990 to 6180, -1145 to -965): white villas of two floors under shallow dark roofs. The carport along each is not on the map: a strip of 8 by 3.3 m on the side where the photo shows it, its size a guess.
- Utmarksvägen, Harvägen, Illervägen: the map says flats, the photo shows houses of one or two homes; drawn as such.
- Oxledsskolan (6371, -1134) lies half beyond the end of the ground (x 6368): its western part stands there, flat and dark; 7 m high is a guess, as are its walls.

## Kvarnhjulsvägen and the villas in the south (z -1000 to -500)
- (6310, -878): flats on three sides of a court under a roof of glass (photo). Its shadow and that of the villas beside Fröjas backe in the same photo make it about 8.7 m high, three floors; the walls are a guess. West of it four roofs for cars in a row, moved to where the photo shows them; the map has them 5 to 10 m farther east.
- (6278, -1001), Kvarnhjulsvägen 1: a low house under pale sheet, flats says the map.
- 138 villas: roofs looked at one by one.

## Others
- The white villa in two steps at (6294, -2326), with its paved yard and lane: not on the map, drawn off the photo of 2021. 3.1 and 5.9 m high: guesses.
- Sports hall (6039, -2361), nursery (6055, -2327), two houses of flats with balconies to the north (6122, -2497 and 6141, -2520): roofs off the photo, walls guessed.
- Five houses of two homes at (5965, -2200), each home with its ridge across and a shed before it, round a car park.
- Small streets: `outskirts.bin` ends with them at x 5830 and z -2150 (`LIVED` in `build_outskirts.py`), so the asphalt comes from the files `savedalen-*.js` of places in `src/yards/far/`.
- The ground of the game ends at x 6368: no street or hedge from here on reaches farther than 6366 (`END` in `pipeline/unsurveyed.py`). Houses are listed whole, also beyond it: `far_layers.py` cuts them at the edge or leaves them out.

## West of x 5800, from the motorway to Vallhamra (T56)
558 houses in `pipeline/far/savedalen-west.json`. No survey here either, and the photo of 2025 stops at the border: all by the city's photo of 2021.
- **Seen**: outlines where the map has them, roofs (shape, ridge, colour), gates, streets, drives, hedges as far as their shadow shows them.
- **By shadows**: eaves of the villas, with the spread given above.
- **By the lean of the walls in the photo**: the towers, 11.5 m beside neighbours of 25 m, the link between them 8.5 m.
- **Guesses**: 6 m for the home for the old and the slabs, 4.6 m for the rows; walls, windows, doors.
- The house at (5804, -1744) is new: the map still has the one that stood there before. Drawn off the photo.
- **Roof colours**, read again where the roofs stand in that photo (`pipeline/leaning_roofs.py`): it is no true map, a roof lies 1 to 4 m beside its walls in it. Before, many tones were those of the wall or terrace behind: dark roofs pale blue, red ones pink. Garages and sheds as they were.

## Drives, patios and pools, all of Sävedalen
- **Paving** in `src/yards/far/savedalen-*-paving.js` (`pipeline/far_paving.py`): what is grey in the photos of 2015, 2017, 2019 and 2021 alike, so no shadow and no car of one day. Slabs in the tone of the photo; which drives are of asphalt and which spots are bare rock was seen by eye. No survey tells the edges: they are off by up to half a metre.
- **The old tennis court in the wood** at (5688, -877) and the playground below it at (5654, -850), in `src/yards/far/savedalen-court.js`: outlines, lines and ground seen in the photo of 2021. No net seen, none drawn. The two things to play on are seen as shadows only; what they are is a guess.
- **The rows in the south** (5460 to 5790, -1090 to -570): roof tone of every home, of its slope in the sun, from the photo of 2025, on which moss has gone from many since 2021 (nine homes under the shadow of a tree there still have their tone of 2021; `pipeline/savedalen_rows.py`). Faded tan where the tiles are bare, olive where moss covers them.
- **Green roofs**: six of old copper or painted sheet, their tone read off the same photo. The dark one at (5623, -1514) lies on a ridge from north to south; the wing to the east that the photo shows is not drawn.
- **Pools**: 20, by eye in the photo of 2021, and once more by their blue (`pipeline/skar_pools.py`). Place, size and outline seen; edge and deck guessed. Two stand 0.8 m further from their house than in the photo, where the map has the wall.

## The eastern edge, and what the map lacks west of it
Read off the photos of 2025 (up to x 6000) and 2021, about half a metre exact.
- **Seven houses no map has**: slabs of flats at (6348, -1752) and (6352, -1717), a house in two steps from (6311, -1625) to (6365, -1649), villas at (6361, -2040) and (6366, -2020), and Oxledsskolan. The second villa is not in the game: too little of it stands on the ground. As high as their neighbours: a guess. Doors: guesses.
- **Eight houses the map has, but the game lacked until January 2027**, because their outlines reach the edge: villas at (6364, -2509), (6365, -2406), (6362, -2199) and (6365, -1969), slabs at (6371, -1825), (6368, -1356) and (6364, -1263), and Vallhamra's school at (6395, -1500), without its courtyards, which lie beyond the edge. Roofs off the photo of 2021; heights as their neighbours, walls and doors: guesses.
- **The yard of Oxledsskolan**: asphalt along the wall, trodden gravel round the shed and in the wood's edge, seen in the photo of 2021. That the thing on the gravel, of which a shadow is seen, is a swing: a guess.
- **The new houses by Vallhamra torg**: brown and green stonecrop on the roof, grey sheet along the side of the balconies.
- **The court at (6311, -881)**: glass between white bars, 2.7 m apart across the slope and about 1.5 m along it. That its ridge is 1.6 m high is a guess.
- **The sports hall at (6039, -2361)**: a grey vault over the hall, flat roofs in the east. Its rise, 2.6 m, is a guess.
- **Helenedal's great barn (5211, 3822)**: one low slope of dark sheet with five roof lights, concrete between the barns.
- **Grounds** (`src/yards/far/eastern-grounds.js`): the school at (5140, -1290), the car parks at (5135, -1862) and (5192, -1118), the playground behind the kiosk at (5223, -350), the riding ring of orange sand at (5351, 380) with one rail across it. The pitch at (5462, -1508) is green with white lines.
