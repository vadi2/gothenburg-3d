# Gamlestaden, Marieholm and Bagaregården from above: three steel bridges, flat tracks, orange roofs
T29, 30 December. x 1980 to 3420, z -2560 to -1120, set beside the city's aerial photos of 2025 and 2021 ([city's open data](https://opengeodata.goteborg.se), CC0). Standard only, 12:00, on 99c7b2642.
**Most houses, sheds, yards and car parks lie where they should, and most roofs have the right colour.** All sizes are read off the aerial photos (o), good to about 1 m on the ground and 3 m on what stands high, which leans. Colours are those of hazy pictures from the air: take them as the relation between two surfaces.
What T77 found here in [the east](from-above/west-east.md) and [the middle](from-above/middle.md) is only named where a size is added: also there are the sawtooth hall (2290,-1950), the quay square by the river houses, the offices' glass court, the halls of the ball-bearing works, the switchgear.

## Three steel bridges over Säveån (2080,-2100; row 287)
Built by #2786 (`src/bridges/marieholm-steel.js`), looked at on 799b759cc beside the aerial photo of 2025: right. What follows about the game is from before.
Game: 2045,-2075 from 4 m up facing yaw 60; 2060,-2110 from 149 m up, straight down.
- *Game*: two concrete decks with a track each, on round pillars that stand in the river, and a slightly arched road deck; dark green railings on all three. Nothing stands above any of them. T77 has them in three lines of [the middle](from-above/middle.md), (2060,-2080), (2090,-2095) and (2095,-2160); here are the sizes. Whoever builds them deletes those lines too.
- **Real: the two railway bridges are long steel boxes of open bars, the road bridge hangs from a pair of white arches.** They are the largest things by this river and stand side by side.

| Bridge | Ends of the upper frame, x,z | Size | Look |
|---|---|---|---|
| Railway, eastern | (2068,-2144) to (2103,-2082) | Upper frame about 71 m long and 9 m wide between the middles of its bars; the lower one reaches a slanting bar further at either end, about 80 m in all (a) | **Pale blue-green**, `#8fb9ae`. Fourteen fields of about 5 m: an upright and one slanting bar in each side, across the top a bar at every field and thin crosses between |
| Railway, western | (2061,-2130) to (2096,-2068) | The same | The same in **cream white**, `#d9d8cc` |
| Road (Rotfruktsgatan) | Western arch (2044,-2097) to (2081,-2035); eastern (2052,-2101) to (2089,-2040) | About 72 m long; the arches about 8 m apart | **Two white steel arches**, one at either side of the lanes, joined above by a zigzag of thin bars but for the first metres at both ends; the path for walking and cycling runs outside the western arch |

- One track runs through each box, above the lower bars; trains pass inside it. No pillar shows beside the decks in either year; bridges of this kind need none in the river (a).
- T77 calls the green one a lifting bridge. Nothing in the aerial photos shows that: it has the same fourteen equal fields as the white one, and no towers.
- The height of the boxes cannot be read off from above: 8 to 9 m over the rails would be usual for a line with wires (a). The long shadows fit that.
- The fourth bridge, just east of them, a low flat one with pale railings (2106,-2130), is right.
- No street photo of them found, in two searches.

## Tracks in concrete trenches at the engine sheds (3190,-2030 and three more; row 288)
Fixed by #2786: on 799b759cc the tracks at (3190,-2030) and (3646,-2132) run flat, and no track in this yard is marked as a tunnel any more.
Game: 3205,-2020 from 9 m up facing yaw 280; 3560,-2085 and 3645,-2130 from 149 m up, straight down.
- *Game*: before the sheds of the railway yard the tracks sink **between white concrete walls into a trench**, several metres deep, and run into a dark hole under the shed. East of the round engine shed there are two, about 60 to 70 m long; at the large halls (3560,-2085) at both ends; at the brick shed (3646,-2132) two more, and one long one south of it.
- **Real: all of it is flat.** The tracks run at the height of the yard straight in through the sheds' doors. Between them lie strips of pale concrete, 1.5 to 2 m wide and up to 100 m long, for walking beside the trains, and reddish grey gravel.
- **Why**: in `roads.json` eight pieces of track in this yard have `tu: 1, lv: -1`, because on the map a track inside a house is a tunnel. They are: (3120,-2027) to (3172,-2035); (3121,-2019) to (3145,-2017); (3287,-2074) to (3327,-2085); (3285,-2081) to (3326,-2091); (3515,-2073) to (3602,-2099); (3517,-2066) to (3604,-2091); (3627,-2124) to (3669,-2136); (3625,-2131) to (3667,-2143). None of them goes underground. At (3305,-2085) no trench is seen. A ninth, (2111,-1893) to (2116,-1748), was not looked at.

## Bagaregården's roofs: orange, not dark red (2345,-1197; row 289)
Game: 2350,-1120 from 60 m up facing yaw 10; 2330,-1330 from 149 m up, straight down.
[bagaregarden.md](bagaregarden.md) says that no colour photo was at hand. For the roofs there is one now, of two years.
- *Game*: the houses between Ånäsvägen, Kungälvsgatan, Härlandavägen and Landerigatan have **dark red to wine red tiles**; the houses across the street, west of Ånäsvägen and north of the sports ground, orange ones.
- **Real: the same orange tiles on both sides**, some stretches older and brown-grey, chiefly on slopes to the yard.

| Roof, its sunlit part | Game | Real, 2025 |
|---|---|---|
| Vättlefjäll (2345,-1197) | `#602b20` | `#d2a48b` |
| Hunneberg, Gerumsberget, Mösseberg (2761,-1168; 2705,-1237; 2664,-1285) | `#5c291e` to `#864230` | `#cca38e` to `#d6a38d` |
| Kungälvsgatan (2394,-1351; 2408,-1310) | `#8f4734`, `#8a4730` | `#bd9c8d`, `#dcac8d` |
| To compare, right in the game: (2406,-1664), (2385,-1597) | `#b06e49`, `#bd7e51` | `#dda68c`, `#e4b498` |

So: the tint of the last line in the table. In `src/buildings/districts/bagaregarden.js` it is `RED` and `WORN`.
- Also the bent house at (3213,-1516), on Strömmensberg: wine red, `#782f25`, in the game (`sbWhiteGrey` in `strommensberg.js`, with that file's own `RED`). Real: orange, `#d59783`, the northern wing **covered with solar panels on both slopes** but for its northern end, the southern wing redder. [strommensberg.md](strommensberg.md) has the panels and dormers already.
- On Vättlefjäll, two cross gables on the eastern wing (2385,-1194 and 2385,-1184), about 10 m apart, and rows of small red dormers and hatches; the game has bare slopes there. The curved gable in that yard, which [bagaregarden.md](bagaregarden.md) lists as missing, belongs to the same piece of work.

## The motorway below Strömmensberg has five lanes each way (3000,-1908; row 290)
Game: 2800,-1885 from 2.5 m up facing yaw 70; 3000,-1908 from 93 m up, straight down.
- *Game*: two lanes each way, and between them a hatched field about 8 m wide with a guard rail in it. South of the road a strip of lawn with shrubs, a path, lawn again up to the gardens.
- **Real**: one field of asphalt, about 37 m from edge to edge, **five lanes in either direction**, 3.3 to 3.7 m each, the one by the barrier in the south wider with its margin; between them only a **thin barrier**. No hatched field. The southernmost lane has a slanting arrow at x 2960 and seems to end further on (a). Large white words stand on the three southern lanes nearest the barrier at x 2950, and on four northern ones at x 3035.
- **South of it no lawn**: a tall fence of glass or dark panels against the noise (a) stands right at the edge, then the path, about 5 m wide and in its shadow, then a pale wall to the gardens, from about x 2780 to 3120. A stair or ramp comes down to the path at (3000,-1893).
- Lanes at (2700,-1865), where the roads part, and the junction by Gamlestads torg are about right close by; from high up the game leaves out all lines.

## Pale slabs in the works' yards (2860,-2000; row 291)
Game: 2850,-1975 from 4 m up facing yaw 60; 2850,-1990 from 149 m up, straight down; 2060,-2510 from 4 m up facing yaw 130.
- *Game*: large fields of pale slabs with sharp corners, 10 to 25 m, lie like dropped sheets across the asphalt of the yards: here, at the old works at Marieholm (2118,-2483), round the hall (2075,-2265), by the river (3000,-2370), at the wholesale halls (2000,-1790).
- **Real: one floor without fields**: grey asphalt or gravel, pinkish at Marieholm. No slabs seen in any of these yards.
- The yard at (2860,-2000), about 95 x 55 m, is **a store for railway material**: dark grey gravel `#8b8a90`, and along all its edges and in two rows in the middle bundles of rusty rails and bars, 8 to 15 m long, green and brown parts between them, a few white huts and containers in the south; round it brush and young birches in the north. *Game*: right since #2767, with bundles, huts and one even grey floor (642cecac1).

## Smaller ones (row 292)

| Place | Real | Game |
|---|---|---|
| Three brick houses of the old works, Marieholm (2079,-2543; 2087,-2511; 2123,-2518) | **Pale grey sheet**, nearly white in the sun, `#bbc8c9` (2021 as well) | Dark slate grey sheet |
| House built between 2021 and 2025, right beside them (2119,-2489) | One low house, about 33 x 19 m, flat hipped roof in **reddish brown**, `#b08d7f`, with a lower dark part let into its south-western side | Is missing: asphalt, slabs, three trees |
| Three-cornered hall (2075,-2265) | Two parts: the high white one in the north and east, with small jags along its south-eastern wall, and **a lower grey one in the south-west**, about 40 x 40 m, `#a3a1a6`, with pipes and cooling units along the joint | One cream lid over all of it. T77 has it in [the middle](from-above/middle.md) at (2075,-2215) |
| Long wholesale hall (2102,-1826), about 35 x 160 m | A blue-green ridged roof about 19 m wide in the west, hipped at its ends; a dark grey flat roof beside it in the east, about 14 m wide, and at both ends | One blue-green lid over all of it |

**Right already, keep**: the turntable with its round shed, the roofs of the two wholesale halls west of the long one, the villas' roofs one by one, the rows of roof lights on the works by the river, the green roofs along Härlandavägen and the seven small houses opposite, the car parks.
