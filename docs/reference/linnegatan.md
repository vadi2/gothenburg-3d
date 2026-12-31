# Linnégatan, the avenue from Järntorget to Linnéplatsen

Laid out from 1882, built 1882 to 1912 with the city's most expensive homes, partly replaced 1968 to 1986. **Real: a parade of brick fronts with corner towers, onion domes, curved gables and stacks of iron balconies, behind small front gardens and two dense rows of trees. In the game before #697 and the rounds after it: plain blocks of one height, half of them white plaster, no tower, no gable, no church spire.** Width, tracks, wires, trees and the bend in the street are right.
**Seen** = in a photo, (w) = written in the source, (a) = assumed. Photo names: [photos.md](photos.md). Shapes and materials: [linne-hus], the City Museum's survey, **black and white, 1965 to 1998**. Colours: [browser-finds.md](browser-finds.md) D6 (2019). Nos. 23 to 35 and the Haga side also from the air in colour: [skansen-air] (2025), [linne-air] (2018). Elsewhere, where only "yellow" or "red" stands, that is the museum's word.
**On 0bc3686a much of the "In the game" column is out of date**, looked at in Standard from -868,1390, -893,1395 and -890,948: nos. 23 to 33 are six fronts with gables and the round tower, the church has its lantern and
black spire, nos. 42 to 52 are there with the pointed gable and the onion, Haga's second block has its two white turrets, and the house of 1968 has its three wings (`linnegatan-1968.js`). Nos. 5 to 7 are one front now (`linneaborg.js`). The row of
limes in front of nos. 5 to 35 stands since #1405 (seen on f76e0151).

Compared in Standard on 68de595, nos. 1 to 11 and the Haga side again on 0ec170b. In Cinematic from -880,1378 only: the same white and cream blocks, without tower or gable.

| Look from | Yaw | What |
|---|---|---|
| -878,856 | 196 | down the street from Järntorget; the museum's view of the whole street (printed page 164), theirs from the middle of the road |
| -900,1008 | 232 | the red corner tower of no. 9 |
| -880,1378 | 338 | nos. 33 to 23, the best row (their page 186) |
| -872,1352 | 232 | Linnéakyrkan on its corner |
| -930,1248 | 84 | the villa under Skansen Kronan; the game has a bus shelter in the way, step aside |
| -872,1508 | 52 | the corner with the onion dome, no. 50 |
| -872,1476 | 128 | nos. 52 to 56 |
| -865,1600, 95 m up | 352 | everything |

## What the whole street shares
- **Homes of six floors along the street** (w; five to seven in all), four in the side streets to the west, where the ground climbs steeply (w).
- **Every house its own front**, 18 to 30 m wide, but one material each: yellow brick, red brick, one in limestone. Bands and patterns in a second brick colour, cream plaster or stone round the windows. **White plaster from pavement to roof is not in any photo of the old houses.**
- **The roof line is never level** (seen): on each house one gable or tower in the middle or at the corner, 4 to 10 m above the eaves (a). Between them a steep lower roof with a row of dormers. Roofs of red sheet `#9d3427` (D6).
- **Corners are towers**: cut off or round, three to five balconies above each other, then a cap with a spire or an onion of copper.
- **Balconies** of thin black iron, stacked in one or two columns per house, small (about 2.5 x 1 m, a), never spread over the front.
- **Front gardens** south of Prinsgatan, on both sides (w, seen): 3 to 5 m deep (a), a low brick or stone wall or iron fence, bushes as high as a man, steps up to the door; in front of no. 44 a terrace with café umbrellas. In the game (ad83a26b) low walls and hedges stand in front of nos. 23 to 33 and 42 now. On the west side south of the church (z 1376 to 1476, aerial photo of 2025) nine lawns, 2 to 5 m deep, some with hedges round them, and between them a paved path to a door every 10 to 15 m: `src/yards/linnegatan-west-gardens.js`. North of Prinsgatan the houses stand on the pavement and have shops.
- **Ground floor** of rough grey stone or striped plaster, with arched openings. South of Prinsgatan homes begin half a floor up; shops are few (seen up to 1998, may have grown).
- **Trees**: one row on each side (w), crowns touching, dark, up to the third or fourth floor in the northern part. In the game they stand singly with gaps of one or two crowns.
- **Light** (D6): a low sun reaches only the top two or three floors.

