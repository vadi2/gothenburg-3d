# Beyond the old edge of the map in the south, seen straight down

T77, 28 December. What lies south of z 4250 (x -6590 to 6380, z to 6752), in squares of 300 m: a picture of the game from straight above beside the city's aerial photo of the same square, on `main` 2c26d95, Standard, 12:00.
The photo is `orto_2025`; where it is blank it is `orto_2021`. It is from early spring: bare trees and brown grass are no fault. About 105 squares in Mölndal, most of what lies east of x 1060 and south of z 4750, have no photo in any year. They were compared with OpenStreetMap: a line that says "on OpenStreetMap" knows streets, houses, water and paths, but not roofs, trees or what the ground is made of.

**Looked at again on 2 January**, `main` f9b67c0bf, the same way. In this file 76 lines were struck (repaired, or asking for a larger map), 24 say now what is still wrong, and 6 are new: those end with "New." and were seen twice, the second time from about 150 m. Where the picture of a place was the same as on 28 December its line stands as it was. The struck and the reworded lines were judged once; of 35 looked at a second time, in all four files, all were right. What only shows or hides as one flies is in [appear-and-vanish.md](appear-and-vanish.md).

127 places: what is left of the 337 of 28 December, and 6 new ones. Each was seen twice by one reader: in the square, and again from closer. **Bold** (46 left) are the largest; those were looked at once more by somebody else. So were the houses and yards of Team B, the lines below under T51 and up. Where there is no photo, only the game's side could be looked at once more. Of the others about one in twenty-five may be wrong: look before you build.
What the game draws only near the ground (`MAX_ABOVE`: fences and hedges between plots below 60 m, other hedges 70, containers 90, graves, play equipment and garden beds 160) was looked at with those limits lifted. What is missing here is missing from close by too.
Sorted by the session whose ground or subject it is, the largest first. Team B's houses and yards are in `docs/found/`; only what did not fit there is here, at the end. Sizes are read off the picture, to a few metres.
**Check first whether it still stands:** the photo is over a year old. Near a building site the game may be newer than the photo.
**The ground between the houses is new since 28 December** ([ground-beyond-the-edge.md](../ground-beyond-the-edge.md)): where a line says gravel, rubble or cracked slabs, there is plain asphalt or lawn now. What else it says still stands.
Delete a line in the pull request that repairs it, and this file when it is empty. A place that is right after all: delete the line too, and say why there.

**Why so many streets are missing:** `pipeline/build_outskirts.py` gives the small streets a line only up to `MINOR`, 1400 m from the old play area, or inside `LIVED`. Farther off they "stay pixels", of 8 m, in the picture of the ground: the grey smears below. In `outskirts.bin` there is no line within 40 m of (-2430, 6385), (-3788, 6400), (-2830, 6420), (-2180, 6490), (-3795, 5700), (-3150, 5584) or (-3135, 5820). There are lines at (-3955, 5880) and (-1375, 5512): those two have another cause.

