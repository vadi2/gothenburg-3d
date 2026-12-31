# Liseberg's southern half: a missing blue coaster, the flume's rocks, mint and orange roofs, the children's garden

Read off the city's aerial photos of April 2025 and of 2021 (Ortofoto, CC0, trees without leaves), compared in Standard on ab20bb73a, 14:00. **Seen** unless marked (a) = assumed, (w) = written source.
Places in metres, x east, z south, good to about half a metre on the ground and to about 3 m on roofs, as tall things lean north in the photo. Colours are those of April 2025 in sun, paler than from the ground.
For names and signs the usual rule holds: none of the park's in the game. The northern half: [Inside Liseberg](liseberg-inside.md), [Liseberg's gate from above](busy-places-from-above.md).

## The pale blue coaster on the hill is missing (1423,1394 to 1499,1511; row 236)
Game: 1420,1480 from 60 m up facing yaw 80; 1510,1420 from 224 m up, straight down.

Opened in 2023, so it is in the photo of 2025 and not in that of 2021. The game has the other coasters and nothing here; at its station stands a plain house with pinkish walls, a pale mint gabled roof, one chimney and roof windows.

The train is pulled backwards up a slope, let go, runs through its station and the curves, climbs the slope at the other end and comes back the same way.
**33.5 m high, 242 m of track, 68 km/h, 20 people in one train** ([the park's press release, April 2023](https://www.mynewsdesk.com/liseberg/news/lisebergs-latest-roller-coaster-luna-is-is-europes-tallest-and-fastest-of-its-kind-465251)) (w).

The line on the ground, x,z:

| Piece | Points |
|---|---|
| First slope, straight, highest at its north-western end | (1423,1394) to (1453,1415.5) |
| Through the station | (1453,1415.5) to (1473,1430) |
| Low curves down the hill to the east | (1481,1434), (1491,1441), (1499,1443), (1505,1441), (1522,1434), (1531,1439) |
| South, over the flume and along the park road | (1535,1456), (1538,1469), (1538,1479), (1534,1487.5), (1526,1493) |
| Second slope, straight, highest at its south-western end | (1517,1498) to (1499,1511) |

That is about 218 m seen from above, which fits 242 m with two steep ends. Both tops lean north in the photo, so their real places may lie about 6 m further south and 2 m further east (a, from how far the tower on the hill leans).
The city's survey, from which the other coasters were made (`pipeline/coasters.py`), may have this one with its heights by now: look there first.

- **Track: pale blue**, `#93a9b1` on the slope, `#859aa4` in the curves, with a wide ladder of cross-beams on the slopes; single thin posts, white to pale blue, about every 8 to 10 m (a).
- **Station (1464,1421):** a house of about 19 by 13 m under **mint sheet**, `#9dc5bf`, `#c7e5db` on the sunlit side of the dome, with a **round dome of 9 m across** in the same sheet at (1468,1425), a low gable to the north-west where the track goes in, and a small dark grey hut beside it at (1449,1419).

## The flume's southern end is rock, not a pond (1556,1592; row 237)
Game: 1560,1660 from 60 m up facing yaw 0, pitch -25; 1510,1560 from 224 m up, straight down.

**Real: a sandy, rocky landscape with the channel winding through it, round a big round hall under a striped tent. In the game: a green pond with reeds and a wooden jetty before a plain pale grey lid.**

- Rock and sand `#c8bfac` over the whole triangle (1541 to 1583, 1578 to 1616), with small boulders and a few pine-like bits of scenery. The channel runs three times round the eastern corner in steps, each with its own low rock wall; there is no open pond. (The end of the channel is mostly dry in the photo, as the park was closed, with sand on its floor; build it with water.)
- **The hall (1562,1608):** a ring of flat dark grey roof, `#7b818f`, 22 m across, and in it a **pointed tent of 14 m, white `#f5f9f4` with narrow darker folds**.
- A grey walkway along the west side, the loading station under a low dark roof in the north (1541,1577), a hedge along the park road.
- **The merry-go-round north-east of it (1591.5,1568.5):** its tent is striped in cream `#edf1e5` and pale grey-green, in the game plain white.
- South-east, past the road, a grey barrel roof (1595,1606) and a hall with a striped sheet roof in white `#eeede5` and grey-green `#b1bab7` (1597,1622), and its neighbour (1618,1619) the same. In the game the first two are pale grey with hips, the third a flat white roof with a brown edge.

## Roofs: mint, orange and white, not pale grey (row 238, fixed since)
Game: 1660,1420 from 224 m up, straight down; 1720,1500 from 50 m up facing yaw 280.

**In the game nearly every roof between the hill and the river is the same pale grey sheet with small chimneys, over pale plaster with the windows of a block of flats.**

| House | Real | Game |
|---|---|---|
| The coasters' long station (1543,1379) | pale mint `#c6d0bf`, a row of gables and small towers along the park street, a conical tower at its southern end | pale grey hips |
| Front row (1587,1376) | four houses in a row: mint corner `#c8dfcf`, two orange `#e0ae88`, mint corner; dark back slopes | one large pale grey hall |
| behind it (1593,1404) | pale grey hipped sheet `#d2d4cf`, that is right; a low mint porch in the east (1608,1387) | the same hall |
| The bumper cars' hall (1602,1427) | mint `#cde2cf` with a raised lantern roof, three small pyramids to the east | mint, without lantern and pyramids |
| South of it (1600,1454) | **two eight-sided pointed roofs of orange tiles**, about `#d3a186` in sun; beside them a flat white roof, a slate one and a dark hipped one | one pale grey roof with wings |
| Long hall by the river (1645,1465) | flat, off-white, with pipes and hatches | a ridged roof over house windows |
| Small house (1614,1475) | mint sheet, two gables | right in kind |
| Long double row (1576,1351) | the northern half slate, orange in the east and a rounded mint end in the west; the southern half mint, orange, slate, mint | pale grey |
| Block east of it (1624,1341) | orange tiles round a mint middle and a mint corner tower | pale grey |
| Below the hill (1586,1511) | mint, five or six gables across | one plain mint ridge |
| Hall across the river (1680,1518) | orange tiles in the middle, **brown sedum** in the west, blue-grey sheet in the east | one brown roof |
| Round house at the tower (1423,1313) | bright white, cut into sectors like a fan, dark opening in the middle; the wing in the north-west **brown sedum** with a small glass pyramid | all pale grey, with chimneys |

## The children's garden is an empty lawn (1575,1326; row 239)
Game: 1540,1290 from 224 m up, straight down.

- **Real:** a second small coaster with a **yellow track** (its rails are too thin in the photo for a true tone: about `#d2b84a`, a) winds through bushes; its largest loop runs round a **round paved place 14 m across**, pinkish grey `#958b88`, laid in rings, at (1579,1326). A white five-sided frame stands at (1565,1320). Three small houses close the garden to the east: slate, orange, mint (1590,1325).
  222 m long; how high is given as 9 m or 13 m ([Wikiwand](https://wikiwand.com/en/Liseberg), [Freizeitpark-Welt](https://www.freizeitpark-welt.de/freizeitparks/liseberg/attraktionen/rabalder-c382)) (w).
- **Game:** a mown lawn with the red coaster along its edge and one mint house. The red coaster is right.
- **Round roof (1627,1316):** brown sedum in two steps, `#6c624f`; in the game brown sheet.
- **The park street from the gate, (1518,1282) to (1533,1325), is spanned by about twelve thin arches**, one every 3.7 m, over pink-grey paving; probably garlands of lamps (a). In the game there are none.

## The old cars' track by the river (1640,1390; row 240)
Game: 1660,1420 from 224 m up, straight down.

- **Real:** one narrow concrete lane, `#818382`, about 2 m wide with a kerb on both sides, that snakes from the station in the north-east round two gardens: a loop in the north (1622 to 1655, 1360 to 1377) and a double bend in the south (1628 to 1658, 1384 to 1412). Shrubs and low plants inside. A grey gabled station (1646,1374), and at the river three small sheds with orange slopes (1656,1378).
- **Game:** a grey disc, a lawn cut in two by broad curved strips of asphalt, and a bare slab of paving; no lane one could drive on. **The station and the sheds stand already**, in their places; the sheds' slopes are rust-brown.

## The rapids (1705,1455; row 241)
Game: 1660,1420 from 224 m up, straight down.

- **Real:** a **turquoise channel**, about 4 m wide round a planted island in the west, widening to about 10 m in the north-east, `#789382` in sun to `#2d4a4e` in shade, (1682 to 1740, 1446 to 1473). The rest of the course is a walled channel 4 to 5 m wide (dry in the photo, as the park was closed) through a **dense grove of pines**; a small brown pond with stepping stones lies north of the turquoise part (1704,1442).
- **The ride itself** (visitors' photos of 2004 to 2024, only looked at): opened in 1997, 560 m long with its station, falls 3.3 m, 28 round boats of nine seats. Pale grey-brown walls of concrete, 0.6 to 1 m above the water; **olive-brown water**, white for a dozen metres after every sill; black tyres with a yellow rim and high black seats, backs outwards; dense plain green shrubs, ferns and conifers to the wall. It leaves and ends under the pink houses.
- **Game** (31 December): all of that, with 14 boats and a fall of 2.2 m from the station's mouth to the bay, off the laser scan of the empty channel (`src/bridges/rapids-plan.js`, `pipeline/rapids.py`). Where it is white is a guess. Still missing: the dense grove, the mist, fences of posts and planks, the stepping stones.
- **Both banks of the river** south of about z 1410 are lined with trees and bushes that hang over the edge (north of it the western bank is a bare boarded quay beside the cars' track); in the game the western bank is a mown strip with single small ones.

## The station of the coaster that falls into the ground (1700,1550; row 242)
Game: 1660,1560 from 224 m up, straight down.

- **Real:** a small house of steep, **nearly black** gables, `#373d43`, crossing at angles like a crooked old hall (1692,1547), on rough rock with bushes; low wings with brown sedum; the track runs round a floor of pale sand `#c2bfb1` behind it. South of it one long narrow slate-grey roof (1706,1573).
- **Game:** one flat grey-blue roof about 55 m long under the whole loop, with a track that seems to lie on it.
- **The wooden coaster next to it** is weathered, `#65594e` in its frame, with pale boards only along the track; in the game all of it is one pale straw colour. Below it gravel, sheds and scrub, in the game a bright lawn.

Several of these places are also in [from-above/middle.md](from-above/middle.md) (28 December), in one line each: (1412,1282), (1556,1592), (1572,1330), (1615,1345), (1680,1520), (1692,1580), (1735,1425), (1780,1560). They are the same faults, not further ones.

## Right in the game
The falling coaster's golden track and pale blue posts, the flume's course, the double round pavilion with its dark roofs, the chain carousel with its stars, the round ride by the river (1650,1426), the pink hall (1707,1592).