## West side, from north to south
| Place x,z | Real | In the game |
|---|---|---|
| **-902,898** no. 3 (north half: no. 1) | No. 3, 1886: three floors and an attic, brick with very rich plaster: every window framed, plaster corners. **Round corner with a wide dome** to Tredje Långgatan, a smaller curved gable with three windows further along, two iron balconies between. No. 1, 1882: three floors, yellow brick, symmetrical, a small gable in the middle | Built in #697: cream plaster, pale roof, low dome (seen from the air only) |
| **-922,960 and -932,991** nos. 5 to 7, "Linneaborg" | 1893, **one front over both outlines**, yellow brick. Towers at both corners and in the middle; the north-east one round, ending in balconies and an onion; the name on the middle part | Built as one front in `linneaborg.js`: eaves 23.5 m over the sea on the streets and 19.9 m on the narrow wing in the yard, as in the base map; towers on both corners, the north one with a white cap, two round bays and pyramid roofs in the middle, small round hoods over the eaves of the north house (from the air: [linne-air]). (a): the north house's windows, the ground floor, the yards |
| **-946,1036 and -957,1069** nos. 9 to 11 | 1898, **one front over both outlines, red brick**. Six floors. North corner cut off, a balcony on every floor, on top an eight-sided **turret with a small dome and a long spire**; at the other end a smaller one. Between them the front is the same from both ends: seven rows of windows, an oriel of three floors, the raised middle with one more floor and a steep, glazed roof (north of the plot line, which is at its edge), an oriel, seven rows. Eaves 25.2 m over the sea in the city's base map, 22 m over the footway; the height of the ridge is a guess. Ridge roof of red sheet, architect O. W. Nilsson. Photo in [linne-hus], p. 167; roof in the city's aerial pictures | Both halves are one model, `linnegatan-9.js`. Guesses: the doors to Linnégatan, the south bay's windows, the yard |
| -963,1184 Viktoriaskolan, now cinema | 1875, two floors, ends a little higher; **red brick with yellow lines**, foot of grey stone. Closes the view from Järntorget together with the hill behind | There; not looked at close up |
| **-931,1300** nos. 23 to 33, one outline 137 m long | **Six different houses, 1899 to 1902** (one plot rebuilt 1986). No. 33, south corner: stone ground floor, carved door, a **round tower** one floor above the eaves with a small dome and spire. Then three with a bay in the middle under a gable: no. 27 (1901) has the richest, see below; one is pointed, one stepped and curved. North corner, no. 23: very rich, also to Prinsgatan | **One block of white plaster**, 25.8 m, with shallow bays, a flat roof edge and the same window everywhere; shops in red granite below |
| **-914,1382** no. 35, Linnéakyrkan | 1902. **Cut grey stone** in the whole ground floor, smooth pale walls above with tall pointed windows (two floors high) on both sides of the corner; on the corner a **round tower**, then an eight-sided lantern with windows, then a **slim slate spire**; its top about 1.6 times the eaves of the houses beside it, 30 to 33 m (a) | An ordinary corner house of 14.4 m (guessed height) in brown brick with a flat hat |
| -905,1395 to -905,1470 | 1899 to 1904: six floors, brick with plaster or stone; two pointed gables next to the church. South corner new in 1982 | White, cream and brown plaster, level |
| -883,1560 | **1981** (w). Orange-brown brick, seven floors over a row of shops, 24.5 m from the street to the eaves. **Three pairs of cream and white bays** through all floors and one more over the eaves, each pair one with wide windows in the south and one with narrow ones in the north; on both corners a round one, one floor higher, beside a pier of brick. First, fourth and seventh floor: cream windows under arches, the others dark and square. Balconies with orange fronts at the northern end and on the southern front. Red sheet roof with solar panels, white caps on the bays (street photographs of 2025, base map, aerial photo) | Model since 31 December (T47), `src/features/landmarks/linnegatan-1981.js`. Guesses: the northern side front, the west of the southern one, the yard |
| -890,1660 | 1973 to 1979 (w) | not compared |
| -906,1756 Bäckebron | 1924 to 1929, see [Linnéplatsen](linneplatsen-and-slottsskogen.md) | built as a model since 26 December (T47), `src/features/landmarks/backebron.js` |

