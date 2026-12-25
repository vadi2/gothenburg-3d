# Worst first, Team B

The largest differences between the game and the real streets in Team B's districts, largest first in every district. Written for T51 to T74;
T58 looks again after every merge and strikes a row only after seeing it fixed. The other list, for the rest of the city, is [worst-first.md](worst-first.md).

**Looked at:** 24 and 25 December 2026, Standard, 14:00. T54, T56 and T57 in `3f216484` or `a4d5cfcb`, what #1337 and #1340 changed there in `856bfabc` (Stabbegatan, Robertshöjd, Spåntorget and Stora Torp again in `12a0ba5d`); T53 in `9777f2c2`; T52 in `9484aecc`, parts of it closer in `149d1fac`; T51 and T55 in `149d1fac`. The new hipped roofs of #1233 were checked at sixteen places in all districts (`9777f2c2`): no roof there got worse.
Skår north of z 1700, Grimmered and Toltorp street by street in `0bfd36cd`; Kålltorp and Änggården south of z 2900 in `12a0ba5d`.
The open rows of Landala, Johanneberg, Överås and Kärralund again in `12a0ba5d`. What waits in #1269 (T53) is still listed. Brunnsbo, Slätta Damm and Härlanda (T72 to T74) for the first time in `7c796217`. Marklandsgatan and Grimmered's western edge again after #1398, and T54's whole ground tile by tile from above, in `98042b6b`.
**Heights** are Team B's since #1126. The eaves in the game now come from the city's base map; the rows name the ones that are plainly wrong. Floors follow from the eaves.
Every block with more than a dozen houses has been compared with the photo from above. Walls, doors and ground floors are compared only where the museum's books describe them.

**Places** are x,z in metres of the game. **From** is a camera: x,z, height over the ground, direction (yaw 0 north, 90 east); "above" is straight down.
Numbers such as 53-2 stay with their row.

**How we know**
- **A**: the city's [aerial photo of 2025](https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&request=GetCapabilities), layer `orto_2025`, CC0. Taken in spring, before the leaves. How to fetch a piece: [open-geodata.md](open-geodata.md). A slope that faces south looks bright and one that faces north dark, and tall houses lean.
- **A21**: the city's photo of 2021, layer `orto_2021` of the same service, CC0. It goes on over the border into Mölndal, where that of 2025 is blank.
- **M**: the city's base map (`byggnad_l`, CC0): outlines of roofs.
- **B1**: the city museum's *Kulturhistoriskt värdefull bebyggelse i Göteborg*, [volume 2, part 1](https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_2_del_1.pdf), photos of 1965 to 1998 (file of 2012). **B2**: volume 3 of the same, *Moderna Göteborg*, [part 5](https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_3_del_5.pdf) (file of 2018). **B3**: [part 3](https://goteborgsstadsmuseum.se/uploads/2021/05/bevarandeprogram_gbg_vol_3_del_3.pdf) of that volume. Text and photos are copyright: read them, put nothing of them in the game. Pages are PDF pages.
- *Seen*: visible in the photo. *Measured*: counted or computed. *Written*: the book says so, and a house may have been rebuilt since; check the roof in A. Walls that no source describes are marked "not known".

**Whose row it is.** Since 25 December the ground is split among 24 sessions, and a row belongs to the session whose ground it lies on. Rows keep their numbers and stand under the old headings; new ones carry the number of their session.
- **T51:** 51-11 · **T59:** 51-2, 51-10
- **T52:** 52-1, 52-5, 52-7, 52-8, 52-10, 52-14, 52-18 to 52-25 · **T60:** 52-2, 52-3, 52-4, 52-9, 52-11, 52-12, 52-15, 52-16 · **T61:** 52-13, 61-1 to 61-8
- **T53:** 53-7, 53-22, in 53-9 the houses south of z 2300 · **T65:** 53-6, 53-11, the rest of 53-9 · **T62:** 62-1 to 62-4, 53-20, 53-21 · **T63:** 63-1 to 63-8, 53-19
- **T54:** 54-8, 54-16, 54-17, 54-20, 54-22 to 54-33 · **T64:** 64-1 to 64-11
- **T55:** none open · **T66:** 55-9, 66-1
- **T56:** 56-23, 56-24 · **T67:** 56-7, 56-16, 56-20 · **T68:** 68-1 to 68-9, 56-3, 56-21, 56-22; T67's are 3926,-1573 in 68-1, and in 68-6 the northern court and the asphalt yard
- **T57:** 57-5, 57-14, 57-15, 57-17 · **T69:** 69-1 to 69-5 · **T70:** 70-1 to 70-5; south of z 4480 and east of x -4000 the edge of 70-1 is T57's
- **T72:** 72-1 to 72-12 · **T73:** 73-1 to 73-9 · **T74:** 74-1 to 74-4

## The ten to start with

1. **52-1** Guldhedsskolan's new building, 7,2196 (T52)
2. **74-1** Härlanda's old prison, drawn as blocks of flats, 2943,-1067 (T74)
3. **68-1** Kålltorp's flats without their dormers and terraces, 3659,-1673 and others (T68)
4. **63-3** The estate in Toltorp, x 1430 to 1530, z 3250 to 3350 (T63)
5. **70-1** The streets west of Grimmered, where the real houses stop, x -4180 and z 4480 (T70)
6. **73-4** and 73-6 to 73-8: the north of Slätta Damm, still boxes, x -2700 to -1400, z -2700 to -2545 (T73)
7. **54-22** Four slabs in Kallebäck, 2508,2522 to 2560,2661 (T54)
8. **51-2** Landala Egnahem, 270 to 560, 2180 to 2480 (T59)
9. **52-11** Odontologen, -484,2498 (T60)
10. **53-19** The school at 1661,3366 (T63)

## Everywhere in Team B's districts

- **Gardens are one open lawn.** Villas and rows stand on grass that runs from house to house, with a tree here and there. Real: every plot closed by a hedge, wall or fence, and inside it
  shrubs, fruit trees, a terrace, a shed and a path. Seen in A in every district; worst at 51-2.
  Since #1172 the surveyed fences, walls and hedges stand in Grimmered, Högsbohöjd and Högsbotorp, since #1215 in Kålltorp and Torpa too, but inside them there is still mostly bare lawn. #1322 adds drives and patios in T57's districts.
- **School yards are lawn.** Real: asphalt with painted games, some trees, a sand pit (72-1, 52-8, 53-19, 57-15, 62-2, 63-7, 68-6).
- **Long blocks have one roof.** Where a block consists of several houses, the real roof changes colour at every house wall. Right in Övre Johanneberg since #1366 (51-1).
- **Dormers and roof terraces are missing** on flats and terraces; the roofs are plain slopes (68-1, 68-2, 61-3, 63-2, 73-2, 74-3).
- **Car parks between houses are lawn** (54-20, 56-23, 56-24, 57-15, 68-8).
- **Parking decks look wrong.** Decks a storey high are drawn as a few bays on grass (52-10), as a closed box or hall (53-7, 61-5, 63-4), or as a house with a roof (54-23). The one at Marklandsgatan, -2162,4202, is right since #1398.

## Houses that are missing, and houses that are not there

Stand in A and are missing in the game. Place, area and eaves from M, as listed in #1187; each one looked up again in A and in the game's data. Those with a row number in brackets are part of that row.
- **T52:** -1,2206 (52-1) · 131,2175, 310 m², 6.5 m and 152,2189, 215 m², 6.8 m (52-7) · 624,2986, 76 m², 2.8 m
- **T60:** -409,2667, 548 m², 4.4 m, grey roof · -444,2187, 248 m², 5.1 m, a hall with a blue frame · -990,2725, 146 m², 6.1 m, dark grey with a terrace round it · -1909,2720, 75 m², 2.8 m, black
- **T61:** -1719,3491 and -1715,3506, 180 m² each, 4 m, two white halls end to end
- **T53:** 2160,2580, 245 m², 6.4 m, dark, beside the road bridge
- **T54:** 2170,1814 (54-8). The other four stand since #1265.
- **T51:** none left; both stand since #1366.
- **T66:** none left; 3320,368 stands since #1366.
- **T57:** none left; -2138,3521 and -2369,3582 stand since #1322.

The three houses that stood in the game and not in A (2228,182; 2346,27; 2945,609) are gone since #1366.

## T51: Johanneberg, Landala, Landala Egnahem

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 51-2 | Landala Egnahem, 270 to 560, 2180 to 2480 | Roofs in their own tones of tile, with dormers, since #1366. Pieces of hedge here and there; the gardens are still open lawn with a few trees. | A hedge round every plot, fruit trees, bushes, sheds and paths, hardly any open lawn. | A seen | 334,2368, 27 m up, yaw 40 |
| 51-10 | The tall houses at 730,2740 (six parts between 2680 and 2790) | The two northern low houses are planted since #1366. The four others are plain blue-grey sheet, bare rock between the houses. | Rows of solar panels over all four, a pale grey edge round them; the yards between the houses planted. | A seen | 699,2825, 67 m up, yaw 20 |
| 51-11 | The yard at 1205,1920 and the house beside it, 1224,1920 | Lawn; plain grey roof. | Asphalt with about ten cars and containers; solar panels over the whole roof. | A seen | from above |

