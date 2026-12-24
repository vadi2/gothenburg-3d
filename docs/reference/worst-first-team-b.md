# Worst first, Team B

The largest differences between the game and the real streets in Team B's districts, largest first in every district. Written for T51 to T57;
T58 looks again after every merge and strikes a row only after seeing it fixed. The other list, for the rest of the city, is [worst-first.md](worst-first.md).

**Looked at:** 24 December 2026, build `4b032dd8`, Standard, 14:00, and the same build with the open work on heights, ghost houses, Örgryte, Kallebäck, Chalmers
and the map's edge (#972, #998, #1094, #1126 and the T42 branches) merged in. 54-9, 55-13 and a sample of the others were looked at in build `531686b3`. What the open work repairs is not listed. **Heights** wait until #1126 is in.
Every block with more than a dozen houses has now been compared with the photo from above, except in Mölndal, which has none. Walls, doors and ground floors are compared only where the museum's books describe them.

**Places** are x,z in metres of the game. **From** is a camera: x,z, height over the ground, direction (yaw 0 north, 90 east); "above" is straight down.
Numbers such as 53-2 stay with their row.

**How we know**
- **A**: the city's [aerial photo of 2025](https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&request=GetCapabilities), layer `orto_2025`, CC0. Taken in spring, before the leaves. How to fetch a piece: [open-geodata.md](open-geodata.md). A slope that faces south looks bright and one that faces north dark, and tall houses lean.
- **M**: the city's base map (`byggnad_l`, CC0): outlines of roofs.
- **B1**: the city museum's *Kulturhistoriskt värdefull bebyggelse i Göteborg*, [volume 2, part 1](https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_2_del_1.pdf), photos of 1965 to 1998 (file of 2012). **B2**: volume 3 of the same, *Moderna Göteborg*, [part 5](https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_3_del_5.pdf) (file of 2018). **B3**: [part 3](https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_3_del_3.pdf) of that volume. Text and photos are copyright: read them, put nothing of them in the game. Pages are PDF pages.
- *Seen*: visible in the photo. *Measured*: counted or computed. *Written*: the book says so, and a house may have been rebuilt since; check the roof in A. Walls that no source describes are marked "not known".

## The ten to start with

1. **52-1** Guldhedsskolan's new building, 7,2196 (T52)
2. **52-17** Guldhedstorget, 15,1975 (T52)
3. **55-10** Stora Torp, 3110,905 (T55)
4. **57-7** South of z 4140, for example -2060,4230 (T57)
5. **54-1** Kallebäcks Terrasser, the long house 2480 to 2550, 2940 to 3170 (T54)
6. **57-9** Heating plant, -1757,3885 (T57)
7. **53-1** All houses in Mölndal, south of about z 3330, for example 560,3420 (T53)
8. **56-1** East of x 3760, for example 3850,-1000 (T56)
9. **55-1** Örgryte nya kyrka, 2295,480 (T55)
10. **51-1** Övre Johanneberg, the rows between 840,1890 and 1190,2340 (T51)

## Everywhere in Team B's districts

- **Gardens are one open lawn.** Villas and rows stand on grass that runs from house to house, with a tree here and there. Real: every plot closed by a hedge, wall or fence, and inside it
  shrubs, fruit trees, a terrace, a shed and a path. Seen in A in every district; worst at 51-2, 55-5 and 56-2.
- **School yards are lawn.** Real: asphalt with painted games, some trees, a sand pit (52-8, 54-7, 55-8).
- **Long blocks have one roof.** Where a block consists of several houses, the real roof changes colour at every house wall (51-1, 53-6, 54-2, 56-4).
- **Decks and garages are missing.** Parking decks a storey high are drawn as a few bays on grass (52-10, 53-7, 54-4, 54-6).

