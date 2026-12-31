# From above: clouds on flat roofs, Valhalla, Kungstorget's trees, solar roofs on Vallgatan
T29, 31 December. The [city's aerial photos](https://opengeodata.goteborg.se) of 2017, 2021, 2023 and 2025 (CC0) beside the game on 4860d0f87, Standard only.
(o) = read off the aerial photos, (a) = assumed, (p) = photo from the ground or a plane. High roofs lean in these photos: places are good to 2 or 3 m. Colours from the air are paler than from the ground.

## Every flat roof has pale clouds (row 356, the whole city)
Game: 1405,890 from 168 m up, straight down; 1480,960 from 50 m up facing yaw 320, pitch -25. Also on the police headquarters (930,215), Ullevi's tennis hall (830,221; [row 316](centre-from-above.md#ullevis-tennis-hall-has-three-long-roofs-830221-row-316)), and faintly on the pale house at (400,560).
- *Game*: curled pale patches 5 to 15 m across lie over the felt, like camouflage. They come from one line in `src/buildings/facade-shader.js`, `pool`: "paler where puddles have dried". It is on every flat roof without a surface of its own, and does not ask `isWorn`.
- **Real (o)**: in all four years the big roofs at Valhalla are **even, in long straight strips**: the hall `#7b858e` in 2025, `#808b8c` in 2021. What varies is **straight-edged**: rectangles of 10 to 25 m that are a shade lighter or darker, where the strips were laid at another time, and one long pale joint or gutter. No round or curled patch on any of them.
- For the repair (a): take `pool` away, or keep it for the one roof in ten that `isWorn` chooses; a faint difference between fields with straight edges, along the strips, would give the large roofs what they have in reality.
- The short dark lines across the strips, one every 7 m and shifted from strip to strip, make the felt look like bricks from 150 m up. In the photos only the long joints are seen.

## Valhalla: a gravel pitch, not a lawn, and other roofs (1420,900; row 358)
Game: 1405,890 from 168 m up, straight down. Walls and the rest: [Valhalla](valhalla.md).
- **South of the bath lies a bare pitch**, about 34 x 32 m, x 1406 to 1440, z 886 to 918 (o): gravel, `#b9a898` in 2025, `#c9c1b6` in 2023; tan, `#aea692`, with a faint grid in 2021 and 2017. A strip of grass 5 to 8 m wide along the hall in the west and a narrow one to the bath; a group of **large old trees** over its eastern edge, about x 1430 to 1455. *Game*: one lawn from wall to road, four dark round trees.
- The ground south of the ice rink, x 1352 to 1400, z 915 to 932, is the same pinkish gravel; the game's is sandy and close. In 2017 a hall stood there.
- **The rink's roof** (1375,885): one long pale gutter from north to south, about x 1357, on the western third; no boxes in the middle. *Game*: three white boxes in a row.
- **The bath's hall** (1417,862): **one row of seven square roof lights**, about 2 m each with a dark middle, about 6 m apart, and farther south on the same roof a sunk square for machines with three white boxes beside it. Then a step down to a lower, paler slope with small vents. *Game*: two rows of eight small ones.
- **North of the bath's hall** (1417,820): a crowd of machine rooms, a raised flat top of about 28 x 14 m and **white air ducts** as thick as a man is tall (a) that run round it on three sides. *Game*: smooth lids with five white boxes.

## Solar roofs on Vallgatan (-85,372) and (-47,362) (row 357)
Game: -60,370 from 93 m up, straight down; -40,440 from 45 m up facing yaw 340, pitch -35.
**Real (o, 2021 and 2025): both roofs are more than half covered with solar panels. In the game two empty lids in grey-blue**, very likely the colour of the panels themselves, read off the photo (a).
- **Western house**, x -107 to -65: pale green sheet, two fields of panels with a joint of 1 m between them; the eastern one about 18 x 17 m, with four small holes for vents, the western one longer. They reach to about 2 m from the edges. A small raised glass or panel roof (6 x 5 m) at (-86,361).
- **Eastern house**, x -68 to -33: dark grey felt, `#7c8a91` in sun, with six raised ribs from north to south. Five fields of panels between them, each about 11 m long: three broad ones of 4 to 8 m and a narrow one at each end. Along Vallgatan a **terrace** 3 m deep with furniture; in the north a long dark slot with machines.
- Panels `#6d8b9f` in 2025, `#8494a2` in 2021, with thin white frames.

## Two pale roofs with more on them (row 359)
**The house between Avenyn, Parkgatan and Storgatan (400,570).** Game: 380,555 from 149 m up, straight down; 430,620 from 60 m up facing yaw 320, pitch -40.
- The sheet is a **cool light grey-blue**, `#a6b2b8` in 2021 and darker in 2025. *Game*: nearly white, `#d3d7d8`, with pale clouds.
- The two glass roofs are there, but not alike in reality: the western one is **teal glass with a flat top** and thin dark bars, the eastern one a pyramid of clear glass with **thick white bars**.
- **Two terraces are cut into the roof**: one of about 6 x 5 m at the western end with sunshades, a long one of about 14 x 4 m on the park's side beside the eastern glass. *Game*: none.
- On the side to Storgatan a row of five or six dark machines under white frames, next to the eastern glass.

**The corner house on Basargatan and Kungstorget (10,500).** Game: 26,498 from 60 m up, straight down; 45,512 facing yaw 300. The pinkish plaster and the glazed bay on the corner are right (p).
- **The bay carries a half-round hood of green copper**, like half a barrel, about 6 m across. *Game*: a flat low gable. This is what the house is known by from the park side.
- **The roof is a deck with slopes round it**, about 7 m deep, not a gable from end to end; on the deck a stair top with five corners, about 6 x 6 m. In the slope to the water two **terraces cut in**, about 6 x 2 m each. Four slim bays with balconies stand along that front.

## Kungstorget's half-ring of trees (row 181)
Game: 95,570 from 75 m up facing yaw 340, pitch -40; 90,460 from 168 m up, straight down. The rows of cars, the orange seats and the tables are right.
- **Real (o, and p from a plane in summer, about 2011): two rows of old trees round the outer side of the square**, some 25, in a curve from (35,485) by the west to (128,440), with crowns 8 to 10 m wide that **touch**: from the park one closed green wall, from the square a dark edge under which people sit. *Game*: about as many trees in the same curve, but young ones with crowns of 5 to 6 m, each standing free, and four more on the open square that are not there.
- **A low stone wall runs round their outer side** with an opening in the east at (128,450) and one in the south-east between them, benches along it, brown-pink gravel or setts inside. *Game*: no wall.
- The setts in the lane between the cars: the same grey-pink floor as the square in the photos of 2023 and 2025 (o); in the game grey asphalt.

## A yard on Snickaregången in Annedal (-495,1640; row 360)
Game: -495,1640 from 75 m up, straight down; -520,1690 from 25 m up facing yaw 20, pitch -25.
- **The ground is trodden gravel and sand**, `#aea096` in 2025, `#bdb5a4` in 2023, with worn grass under the trees; only the curved path stands out, a little paler. *Game*: pale slabs in stripes, and two fields of dark asphalt.
- **The play place was made new between 2023 and 2025**: a green soft floor of about 8 x 9 m at (-495,1628), with orange mounds and a swing, in a low frame, and a smaller green one south-west of it at (-499,1636). *Game*: the sand and the tower with a blue roof, about as it was in 2023.
- The trees are large, crowns 8 to 12 m. *Game*: 3 to 5 m.

## Squares since #2795 (T45)
Seen again on 4860d0f87, beside the photos of 2021 and 2025:
- **Right**: no road bridge at Rosenlund; the asphalt ends at the edge of Skansen Kronan's gravel; no loop of road at Sankt Pauli and on Chapmans torg.
- **The square before the police** (962,208; row 207): the western half is still dark asphalt between the low walls, the eastern slabs with stripes. The road that bends round the south-east of it, (985,215), and the asphalt street with parked cars along the round house, x about 1003, z 130 to 200, are in reality **pale paving that people walk on**; between them stand two big old trees with crowns of 15 to 20 m (985,170) and (988,192).
- **Bastionsplatsen** (row 223): slabs up to the houses and setts at the tip are there. Left: the street is pale stone, real plain grey asphalt; the cars stand on dark asphalt, real on the same setts.
- **Sankt Pauli** (row 252): the grey floor is there, the round place at (2149,-822) is not.