## T01: rock and the height of the ground (15)
- **(3930, 4290)** 340 x 220 m: in the game the clearing under the power lines is a smooth yellow meadow with stair-stepped edges; in the photo brown brushwood and heath with many bare rock slabs, for example (4060-4110,4300-4350).
- **(-2655, 5890)** 55 x 230 m: in the game a pale sand-coloured band, still soft-edged and nearly bare, with only scattered spots of rock in it, runs through the wood; in the photo pine wood with a chain of grey rock slabs 10 to 15 m wide.
- **(-4545, 6752)** 2090 m long: in the game the ground stops in a straight line at z about 6752 along the whole block (x -6590 to -4500) with flat pale blue beyond it, and houses, streets and trees stick out over it; in the photo the harbour, streets and houses go on.
- **(-4000, 6752)** 900 m wide: in the game four long houses (about -4060 to -3960) stand out over the end of the ground at z 6752, up to 60 m into the blue. The map grows no further: only the ground under and right behind these houses is to be mended.
- **(900, 6752)** about 3600 m long: in the game the ground stops in a straight line at z about 6752 along the whole block (x -890 to 2700) with flat pale blue beyond; houses at (2545,6755) and (2380,6750) and a road stub at (2272,6760) stand on or over the edge; in the photo the town and fields go on (photo west of x about 1060 only).
- **(3100, 6752)** 3900 x 1 m: in the game the world ends in a straight line at z 6752 with plain pale blue behind it; it cuts through a block of flats at (2810,6748), a pond at (2950,6750), houses at (3700,6752), (3945,6752) and (4740,6752); roads and tracks stop about 10 to 20 m before it, for example (3422,6725).
- **(-3965, 6757)** 13 x 60 m: in the game an eight-storey slab sticks 17 m out over the edge of the map into the blue; in the photo it stands on lawn and paths. The houses stand right: the ground ends at z 6752.
- **(-3548, 6767)** 60 x 30 m: in the game two long slab blocks stick 30 m out over the edge of the map into the blue, at -3570 and -3526; in the photo they stand among lawns and yards. The houses stand right: the ground ends at z 6752.
- (-1950, 4785) 35 x 75 m: in the game a flat lawn with a few bushes; in the photo a hump of bare rock with brush and dry grass.
- (4290, 4560) 25 x 90 m: in the game a lawn with zigzag-edged olive patches and a flat pale slab; in the photo a slope of brushwood and broken rock.
- (4933, 4507) 80 x 60 m: in the game a flat pale slab with hard edges still lies on the grass at (4970,4507) (the one at 4933,4507 is small and half under trees); in the photo rough bare rock in brushwood.
- (-1262, 4835) 50 x 95 m: in the game flat patches of rock with trees between; in the photo a quarry face round a knoll.
- (-5240, 5945) 30 x 35 m: in the game a straw patch and lawn; in the photo a wood edge and bare rock at -5226,5925.
- (-3492, 6435), (-3467, 6482), (-4817, 6186), (401, 5784), each 15 to 50 m: in the game smooth flat grey or nearly white ovals and strips with hard edges lie on the lawn, in the wood and on the hill; in the photo rough broken rock, brushwood or a brown clearing. New.
- (1380, 5735) 80 x 170 m, (3460, 5745) 200 x 250 m: in the game a large smeared grey-brown field with a blurred edge like stairs lies over lawn and river bank, and paths run through it. There is no photo here, but it looks like a stain and not like a yard. New.