## T52: Norra Guldheden, Guldheden, Änggården

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 52-1 | Guldhedsskolan's new building, 7,2196 | Missing: a lawn beside the tram line. | A long, tall hall with a steep dark blue-grey ridged roof (footprint about 25 by 60 m) with a lower flat-roofed link to the school. Being finished in the photo of 2025. | M has the outline (1,430 m²), A seen | -12,2256, 34 m up, yaw 20 |
| 52-11 | Odontologen, -484,2498 | One solid block of 7,300 m², blue glass on every side under one flat roof. | Three pale green-grey wings in a U round a lower middle, whose dark roof stands in three rows of four long lanterns. The south front is open between the wings' ends. | A seen; walls not known | -448,2606, 90 m up, yaw 340 |
| 52-12 | The parking house with the helipad, -600,2634 | A flat, empty, pale roof. | Sahlgrenska's helipad covers the north half: an eight-sided white deck on struts, 45 m across, a white ring, a yellow ring and a red H on a white cross. Parking places on the roof south of it. | A seen | -636,2717, 67 m up, yaw 20 |
| 52-13 | Änggården's rows, -1200 to -1040, 3000 to 3170 | Between the rows grey paving and bare rock with single trees. | Gardens everywhere: lawn, hedges, fruit trees, sheds. | A seen | -1155,3130, 20 m up, yaw 0; worst at -1155,3100 and -1160,3150 |
| 52-14 | Three slabs, 865,3000; 905,3070; 952,3123 | Pale mint, nearly white roofs. | Dark grey (`#59666C` in our own data for all three, which the game does not follow), like the one north of them at 830,2950, which is right since #1196. The long walls are white. | A seen | 970,3178, 89 m up, yaw 340 |
| 52-2 | Annedalskyrkan, -758,2231 | Red-brown roof tiles. | Dark slate grey (`#64737c`) over the whole church. The red brick is right. | A seen; brick B2 p. 36 | -778,2286, 20 m up, yaw 20 |
| 52-3 | Hälsovetarbacken, -670,2258 | One long red brick block of flats with balconies under one orange roof. | Three separate old houses with hipped red tile roofs in a row, tied together by a glazed hall, and a white modern block between them. | A seen; walls not known yet | -741,2299, 42 m up, yaw 60 |
| 52-4 | Sahlgrenska's old blocks, -330,2796 and -230,2650 | One mass each, flat, pale mint, all one height. | Separate wings with ridged copper-green roofs round dark courts; the part at -255,2620 under red tiles; the slab at -105,2464 grey with green ends. | A seen | -408,2976, 126 m up, yaw 20 |
| 52-5 | Three slabs above Syster Estrids gata, 170,2888; 193,2917; 213,2945 | One white, one dark red, one yellow, with flat pale roofs; they stand free on a lawn. | Three alike. The roof is in lengthwise steps: grey lattice, blue, white. A low dark terrace building links their feet along the road, with planted yards between them. | A seen, M has the terrace; walls not known yet | 195,2969, 29 m up, yaw 0 |
| 52-23 | The house in an angle, -166,2032 | One floor, eaves at 4.4 m, one red-brown roof. One outline in the data. | Two houses. The long one, -178,2020, has several floors with balconies like its neighbour at -132,2030 (eaves there from M), under brown tiles with solar panels. The short one in the south, -160,2046, is lower, orange tiles with four broad dormers on the north side. | A and A21 seen; floors not counted | -161,2109, 46 m up, yaw 0 |
| 52-24 | The bent house at 266,3254 | Plain red roof from end to end, lawn in the court. | Orange tiles with blue-grey dormers and terraces cut in, red parts in front, a play yard in the court. | A seen | from above |
| 52-25 | West of the curved slab 738,3221, about 690,3240 | Lawn with lanes. | A car deck along the slab, about 40 cars. | A seen | from above |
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
| 53-19 | The school at 1661,3366 (Mölndal) | Four floors of red brick, eaves at 13.2 m, one flat grey roof from end to end; the yard is lawn. | Low wings between higher blocks. Copper-green roofs on the low west and north wings, pale grey ones on the two broad blocks (1645,3325 and 1695,3352), a brown gabled house at the east end. By its shadow the north-west block is higher than the slab with three floors across the street (1577,3351) and the south-east one about as high as it, so only the wings must come down. The yard is paved, with a round planted bed in the middle. | A21 seen; heights compared by shadow, not measured (`toltorp.md` says one or two floors for the whole school) | 1661,3440, 35 m up, yaw 0 |
| 53-6 | The blocks on both sides of Eklandagatan, 1182,1437 and 1260,1400, and those at 1310,1820 and 1390,1800 | Every house has its own roof since #1214, and three of the courts are green; the triangular one at 1260,1390 is still paved. By Eklandagatan no house has dormers, only a skylight or two; in the two southern blocks about a third have them. | A row of dormers on almost every house, towards the street and towards the court. The triangular court is a garden with trees, at least in its north half (the rest is in shade). | A seen | from above |
| 53-7 | Parking deck, 1525,2893 | A closed grey box 70 m long with vents on its roof, and beside it a few bays on lawn. | An open concrete deck 100 m long (x 1470 to 1573) full of cars, a storey above the street. It covers the bays too. | M (2,970 m²), A seen | 1600,2925, 25 m up, yaw 290 |
| 53-9 | Three villas on the slope, 1450,2296; 1436,2298; 1445,2322 | The first stands since #1214, with a red-brown roof. The second is missing. The third has a red roof. | The first has an orange roof. The second is smaller, with a red roof, in the trees. The third has a brown roof, and a black-roofed side building at 1443,2310 that is missing too. | A seen | 1492,2333, 28 m up, yaw 300 |
| 53-22 | Round the yard at 2116,3144: the long houses 2145,3090 and 2062,3110 | The eastern one has a dark red roof, the western one orange-brown tiles with a row of dormers on each side. | The eastern one is orange, its small dormers have green cheeks, and on the yard side stands a part with a copper-green hipped roof (2141,3111). The western one is pale sand, with a raised strip along the ridge and no dormers; so is the yard side of its north wing (2075,3065). | A seen | 2116,3209, 50 m up, yaw 0 |
| 53-20 | Toltorpskyrkan, 790,3798 | A box with eaves at 13.6 m and tall arched windows, under a black roof. | A low white wooden hall with a round window, under a hipped slate-grey roof, about as high as the villas. | A21 seen (short shadow); walls `toltorp.md` | 735,3860, 35 m up, yaw 20 |
| 53-21 | Round the crossing south of it: slabs at 765,3724 and 706,3789, block at 747,3842 | Grey-brown to violet roofs on the slabs. The block has one flat brown roof at 16.5 m. | The slabs' roofs are nearly black. The block has a brown roof in two heights, with a pale edge round the upper part and a pale yard deck on its south side. | A21 seen | same |
| 53-11 | Carlanderska sjukhuset, the dark wings round 1320,1650, and the domed tower, 1349,1618 | The dormers on the dark wings have red-brown tops. The dome is red-brown. The rest is right since #1214. | The dormers are as dark as the roof. The dome looks dark grey from above, but `carlanderska.md` calls it brown copper, from photos taken on the ground: look at those again before changing it; if anything it is darker and greyer. | A seen, against `carlanderska.md` | 1390,1560, 45 m up, yaw 210 |

## T54: Skår, Kallebäck, and houses outside the districts east of x 2000

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 54-22 | The four slabs of eight floors, 2508,2522; 2525,2568; 2540,2615; 2560,2661 | Dark red-brown brick on all sides, white balconies in a few stacks to the south. Since #1327 nearly black roofs, with three lift houses each as brick frames round a black top. | The long south walls are white or very pale between the balconies, the end walls pale beige as far as they show. Mid grey sheet roofs, the lift houses dark grey. The north walls are not known. | A21 seen: it leans north and shows the whole south wall, while a red tower beside them is red in the same photo; in A the roofs lie in the sun and look pale | 2590,2720, 90 m up, yaw 325, looking down |
| 54-23 | Parking deck, x 2395 to 2490, z 3950 to 3985 | A long low house: brown sheet roof with an orange edge and grey boxes on it. | An open deck in two shifted halves, bays along both sides and about 25 cars, a pale brick parapet; the ramp at the east end is right. | A21 seen | from above |
| 54-24 | Two power yards: 2800,3880 and 3200,2860 | The first is cracked paving with bay lines and a yellow shed; the second heath with one house. | Fenced lawn, the second on gravel, full of switchgear: rows of steel frames, transformers, a long grey house along the west side of the first. | A21 seen | 2830,3930, 25 m up, yaw 320 |
| 54-25 | The five slabs x 2755 to 2945, z 2725 to 2855 | One flat blue-grey roof with a pale rim on each half, nothing on it. | Low gabled roofs of dark grey felt; a pale line along the ridge and beside it a chimney every six to eight metres. | A21 seen | 2800,2890, 25 m up, yaw 10; and from above |
| 54-26 | The homes between 2085,3335 and 2155,3480 | Five floors, white, with flat roofs from wall to wall; between the wings bare lawn. | The wings step back: a narrower top floor with walled terraces beside it. The courts are paved in curves, with small round trees, and planted at the outer end. | A21 seen | 2080,3420, 25 m up, yaw 70 |
| 54-27 | Works: 2190,3335; the long hall x 2410 to 2540, z 2730 to 2900; 2795,3995; 2850,3995 | One flat pale or blue-grey roof each, with boxes and rows of skylights by chance. | 2190,3335: five dark saw-teeth from north to south, only the hall south of it is pale. The long hall: four halls side by side, dark grey, one of them lower than the others, small brick houses on the roof, a deep gap at 2450,2800. The last two: low gabled dark grey roofs. | A21 seen | 2220,3270, 30 m up, yaw 225; and from above |
| 54-28 | 2487,4012 | A pale beige flat roof, about 25 by 35 m, joined to the dark house. | No house: a paved yard with a few benches and trees. The small orange-roofed house at its south-east corner is right. | A21 seen | from above |
| 54-29 | The edge at z 4140, x 2300 to 2650: point blocks 2420,4245; 2465,4238; 2515,4232; offices 2587,4155 and 2590,4230 | Boxes of `outskirts.js`: pale or dark grey tops, square windows. | The three point blocks have flat red-brown planted roofs. 2587,4155: pale, a narrower top floor in the middle. 2590,4230: a planted red-brown roof round a white box, a blue glazed strip along the street. | A21 seen | 2450,4150, 30 m up, yaw 180 |
| 54-30 | Terraced rows in Skår: 2360,1970; 2545,2180; 2575,2215 | A plain roof, only its colour changes from house to house. Behind the first two hedges on open lawn. | 2575,2215: from the third house on two gabled dormers with red tiles for every house, on both sides. 2545,2180: white dormers on one house, a red one at the north end. 2360,1970: small red hipped roofs on the garden side where the row steps. A fenced garden with a paved terrace behind every house. | A seen | from above |
| 54-31 | The long house 2460,2268 | One orange roof along all three parts, nothing on it. | Each part ends in a hip of its own. A row of brown chimneys and dormers along the north side, six red panels on the south slope. | A seen | 2470,2300, 18 m up, yaw 0; and from above |
| 54-32 | Single roofs: 2185,1870; 3640,2325; 2300,3845 with 2360,3828 and 2435,3810; and the pitch at 2460,1838 | 2185,1870: one pink-red roof over everything. 3640,2325: a straight gabled roof. The three slabs: plain hipped roofs with a row of skylights. The pitch is grey asphalt. | 2185,1870: red only in the west and north; between them and a white hall in the south-east a glazed strip. 3640,2325: two gables across the roof. The slabs: a raised blue-grey piece about 14 m long in the middle of the south slope. The pitch is green artificial turf. | A seen; the three slabs A21; 2185,1870 is blurred in A, only its colours can be read | from above |
| 54-33 | Playground, 2485,2330 | A square of worn earth with tufts of grass. | A paved path round it, sand with a climbing frame and, in the south-east, a second fenced part. | A seen | from above |
| 54-8 | The yard at 2170,1800 | Rock and lawn above the car park. | A works yard: a hall with a white roof, a long one with a grey ribbed roof, containers, a gravel ramp. | M (290 m²), A seen | 2170,1876, 28 m up, yaw 0 |
| 54-20 | The offices at 3226,3589 | Lawn between the wings, in the middle court partly worn paving; no cars. | Asphalt car parks between the wings. | A21 seen | from above |
| 54-16 | The works by the river: the hall, 2616,3805 and 2616,3850; the houses at 2212,3737 and 2322,4035 | The hall's northern third is an empty pale roof; the band south of it has teeth since #1327, but no glass. 2212,3737: flat, with one lantern. 2322,4035: a roof patched in black, grey and pale strips. | The northern third is a parking deck full of cars; every tooth has a pale strip of glass. 2212,3737: saw-teeth over the whole roof, on both sides of the long dark lantern. 2322,4035: an even dark green-grey. | A21 seen | 2322,4090, 25 m up, yaw 0 |
| 54-17 | The school in the wood, 2133,4016 | Hipped grey roof since #1251, smooth, without a dormer. East of it (2175,4010) a bare field of asphalt. The rest is right since #1297. | Dormers and small roof houses along both long sides. East of the school a court with a fence or kerb round it (the photo shows an edge, not its height). | A21 seen | 2185,4015, 18 m up, yaw 270 |