## T51: Johanneberg, Landala, Landala Egnahem

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 51-1 | Övre Johanneberg, the rows between 840,1890 and 1190,2340 | Every row has one dark maroon sheet roof from end to end (`SHEET` in `districts/johanneberg.js`). | The roof changes from stairwell to stairwell: brick red (about `#b05050`), copper green (1088,2283; 1033,2084), pale grey (976,2130; 914,2126; 923,2145), mid grey (976,2096). Fribergsgatan and Meijerbergsgatan (1080 to 1186, 1935 to 2004) are orange tiles. | A, colours read off the photo | 1091,2229, 34 m up, yaw 320 |
| 51-2 | Landala Egnahem, 270 to 560, 2180 to 2480 | All roofs the same dark red. The gardens run together into one lawn with a few trees. | Orange tiles, clearly lighter, some browner; a hedge round every plot, fruit trees, bushes, sheds and paths, hardly any open lawn. | A; roofs 22 steps of 255 too dark (measured), gardens seen | 334,2368, 27 m up, yaw 40 |
| 51-9 | Guldhedskyrkan, 371,2445 | A grey felt roof over the whole church and its hall. | Copper green on the church and on the parish hall north of it; only the low part in the north-west is grey. | A seen | 347,2511, 42 m up, yaw 20 |
| 51-3 | Four houses at 274,1863; 286,1882; 309,1888; 251,1871 | A dark-roofed cluster in front of the old institution. | There are none: a car park under trees and a drive. Only the low grey-roofed one at 323,1885 stands there. | A seen, M has no roof there | 272,1929, 34 m up, yaw 20 |
| 51-4 | Behind Kårhuset, 476,1998 | A long black-roofed brick house in the middle of the square. | An open white timber frame, without walls or roof, that people walk through. | A seen, M has no roof | 476,2040, 19 m up, yaw 0 |
| 51-5 | Kårhuset, 459,2045 | One flat slate-grey roof. | Two long strips of olive-brown moss (`#635d4a`) with a narrow glazed strip between them. | A seen | from above |
| 51-6 | The eight-sided hall, 810,2180 | A flat pale green lid. | A dark red-brown star of eight ridges that meet in a point. | A seen | from above |
| 51-7 | The lane above Eklandagatan: 1198,1822; 1200,1846; 1204,1870; 1203,1892 | Black roofs. | Copper green, but for the one at 1200,1846, which is grey. | A seen | from above |
| 51-8 | 883,2263 and 915,2250 | Plain red-brown and dark red roofs. | Grey-brown tiles, and in the middle of each a short bright red part with a small gable. | A seen | from above |
| 51-10 | The tall houses at 730,2740 (six parts between 2680 and 2790) | Black roofs, bare rock between the houses. | The three long ones pale grey, covered with solar panels; the two northern low ones planted, olive brown; the yards between them planted. | A seen | 699,2825, 67 m up, yaw 20 |