## T02, T46: trees, parks, playgrounds, cemeteries, allotments (26)
- **(-3510, 5200)** 160 x 300 m: in the game the wood is thin: single round crowns 10 to 20 m apart on a smooth green floor; in the photo closed pine wood, crown to crown.
- **(-3440, 5470)** 240 x 190 m: in the game the north two thirds of the wood are single trees far apart on a smooth dark floor, only the strip at the terraces is dense; in the photo dense pine wood throughout.
- **(950, 5438)** 115 x 95 m: in the game a bare lawn with two red sheds; on OpenStreetMap an area of allotment gardens on both sides of a path.
- **(1085, 5790)** 300 x 350 m: in the game the cemetery Fassbergs kyrkogard is a bare lawn with a few loose pieces of path and not one grave; on OpenStreetMap a cemetery with about 15 footpaths, among them four long curved ones between (1060,5850) and (1200,5800).
- **(-2720, 6110)** 130 x 280 m: in the game dense wood only along the houses in the west, the middle and east are single trees 10 to 25 m apart on a smooth dark floor; in the photo dense pine wood with patches of rock.
- **(4830, 6470)** 130 x 160 m: in the game the southern part of the cemetery Kikas kyrkogard is an empty lawn, path stubs end in it and not one grave is drawn; on OpenStreetMap a full net of about ten footpaths.
- **(2467, 6663)** 126 x 100 m: in the game a bare lawn; on OpenStreetMap the allotment gardens Gardesplans odlingsomrade.
- (690, 4200) 60 x 90 m: in the game lawn behind the houses; in the photo dense wood right up to them.
- (1285, 4395) 10 to 20 m wide, over 120 m: in the game lawn on both sides of the main road; in the photo belts of wood on both sides, on to about (1330,4500).
- (1655, 4560) 50 x 90 m: in the game lawn in the middle of the villa block; in the photo a wooded rocky knoll, and hedges and trees in the gardens.
- (1690, 4310) 12 x 260 m: in the game wood without a gap; in the photo a cleared strip runs from (1625,4400) to (1770,4215).
- (2937, 4268) 35 x 65 m: in the game a bright lawn with about 10 small trees; in the photo a garden wooded crown to crown.
- (3160, 4310) 45 x 120 m: in the game lawn with a loose row of single trees between railway and industry; in the photo a closed belt of wood.
- (3900, 4200) 100 x 80 m: in the game a loose mixed wood with bright lawn between the trees; in the photo a dense dark wood of pine and spruce.
- (-3705, 5300) whole wood, 300 x 300 m: in the game single trees stand far apart on a plain dark green floor; in the photo a closed pine wood with rock in it.
- (-4866, 5415) 130 m: in the game one row of small single trees beside the main road; in the photo a dense double belt of trees with a cycle path in it.
- (-1952, 5850) 30 x 250 m: in the game lawn with a few trees and a dark band with a dead straight east edge between path and motorway; in the photo a thicket the whole way, reeds beside it.
- (-190, 5700) 30 x 120 m: in the game about 12 trees in the valley; in the photo a closed strip of wood.
- (400, 5965) 120 x 25 m: in the game a straw-coloured meadow behind the houses; in the photo a wooded slope with rock.
- (-4000, 6080) about 70 x 60 m: in the game small single bushes on the lawn; in the photo groups of large trees, and boulders and a small terrace with a white parasol at -3969,6098.
- (-377, 6365) 20 x 90 m: in the game lawn beside the road; in the photo a belt of bushes and trees with a path along it.
- (-35, 6100) 85 x 110 m: in the game a straw-coloured meadow with about 15 trees; the same at (-30,6200); in the photo dense scrub and young wood with bare rock.
- (230, 6290) about 120 m: in the game no trees along the street; in the photo rows of street trees.
- (280, 6165) 130 m, two rows: in the game no trees along the path by the school; in the photo an avenue in two rows at x about 276.
- (385, 6130) about 120 m: in the game no trees along the main street; in the photo rows of street trees.
- (-1688, 6589) 70 x 65 m: in the game the northern part of the churchyard is a pink field with thin stones and nothing between them; in the photo it is full of framed plots and hedges. The same at (3123, -3600), which has low hedges only. New.