## T64: Skår north of z 1700

Places and outlines are right here, and most colours of tiled roofs. What is missing is mostly on the roofs.

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 64-1 | The long house at 1902,1164 | Pale render, three floors, a hipped roof of dark slate with skylights. | Red-orange brick. Two nearly flat grey felt roofs, one a step behind the other, with a thin brick-coloured edge. | A seen (the south and west walls show) | 1905,1200, 28 m up, yaw 0 |
| 64-2 | The shops at the crossing, 2155,1443 | A plain tiled gabled roof. Lawn along the front. | Five large dormers with white roofs in a row on the west slope; on the east slope, browner than the west, two or three broad cross gables with white edges. In front a paved strip with six cars at an angle. | A seen | 2155,1500, 28 m up, yaw 0 |
| 64-3 | The large villa at 2031,1154 | One low floor, eaves at 3.1 m, under a white hipped roof. | A black hipped roof set back behind a broad pale terrace or ledge on all four sides, with a pale square part in the south-west corner. The pale walls below it are clearly higher than one floor. | A seen; eaves of the game: its data. The real height is not known. | 2030,1200, 28 m up, yaw 0 |
| 64-4 | Jakobsdal's roofs. Northern block, 1815,1170; also 1839,1358; 1935,1415; 1831,1339; 1867,1353; 1906,1400; 1880,1373; 1889,1408 | One colour on both slopes of a house: all red or all grey. | The colour changes at the ridge. Northern block: dark slate grey towards the streets and on the hipped ends, bright red sheet towards the court, all the way round. 1839,1358; 1935,1415; 1831,1339: grey outside, red inside. 1867,1353: pale grey to the south, red to the north and east. 1906,1400: dark brown-grey to the north, red to the south. 1880,1373: grey to the west, brown-pink to the east, pale to the south. 1889,1408: dark to the north, pink and grey to the south. | A seen. Red against grey is no shadow; how dark each grey is may be the light | from above; northern block 1840,1215, 70 m up, yaw 0 |
| 64-5 | The corner house at 1935,1395 | A white hipped roof. | Dark grey slopes towards both streets. Two broad dormers with flat white roofs stand on the eastern one, a white square of unknown kind lies on the northern one at 1918,1389. Only the flat part towards the court is white. | A seen | from above |
| 64-6 | The long house at 2558,1335 | One smooth hipped tiled roof. | A row of eight or so skylights on the west slope, two broad dormers and several small ones on the east slope, a pale flat square in each hipped end (a terrace, a dormer or a large window). | A seen | from above |
| 64-7 | Villas all over the district, for example 2273,1484; 2537,1497; 2283,1160; 2183,1163; 2512,917; 2510,1193; 2478,1190; 2235,1318; 2262,950; 2140,998 | Plain gabled or hipped roofs, some with skylights. | Large dormers and cross gables. 2273,1484: hipped, with two gables to the north. 2537,1497: a dormer to each side. 2283,1160: a row of small dormers to the west. 2183,1163: a broad red one on each slope. 2512,917: three red ones to the west. 2510,1193: one red one to each side. 2478,1190: dark brown with a large cross gable, in the game pale beige. 2235,1318: dark green with a cross wing and pink dormers, in the game mauve. 2262,950: olive green, several roofs at angles, in the game beige-brown. 2140,998: larger than in the game, with bays. | A seen; not counted, go through the streets one by one | from above |
| 64-8 | The house at 2266,1130 | A flat mauve roof with a white edge. | A hipped grey-brown roof with a broad flat dormer on each long slope. | A seen | 2265,1165, 25 m up, yaw 0 |
| 64-9 | The house at the end of the lane, 1922,1552 | An L with a hipped roof. | A rectangle with one flat grey roof, a strip of glass or blue sheet along the west side and a terrace in the south-east corner. | A seen | 1925,1590, 28 m up, yaw 0 |
| 64-10 | Hipped villas at 2156,908; 2246,906; 1915,1505; 2505,1530 | Very pale sheet. | Dark slate grey; 2246,906 dark too, but its exact colour is not known. 2156,908 has cross gables and a pale green south end; 2246,906 has a bay with a pointed roof in the north and a rounded front in the south. | A seen | 2285,930, 22 m up, yaw 300 (2246,906) |
| 64-11 | The house at 2376,1271 | A black broken roof. | A broken roof in dull green. | A seen | 2375,1312, 30 m up, yaw 0 |

## T55: Överås, Kärralund

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 55-9 | The three terraces, 3040,705; 3060,740; 3090,765 | Terraces cut in since #1366. The middle terrace is nearly black, the northern one mid grey. The southern one is pale in its western half and dark blue in its eastern. | The two northern ones the same dark grey. The southern one has both tones along its whole length: blue on the north side, pale on the south side. | A seen | from above |
| 66-1 | The eight terraces between 2786,850 and 2954,765 | Eight white boxes of one height, one flat roof from end to end. Since #1366 small sheds stand in front; the yards are lawn, few have walls. | The four in the west: a short high part in the north, then a long lower one, white roofs; along the west side of the first (2786,855) and the third (2837,830) a row of roof terraces, the third in wood. The four in the east: every house is set back from the next, with white walls and roofs at two heights. In front of the homes, on both sides, small paved courts closed by walls and a shed: dark grey roofs in the west, white in the east. Hardly any lawn between the rows; only the last row has green gardens to the east. | A seen | 2850,900, 45 m up, yaw 340 (west); from above (east) |

## T56: Kålltorp, Torpa, Björkekärr

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 56-20 | The long houses at 4460,-1740; 4405,-1750; 4440,-1820; 4364,-1686; 4335,-1630 | Plain orange roofs, some with small roof windows, lawn between the houses. | Along the whole eastern slope a row of small pale dormers, one beside the other; on the dark western slope a large glazed dormer every ten metres or so. Between the first two a green ball court and a playground. | A seen | 4520,-1690, 20 m up, yaw 300 |
| 56-21 | The shopping hall, 3789,-1915 | A plain grey box with three rows of square windows. | A low hall under a flat grey roof with some plant, a white canopy along the south side that steps out at the east end, parking in front of it. | A seen | 3790,-1865, 12 m up, yaw 0 |
| 56-22 | The fire station's yard, 3780,-1205 | A white picket fence stands across the way out to the street. | Open, fire engines drive out there. | A seen | 3780,-1200, 4 m up, yaw 0 |
| 56-23 | Car park of the home for the old, 4655,-775 | Lawn with trees. | Asphalt, about 25 cars in several rows, a paved way in. | A seen | from above |
| 56-24 | The ground at Stabbegatan, Robertshöjd and Spåntorget: 4690,-950; 5470,-1300; 5270,-1130; 5300,-960 | Lawn right up to the walls, inside and outside the blocks. | Asphalt with parked cars in the court at 4690,-950, in front of the rings (5470,-1300), at the point houses (5270,-1130) and along Spåntorget; paving and planted beds in the square. | A seen | from above |
| 56-16 | Single roofs: 4301,-1957 and 4354,-1945; 4295,-1665 | The first two are still simplified boxes with black roofs. The third has steep hipped roofs of orange-brown tiles. | The first two orange-red tiles, stepped. The third two flat roofs, brown and orange-brown, with a white low part to the west. | A seen | from above |
| 56-7 | Student housing at Rosendal (Studiegången), 4180 to 4310, -810 to -480 | Since #1215 one connected chain in the right place, flat dark roofs, yellow-orange walls. The balconies are ordinary boxes, no posts and no glazed gables; a broad bright orange strip lies on several roofs (4250,-660; 4223,-760; 4225,-712); the courts are lawn with a few trees and hedges. | Posts standing free in front, grey access galleries on some, tall glazed gables between the houses. On the roofs only a thin reddish line of roof lights. In the courts paths, paving, sheds, more trees and a playground (4320,-500). | A seen, B3 p. 18 (photo and written) | 4320,-470, 25 m up, yaw 0 |
| 56-3 | The square blocks' courtyards, 3500 to 3750, -1180 to -980 | Mostly lawn with small paths. About a quarter of the yard at 3695,-1158 is still grey, with patches at 3520,-1090; the one at 3610,-1015 is a bare lawn. None to two trees in each. | Green yards with trees, shrubs, beds, sheds and small paths. | A seen, B1 p. 74 | above |