## T52: Norra Guldheden, Guldheden, Änggården

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 52-17 | Guldhedstorget, 15,1975, and the houses round it | The square is a lawn cut up by pale paths. On its north side, 25,1955, a low glass front under a flat grey sheet roof. The house on its east side, 40,1985, is an office of glass bands on all three floors. | The square is paved: red, with a pattern of grey stone squares. North side, the old restaurant: one floor, white rough render, a steep dark slate roof with a row of pointed dormers, an open veranda along the square on stone pillars, and a small six-sided pavilion with a curved pointed roof and a spire. East side: three floors in pale render with French windows, eaves with visible rafters, hipped orange tiles; only the ground floor is shop windows. | B1 p. 172 (photo and written); paving and roofs also seen in A | 15,2024, 14 m up, yaw 0; -24,2005, 12 m up, yaw 90 |
| 52-1 | Guldhedsskolan's new building, 7,2196 | Missing: a lawn beside the tram line. | A long, tall hall with a steep dark blue-grey ridged roof (footprint about 25 by 60 m) with a lower flat-roofed link to the school. Being finished in the photo of 2025. | M has the outline (1,430 m²), A seen | -12,2256, 34 m up, yaw 20 |
| 52-11 | Odontologen, -484,2498 | One solid block of 7,300 m², blue glass on every side under one flat roof. | Three pale green-grey wings in a U round a lower middle, whose dark roof stands in three rows of four long lanterns. The south front is open between the wings' ends. | A seen; walls not known | -448,2606, 90 m up, yaw 340 |
| 52-12 | The parking house with the helipad, -600,2634 | A flat, empty, pale roof. | Sahlgrenska's helipad covers the north half: an eight-sided white deck on struts, 45 m across, a white ring, a yellow ring and a red H on a white cross. Parking places on the roof south of it. | A seen | -636,2717, 67 m up, yaw 20 |
| 52-13 | Änggården's rows, -1200 to -1040, 3000 to 3170 | Between the rows grey paving and bare rock with single trees. | Gardens everywhere: lawn, hedges, fruit trees, sheds. | A seen | -1139,3128, 49 m up, yaw 30 |
| 52-14 | Four slabs, 865,3000; 905,3070; 952,3123 and the one north of them at 830,2950 | Pale mint, nearly white roofs. | Dark grey (`#59666C` in our own data for the southern one, which the game does not follow). The long walls are white. | A seen | 970,3178, 89 m up, yaw 340 |
| 52-2 | Annedalskyrkan, -758,2231 | Red-brown roof tiles. | Dark slate grey (`#64737c`) over the whole church. The red brick is right. | A seen; brick B2 p. 36 | -778,2286, 20 m up, yaw 20 |
| 52-3 | Hälsovetarbacken, -670,2258 | One long red brick block of flats with balconies under one orange roof. | Three separate old houses with hipped red tile roofs in a row, tied together by a glazed hall, and a white modern block between them. | A seen; walls not known yet | -741,2299, 42 m up, yaw 60 |
| 52-4 | Sahlgrenska's old blocks, -330,2796 and -230,2650 | One mass each, flat, pale mint, all one height. | Separate wings with ridged copper-green roofs round dark courts; the part at -255,2620 under red tiles; the slab at -105,2464 grey with green ends. | A seen | -408,2976, 126 m up, yaw 20 |
| 52-5 | Three slabs above Syster Estrids gata, 170,2888; 193,2917; 213,2945 | One white, one dark red, one yellow, with flat pale roofs; they stand free on a lawn. | Three alike. The roof is in lengthwise steps: grey lattice, blue, white. A low dark terrace building links their feet along the road, with planted yards between them. | A seen, M has the terrace; walls not known yet | 195,2969, 29 m up, yaw 0 |
| 52-6 | Norra Guldheden, Dalheimersgatan and Raketgatan, -220 to 110, 1740 to 1930 | Neighbouring slabs are cream, white and red brick; point houses white render or dark red. | Slabs of three floors all in yellow brick, with bay windows, half-sunk balconies of corrugated sheet and patterned brick under the eaves. Point houses of seven floors: west of Raketgatan yellow brick, some washed over, hipped roof with eaves over a moulding; east of it red brick when built, gabled roof without eaves. In the middle of every point house's roof a low brick box with its own tiled roof. | B1 p. 173 (written); roof boxes also seen in A | -43,1862, 28 m up, yaw 20 |
| 52-18 | Toppklockan, Doktor Belfrages gata, 32,2454 | The 180 m long curved house is dark red brick with a few pale strips. | Render all over, with paler strips between; on the west side they rise above the eaves. The ground floor on the west side is an open loggia with glazed wooden doors. The colour of the render is not known. | B1 p. 178 (written) | -61,2430, 55 m up, yaw 90 |
| 52-19 | The long house at Doktor Saléns gata, 151,2398 | It changes from white to cream to yellow within one house. | Yellow brick from end to end, like the curved house north of it and the point houses across the street, with patterned brick under the eaves, and studios with large windows in the ground floor towards the park. | B1 p. 178 (written) | 232,2430, 25 m up, yaw 270 |
| 52-20 | Four small point houses at Doktor Westrings gata, 400,2985; 429,3009; 458,3033; 487,3057 | One gabled roof over each. | Two gabled roofs that cross, a tiny lantern where they meet, a storey of rooms with a balcony under the gables. The dark red brick is right. | B1 p. 180 (photo and written), A seen | 417,3074, 22 m up, yaw 20 |
| 52-21 | Geovetarcentrum, -32,2088 | One blue-grey roof over everything. | The western part has dark red sheet roofs, only the eastern part is blue-grey. | A seen | from above |
| 52-22 | Mossebergsskolan's yard, 325,2809 | Lawn. | Paved, sand-coloured, with play things. | A seen | from above |
| 52-15 | The old institution, -630,2450 | One wide mass with a blue-grey flat roof. | Narrow wings round two courts, steep dark slate-coloured roofs with gables and dormers, a paler wing in the south-east. | A seen; walls not known | from above |
| 52-16 | -420,2590 | A flat pale brown roof. | A steep dark red-brown tile roof with several pointed gables and hips. | A seen | from above |
| 52-7 | The school's low houses, 141,2182 and 165,2187 | Missing: lawn with hedges. | A long grey-roofed pavilion and one with four white roof strips, on the north side of the football pitch. | M (520 m²), A seen | 141,2236, 29 m up, yaw 0 |
| 52-8 | The school yard, 110 to 240, 2130 to 2280 | Lawn with paths. | Asphalt with painted games between the houses, a sand-coloured play hut. | A seen | same |
| 52-9 | Zoologen, -450,2091 | One pale block. | Two long, narrow dark-roofed houses side by side with a gap. | A seen | from above |
| 52-10 | Garage at Dr Weltzins gata, 551,3098 | Missing: a small car park on lawn. | A parking deck with cars on top, one storey over the street at the crossing. | M (410 m²), A seen | from above |