**Colours of nos. 35 to 23, from south to north** (seen from the east in evening light, [skansen-air]; numbers by their order, a): the church in tan stone with a red tile roof and a **slim, nearly black spire**, green at its foot; **33** cream under a pale green roof; **31** grey-white with a plain pointed gable; **29** tan with a curved cream gable; **27** the tall cream gable full of ornament; **25** pale brown brick, red roof;
**23** at Prinsgatan **dark red-brown brick with white arches over the windows** and white bands, dark brown roof, small pale gable at the corner. North of Prinsgatan orange-red brick. All roofs but two are red. The house of 1968 opposite (-838,1300) is of **mustard yellow brick**: a wing along the street, one along Prinsgatan's side and one on the hill, 4.5 m higher, round a raised yard. The roofs (aerial photo of 2025): dark felt between two sloping bands of pale green copper, all yellow-beige on the hill; terraces cut into the bands, a stair head at each stairs. A green canopy runs over the shops, seven storeys above it. Before it, from the north: a tent, a planted bed, three places with café tables behind railings, the two southern ones with hedges.

**No. 27's gable, to build from** (seen straight on): a bay about 6 m wide, two windows per floor, between corner strips of pale stone blocks; on the fifth floor three small arched windows under one large arch filled with plaster leaves; above the eaves a curved gable, 6 to 7 m high (a), with a scroll and a ball on each shoulder, the year **1901** in a shield, a half-round top and a head on the tip. Brick between, in small squares of two colours. Beside it dark roof with round-topped dormers, and on each side iron balconies with bulging rails.

