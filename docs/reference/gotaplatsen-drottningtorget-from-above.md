# Four more places from above: Götaplatsen, Drottningtorget, Gathenhielmska huset's garden, the yellow office at Lindholmen

Read off the city's aerial photos of April 2025 and of 2021 (Ortofoto, CC0, no leaves on the trees), compared in Standard on fa01bdba5, 14:00.
**Seen** unless marked (a) = assumed. Places in metres, x east, z south, good to about half a metre, things on roofs to about 3 m, because tall houses lean in the pictures. Colours are those of the aerial photo in sun, paler than from the ground.
The same for ten other places: [Six busy places](busy-places-from-above.md), [Ground of four well-known places](squares-and-gardens-from-above.md).

## Götaplatsen (row 186)
**The floor, its grey fields, the dark field of 29 m and the blocks and boxes on its edge are built since 31 December** (T16, `src/core/square-nets.js`). Basin, roof and terrace are left.
Game: 735,1080 from 30 m up facing yaw 130; 745,1090 facing yaw 130. The fountain and the museum's stairs stand in the right place.

**Real: one level floor of pale slabs from the street to the museum's stairs. In the game: asphalt lanes with kerbs on three sides of the fountain, and between them panels of brown-pink setts with pale bands.**
- **The floor**: slabs of a warm pale grey, `#c2c2b3` to `#c1bfb2` in 2025, neutral `#c3c3c3` in 2021 (the pictures differ in tone; between the two, a). No kerb, no line, no other surface where the game has its lanes. One or two vehicles stand on it in each picture, so it is driven on (a); the map's service road "Götaplatsen" is only the right to do so.
- **Grey fields in it**, `#9d9b9c` to `#a7a5a5`: a turned square of about 9 x 9 m at (792.5,1122.5); a band about 3 m wide in front of the stairs and a narrower one from it to the fountain's square; smaller pieces near (770,1141). In 2021 fewer and paler, so they may be repairs (a): the pale floor matters, not their exact shape.
- **Round the fountain a turned square, about 29 x 29 m**, corners about (763,1094), (780,1118), (757,1135), (741,1112), of mottled grey slabs, `#999a9c` to `#a1a5a6`, darker than the floor: rough and irregular, as [two photos from the ground](browser-finds.md) show (P1, P2). Low pale granite blocks stand along its edge, dark round planters in groups of three to six at its corners and sides. The game has such a dark field and blocks round it, but 27 x 37 m, so they reach 11 to 12 m too far towards the museum and end about 3 m short at the street (`darkField` in `street-surfaces.js`, `CUBES` in `square-details.js`); its planters are wooden boxes with yellow and red flowers, in pairs.
- **The basin** is about 10 m across, 13 m in the game (`FOUNTAIN.r` in `landmarks-city.js`); the lowest step about 20 m, in the game 22 to 23. The steps are grey, `#aeada9`; in the game cream (row 159).
- **The city theatre's roof is weathered copper**: over the front house grey-green, `#859595` to `#989c97`, with darker streaks, **its two back corners rounded** in a wide curve; on it a low raised part, about 16 x 9 m, middle about (799,1089.5), clearly paler mint, `#a5c5ba`. In the game all of it is olive brown, about `#706b59` (`ROOF` in `landmarks-city/theatre.js`), hipped with square corners, without the raised part.
- **The terrace north-east of the museum's stairs**, x 803 to 838, z 1104 to 1148, is a garden: beds of shrubs and perennials round a small glass house (a) at (811.5,1132.5), rows of small bushes south-east of it; then a court about 15 x 14 m, middle (828,1125), with rows of small dark things (tables, a) and in 2021 a white awning over all of it, between two rows of clipped trees. The half-round roof by the museum (830.5,1143) is nearly white. In the game bare slabs with four small trees, one of the two rows, and a grey half-round roof.

## Drottningtorget (row 187)
**The floor with its lines and the bicycles, both fields, are built since 31 December** (T16, `src/core/square-nets.js`, `ROWS` in `src/features/street-bikes.js`). Planted strips, the four pale lines, platforms and roofs are left.
Game: 400,-60 from 25 m up facing yaw 20; 430,-80 facing yaw 350. The round roof, the two huts and the figures on masts stand in the right places.