## T53: Krokslätt, and houses outside the districts west of x 2000

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 53-1 | All houses in Mölndal, south of about z 3330, for example 560,3420 | About 1,350 houses have the same pale grey, nearly white roof. It shows from far off as a belt of white roofs. | Not known house by house: the city's photo ends at the border. In every district that has a photo, most villas have orange, red-brown or black roofs; until a source is found a mix like that is closer than white. | The fault is measured, the remedy a guess | 524,3483, 38 m up, yaw 30 |
| 53-17 | Lyckholms brewery, 1860,2165 and along Skårs led | The corner by the river is a dark red block of flats with rows of white-framed windows under one smooth red roof. | The new malthouse of about 1890, the most striking part: five to six floors like a fortress, small deep window holes, stepped gables that stand out over the roof, a red sheet roof with small towers, and the main gate, a heavy rendered portal with a clock. The east range at 1966,2133 has several stepped gables too; its red brick is right, and so is the yellow brick in the middle. | B1 p. 141 to 143 (photos and written); roofs seen in A | 1860,2246, 32 m up, yaw 0 |
| 53-2 | The works at 2290,3060 | One slab with a flat blue-grey roof, 200 m long. | A dozen parallel ridged halls in dark grey, and along the river a front building with three small light wells. | A seen | 2290,3175, 84 m up, yaw 0 |
| 53-18 | Almedal's old mill, 1940,2270 | No chimney. The two southern houses, 1939,2331 and 1971,2333, have flat black roofs. | A tall chimney at 1932,2277, its shadow over 30 m long. The western of the two houses has pale ridged roofs towards the river and dark flat parts with terraces behind them; the eastern one three white saw-teeth in the north and a flat grey roof with two rows of skylights in the south. | A seen; chimney also B1 p. 146 (written) | 1940,2373, 42 m up, yaw 0 |
| 53-11 | Carlanderska sjukhuset, 1340,1660 | One brown brick ring with one grey roof at one height, round a lawn. | Wings of different kinds: black steep roofs with rows of dormers in the west and north, a long orange tile roof with a row of small dormers in the east, orange tiles in the south, copper green on the south-east end. The court is paved and has a low house and a covered walk in it. | A seen; walls not known | 1294,1760, 79 m up, yaw 20 |
| 53-3 | World of Volvo, 1847,1971 | A green lawn as roof, with a small grey drum; round the house a square lawn. | A red-brown sedum roof with a white rim. Out of it rises a dark grey roof in three round lobes, more than half as wide as the house. Round it planted beds, gravel and a pale winding play path. | A seen | 1847,2066, 59 m up, yaw 0 |
| 53-4 | The curved block, 1690,2140 | A bright red band along the whole front above the second floor, red strips up the wall and a red roof edge. | The roof is grey-brown, stepped down along the curve, without any red edge. Nothing we have shows red bands on the wall (`krokslatt.md` says a curve of yellow brick). | Roof A seen; the wall not confirmed, find a photo first | 1769,2140, 18 m up, yaw 270 |
| 53-12 | The new block, 1900,2480 | A plain brown ring of one height round a lawn. | A stepped block: planted olive roofs and dark roofs at several heights, white terraces cut into them, a narrow paved court. | A seen | 1872,2557, 61 m up, yaw 20 |
| 53-5 | The yard at 2116,3144 | Empty paving and a small kiosk. | A hall fills the south half of the yard, dark grey ridged roof. | M (1,380 m²), A seen | 2116,3209, 50 m up, yaw 0 |
| 53-6 | The blocks on both sides of Eklandagatan, 1182,1437 and 1260,1400 | One dark red roof for each block. | The roof changes house by house: orange, red, brown, with rows of dormers. The courtyards are green, in the game mostly paving. | A seen | from above |
| 53-13 | The blocks at 1310,1820 and 1390,1800 | One red roof for each block; the court of the western one is paved. | As 53-6: red, orange, brown and grey, changing house by house. Both courts are green. | A seen | from above |
| 53-14 | The terrace at 1298,3005 | A pale pink-brown sheet roof from end to end. | Dark red tiles on the street side; on the garden side copper-green dormers or balcony roofs, two for every house. | A seen | 1247,3066, 46 m up, yaw 40 |
| 53-15 | Chalmers Teknikpark, 666,2522 | A plain slab with one flat mint roof, 220 m long. | A row of parts shifted against each other and stepped, copper green and grey, full of solar panels, fans and round stair towers. | A seen | 781,2590, 102 m up, yaw 300 |
| 53-7 | Parking deck, 1525,2893 | Missing: a few bays on lawn at the edge of the wood. | A concrete deck 100 m long full of cars, a storey above the street. | M (2,970 m²), A seen | 1525,2965, 38 m up, yaw 0 |
| 53-8 | Blocks by the river, 2084,2954 and 2002,2853; office 2085,2640 | Cream and pale flat roofs. | Dark grey; the long one at 2084,2954 with a set-back top floor. The office has a planted olive roof with a pale rim. | A seen | from above |
| 53-16 | The stepped houses at 1480,2610 and 1480,2430 | Flat dark chocolate roofs at one height. | Pale grey-brown, in many small steps and terraces. | A seen | 1480,2702, 61 m up, yaw 0 |
| 53-9 | Three villas on the slope, 1450,2295; 1436,2298; 1445,2335 | Missing: bare rock and lawn above the street. | A house with an orange roof and a smaller red-roofed one in the trees, and a brown-roofed villa with a black-roofed side building. | The first M (170 m²), all A seen | 1492,2333, 28 m up, yaw 300 |
| 53-10 | The angled house, 1760,3040 | A flat light brown sheet roof. | Orange tiles with a row of tall dormers on the street side, white walls. A row of garages at 1736,3091 is missing too. | A seen, garages M | from above |