## T08: river, shores, boats, ponds (15)
- **(-226, 4574)** 70 x 170 m: in the game a dry yellow field; in the photo a reed tarn with open water round the reed beds.
- **(1450, 4218)** 150 x 130 m: in the game the tarn is all open dark water; in the photo it is reed and bog; open water only about 25 x 10 m near (1530,4303).
- **(3030, 5830)** 15 x 620 m: in the game the river Molndalsan ends bluntly at (2995,5545) and begins again at (3107,6130), with lawn between; on OpenStreetMap it runs on, 6 m wide, along the motorway through (3040,5760) and (3070,5950).
- **(3480, 5810)** 6 x 330 m: in the game the river through the Forsaker works is missing, the ground is unbroken asphalt and lawn; on OpenStreetMap it runs open from (3710,5600) past (3570,5760) and (3480,5850) to (3440,5930).
- **(3800, 5570)** 5 x 400 m: in the game the river between the old mills of Kvarnbyn is missing, there is lawn between the houses; on OpenStreetMap it runs open from (3960,5565) past (3850,5525) to (3680,5650), with four bridges.
- **(4120, 5665)** 6 x 260 m: in the game the river stops bluntly at (4035,5600) and lawn follows; on OpenStreetMap it runs on along the car park to (4230,5735), with bridges at (4056,5638) and (4197,5718).
- **(4350, 5755)** 6 x 300 m: in the game no river between the railway and the main road; on OpenStreetMap it runs from (4230,5725) under a street bridge at (4263,5742) on to the lake at (4490,5750).
- **(3340, 6150)** 8 x 300 m: in the game the winding river through the wood is missing, down to a loose stump of water at (3260,6265); on OpenStreetMap it winds from (3370,6050) past (3345,6100) and (3412,6170) to that stump.
- (-3039, 5262) 27 m across: in the game the round basin is half black water, half lawn, parted by a dead straight line; in the photo it is dry, a grey paved circle with benches round it.
- (870, 5370) 500 m long: in the game no stream along the north side of the street; on OpenStreetMap a stream runs from the wood at (600,5395) past (720,5385), (855,5356) and (980,5380) to (1060,5403).
- (293, 6590) 2 to 3 m wide, over 120 m: in the game bright even lawn; in the photo a winding water ditch along the halls, and a straw-coloured reed field east of it.
- (300, 6400) 12 x 120 m: in the game lawn; in the photo a stream or ditch with a belt of bushes.
- (1220, 6470) 220 m long: in the game a plain lawn between the works and the main road; on OpenStreetMap a winding stream from (1227,6370) to (1213,6591).
- (3115, 6590) 5 x 130 m: in the game the river ends bluntly in the wood at (3107,6505); on OpenStreetMap it runs on to the south past (3118,6545).
- (-2318, 6742) 75 x 20 m: in the game a black pond, cut off straight at the edge of the map; in the photo a dry basin of gravel with a wall.

## T10: trams and railway (5)
- **(-3301, 6044)** 40 m across: in the game dark paths lie on the pale square, among them a zigzag of ramps drawn flat 30 m long over the place of the opening, and a flat roof over the track end; in the photo a big oval opening with the tram stop lying open below it.
- **(-3725, 6655)** 170 x 90 m: in the game the road round the deck is there, but west of it the street meets the tram track on the level at about (-3790,6655); in the photo the tram goes over the road on a bridge.
- (-6252, 4428) 45 x 45 m: in the game the small roundabout is an angular ring with lane lines crossing inside it, the island is bare and the tram tracks are broken off by the road; in the photo a round island with the double track running straight through.
- (2940, 4700) 60 x 40 m: in the game two railway tracks begin from nothing in the lawn at (2930,4693); in the photo they run in a deep cutting under the ramp, with brushwood round the spiral road.
- (-3840, 6729) 25 m short: in the game the double tram track stops dead in a lawn 25 m before the edge of the map; in the photo it runs on south-west beside the street.