## T57: Högsbotorp, Högsbohöjd, Grimmered

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 57-14 | What is left of the slabs on Marklandsgatan: -1889,4254; -1831,4150; -1775,4082; -1809,3987; and -1910,3720 | Since #1398 hipped blue-grey roofs, a shade too pale. The stairwells on the east side of the first three rise as broad blocks with flat tops. A pink-red band about 3 m wide goes round all four sides of -1809,3987. -1910,3720 still has a dark roof with a broad pale rim. | On the first three the stairwells end in pointed gables with small roofs of their own that run back to the ridge; the roofs are a darker blue-grey. The band on -1809,3987 is narrower and runs along the two long sides only; a dark flat box stands on the roof at about -1812,3990. -1910,3720 is even blue-grey from edge to edge, five or six stairwells stand up along the east side, a strip of brick red between them. | A seen | -1840,4290, 30 m up, yaw 310; and from above |
| 57-15 | Car parks and yards: -2125,4230; -1850,4250; -1810,4145; -1945,4385; -1840,4430; -2690,4365; the school yard at -2950,4400 | Lawn, some with the lanes across it. | Asphalt. The first is the largest, three long rows of cars. The school yard is paved, with play things; beside it, at -2923,4415, lies a round blue-green play area. | A seen | from above |
| 57-17 | -1945,4310 | Since #1398 a glazed strip on the roof; the south front goes straight up, five floors with narrow balconies. | The south side goes down in steps, with deep pale terraces over the whole width. | A seen | -1945,4370, 28 m up, yaw 0 |
| 57-5 | The point houses at Bankogatan, -2440,3950 and north | Red and yellow brick, hipped roofs, and since #1322 a pale strip up the stairwell with eight-sided windows. The balconies stick out as boxes, the entrances are small. | Sunk balconies lined with boards, wide glazed entrances, a moulding of brick under the roof. | B1 p. 218 (written) | -2380,3960, 12 m up, yaw 270 |

## T61: Änggården south of z 2900

Compared in `12a0ba5d`, tile by tile. Outlines and the colour of the tiles are right nearly everywhere. What is missing is on the roofs and behind the houses.

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 61-1 | The long row by the motorway, -1156,2917 | Over twenty narrow gables side by side, like a saw, black and grey by turns. Lawn in front. | One smooth roof of dark grey sheet from end to end, with a low step in the middle and a few vents. On the garden side every home has a small walled terrace. | A seen | -1130,2960, 25 m up, yaw 300 |
| 61-3 | The roofs of the terraces, x -1230 to -960, z 2880 to 3170 | Plain slopes with a roof window here and there. The longest row, -1182,2985, is one hipped roof with no line between the houses. | On nearly every house a small dormer with a red roof, on the street side and mostly on the garden side too, and a chimney at every other wall. The longest row is houses in several tones of tile like the others, with a dormer each. | A seen | -1155,3060, 25 m up, yaw 0 |
| 61-4 | The villas by the wood, x -960 to -915, z 2980 to 3130, for example -952,3017 | Every roof a plain pyramid. | Most have a wide gable breaking through the hipped roof on one or two sides, so that the ridges cross; several have a terrace or red dormers in the slope. | A seen | -985,3030, 18 m up, yaw 90 |
| 61-5 | The hospital's parking house, -24,3045, and the goods yard at -150,2980 | A closed roof of pale sheet with five rows of roof lights. The goods yard is lawn. | An open deck: the northern half under a roof of solar panels, the southern half open, with some 35 cars. The goods yard is concrete, lorries stand in it. | A seen | -20,3110, 35 m up, yaw 330 |
| 61-6 | The halls and stands at Slottsskogsvallen: -1723,3377; -1818,3398; -1850,3294; -1688,3280; -1625,3398 | Flat roofs with pale boxes scattered over them, the first over yellow brick with rows of windows like flats. The stands are closed houses. | -1723,3377: a low vault of smooth dark sheet, its southern half covered with solar panels. -1818,3398: a white vault with two straight rows of small roof lights. -1850,3294: blue-grey, slightly vaulted, one row of vents, no roof lights. The stands (at -1625,3398 only the narrow strip in the north) have open rows of seats towards the track, a narrow roof behind them. Walls not known. | A seen | -1700,3440, 35 m up, yaw 330; -1625,3460, 25 m up, yaw 0 |
| 61-7 | The dark-roofed houses at -1409,3965 | One long house with one wing, which is right; lawn all round. | Two thin walls or fences east of the house close two green courts. North of the wing a yard of bare gravel with timber frames, west of the house a gravel yard with cars. | A seen | -1420,4030, 30 m up, yaw 0 |
| 61-8 | The works by the tram line, -1365,3009 | One pale blue-grey roof, patches of paving in the lawn round it. | The northern third dark grey, the rest pale green, a seam between them. Asphalt and tracks all round. | A seen | -1340,3070, 25 m up, yaw 330 |
| 61-2 | Single roofs: -1181,3415; -1569,3554 | Pale grey; violet-blue and flat. | -1181,3415: dark brown gabled tiles over white walls, a flat white part in the south, a low wing at either end. -1569,3554: dark grey, gables crossing. | A seen | from above |

## T62: Toltorp west of x 1000, and T63: Toltorp and Mölndal east of it

Compared in `0bfd36cd` with A21, because A is blank there. That photo is four years older, and paler than the game. Most villas are right in place and roof.

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 63-1 | The homes round the pool, 1037,3324, with 1061,3327; 1063,3342; 1057,3355; 1045,3363; 1032,3366 | A block of four floors in yellow brick under one pale flat roof; five separate boxes of white and red boards, each with one pale roof. Lawn and narrow paths round the pool. | A row of houses, each a step beside the next, all of one kind: a dark grey flat top set back, white and pale terraces round it. The five separate ones are the same. A paved court round the pool, a car park at 1010,3365. | A21 seen | 1050,3400, 30 m up, yaw 0 |
| 63-2 | Terraces: 1749,3271; 1803,3256; 1863,3236; 1857,3285; 1933,3278 | 1749,3271: a chain of small hipped roofs in orange-brown sheet over low white walls. The others: small hipped or flat roofs, pinkish or violet sheet, red walls, separate sheds in many colours in front. 1933,3278 is plain grey and flat. | 1749,3271: orange-red tiles, one ridge that runs through in steps, dark dormers along the north-east side. 1803,3256 to 1857,3285: gabled houses in steps, grey-brown tiles, low flat fronts. 1933,3278: four gabled houses in steps, grey-brown, dormers on both slopes, walled terraces to the west. | A21 seen | 1735,3330, 30 m up, yaw 0; 1880,3330, 35 m up, yaw 0 |
| 63-3 | The estate at x 1430 to 1530, z 3250 to 3350 | Roofs dark red, violet, blue-grey and nearly white by chance, white boards beside brick, blocks of two floors among low ones. | All of one kind: grey felt, flat, square houses in pairs with small lower parts and terraces. | A21 seen; walls not known | 1490,3380, 40 m up, yaw 0 |
| 63-4 | Parking deck, 1585,3265 | A closed house of yellow brick with a roof and vents. | An open deck with marked bays and cars, one small stair house. | A21 seen | 1580,3310, 25 m up, yaw 0 |
| 63-5 | Single roofs: 1094,3294; 1288,3277; 1312,3285; 1647,3631; 1981,3422; 1946,3439; 1912,3502; 1945,3511; 1924,3523; 1963,3493; 1964,3454; 1940,3484; 1991,3451 | Orange-red; bright red twice; dark maroon; the last nine all dark red or nearly black. | In the same order: green sheet; grey-brown twice; orange-red with chimneys; pale green; dark grey twice; grey; pale turquoise; pink-red; brown twice; orange. | A21 seen | 1950,3500, 22 m up, yaw 0 |
| 63-6 | The edge at z 4140: 1035,4143; 1072,4143 and the houses beyond, x 1000 to 1370 | Pale grey and flat; a grey box and two with black roofs; villas as boxes of `outskirts.js`. | 1035,4143: orange hipped roof round a glazed light court. About 1095,4165: wings under orange tiles, at angles to each other. Villas with roofs of their own round 1330,4290. | A21 seen | from above |
| 63-7 | School yards at 1720,3510 | Lawn. A white house of two floors at 1688,3500. | Asphalt, a fenced ball court at 1695,3500, a play yard with green soft ground at 1725,3525. In 2021 no house stood at 1688,3500: if it is newer, it needs a source. | A21 seen | from above |
| 63-8 | Four villas: 1945,3437; 1962,3453; 1937,3481; 1915,3497 | All with dark red tiles. | The first and the last nearly black, the second grey-brown, the third pale brown. | A21 seen | from above |
| 62-1 | The edge at z 4140, x 640 to 1010 | Boxes of `outskirts.js` with salmon and black gables. | Rows of terraces with flat grey roofs and small walled yards (780 to 900, 4170 to 4300); L and U shaped houses with grey roofs (890 to 1010, 4210 to 4330). | A21 seen | from above |
| 62-2 | The school at 971,4096 | Lawn all round. | Asphalt with painted games, a playground with sand at 905,4105, a green ball court at 912,4125. On the roof cross gables and round-topped dormers. | A21 seen | 935,4165, 25 m up, yaw 25 |
| 62-3 | Three houses: 756,3489; 773,3495; 790,3500 | Three plain hipped roofs, grey-brown. | Three dark roofs that touch, each with a gable across at one end, white balconies or porches to the south. | A21 seen | from above |
| 62-4 | Single roofs: 784,4132 and its garage 804,4129; 832,4133 and its garage 818,4142 | White; pale grey. | Orange tiles; nearly black. | A21 seen | from above |