## T54: Skår, Kallebäck, and houses outside the districts east of x 2000

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 54-1 | Kallebäcks Terrasser, the long house 2480 to 2550, 2940 to 3170 | One slab 220 m long, one height, one blue-grey roof. | Eight houses in a row, each turned and stepped against the next, black roofs full of solar panels, gaps with terraces between them. | A seen; heights not known | 2482,3145, 59 m up, yaw 20 |
| 54-9 | The deck house, Smörgatan 23 to 27, 3023,3048 | An ordinary slab of yellow brick with five rows of windows and blue balconies. | Erik Friberger's trial house of 1960: three concrete decks one above the other, and on them eighteen wooden houses in black, yellow, red and other colours, their walls set back and stepping in and out. In front of every deck a balcony with one unbroken white parapet from end to end, with grey screens of corrugated sheet between neighbours. The ground floor is dark brown boards and garage doors, with three stairwells. | B3 p. 44 to 46 (photo, map and written), B1 p. 153; A seen | 2947,3040, 22 m up, yaw 90 |
| 54-10 | Örgryte gamla kyrka, 1791,963 | Nearly black roofs, and on the tower a dark wooden belfry with a pointed spire. | Red tiles on all the roofs. The tower has a rounded hood clad in copper, green from far off, and no spire. The white walls are right. | B1 p. 123 (written), A seen | 1772,1014, 29 m up, yaw 20 |
| 54-2 | Jakobsdalsgatan's blocks, 1845,1244; 1872,1337; 1915,1410 | Each block one house: one wall colour (the middle one all white render), one roof colour. | Red or yellow brick, five to six floors, copper bay windows, iron balconies, carved portals; the roofs change house by house: orange, red, copper green, grey, white. | B1 p. 131 (written) and A | 1841,1280 yaw 30 and 1860,1445 yaw 20, 20 m up |
| 54-3 | The courtyards of the same blocks | Cracked grey paving with a few flower tubs. | Green: lawn, old trees, bushes and small paths. | A seen, B1 p. 131 | 1895,1343, 9 m up, yaw 330 |
| 54-4 | Garage yards by the high slabs, 2500,2548; 2518,2595; 2545,2695 | Lawn between the slabs. | A raised deck in front of each slab, planted with beds in a grid and a small green-roofed pavilion in the middle, parked cars along it. | M (830 m² each), A seen | from above |
| 54-5 | Rangeltorpsgatan, 2348 to 2434, 1203 to 1552 | The long row has two full floors, plain walls and a low roof. | Row houses with a boarded dormer each; the others one and a half floors with a steep broken roof, a big dormer or gable, windows in six panes, front gardens with stone walls. | B1 p. 132 (written) | 2390,1428, 17 m up, yaw 0 |
| 54-6 | Parking deck, 2614,2512 | A flat car park. | A deck with cars on top, a storey above the ground on the south side. | M (1,020 m²), A seen | from above |
| 54-7 | The school at 2394,1903 | Lawn round it. | Asphalt yard with trees and painted games. Two of the roofs are orange with solar panels, the northern one grey-brown. | A seen | from above |
| 54-11 | The brick house at 1885,1105 | One flat grey roof at one height. | Red-brown brick in four flat blocks of different height, each with a brick edge; the north-western one is square with a hole in the middle. | A seen | from above |
| 54-12 | The stepped row at 2125,1310 | A brown sheet roof with small gables. | Flat, nearly white terraces that step back house by house. | A seen | from above |
| 54-8 | The yard at 2170,1800 | Rock and lawn above the car park. | A works yard: a hall with a white roof, a long one with a grey ribbed roof, containers, a gravel ramp. | M (290 m²), A seen | 2170,1876, 28 m up, yaw 0 |