## T45, T16: streets (64)
- **(-4607, 4439)** 75 m: in the game the ramp crosses both carriageways of the motorway at the same level, as a brown band over the lanes; in the photo it is a bridge high over the motorway, with railings.
- **(-1935, 5298)** 60 x 60 m: in the game a wide brown field of asphalt fills the space between the arms of the roundabout, and the footpath runs straight across the lanes; in the photo the arms are bridges with walls, and the path and a street go through under them.
- **(-1845, 5364)** ring 95 m across: in the game the roundabout and the motorway lie on one level, the motorway lanes run right through the ring and its lines break there; in the photo the ring passes over the motorway on bridges, on this side and at -1860,5266.
- **(3530, 5315)** 90 x 12 m: in the game the street crosses the railway on the flat, the rails lie on the asphalt; on OpenStreetMap it is a bridge 70 m long over the railway and the street below.
- **(-4380, 5800)** two paths, 130 m and 60 m: in the game the avenue between the school and the houses is lawn; in the photo a broad path with a row of trees from -4425,5745 to -4335,5870, crossed by a path along the south side of the house.
- **(-4120, 5475)** 130 m: in the game the western street from the roundabout is missing, only open brown ground between the car yards; in the photo a street with lines, a cycle path and kerbs from -4075,5445 to -4150,5500.
- **(-4035, 5426)** 100 x 110 m: in the game the roundabout is a polygon in an open brown plain, with no islands, zebra crossings or cycle paths, and the ground changes to lawn in a straight cut at x -4000; in the photo a round one with a stone rim, islands and zebra crossings in all four arms.
- **(-1375, 5512)** 300 m long: in the game the street between the halls cannot be seen: streets, yards and car parks are one unbroken brown field without kerbs or lines; in the photo a street of even width with entrances, fences and rows of parked cars; the same with the side street at -1318,5600 and most streets of this industrial area.
- **(-3715, 6130)** 170 m across: in the game the roundabout under the motorway is a ten-sided polygon of thin lanes, and the slip roads that join it are bare brown strips which end at its kerb without a mouth; in the photo a smooth wide ring with lined slip roads and islands.
- **(-3352, 6350)** 115 m long: in the game a thin path lies flat across all lanes of the motorway and the road beside it; in the photo a long footbridge from -3330,6290 over both roads to the slab blocks at -3375,6405.
- **(-1985, 6455)** 130 m long: in the game the street runs to the motorway and across it on the level, with no bridge; in the photo a four-lane bridge from -2045,6440 to -1940,6470.
- **(-1935, 6505)** 120 x 90 m: in the game a shapeless field of brown asphalt with ragged islands of grass and thin paths across it; in the photo a crossing with lights, a car park with fir trees and a bus terminal with shelters and turning loop.
- **(-1025, 6500)** 330 m long: in the game the street through the shop area cannot be told from the car parks and yards round it, all one brown field; in the photo a black, newly laid street with kerbs that winds from -1070,6395 past -1025,6500 to -1010,6680.
- **(-640, 6350)** 100 m: in the game the link road from (-680,6362) to (-585,6330) is missing: loose asphalt patches, and a road that ends in grass at (-603,6338); in the photo a continuous road with kerbs.
- **(-425, 6412)** 60 x 60 m: in the game a thin access road runs over two separate carriageways, a slip road is cut off square at (-416,6399) and a scrap of asphalt lies at (-440,6400); in the photo a wide junction with signals, turning lanes, islands and crossings.
- **(-65, 6365)** about 45 m: in the game the cycle path ends at the road from the west and is missing on its east side; in the photo the road crosses the path on a bridge, and the path goes on east to a junction at about (-22,6372).
- **(-2737, 6675)** 75 m long: in the game the path stops at the motorway on both sides; in the photo a footbridge carries it over the road cut into the rock.
- **(-2610, 6738)** two carriageways: in the game both carriageways of the motorway are cut off square in the lawn at -2632,6745 and -2596,6743, each at another place, 10 to 15 m before the edge of the map; in the photo the motorway runs on east.
- **(-2230, 6740)** 6 roads: in the game the motorway link and its slip roads end square in the lawn at z about 6740, just before the edge of the map; in the photo they run on into the big interchange.
- **(3245, 6685)** 200 x 130 m: in the game all roads of the big interchange lie flat in the grass and run through each other in plain crossings; on OpenStreetMap a wide bridge at (3226,6675) and a long flyover from (3290,6625) to (3180,6745) carry them over one another.
- (5470, 4187) 25 x 6 m: in the game a gap of lawn in the street between (5460,4180) and (5480,4195); in the photo it runs through.
- (-6455, 4500) 230 m: in the game the cycle path by the shore ends in stumps at -6483,4397 and -6450,4397; in the photo it goes on to about -6430,4615.
- (-6330, 4277) 75 m and 55 m: in the game two streets between the villas are only faint stains in the lawn; in the photo asphalt streets with walls run from -6366,4283 to -6292,4277 and north from -6322,4275.
- (-6018, 4605) 70 m: in the game the narrow street between the villas is missing, only lawn; in the photo it runs from -6040,4622 to -5994,4588.
- (-4547, 4790) 800 m: in the game the motorway has two lanes each way; in the photo three lanes each way for most of it, with hard shoulders.
- (5690, 4540) 60 x 6 m: in the game the shore road stops at (5672,4537) and starts again at (5725,4530), with a faint smear between; in the photo the gravel road runs on along the shore.
- (-5639, 5293) underpass, 60 m: in the game the cycle path is flat paved stubs up to both sides of the road; in the photo it lies in a cutting and passes under the road.
- (-5612, 5241) about 200 m: in the game the main road has two lanes and no refuge; in the photo four lanes at the crossing, turning arrows, a paved strip in the middle and a zebra crossing.
- (-4710, 5150) across the street: in the game the street changes in one straight cut: grey asphalt with pavements to the west, brown with white edge lines and no pavements to the east; in the photo it is the same street.
- (-4705, 5138) underpass: in the game the path runs up to the pavement on the north side and starts again south of the street on the same level; in the photo a tunnel with walls takes it under the street.
- (-4602, 5252) 70 m across: in the game the roundabout is a polygon of short straight pieces, and edge and lane lines of the streets cut across the ring; in the photo a smooth round ring with give-way lines.
- (-4521, 4975) two ramps, 120 m each: in the game the two motorway ramps are plain brown bands without edge lines or lane lines and do not merge into the motorway; in the photo they are asphalt lanes with lines that merge.
- (-4430, 5262) 150 m: in the game the street in the bend is a brown band without edges, kerb or crossing; in the photo an asphalt street with a zebra crossing and a path beside it.
- (-4345, 5230) 150 m: in the game the motorway ramp is a brown band with a ragged edge that never reaches the roundabout properly; in the photo an asphalt lane with edge lines.
- (-2495, 4862) 12 m wide: in the game the street changes in a straight line at z 4862: grey asphalt with pavements north of it, a bare brown strip south of it; in the photo one street with the same surface.
- (-2283, 5110) 22 x 90 m: in the game asphalt from wall to wall between the housing blocks; in the photo a street 9 m wide with strips of lawn and rows of trees on both sides.
- (-1336, 4963) 14 m wide: in the game a grey street with pavements stops at about z 4955 and goes on as a 4 m path; in the photo one gravel road of the same width without pavements.
- (645, 5374) 90 m of path: in the game the path from the east still stops in the wood at about (640,5374), 10 m from the other one; on OpenStreetMap they are joined.
- (3000, 5108) 300 x 1 m: in the game kerbs, pavements and the walls of the motorway stop along an exact east-west line at z 5108: (2852,5108), (2955,5110), (2968,5110), (3018,5110); beyond it the roads are plain strips.
- (3409, 5135) 40 x 45 m: in the game only a thin access path bends over the lawn and ends at the wall of the southern house; on OpenStreetMap a car park 22 x 32 m with an access road on two sides.
- (5905, 5340) 40 x 90 m: in the game the street ends in the wood at (5890,5381); on OpenStreetMap it runs on to the north past (5910,5340).
- (6080, 5340) 170 x 80 m: in the game the street ends in a slanted tip in the wood at (6168,5380), beyond it only a brown smear across the meadow; on OpenStreetMap it runs on to the north-west, 6 m wide.
- (-6150, 5768) about 130 m: in the game the street between the villas is missing, only a faint stain in the lawn; in the photo an asphalt street runs from -6186,5748 via -6160,5785 to -6110,5757.
- (-5625, 5838) underpass: in the game the cycle path stops in the grass 10 m from the road; in the photo it goes down between walls and under the road.
- (-1150, 5563) 70 x 60 m: in the game a shapeless brown field with islands of grass, containers and houses standing in it; in the photo a junction of three streets with walls, fences and a rock face at its south side.
- (-730, 5705) 90 m: in the game a paved path 4 m wide starts in the grass at (-732,5662) and runs south through the wood; in the photo only wood, no path.
- (50, 5795) 100 m: in the game a paved path about 5 m wide runs from (90,5765) south-west through the wood to (22,5842); in the photo only wood there.
- (3320, 5810) 130 x 130 m: in the game the park round the villa has no paths and no drive; on OpenStreetMap a drive round the house, a loop of paths 110 m long and paths to the west.
- (4003, 5550) 110 x 12 m: in the game the street crosses the railway, the river and another street at ground level, without edge or shadow; on OpenStreetMap a bridge about 120 m long with a cycle path beside it.
- (4527, 5480) 20 x 130 m: in the game the paths are there, but the beach of about 8 x 24 m at (4541,5517) is missing; on OpenStreetMap it is there.
- (5990, 5610) 150 x 80 m: in the game two farm tracks end in the lawn at (5939,5612) and (5956,5643); on OpenStreetMap both run on to the north-east along the railway, and a path runs along its south side.
- (-5922, 6400) 230 m: in the game the cycle path along the main road is missing, only grass; in the photo it runs behind the row of trees from z 6300 to 6530.
- (-5830, 6096) underpass: in the game the path ends against the road on both sides; in the photo it passes under the road between walls.
- (-4326, 6462) 30 x 60 m: in the game the four-lane road crosses the footway on the level, on one big brown patch; in the photo a road bridge with the path passing below it.
- (-4155, 6318) 35 m across: in the game a shapeless brown patch 50 x 60 m; in the photo a small roundabout of setts with splitter islands, right beside the big one.
- (-3430, 6101) 200 x 12 m: in the game a strip of white slabs between the tall blocks and the bus terminal; in the photo an asphalt street with buses and cars.
- (-885, 6457) 60 x 25 m: in the game two carriageways run into one two-lane road, with their edge lines crossing in an X; in the photo one road of about four lanes, about 18 m wide, runs straight on.
- (960, 6282) 115 m long: in the game the path from the road ends in the field at (998,6283); on OpenStreetMap it goes on across the field and through the wood to the track at (881,6234).
- (1839, 6087) 5 x 20 m: in the game the sand-coloured drive of a garage runs across the side street and stops at the edge of the main road; on OpenStreetMap the street bends through there and joins the main road.
- (1881, 6324) 4 m wide, about 850 m round: in the game one track and a lawn inside it; on OpenStreetMap a second, narrower riding track runs all the way round inside the racecourse, about 40 m from the outer one.
- (1175, 6603) 130 x 6 m: in the game the works street west of the roundabout is lost in one unbroken field of brown asphalt; on OpenStreetMap a street 6 m wide from the roundabout at (1221,6605) westwards with a path along it.
- (-4539, 4220) 28 x 12 m: in the game the top of the tunnel front is a flat, nearly white slab, straight on the road side and jagged on the wood side; in the photo a narrow concrete edge with dark cut rock behind it. New.
- (-3510, 5200) 150 x 170 m: in the game many pale paths with sharp corners run through the pine wood, some end in nothing or make small loops; in the photo none of them can be seen (trees may hide some). New.
- (2956, 5110) 35 m wide: in the game the broad motorway, one grey field with a dark middle line, stops along a straight line at z 5110, and two narrow brown carriageways with lawn between go on. No photo here. New.

## T55: its houses and yards, more than fit in docs/found (1)
- (3108, 4520) 20 x 30 m: in the game lawn; in the photo scrub and a bare rock face beside the house on the hill at (3146, 4535), which stands now. Team A's: rock and scrub.

## T69: its houses and yards, more than fit in docs/found (1)
- **(-6470, 4860)** 8 or more jetties, 60 to 120 m: in the game the marina has no jetties, no pier and no mooring posts; in the photo there are at least 8 long jetties and an L-shaped pier at about -6405,4825. Team A's: jetties and piers stand in its water.