## East side, from north to south
| Place x,z | Real | In the game |
|---|---|---|
| -855,910 to -907,1110 | Haga's three blocks: see "From the air" below | Yellow-brown and red brick, flat fronts, no turret |
| **-861,1219** Risåsgatan 28 | 1930, **four floors, pale plaster**, a low hipped roof, three narrow balconies in the middle, one-floor shops in front with a terrace on top | **Bright green walls.** The map says `#008000` and the game paints just that. If it is green at all it is a dull one (a). In front of it, at -873,1218, a grey office of three floors where the shops with the terrace are |
| **-871,1245** no. 32 A, "Villa Ideborg" | 1897, a detached small house of three floors: stone or plaster below, **wood** above, with a **pointed turret and gables**, decorated balconies, a light roof. The last of its kind (w). Behind it trees and rock up to Skansen Kronan, whose roof shows above | Not to be seen from the street, the next one hides it |
| **-882,1250** in front of it | **One floor of shops** from 1931 with a terrace on top (w, seen) | A grey office with four bands of glass, 13.4 m, across the whole view |
| -838,1300 | One large brick building of 1968 (w) | `linnegatan-1968.js`; before that one box of 25.8 m |
| -847,1374 | **1903**, on the portal; corner tower, rich front (w); no. 40, see [below](#three-houses-again-on-df8c4ac4) | Modelled since 26 December: `src/features/landmarks/linnegatan-40.js` |
| **-835,1395 to -830,1418** nos. 42, 44, 46 | 1912, **red-brown brick**, steep broken tile roof. No. 44: in the middle a **plain pointed gable** three floors high from the eaves up, four small arched windows in it, two flat bays, windows of many panes, three arched doorways, front garden with a brick wall | White and yellow plaster with shops wall to wall |
| **-827,1441** no. 48 | 1904, **the whole front in limestone** (w), pointed gable, arches over windows and door. One of few in the city | White plaster, grey-blue roof |
| **-825,1465** no. 50 | 1902, the corner to Majorsgatan: **yellow brick with brown patterns** (bands, crosses, lozenges) over a ground floor and a first floor of red-brown brick; white plaster round every window, with toothed sides and a keystone; dark red sashes. A bow at the northern end, a square corner tower one floor above the eaves, both red-brown, and on the tower an **onion of red sheet** with a small ball and a spike. Floors of 3.75 m, eaves 21.4 m and the tower 23.5 m over the pavement (measured in photographs of 2024 and 2025) | Modelled since 31 December: `src/features/landmarks/linnegatan-50.js` |
| **-816,1508** no. 52 | 1905 to 1907, **buff brick** with bands and arches of the same brick (photographs of 2024), dark sashes, a ground floor of white plaster with joints, and in the middle of the front a **white portal**: a round arch in a steep gable with a ball on top, cut corner with a **stepped gable** on top, a second gable further south, two columns of balconies | White, small square windows of the 1950s |
| -815,1532 to -813,1581 nos. 54 to 60 | 1925 to 1927, four houses as one: six floors, **yellow brick** over a smooth plaster ground floor with arches, wide plaster band under the eaves, small even windows, no balconies. Roofs from the air (2025): red to the yard, to the street orange on nos. 54 and 56, brown on 58 and 60, brown-red on the corner, no. 62 | White, then red, then white |
| -794,1664 nos. 64 to 66; -820,1755 | 1983 to 1985 (w); the first: orange brick and tall red gables, see [below](#three-houses-again-on-df8c4ac4) | The first is modelled since 26 December: `src/features/landmarks/linnegatan-64.js`. The second, too: `linnegatan-68.js` beside it. Yellow brick on a floor of pale plaster, a steep storey of red sheet, glazed towers of balconies (the city museum's report 2024:04, pages 31, 32, 37) |

Which outline is no. 42, 44 and 46 is my reading: the map has five outlines from Djupedalsgatan to Majorsgatan, the museum six numbers.

## From the air: Järntorget to the third block ([linne-air])
Seen from 150 m, compared from -990,996, yaw 73, pitch -55 (Standard on 0ec170b, Cinematic on 3eb1754: the same) and from the pavement at -912,985 and -932,1062. The photo is edited warm and the sun is low: trust the order of the colours, not the hex codes.
- **Roofs**: red sheet with standing seams on nearly every house west of the street and on the first Haga block, `#934637` with light across it, `#6d352f` in shade. Exceptions: no. 3 pale grey, second Haga block pale grey-green, third block mid grey with dark streaks running down from the ridge.
- **On every roof**: 5 to 15 small things per house: brick or sheet chimneys, white vents half a metre wide, skylights, and a grey walkway along the ridge. The game has one or two grey boxes.
- **Wedge blocks** (nos. 5-7, 9-11): a round turret with a pale cap on the sharp north tip, another at the south-east corner; on 5-7 also two or three pyramid roofs in the middle of the front.
| Place x,z | Real | In the game |
|---|---|---|
| -853,906 (first block) | Red-pink brick; pale sheet on the steep lower roof at both street corners, with white dormers; a small pale spire on the corner to Järntorget; planted yard | Built since: both houses of 1893 are models of their own (haga-styckjunkaren.js); no spire yet |
| **-871,958 and -885,1002** (second block) | Two houses, both **reddish brick**; pale grey-green sheet, a round **bay turret with a white onion cap** at the south corner and another about 25 m (a) north of it, five floors | Yellow-brown brick, mint green roof, no turret |
| **-904,1061** (third block) | **Red brick strips and white bays in turn**, bays about as wide as the strips, with rounded white balconies on each floor (a); **three round brick towers** with grey round caps breaking the eaves, evenly spaced; grey sheet roof | Red brick is right; one flat front with the same window 14 times, stone gables over windows, pale mint roof |
Trees here are small and cut hard (bare in the photo), one row each side, far lower than the eaves.

## Round the corners
- **Sveagatan**: long rows in pale brick with iron balconies in four columns above each other, held by slanting rods, and cars nose to tail (seen, nos. 12 to 22). Sveagatan 10, corner to Majorsgatan: 1899, dark brick with pale bands, round corner between two gables with a checked pattern.
- **Nordenskiöldsgatan 20**, corner of Alvhemsgatan (**-958,1642**, a): 1913, **smooth pale plaster**, six floors, steep tile roof with small dormers, tall gable with a chimney beside the corner, arched ground floor. Here plaster is right, "unusual in Göteborg at the time" (w).
- **Nordhemsgatan** climbs steeply past houses of four floors in brick and rough plaster up to Nordhemsskolan (1917): red-brown hand-made brick, steep tile roofs, walls of blasted rock.

**Left:** walls and bushes in the front gardens. The rest of the old list (six fronts, spire, turrets, onion, brick on the east side) is built; the stepped gable of no. 52 and the shop rows by the villa have their own models, not compared.

## Down the street from Järntorget, summer: [linne-south]
Set beside the game from -889,930 facing yaw 193, field of view 32, Standard on 75996bf. **The street itself is close now**: Haga's brick blocks with bays and turrets on the left (#775), the cream and red fronts with domes on the right, tram tracks, lamps on wires. What still tells them apart, largest first:
- **The hill at the end.** Behind the bend rises a hillside **packed with old brick houses in four or five steps**, steep tile and sheet roofs in red and orange `#ca8c76`, gables, one pointed red hood and a **pale green copper turret** `#8ca89f`; it fills a third of the height between road and sky. In the game a long **white slab with even windows** and a tan block stand there, with sky above. Its houses are those between about -1030,1130 and -930,1300 (a), first of all **15165** (-931,1305, 25.8 m) and 15164.
- **The house that closes the view** at the bend: brown-red brick with rows of round-arched windows and a **red tile roof** with skylights and a gable in the middle. In the game yellow-brown brick under a grey roof. *On 8149bf89 the hill (#854) and the limes (#880) are right in place and number (crowns: row 165); the closing house (Viktoriahuset, -963,1184) is red-brown now; its roof is red tile with skylights and dormers since.*
- **Trees**: two unbroken dark walls of limes `#152314` to `#24361f`, clipped upright and narrow, **12 to 14 m high (a), foliage from 3 m up**, so close that shops and pavement disappear. In the game bright green round crowns with wide gaps, the shops in full view.
- **Road surface** pale, worn asphalt, `#afa99c` in the sun, with the rails sunk in it and no dark band between them; white lines rubbed thin.
- A wide footway edge of small setts on the right, cars and a van parked in a bay behind a row of black posts; more cars than in the game.

## Three houses again, on df8c4ac4
Colour photos from Commons, compared in Standard at 13:00. Seen unless marked.

**Nos. 64 to 66 (-794,1664), corner to Olivedalsgatan**: [linne-64], from -856,1714 facing yaw 48. The house of 1983 to 1985.
*Real*: **warm orange-brown brick**, `#b67f46` in soft light to `#9f7044` on the shaded side, over two floors of the same brick between **two white bands** and a white foot; dark red window frames and doors down there, cream frames above, windows upright and mostly in pairs.
**Roof of bright red ribbed sheet, `#ba776f`, that comes down over the top floor**; wide bays of brick break through it as **tall blunt gables with a red edge**, the highest right at the corner, two floors above the eaves (a). In the notches between the bays **stacks of balconies in pink-red steel with crossed bars,
several of them glazed**. Eight floors to the eaves with the two lower ones (a). In front, towards Linnégatan, a raised garden with a wall and three round-headed clipped trees.
*Game*: pale brown brick, one flat roof line with a white edge all round, even square windows with white frames, white open balconies in columns on the outside of the wall, a grey foot. No red roof, no gable, no band, no garden.
*Built on 26 December* (`src/features/landmarks/linnegatan-64.js`), all but the raised garden.
*The other sides*, in a picture from the air on the housing association's page (https://www.hsb.se/goteborg/brf/linne/, seen from the north-east, spring, no date; reference only):
- Sveagatan: seven floors of orange brick under a **white edge** and one steep storey of dark red sheet; three flat bays, 6, 3 and 7 m wide, on white ledges a floor above the street; a **tower of green glazed rooms** beside each; dark shop fronts. The corner to Olivedalsgatan ends in sheet, not in a brick gable.
- North: near Sveagatan the same, with a **cream tower** of wide windows; then, for 50 m, brick a floor lower under **two storeys of dark red sheet**, with three narrow bays; the last 20 m to Linnégatan one storey of sheet again and the brick gable.
- Yard: the southern wall has narrow windows and slits, a storey of sheet in two places and **balconies with wine-red parapets** under glass; the western one **cream parapets**, white roofs and a cream oriel. The northern and eastern walls can't be seen, only the balconies' white and glazed roofs (aerial of 2025). A pergola with a grill and a playground stand in the yard (the association's text).

Across Olivedalsgatan, the house at -821,1712 (`linnegatan-68.js`), in an estate agent's photograph of a flat in no. 64, seen from its balcony: yellow brick down to the pavement, six floors of dark brown windows, narrow ones in twos and threes beside wide ones; a canted bay under the eaves on a pale concrete ledge; the wide windows at the west end in a part that stands half a metre forward; right under the lowest of them wide dark green windows, with a metre of brick down to the pavement (the game has more: its ground there is lower than the photograph suggests); a dark gate with small panes beside the old corner house; one storey of nearly upright dark red sheet with dormers in twos and threes.

**No. 40 (-847,1374; the outline is my reading), corner to Djupedalsgatan**: [linne-40], from about -893,1338 facing yaw 128 (the photo's own coordinates lie inside the house across the street).
*Real*: **pale grey-beige brick**, `#91826b` in shade, with thick **cream plaster frames round every window**, carved tops in one row; **red sheet roof**, `#8d2e1c` in sun. On the corner an eight-sided bay goes up into a **turret of cream plaster with round windows**, on it a **low black dome, then a thin black
spire** about two thirds as high as the dome is wide, then a needle as long again. Curved gables on both sides of it. Balconies of dark brown ribbed sheet.
*Game*: brown brick with dark window heads, a round turret under a **green onion**, a pointed gable further along, a pale flat roof edge.
*Built on 26 December* (`src/features/landmarks/linnegatan-40.js`) with what an agent's photograph of the portal adds: the two lower floors are cream plaster with stripes of orange brick, the first-floor windows have flat arches, dark brown sashes, a red double door between
"19" and "03". **The roof is dark grey with many skylights in the aerial photo of 2025**, not red any more: the attic became flats and the roof was laid anew in 2019 to 2020 ([the agent's list of repairs](https://www.lundin.se/beskrivning/cmbolgh5l8jrn3hjftosq2c/linn%C3%A9gatan-40)).

**Bäckebron (-906,1756)**: [linne-69], from -868,1824 facing yaw 324. What [Annedal's crossing](annedal-crossing.md) says is right; new from here:
the cut corner towards the square is a **front of its own**: four flat brick piers with three columns of windows between them, up to the fifth floor; a dark moulding; on the sixth floor a small blind arch above each pier; and a **stepped brick wall with four round green medallions, one above each arch, that stands up into the roof**. One small balcony in the middle of this front.
**Small black iron balconies, one window wide, above each other** beside the corner, wider ones further along the street. Roof of red sheet, `#b1847f` under cloud, hipped over the corner, with many small dormers and broad chimneys boxed in red sheet.
Towards the square a row of clipped round trees behind a low fence, half as high as the ground floor and the next together (a).
*Game*: built as a model since 26 December (T47), `src/features/landmarks/backebron.js`; guesses at the head of that file.

**The crossing itself** (same photo): traffic islands of **small grey setts with granite kerbs**, blue round arrows, yellow and blue striped posts, a sign post, grey litter bins, a field of pale slabs in the road. In the game the islands are lawn with daisies and the road between them is one wide empty field of asphalt.

**The nursery in the yard of the southern block** (-794,1544), from the aerial photo of 2025 and the city's base map: eight sides, pale green sheet that slopes to all of them, four small dark hatches round the top, eaves 18.8 m above
the sea. South of it a court of slabs, 13 by 25 m, with a railing round a square of reddish ones (`src/yards/linnegatan-nursery.js`). Its red boards are a guess; the white wall along the court's western edge is not built.