## T55: Överås, Kärralund

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 55-10 | Stora Torp, 3110,905 | A long white house of one floor with one grey roof. | A stone manor from the 1870s like a small castle: dark steep roofs with many gables, a round tower with a cap in the north-west, dormers. East of it, joined to it, the part from 1987: low, stepped, grey flat roofs with a broad white edge. A gravel drive in the north. | A seen, B1 p. 107 (written, with photo) | 3110,983, 49 m up, yaw 0 |
| 55-1 | Örgryte nya kyrka, 2295,480 | Black-grey slate on the church, only the tower's cap green. | Copper green over the whole roof, seen from half the district. The red brick is right. | A seen; brick B1 p. 123 | 2329,539, 22 m up, yaw 330 |
| 55-2 | Kvarteret Smaragdödlan, 2650 to 2800, 590 to 700, along Bögatan | The slabs are white render, cream with red balconies and red-brown brick, side by side. | All of them yellow brick, three floors, tile roofs without eaves, patterned brick under the eaves, a small round window above every stairwell, stone round the doors. | B1 p. 134 (written) | 2788,705, 31 m up, yaw 330 |
| 55-11 | Iskällareliden, 3260 to 3430, 780 to 980 | The houses are white, yellow and red by turns. | All in yellow brick, with small eight-sided windows by the stairwells, bay windows, glazed varnished doors with crossed bars in a frame of stone, balconies of corrugated sheet. | B1 p. 110 and 111 (photos and written) | 3251,927, 25 m up, yaw 30 |
| 55-12 | Anders Zornsgatan, 3002,505; 3022,463; 3028,579; 3083,540 | White render. | Yellow or red brick like the houses between them; which house has which is not known. | B1 p. 111 (written) | 3030,666, 33 m up, yaw 0 |
| 55-13 | Broströmsgården, Welandergatan 37, 3281,217 | Red brick with small windows. | One low floor, white brick that has since been rendered in a pale colour, long bands of windows with red frames and green boards above them. The black roof and the court are right. | B3 p. 38 (photo and written) | 3281,332, 45 m up, yaw 0 |
| 55-3 | The tennis halls, 3492,767 | One flat pale roof over everything, three floors of windows in the walls, two green courts and one red. | Three halls: a low dark grey one in the west, a tall one with two dark ridges in the east, a white one in the north. All the courts between them are red clay. | A seen | 3492,840, 38 m up, yaw 0 |
| 55-4 | Brödragatan, 2374 to 2778, 454 to 598 | Wooden rows in red, white and yellow boards under gabled roofs. | Rows and pairs of 1934 to 1938 in smooth pale render: the rows north of the street with nearly flat roofs in one slope and a terrace or balcony along the whole top floor, wide windows far out in the wall; the two rows at 2590,535 and 2625,535 have tiled gable roofs and bands of windows. | B1 p. 133 (written), roofs also A | 2616,526, 25 m up, yaw 0 |
| 55-5 | The rows at Daltorpsgatan, 2690 to 2800, 440 to 500 | Between them grey paving from house to house. | Small gardens with lawn, hedges and sheds. Plain render, not boards. | A seen, B1 p. 114 and 137 | from above |
| 55-6 | The low house by the church, 2230,540 | One pale blue flat roof. | Dark grey ridged roofs round a small yard, and a green one in the south-east. | A seen | from above |
| 55-7 | Överåsgatan, 1789 to 2008, 644 to 892 | Rectangular houses with low roofs, each in its own garden. | A closed street of the 1920s: wooden houses in smooth or battened boards, a few rendered, one floor under a very steep tile roof, joined by board fences and low outbuildings, columns and pilasters at the doors. | B1 p. 128 (written), A seen | 1815,892, 9 m up, yaw 20 |
| 55-8 | Kärralundsskolan, 3265,405 | Its long wing is a red brick block of flats with white balconies, the hall at the end pale mint, and all round it lawn. | A school of two to three floors in red brick, tile roof standing far out, closely set windows, no balconies. The assembly hall at 3315,405 has a rounded front and a bright copper-green roof. The yard is asphalt and gravel with planted beds. | A seen, B1 p. 112 | 3280,516, 28 m up, yaw 0 |
| 55-9 | The three terraces, 3040,705; 3060,740; 3090,765 | Pale blue-grey roofs. | The two northern ones nearly black, the southern one white-blue, with terraces cut into them. | A seen | from above |