## T68: Kålltorp

Compared in `12a0ba5d`, tile by tile. The villas and the square blocks are right in place, tone and shape of roof. The flats of the 1940s lack what stands on their roofs. Older rows about Kålltorp: 56-3, 56-21, 56-22.

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 68-1 | Flats with homes in the roof: 3659,-1673; 3709,-1747; 3587,-1589; 3790,-1366; T67: 3926,-1573 | Plain hipped tiles, at most a few roof windows. | 3659,-1673: bright orange tiles, red dormers in rows on both slopes, terraces cut in on the yard side. 3709,-1747: the same dormers, no terraces. 3587,-1589: about fourteen red dormers close together on the eastern slope. 3790,-1366: about nineteen small round-topped dormers to the east, small red dormers and two wide pieces to the west. 3926,-1573: eight or nine large red dormers on the western slope, flat red ones on the eastern. The square blocks lack their dormers and terraces too (`kalltorp.md`, "Still missing"). | A seen | 3690,-1620, 30 m up, yaw 350 |
| 68-2 | The three rows on the bend: 3257,-1774; 3301,-1731; 3333,-1681 | Plain long roofs, red, plum and brown. | 3257 and 3301: a row of homes, a broad red dormer for each on both slopes, small walled terraces along the garden side. 3333,-1681: brown tiles, a row of cut-in balconies with dark openings along the western eaves. | A seen | 3330,-1700, 25 m up, yaw 310; 3333,-1681 from above |
| 68-3 | The ends by the tram line: 3778,-1587; 3801,-1615; 3826,-1643; 3848,-1668 | The roof runs on to the end, one hipped piece. | The eastern end of each is higher: newer orange tiles, a gable across, a roof terrace, walls that stick up between. 3826,-1643 was being rebuilt in the same way in April 2025. | A seen | 3740,-1540, 25 m up, yaw 20 |
| 68-4 | The filling station, 3485,-1798 | Lawn round it, one lane. | Asphalt all round, a green verge only along the road; about 35 white vans and a dozen cars parked along the edges. | A seen | 3480,-1740, 25 m up, yaw 350 |
| 68-5 | 3513,-1658 | White house of three floors, which fits its neighbours, under a pale blue-grey roof. | Orange hipped tiles like its neighbours; in April 2025 the southern slope was off, under blue sheeting, which is what the game copies. | A seen | from above |
| 68-6 | Behind the school, 3905,-890 (T67) and 3890,-850 | Lawn. | Two ball courts of green artificial grass with white lines and fences. On the asphalt yard painted games and a half round of grass with steps at 3920,-945. | A seen | 3890,-830, 30 m up, yaw 0 |
| 68-7 | Flats beside the villas: 3551,-855; 3577,-813; 3650,-855; 3684,-850 | Plain tiles. | Dormers in rows, up to five or six on the long slopes, two or three on the short ones; red, at 3577,-813 brown. | A seen | from above |
| 68-8 | Car parks: 3582,50; 3768,-1390; 3885,-1728 | Lawn, or a lane. | Asphalt with marked bays, ten to thirty cars each. | A seen | from above |
| 68-9 | The play yard by the shops, 3580,-1410 | Lawn with a path round it. | Sand, paving, play houses and a patch of green ground, a fence round it. | A seen | from above |

## T69: Grimmered north of z 3650

Compared street by street with A. Places, outlines and roofs are right nearly everywhere here, also which houses are hipped or have a ridge across. The colours of about 715 roofs were measured in both pictures, here and in T70's part: only the ones named below differ in kind.

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 69-1 | Three brick rows by the wood: -3427,3569; -3446,3597; -3468,3637 | Two small grey dormers for every house on the west slope, one tiled roof from end to end. | For every house one wide opening in the west slope: a white balcony cut into the roof in front of a broad dark dormer. A pale line between the houses. The low stores on the entrance side have dark flat roofs of their own; on the first two rows the game draws tiles over them. | A seen | -3515,3590, 22 m up, yaw 90 |
| 69-2 | Single roofs: -3704,3265; -3764,3094; -4078,3531 | Pale sand, one gable; pale grey, closed; blue-grey sheet. | -3704,3265: three or four dark roofs covered with solar panels, at different heights, between white terraces. -3764,3094: dark in the north, a white terrace cut into it, white terraces along the south and east sides. -4078,3531: brown tiles, solar panels on the south slope, like its neighbours. | A seen | from above |
| 69-3 | Works along the motorway: -4059,3190 and round it | One flat grey roof. A lawn on all sides, down to the motorway. | Two low gabled roofs end to end, the south-western one wider. Asphalt on every side but the north-west, cars at both ends and between the houses. | A seen | -4100,3260, 25 m up, yaw 20 |
| 69-4 | Dark roofs all over Grimmered, for example -3947,3648; -3692,3638; -3559,3384; -3849,3406; T70: -3920,4272; -3937,4237; -4144,3914 | Nearly black, with patches of yellow-green moss. | Evenly dark grey or blue-grey, clean, many with solar panels. | A measured: the sunny half of the 42 darkest roofs is 46, 50, 51 in the game and 69, 82, 88 in A (median of red, green, blue). The light differs a little between the two pictures | from above |
| 69-5 | The works at -4099,3240 | A flat roof with a rim, lawn round it but for a track along the south-east side. | A low gabled roof, purple-brown, with one chimney stack in the middle. Asphalt round it with cars along the south-east side. | A seen | -4100,3260, 25 m up, yaw 20 |

## T70: Grimmered south of z 3650, and the houses west of it

The villas inside the outline are as good as in T69's part. The largest difference is the edge, where the real houses stop.

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 70-1 | Everything west of x -4180, and south of z 4480. Closest to the streets one rides: both sides of the street at -4260, 3650 to 3950; -4230, 4000 to 4150; the terraces from -4215,4240 to -4245,4390; the group at -4180, 4520 to 4600; the villas round -4060,4560 | Boxes of `outskirts.js`: one flat colour for the roof, salmon, maroon or black by chance, walls red, blue, yellow or white by chance, grey squares for windows. The outlines are plain rectangles. The real houses of `beyond_edge.py` end in the middle of the streets. | Villas with roofs of their own: at -4260, 3650 to 3950 mostly dark grey, several hipped or with a wing, orange tiles between them. The terraces: about ten short pieces, each a step beside the next, orange tiles, some red, dormers on both slopes, walled terraces in front. At -4180,4560: dark grey roofs, a row with solar panels in the middle, three houses linked by low parts in the south, long garages, asphalt round them. | A seen; the photo and M go on there | -4250,3790, 25 m up, yaw 0; -4160,4640, 40 m up, yaw 0 |
| 70-2 | The terraces at -4119 to -3999, 3640 to 3780 | One smooth roof for a whole row, with two large pale boxes on four of the six. In the court north of the garages, at -4066,3672, lawn with paths, and a brown-roofed house at -4052,3668. The south-eastern row, -4030,3735 to -4000,3760, has garages with a drive each across the lawn. At -4064,3740 lawn. | Every house has its own roof, a step from the next, with a small chimney and a skylight or two. In front of most a walled terrace, not grass, on the south-eastern row too, which has no drives. At -4066,3672 a playground with sand, about 40 by 13 m, and no house at -4052,3668. At -4064,3740 a car park of asphalt with some 15 cars, and the ground between the garages is paved (until now in 57-15). | A seen | -4060,3790, 40 m up, yaw 0 |
| 70-3 | The fourth brick row, -3493,3677 | Dormers and roof as in 69-1. No low stores on the entrance side. | Balconies and lines as in 69-1. A line of low stores with flat grey roofs along the east side. | A seen | -3515,3660, 22 m up, yaw 90 |
| 70-4 | Low houses round yards, -3812,3857 | Each of the three groups is one roof at one height. The yards are lawn with hedges and beds. | Four parts in a group: two garages by the street, lower and apart from the houses, then three houses behind each other with a step or a line between them. In every yard a paved terrace beside a small lawn, closed towards the path. | A seen; the heights are a guess | -3815,3920, 35 m up, yaw 0 |
| 70-5 | Houses made of parts: -4080,4432; -4074,4137; -4168,3070 | One roof over the whole outline: orange; dark red; bright red. | -4080,4432: only the middle has orange tiles; the parts in the west and north have pale flat roofs. -4074,4137: a duller, pinker roof than in the game, a lower dark grey part along the west side and one in the south. -4168,3070: a duller, pinker red, two dark strips on the north slope, and in the south a lower wing with a hip of its own. | A seen | from above |

## T72: Brunnsbo

Compared in `7c796217`, tile by tile from above. The villas, the terraces, the slabs by the square and the red blocks stand right, and their roofs have about the right colours.