- **A field of bicycle stands takes up the square's east side**: about 53 x 18 m in 2025, corners (403,-118.5), (420,-124.5), (431,-71), (417.5,-67.5), with about fifteen rows right across, 3 to 4 m apart, 14 to 17 m long each. The bicycles stand along the field's long side. Partly full on that day: some 150 to 300 bicycles (a). The two huts take up its north-west corner, the three masts with figures stand among the bicycles. In 2021 it was smaller: seven rows, x 410 to 426, z -118 to -96, and five short ones, x 417 to 425, z -84 to -67. **In the game empty paving with benches.**
- **At both ends of the field a low planted strip**, 17 x 2.3 m in the north, 14 x 1.7 m in the south, brown-green, with a rim.
- **More bicycles west of the tracks**: three rows, 10 to 14 m long, the eastern one sparse, x 349 to 361, z -106 to -91, south of four parked cars. In the game one rack of 7 m at (357,-104).
- **The floor** is pinkish, `#c1b5a9` in the middle, `#b3a6a0` in the west, with **lines a little darker and greyer than it**: squares of about 5 m west of the tram's curve, larger ones east of it. In the game the lines are much paler than the floor: their colour is wrong, not their width. The rails lie in the same paving, without the brown bed of the game.
- **Four narrow pale lines side by side**, 0.8 m apart, run across the square from (330,-73) to (365,-97) and on from (372,-102) to (394,-116).
- **No platforms along the curve**: in the game two long curved pale ones, x 356 to 367, z -92 to -66, and x 369 to 383, z -108 to -79. Real level paving up to the rails.
- **Four tram shelters have brown roofs**, `#6d5a4b` (planted, a), about 5.5 x 2.3 m: (380.5,-64.5), (395,-63), (386,-54), (394,-54). In the game dark grey. Those further south were not looked at.
- **The round roof** (387,-97), 15.5 m across, is a grey ring, `#929493`, and **on it a raised round drum in two steps**, about 7 m across at the top, with something small in the middle: the drum throws a wide shadow on the ring, so it is a few metres high (a). In the game ring and middle are both flat, with a red strip between them.
- **The white hut** south of the oval one was six-sided or eight-sided in 2021, as in the game; in 2025 it is square, about 5.5 m, white.

## Gathenhielmska huset's garden (row 188)
Game: -1915,1000 from 20 m up facing yaw 320. The house: [Stigbergstorget](stigbergstorget.md).

**Real: an old garden under tall trees; from the street one sees trunks, not the house's whole front (a). In the game: between the house and z 1000 an open lawn with asphalt paths in loops, about four small trees and two larger ones. South of that the game has its belt of large trees.**
- **Trees** stand close together from the house's garden to the path in the south, x -1965 to -1912, z 975 to 1015. Trunks a few metres apart, tall by their shadows, crowns that meet over nearly everything. A closed row of trees and shrubs stands along the street's side, x -1928 to -1915, z 960 to 1000. That row and the trees north of z 1000 are what the game lacks. Open are only a small lawn at (-1932,980) and the grass south of the path, x -1944 to -1930.
- **South of the house** a forecourt of pinkish gravel (a), about 20 x 6 m, x -1951 to -1931, z 967 to 975, with round clipped shrubs on its south side (2021).
- **The path**: pale gravel or old asphalt (a), about 2 m wide, winding from the pavement (-1912,1010) by (-1944,1020) to (-2000,1035), with a branch south from (-1942,1019) and benches beside it. Two narrow trodden ones, from (-1921,1015) south-west and at x -1918 southwards, are right in the game: keep them. The game's three paths from the house to a cross path at z 985 to 990, and its link to the park path, are not to be seen in either picture, as far as the crowns let one look.
- The ground under the trees is brown and moss green, earth and leaves, hardly lawn.

## The yellow office at Lindholmen (row 189)
Game: -1140,-20 from 35 m up facing yaw 75. The yellow walls and the shape of the two parts are right.

- **The low part's roof is covered with solar panels** for a good half: about 25 rows, all in the direction of the south-east side, with free strips round the court, along the high part and in the north. So in 2021 and in 2025. The roof between them grey, `#768088`. In the game an empty roof, dark grey, about `#5e5c61`.
- **In it a sunk court with three rounded corners and bulging sides**, about 20 x 19 m, x -1098.5 to -1078, z -58.5 to -40, open to the ground, with trees and shrubs, pale paving and a pinkish rim. The hole is in the map's outline of the house already (second ring in `buildings.json`). In the game a green plate lies there level with the roof, with small green pyramids on it.
- **The high part's roof** is grey too, `#878c90`, with a sunk plant room at its south-east end and a dark square field at each end. In the game dark grey, with two boxes standing on it.