## T56: Kålltorp, Torpa, Björkekärr

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 56-1 | East of x 3760, for example 3850,-1000 | Simple boxes: grey flat roofs, painted square windows, no doors, stairs or gardens. The change runs straight through Björcksgatan's rows. Everywhere out here houses with bends are cut into fat rectangles, with roofs and walls in colours at random. | Long wooden rows of 1936 to 1938 on a rendered ground floor, two floors of boards in pale colours above, all under orange-red tile roofs with chimneys. | A seen, B1 p. 76 (written) | 3850,-915, 35 m up, yaw 0 |
| 56-6 | Robertshöjd, 5420,-1190 | About eight loose slabs with flat grey roofs, set in a rough polygon on a lawn, some white, some grey. | Two half rings, one inside the other and opening towards each other, that close round a wood like a castle on its hill. Red brick, three to four floors with one level roof line, white balconies of corrugated sheet towards the yard, rough render on the ground floor, a flat black sheet roof. Outside them small point houses down the slope. | A seen, B3 p. 30 to 32 (photo and written) | 5420,-982, 101 m up, yaw 0 |
| 56-7 | Student housing at Rosendal (Studiegången), 4180 to 4310, -810 to -480 | Some twenty separate boxes, red, cream and grey, a few with orange gabled roofs. | One connected chain of four-storey houses round seven courts, all alike: flat dark roofs, walls of large yellow-orange enamelled panels, posts standing free in front, grey access galleries, and tall glazed gables between the houses. | A seen, B3 p. 18 (photo and written) | 4250,-441, 97 m up, yaw 0 |
| 56-8 | Stabbegatan and Stabbetorget, 4640 to 4960, -1240 to -850 | Loose boxes in every direction, grey and orange roofs, white, red and cream walls. | Long houses joined at angles, winding round the loop of the street: three to four floors, red or yellow brick with patterned details, all under red tiles. At the square a slab of seven floors, pale render with darker gables, yellow and brown balconies placed irregularly, a band of windows along the top floor; next to it a low row of shops in red brick with a curved roof. | A seen, B3 p. 24 to 26 (written) | 4790,-761, 97 m up, yaw 0 |
| 56-9 | Spåntorget, 5330,-1030 | Four square blocks with flat grey roofs. | One block round a planted yard, four floors, smooth red brick, French windows to the street, grey-white balcony fronts all over the yard side, a flat black roof. South of it the square, open to the west, with low shops behind arcades on both sides. | A seen, B3 p. 30 to 32 (photo and written) | 5330,-894, 67 m up, yaw 0 |
| 56-2 | The villas at 3500 to 3700, -960 to -870; also 3550 to 3680, -790 to -740 and 3600 to 3690, -690 to -480 | Grey paving fills everything between the houses. | Every villa in its own garden: lawn, hedges, fruit trees, a path to the door. | A seen | 3581,-869, 29 m up, yaw 20 |
| 56-3 | The square blocks' courtyards, 3500 to 3750, -1180 to -980 | Grey paving in most of them (3530,-1090; 3605,-1150; 3530,-1015). | Green yards with lawn, trees and small paths. | A seen, B1 p. 74 | from above |
| 56-4 | Roofs of the same blocks | One colour for the whole ring. | Each house in the ring its own shade of tile, orange to brown, with a visible joint; pale window strips and roof doors. | A seen | from above |
| 56-5 | Härlanda kyrka, 3383,-1348 | A red-brown roof in the colour of the walls. | Two slopes of different size in dark grey (`#5d6365`) with a green edge. The brick is right. | A seen, brick B1 p. 77 | 3383,-1290, 20 m up, yaw 0 |