North of z -2545 no house comes from `buildings.json`, although the outline goes on to z -2700: what stands there are the boxes of `outskirts.js`, roughly in the right places, with flat roofs or colours by chance. `pipeline/far_houses.py` (#1368) made real houses out of such boxes at Stabbegatan. Rows 72-2 and 72-9 to 72-12 lie in that strip.

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 72-1 | Brunnsboskolan, 78,-2518, and its yard | Lawn with a few trees on all sides. A yellow brick house under one pale blue-grey roof. | Asphalt yard with a round sand pit and climbing frames, green rubber circles, a green football pitch in the west, a running track along the road. The roof is dark grey with rows of solar panels on its western side, a white gable part in the north. | A seen; walls not known | 80,-2430, 30 m up, yaw 0 |
| 72-2 | The rest of the school, x 90 to 210, z -2650 to -2500 | Loose grey boxes of `outskirts.js` on lawn. | A slab about 130 m long from 145,-2500 to 200,-2620, a hall at 125,-2566 and two more in the north, 105,-2640 and 155,-2650, all with dark grey roofs, round an asphalt yard with painted games. | A seen | from above |
| 72-3 | The works at 1300,-2157 | One hall of 1770 m², 9 m high. | No hall: stacks of grey-roofed site cabins in blue frames, about 25, round three sides of an open paved court. | A seen | from above |
| 72-4 | 1228,-2295; 1218,-2328; and the small one at 1262,-2328 | Three sheds, one in brick under a red roof. | None of them: a cleared site of gravel. | A seen; not known whether something has been built since | 1220,-2260, 20 m up, yaw 0 |
| 72-5 | The long house by the river, 1247,-1982 | Red boards all round, one pale blue-grey roof with long roof lights. | White walls. Dark grey roof with a blue-grey storey set back on it in the north; in the south three parts in steps, a broad white edge round each. | A seen (walls where they show on the south-west side) | 1230,-1920, 25 m up, yaw 10 |
| 72-6 | 1161,-1906 | All white roof. | The large middle part dark grey; only the north-western and the south-eastern wing are white. | A seen | from above |
| 72-7 | The recycling works, 1068,-2080, and the ground x 900 to 1200, z -2200 to -2040 | The hall ends at 1090 and a gap follows. Bare, cracked paving with tufts of grass, almost nothing on it. | The hall goes on, black and then grey, to the lower houses at 1140,-2050. Brown gravel; heaps of scrap and wood between concrete walls, many rows of blue and rust-red containers. | A seen | from above |
| 72-8 | The yards inside the red blocks, for example -91,-2304 and 122,-2302 | Lawn with paths; three or four chimneys on a whole block. | A sand pit with play things and seats in the yards; a chimney every ten metres or so along the roofs. | A seen | -90,-2220, 35 m up, yaw 0 |
| 72-9 | The tower blocks at 328,-2646 and 355,-2610 (two more at 332,-2702 and 372,-2701, just over the outline, belong with them), and the low house at 235,-2550 | Pale and mid grey boxes on open lawn. | Dark grey roofs on all. Between the towers planted courts, a green pitch and play yards; the low house has a roof in several parts and a sand play yard in front. | A seen | from above |
| 72-10 | The long slabs 423,-2665 and 397,-2560 and the garages east of them, 465,-2700; 465,-2655; 440,-2580 | The first slab grey, the second orange-red; garages with orange-red gable roofs on lawn. | Both slabs mid grey. Garages with flat dark roofs, and asphalt between them with about 100 parked cars. | A seen | from above |
| 72-11 | 800 to 850,-2580 | Three pale and mid grey boxes on lawn. | One large dark grey building with wings round a small green court; an asphalt car park north of it at 840,-2635. | A seen | from above |
| 72-12 | The works in the west, -770,-2630 and -533,-2631, and by the river, 1405,-2650; 1560,-2660 | Pale grey boxes; a red south end on -533,-2631. The ground is patchy grass and gravel, nearly empty. | Mid to dark grey roofs, stepped on -770,-2630; a white south end on -533,-2631, a white front on 1560,-2660. Asphalt yards with bays, cars and lorries. | A seen | from above |

## T73: Slätta Damm

Compared in `7c796217`, tile by tile from above. The red blocks, the villas and the terraces are right in place, shape and colour.

North of z -2545 no house comes from `buildings.json`, although the outline goes on to z -2700: what stands there are the boxes of `outskirts.js`, roughly in the right places, with flat roofs or colours by chance. `pipeline/far_houses.py` (#1368) made real houses out of such boxes at Stabbegatan. Rows 73-4 and 73-6 to 73-9 lie in that strip, about 1.3 km of streets, and are the largest thing to do here.

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 73-1 | The stepped slab, -2114,-2365 | Rows of dormers stand outside the wall, at the height of the top floor and below the eaves: on the south side of the eastern half and on the north side of the western half. From above they lie up to 5 m outside the roof. | No such rows. Orange-red tiles, four small dormers near the ridge of each half, on the north side; six stacks of balconies on the south side of each half. | A seen | -2090,-2320, 14 m up, yaw 0; and from above |
| 73-2 | -2522,-2462 | Pale grey-green roof with roof windows. | Orange-red tiles; six broad blue-grey dormers or terraces on the north slope and as many on the south slope. | A seen | -2510,-2410, 25 m up, yaw 0 |
| 73-3 | -1445,-2292 and its western neighbour -1492,-2297 | Blue-grey roof with roof windows; plain orange roof. | -1445: orange-red tiles, a long dormer on the south side and solar panels along the eaves. -1492: orange tiles, five or six deep dormers with terraces between them. | A seen | -1450,-2260, 18 m up, yaw 0 |
| 73-4 | The zigzag blocks from -2560,-2560 on to the north and west, to about -2700,-2700; and the two slabs south of them, -2724,-2598 and -2682,-2561 | Loose boxes in grey, black and salmon; the zigzag cannot be made out. The first slab grey-brown. | Red-tiled blocks of three wings each, one behind the other, so that they read as a zigzag, like the one at -2480,-2510. A play yard in each, with an open gap and a path to the next block (one gap at -2575,-2580). Both slabs have orange-red tiles; along the road south of them a long car park. | A seen | -2500,-2510, 30 m up, yaw 300 |
| 73-5 | The works at -1151,-2434; -1172,-2455; -1134,-2429 | Nearly black roofs, all the same. | Mid grey, for -1134 with a long roof light along the ridge, for -1151 with a short one, and a white roof on the low front at -1135,-2415. The yard in the north is full of cars. | A seen | from above |
| 73-6 | The long rows -1990,-2690; -2020,-2650; -2040,-2608 and the square houses east of them, -1910,-2690; -1935,-2650; -1955,-2610; -1980,-2575 | Long roofs in grey-brown and black; flat grey boxes for the square ones. | Orange-red tiles on the long rows, solar panels on the middle one, play yards between them. The square houses have hipped roofs of orange tiles. | A seen | from above |
| 73-7 | The estate round -1810,-2620: -1785,-2625; -1840,-2590; -1835,-2550; -1855,-2625; -1830,-2680; -1790,-2680 | Three orange-red gabled roofs, three flat pale boxes, on lawn. | All dark grey to mid grey, and alike; the first is about 78 m long. Asphalt with parked cars between them. | A seen | from above |
| 73-8 | The terraces x -1660 to -1410, z -2700 to -2550, and the school at -1685,-2610 | Red, black and grey pieces side by side in one row; four flat boxes for the long block at -1420,-2590. The school red and grey, on lawn. | Every row in one colour or two, dark grey or pale grey-brown; the long block stepped and grey-blue. Hedged gardens with sheds. The school has white roofs round a yard with sand and play things. | A seen | from above |
| 73-9 | -2280,-2680 and -2285,-2615, and the ground west of them | One black, one red roof; lawn. | Brown tiles on both. A car park for about 100 cars at -2320,-2650. | A seen | from above |

## T74: Härlanda

Compared in `7c796217`, tile by tile from above. The villa streets, the red blocks and the pitches are good.

| # | Place | In the game | Real | How we know | From |
|---|---|---|---|---|---|
| 74-1 | The old prison (Härlanda park), 2943,-1067, with 2921,-1062; 2961,-1077; 2928,-1120; 2881,-1089 | Blocks of flats: a slab of four floors in red brick, a yellow one with balconies, all on lawn. | A prison of 1907, listed: cross-shaped, three floors with the ground floor half in the earth, cream walls. A square tower-like part with a pyramid roof in the middle; low links from it to a house on either side, each with a roof of many hips. Dark sheet roofs, a double row of small vents along the ridge of the long wing. Paved courts all round, a wall about them, a half round garden with wedge-shaped beds and hedges inside a curved wall at the south end (2963,-1009). The governor's house, 2881,-1089, has a hipped roof with gables and dormers. | A seen; form and floors from [Swedish Wikipedia](https://sv.wikipedia.org/wiki/H%C3%A4rlanda_f%C3%A4ngelse) (CC BY-SA, read 25 December) | 2870,-1060, 20 m up, yaw 60 |
| 74-2 | The long rows by the tram: 3434,-993; 3423,-910; and 3436,-1078 | Nearly black mossy tiles on the first two; 3436,-1078 is smooth dark grey, which is right. Open lawn along all of them. | One even dark grey, smooth, one narrow roof window or vent for every home, also on 3436,-1078. Small fenced gardens with sheds side by side along the east side; at 3436,-1078 along both sides. | A seen | 3470,-1000, 14 m up, yaw 270 |
| 74-3 | 3129,-1172 | A plain roof of grey-brown tiles. | Orange tiles, and on both slopes four or five deep dormers with blue-grey roofs, one behind the other like saw teeth. | A seen | 3150,-1130, 18 m up, yaw 320 |
| 74-4 | Six houses at 3017,-1152; 3037,-1130; 3039,-1160; 3060,-1138; 3061,-1168; 3082,-1146 | A plain pale mint pyramid on each; walls yellow, tan, white, and one of red boards. | Copper green, clearly stronger. The ridges cross: a gable or a round-topped dormer in the middle of every side. All six alike. | A seen; walls not known | 3050,-1080, 25 m up, yaw 0 |

## Struck off

A row comes here with the number of the PR that fixed it, after a look at the new build from the same camera.

| # | Place | Fixed by | Seen in the new build |
|---|---|---|---|
| 57-9 | Heating plant, -1757,3885, and the building at -1843,3800 | #1202, #1285 | Six saw-teeth in a fan with green edges, glass in white bars at the south end, a brick wall running out from each end, the chimney free on the lawn. Left: from above the wide green edges hardly show, they are thin lines there. At -1843,3800 the petrol station stands on asphalt since #1285, with a pale open roof in front; its house has a black roof, in A dark grey, and there are no cars round it. |
| 57-2 | Axel Dahlströms torg, the two slabs at -2380,4000 and -2290,4020 | #1202, #1285, #1322 | Low gabled roofs in brown, and the seven folded white canopies along the western slab. Since #1322 the small house in the square has its orange roof and the eastern slab its pale head at the north end. |
| 57-8 | Parking deck, -3315,3866 | #1202 | An open deck with bays, railings and three stairs. Empty; in A it is half full of cars. |
| 57-4 | The slab in the wood, -2610,3985 | #1202 | Dark brown. |
| 53-17 | Lyckholms brewery, 1860,2165 and along Skårs led | #1214 | The malthouse with its stepped gables, small deep windows, the gate with its clock, the yellow range beside it. Left: every roof has the same pink-red; in A they change from part to part, orange-red, dark red and brown. |
| 53-2 | The works at 2290,3060 | #1214 | Seven halls and a front building of brick with light wells. Left: the ridges of the halls are so low that they hardly show from above; in A every hall stands out, some higher than the next, with pale green gutters between the southern ones, and the roofs are darker. |
| 53-18 | Almedal's old mill, 1940,2270 | #1214 | The chimney, the saw-teeth, the skylights and the pale and dark roofs of the two southern houses. Left: the long mill at 1960,2285 has a nearly white roof; in A it is blue-grey with long dark rows along it. |
| 53-3 | World of Volvo, 1847,1971 | #1214 | Sedum roof with a white rim, the three grey lobes, and a play path. Left: the ground south of the house is red-brown sedum all over; in A a paved walk to the street, lawn and planted beds, and the path winds in loops. |
| 53-4 | The curved block, 1690,2140 | #1214 | The ledge lies over the ground floor and its two rows of windows; grey-brown roof stepped house by house, with the pale raised parts. |
| 53-12 | The new block, 1900,2480 | #1214 | Several heights, olive and grey roofs, terraces and a paved court. |
| 53-5 | The yard at 2116,3144 | #1214 | The hall stands. The houses round the yard: 53-22. |
| 53-13 | The blocks at 1310,1820 and 1390,1800 | #1214 | Every house its own roof, both courts green. Dormers: 53-6. |
| 53-14 | The terrace at 1298,3005 | #1214 | Dark red tiles, a copper-green dormer for every house on the garden side. |
| 53-15 | Chalmers Teknikpark, 666,2522 | #1214 | Shifted parts in copper green and grey with solar panels and round stair towers. |
| 53-8 | Blocks by the river, 2084,2954 and 2002,2853; office 2085,2640 | #1214 | Dark grey roofs, the set-back top floor, the planted roof. Left: the plants cover the whole office roof; in A only a raised strip in the middle, with a wide grey terrace round it. |
| 53-16 | The stepped houses at 1480,2610 and 1480,2430 | #1214 | Pale grey-brown, in steps. |
| 53-10 | The angled house, 1760,3040 | #1214 | Tiles, a row of dormers, white walls. Left: the tiles are dark red, in A orange. The garages at 1736,3091 wait for a street that is mapped on top of them (in #1214 for Team A). |
| 54-9 | The deck house, Smörgatan 23 to 27, 3023,3048 | #1251 | Three open decks with unbroken white parapets, wooden houses in several colours on them, garage doors below. |
| 54-10 | Örgryte gamla kyrka, 1791,963 | #1251 | Red tiles, a rounded copper-green hood on the tower, white walls. The tiles are a brighter orange than in A. |
| 54-2 | Jakobsdalsgatan's blocks, 1845,1244; 1872,1337; 1915,1410 | #1251 | Every house has its own wall and its own roof: orange, red, copper green, grey, white. Left: copper bay windows and carved portals (B1 p. 131); the balconies are dark boxes, not iron railings; roofs: 64-4 and 64-5. |
| 54-3 | The courtyards of the same blocks | #1251 | Lawn, trees, bushes. Left: the southern half of the northern court, round 1848,1258, is slabs and asphalt. That part lies in deep shadow in A, only its trees can be made out; B1 p. 131 describes the yards as green. |
| 54-5 | Rangeltorpsgatan, 2348 to 2434, 1203 to 1552 | #1251 | Steep broken roofs with dormers and gables, stone walls along the front gardens. |
| 54-6 | Parking deck, 2614,2512 | #1251 | A deck with a parapet and cars on top. |
| 54-11 | The brick house at 1885,1105 | #1251 | Flat parts of different height with brick edges, the hole in the square one. Left: the roofs are pale grey, in A darker. |
| 54-12 | The stepped row at 2125,1310 | #1251 | Flat white terraces, stepping back. The roofs' colours: 54-21. |
| 54-13 | Krokslättskyrkan, 2233,3792, and the church at 2282,3597 | #1251 | Low houses with ordinary sloping roofs, no taller than the villas. |
| 54-14 | Point houses and blocks between 2295,3903 and 2468,3852 | #1251 | Grey roofs with the raised strip and its solar panels; the blocks have hipped roofs. |
| 54-15 | Long house by the river, 2647,4043 | #1251 | Two houses, grey and gabled red, with the pale piece at the south end. |
| 54-18 | The yard at 2680,3680 | #1251 | Asphalt from the verge to the house. Left: no parked cars and no green island. |
| 54-19 | The nursery school, 2340,3968 | #1251 | Hipped brown roofs over the joined parts. |
| 57-6 | The long terrace, -2195,4020 to -2195,4150 | #1260 | Steps in height and in and out under a dark roof. Left: six steps in height; the sunk terraces between the parts are missing. |
| 57-1 | Högsbo kyrka, -2164,3987 | #1285 | An open paved court between hall and south wing, closed in the west by a low dark roof on posts. The long narrow thing east of the church is no roof but the ramp of a footbridge, as #1285 found; this row had it wrong. |
| (no row) | Grimmered's roofs, -3500 to -3965, 3080 to 3820 | #1285 | Compared from above in some thirty pieces: nearly all wings, cross gables, hipped roofs and pyramids stand as in A. The rest since #1398. |
| 54-1 | Kallebäcks Terrasser, the long house 2480 to 2550, 2940 to 3170, and the quarter east of it | #1251, #1297 | The long house steps up in parts, dark grey, with set-back top floors and solar panels; the building site and the paved strip lie beside it; the quarter's roofs are dark grey. The quarter's courts have slabs, beds and lawn since #1307, and set-back tops stand on the towers since #1327. Left: the long house is one body without the gaps between its parts. |
| 54-4 | Garage yard south of the third slab, 2538,2640 | #1297 | The third deck stands, with its green pavilion and a planted ledge. Since #1327 planted along the west side too, and light brown; in A21 darker and greyer. The dots in a grid that A shows on them are the sun's reflection from windows: in A21 they are not there. |
| 54-7 | The school at 2394,1903 | #1174, #1251, #1297 | Asphalt yard, green play areas at the corner and round the northern wing, small green islands, solar panels. Left: painted games and trees in the yard. |
| 56-1 | East of x 3760, up to x 4640 | #1215 | Real houses where the photo has them, all looked at from above: the rows of 1936 to 1938 cut house by house, tiled, with a rendered ground floor, boards above, doors, stairs and fences. One old box left, the shopping hall (56-21). Still wrong out there: 56-16 and 56-20 to 56-23. Left: the rows' walls are only white and cream. |
| 56-5 | Härlanda kyrka, 3383,-1348, and its parish hall, 3340,-1302 | #1215 | Grey-brown and redder tiles edged in copper green, the brick walls, a paved court in front. Left: the southern strip is pinker than in A, the annexe at 3385,-1366 has a pink-red roof, in A dark with a green edge; the paved strip south of the parish hall is lawn; no cars stand in the court. |
| 56-10 | Nya Munkebäck, 3480 to 3560, -1620 to -1500 | #1215 | The gravel walk behind the slab, planted roofs with solar panels and stair heads. Left: the yards are lawn with paths, in A beds, terraces and trees; the slab's roofs are a brighter red-brown than in A. |
| 54-21 | The stepped row at 2125,1310 | #1327 | All six roofs pale grey-beige. |
| 57-3 | The two southern point houses, -2949,4157; -2908,4161 | #1322 | Four white houses alike round the round yard, low gabled roofs of pale sheet, the same height. |
| 57-7 | South of z 4140, down to about z 4480 | #1322 | Real houses, looked at all over from above: the orange rows in a comb down to z 4330, the curved house and the long brown-roofed ones, Grimmered's villas. Left: 57-14, 57-15, 57-17. |
| 57-11 | Parking deck, -2320,3585, with an arm to -2265,3618 | #1322 | An open deck with marked bays, lamps and a railing. Empty; in A it holds over 30 cars. |
| 57-13 | Three houses in Grimmered: -3797,3318; -3934,3564; -3632,3205 | #1322 | A flat black roof on the southern half of the second, orange-red slopes on the third. Since #1398 the first has its curved green roof. Left: the solar panels on the second. |
| 57-10 | Garages at -2994,4075 and -3000,4109 | #1322 | Brown roofs, cars round them. |
| 57-12, the rest | The western edge of Grimmered, x -3970 to -4180 | #1322 | Real houses, nearly all with the roofs of the photo. |
| 56-11 | The linked villas, 4380 to 4500, -840 to -690 | #1337 | Eleven gabled houses in orange and brown-grey, each in its place, with low dark links and garages between them. |
| 56-12 | Car parks and yards east of x 3760 | #1337 | Asphalt in all nine places. No cars on them; the largest, 4500,-1720, holds about a hundred in A. |
| 56-13 | The school at 3870,-430, and the hall behind it, 3850,-540 | #1337 | Orange, red, grey and dark roofs, a paved yard; solar panels and a brown planted strip on the hall. Left: the yard is asphalt all over, in A half of it is sand with play things. |
| 56-14 | The home for the old, 4622,-798 | #1337 | Three wings with hipped dark blue roofs, each with a raised part on the ridge, joined by two lower bridges. Left: the garden courts between the wings are plain lawn, and the car park is missing (56-23). |
| 56-17 | Three houses at 3987,-872; 3973,-841; 3968,-810 | #1337 | Three houses with solar panels and striped fronts. Left: the roofs are nearly white, in A pale blue-grey. |
| 56-18 | The branching building, 4040,-1640 | #1337 | Flat grey roof with six fields of solar panels. |
| 56-15 | Three large buildings: 3895,-1635; 4265,-880; 4570,-1860 | #1337 | Red sheet beside flat grey roofs with plant; two halls of different height; an open deck with eleven cars in its western part. Left: the eastern of the two halls is pale grey-green, in A dark grey. |
| 56-19 | Stepped terraces: 4095,-865 and 4095,-810; 4165,-1040; 4110,-960 | #1337 | Pale blue sheet at two heights each with dormers; a gable for every home on the curved row; six gables, the southern two in red brick. Left: the walls are guesses; the paved yard east of the curved row and the paved terrace along the east side of the straight one are lawn. |
| 56-16, the rest | Single roofs: 4000,-1272 and 4042,-1272; 3835,-1150; 3820,-1545; 3845,-1550; 3862,-1455; 4315,-1245; 2550,-1945; 2988,-2167 | #1337 | Tiles on the first three, home by home on the rows; pale green on the next four; the last two dark grey. Left: 3845,-1550 is a clearer mint green in A. |
| (no row) | Högsbo: the deck at -2561,3892; low parts at -1935,3692 and -2593,4018; the school yards at -2740,3850 and -3870,3190 | #1340 | An open deck on two levels with 14 cars, in A over 20. Both low parts stand at one floor's height. Asphalt with ball courts in both yards. |
| 56-6 | Robertshöjd, 5420,-1190 | #1368 | Two half rings that overlap at the ends round a wood, red brick, pale ground floor, dark roof, white balconies to the yard, point houses down the slope. Left: the ground (56-24). |
| 56-8 | Stabbegatan and Stabbetorget, 4800,-1050 | #1368 | Long houses joined at angles round the loop, red or yellow brick under red tiles; the slab with yellow and brown balconies. Left: the slab's roof is nearly white, in A copper green; the row of shops has a flat black roof with a pale edge, in the book a curved one; the ground (56-24). |
| 56-9 | Spåntorget, 5330,-1030 | #1368 | One block round a yard, red brick, balconies to the yard, dark low roof. Left: no arcades in front of the shops; the southern ones, 5335,-920, are pale violet-grey, in A dark grey; the ground (56-24). |
| 55-10 | Stora Torp, 3110,905 | #1366 | A dark roof with gables and dormers, a second small tower, a wing at several heights with white edges, a drive up to the door in the north. Left: the round tower still ends in a pointed cone, in the book it has a rounded cap; the southern half of the wing is one plain grey roof, in A several heights with white edges and a round white stair tower. |
| 51-1 | Övre Johanneberg, the rows between 840,1890 and 1190,2340 | #1366 | Roofs that change from stairwell to stairwell, brick red, copper green, pale and mid grey, in the right order at the places compared (976,2130; 923,2145; 1033,2210; 1088,2283); orange tiles on the two rows by Fribergsgatan. Left: pale terraces cut into the middle of the eastern one, 1165,1960; and the hipped end at 977,2057, bright orange-red in A, brick red in the game. |
| 51-9 | Guldhedskyrkan, 371,2445 | #1366 | Copper green on the church and the hall, grey on the low part. |
| 51-3 | Four houses at 274,1863; 286,1882; 309,1888; 251,1871 | #1366 | Two are gone, a car park lies there. The other two were never wrong: a brown roof under the trees at 251,1871 and a pale one against the house at 293,1864 do stand in A. |
| 51-4 | Behind Kårhuset, 476,1998 | #1366 | An open white frame. Left: only its southern half; in A it reaches about 12 m further north. |
| 51-5 | Kårhuset, 459,2045 | #1366 | Two strips of moss, glass between them. |
| 51-6 | The eight-sided hall, 810,2180 | #1366 | A dark red-brown star with a green edge. |
| 51-7 | The lane above Eklandagatan, 1198,1822 to 1203,1892 | #1366 | Copper green, the one at 1200,1846 grey. |
| 51-8 | 883,2263 and 915,2250 | #1366 | Brown tiles with the bright red part in the middle. |
| 55-2 | Kvarteret Smaragdödlan, 2650 to 2800, 590 to 700 | #1366 | No board under the eaves, a round window over every stairwell. |
| 55-11 | Iskällareliden, 3260 to 3430, 780 to 980 | #1366 | Eight-sided windows, doors with crossed bars in a stone frame, balconies of corrugated sheet, seen at 3301,869. Left: no bay windows seen. |
| 55-13 | Broströmsgården, 3281,217 | #1366 | Bands of windows in red frames, green boards above. |
| 55-4 | Brödragatan, 2374 to 2778, 454 to 598 | #1366 | Grey flat roofs, a terrace along the top floor, wide windows, hedged gardens. |
| 55-7 | Överåsgatan, 1789 to 2008, 644 to 892 | #1366 | Steep tiled roofs over one floor, board fences in the gaps. Left: the long row on the east side, x 1820 to 1850, z 810 to 880, still has a shallow roof; the book says very steep. |
| 55-8 | Kärralundsskolan, 3265,405 | #1366 | Three rows of windows in the long wing. |
| 53-1, eastern part | Mölndal east of x 2000, for example 2110,3795 | #1148 | Villas in orange, red-brown, grey and black, house by house as in A21; slightly darker and redder than the photo. What is left there is 54-16 and 54-17. |
| 52-17 | Guldhedstorget, 15,1975, and the houses round it | #1146 | Paved in red with pale stone fields; the old restaurant with steep slate roof, six dormers and veranda, and its pavilion; pale house with orange tiles and shops on the east side. Left: the east house has small windows instead of French windows, and separate shops instead of glass from end to end. Between square and street A shows a row of parked cars, in the game lawn and trees. |
| 52-6 | Norra Guldheden, Dalheimersgatan and Raketgatan, -220 to 110, 1740 to 1930 | #1146 | The right kinds of tower, red or pale, each with its brick box on the roof, and orange tiles. The slabs by Raketgatan are pale: right, A21 shows the white front at -19,1822, so the book's yellow brick does not hold there. Left: bay windows and half-sunk balconies on the slabs, brick piers at the towers' entrances. The white towers (-119,1784 and its neighbours) have eaves at 15.8 m and five floors where the book has seven: find a photo before changing them. |
| 53-1, western part | Mölndal west of x 2000, for example 560,3420 | #1167 | Every roof in its own colour, orange, brown, grey or black, house by house as in A21; the belt of white roofs is gone. What is left there is 53-19 to 53-21. |
| 55-3 | The tennis halls, 3492,767 | #1189 | Three halls, low in the west, tall in the east, white in the north, with red courts between them. The west and east halls are paler than in A, where they are dark blue-grey, and the narrow links lack their solar panels. |
| 55-5 | The rows at Daltorpsgatan, 2690 to 2800, 440 to 500 | #1189 | Lawn with hedges, sheds and bushes instead of paving, white render. The row at 2757,470 has one maroon roof; in A it is red, green and brown. |
| 55-6 | The low house by the church, 2230,540 | #1189 | Dark ridged roofs round a small yard, and the green one in the south-east. |
| 55-1 | Örgryte nya kyrka, 2295,480 | #1168 | The whole roof in copper green, brick unchanged. |
| 55-12 | Anders Zornsgatan, 3030,540 | #1168 | Yellow and red brick, no white render left. Which house has which is still a guess. |
| 56-2 | The villas of Kålltorp, 3500 to 3700, -960 to -480 | #1158 | Gardens with lawn, hedges, beds and drives instead of paving, roofs house by house as in A. Fewer fruit trees than in the photo. |
| 56-4 | Roofs of the square blocks, 3500 to 3800, -1180 to -980 | #1158, #1215 | Each house its own shade of tile, with a joint, and the ridges meet at the corners. The easternmost blocks, from x 3715, too since #1215. Rows of roof windows since #1309. |
| 57-12 | Grimmered's western edge: -3985,3450; -3992,3203; -3985,3395 | #1398 | Solar panels on the south slope, a curved red roof, one house in three steps. |
| 57-18 | Colours: the school's middle house, -3885,3210; the low wing at -1935,3692 | #1398 | Dull pink-red; pale green. |
| 57-16 | Parking deck, -2162,4202 | #1398 | An open pale deck with cars and a stair at each end. |
| 57-14, most | Marklandsgatan's slabs and the point houses, -1962,4232 and -1962,4270 | #1398 | The point houses have dark hipped roofs with a small raised top. Left: 57-14. |
| 57-17, most | Single roofs: -2585,4355; -1828,4460; -2190,4305; -3025,4202; -2240,4145 | #1398 | Three stepped houses with a box on each, a grey roof with tiled edges, dark grey, and solar panels on the last two. Left: 57-17. |