## T57: Högsbotorp, Högsbohöjd, Grimmered

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 57-9 | Heating plant, -1757,3885, and the building at -1843,3800 | The plant and its chimney stand at the wrong building, 120 m north-west of the real place. The real one is a plain shed with small windows, on a lawn. | At -1757,3885 a fan of six or seven saw-teeth round a curved lawn, rising outwards, each with a wide edge of green copper, dark felt between them, the southern end a wall of glass in white bars with pipes inside (the other end is not in the photo); a long low wall runs out from each end, the one in the photo of brick with windows and a door. The brick chimney stands free on the lawn at -1750,3898. At -1843,3800 there is a low house with a dark flat roof and a pale sheet roof behind it, no chimney (perhaps a filling station: guessed). `suburbs.md` has the same mistake. | B2 p. 60 (photo and written); A seen, both places | -1757,3953, 34 m up, yaw 0 |
| 57-1 | Högsbo kyrka, -2164,3987 | Dark grey flat roofs. | Nearly white (`#bdc3c3`), on all three parts. The concrete walls and the free-standing tower are right. | A seen, concrete B1 p. 224 | -2164,4045, 20 m up, yaw 0 |
| 57-7 | South of z 4140, for example -2060,4230 and -2230,4215 | Loose grey boxes with painted windows on a lawn; the last finished house stands right beside them. The long rows of orange roofs at -2050 stop halfway. | The rows go on to z 4330: closed yards in a comb, orange tile roofs, lawn and trees in the yards. Round -2230,4215 long houses with red-brown roofs and a curved one with a dark roof. | A seen | -2050,4369, 102 m up, yaw 0 |
| 57-2 | Axel Dahlströms torg, the two slabs at -2380,4000 and -2290,4020 | Flat dark grey roofs. | Low gabled roofs in grey-brown. | A seen | -2330,4077, 27 m up, yaw 0 |
| 57-3 | The four point houses, -2944,4116; -2902,4120; -2949,4157; -2908,4161 | Two are finished houses with white roofs, the two southern ones grey boxes with painted windows. | Four alike round a small round yard, blue-grey sheet roofs in two slopes with a white strip. | A seen | -2920,4179, 16 m up, yaw 0 |
| 57-8 | Parking deck, -3315,3866 | A closed house with a pale green sheet roof. | An open deck full of cars, no roof. | A seen | -3315,3953, 54 m up, yaw 0 |
| 57-4 | The slab in the wood, -2610,3985 | A yellow-green sheet roof. | Dark brown, like its neighbours. | A seen | -2553,4024, 25 m up, yaw 300 |
| 57-5 | The point houses at Bankogatan, -2440,3950 and north | Plain walls in one brick; one of them white render. | Red or yellow brick, each with a pale rendered strip up the stairwell and a large eight-sided window in it, sunk balconies lined with boards, wide glazed entrances, a moulding of brick under the hipped tile roof. | B1 p. 218 (written) | -2430,4108, 22 m up, yaw 0 |
| 57-6 | The long terrace, -2195,4020 to -2195,4150 | A straight slab with one smooth roof. | About fourteen parts, each shifted sideways, with sunk terraces between them. | A seen | -2210,4195, 35 m up, yaw 0 |

## Struck off

Nothing yet. A row comes here with the number of the PR that fixed it, after a look at the new build from the same camera.
