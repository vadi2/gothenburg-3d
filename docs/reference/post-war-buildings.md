# Buildings after 1940: heights, walls and roofs

The big modern houses in the centre, Majorna and Lundby, read off photos in the city museum's three books [centrum], [majorna] and [lundby]
(see [photos.md](photos.md)). **The number of floors is written in the books' text** unless marked "counted" (by me, on the photo).
Hex values are photo pixels: "sun" or "shade" says in which light. For the suburbs in the east see [suburbs.md](suburbs.md).

## The largest fault: no house without a known height is taller than six floors
In `public/data/buildings.json`, 19,581 of 23,660 houses have a **guessed** height (`g: 1`). The guess (`guess_height` in
`pipeline/build_city.py`) gives six floors at most, so nothing guessed is over **20.6 m**. Every tall
house that the map data has no height for is cut down. (I have not checked the guess for low houses.) The city's skyline loses its best-known slabs, and a tall house also gets the wrong wall
style, because five floors of "public building" look like a palace of 1900.

Real height in metres is **assumed** below: 3 m a floor for homes, 3.6 m for offices and hospitals, plus 1 m for the roof edge. The floor counts are not assumed.

| House | Centre x,z in the data | Now, m | Floors in reality | Height to use, m |
|---|---|---|---|---|
| **Sahlgrenska, the tall part** of the central block | -329,2800 (one outline of 19,500 m² for everything) | 19.2 | **18** | about 65, on a slab of its own; the rest of the outline 3 to 6 floors |
| **Police headquarters**, Skånegatan 5 | 922,142 | 16.6 | **9** in the main house | **26, measured**; the 33 given here before was assumed and is too high. The outline holds several buildings: [police-headquarters.md](police-headquarters.md) |
| **Vegahemmet**, tower at Jungmansgatan | -1186,1855 | 16.6 | **11** | about 34 |
| Vegahemmet, low part at Vegagatan | -1151,1863 | 13.9 | 4 | 13, fits |
| **School of business**, marble tower | -298,1093 | 28.4 | **8** counted | 28.4, see [handelshogskolan.md](handelshogskolan.md) |
| **Majviken 1–2**, Karl Johansgatan | -2769,1330; -2822,1376 | | **7** over a ground floor of granite | 24, measured; see [majberget.md](majberget.md) |
| **Majviken 3**, slab along the same street | -2694,1290 | | **9** on slanting pillars | 24, measured |
| **Hästkvarnen**, Ekelundsgatan west side (built: `hastkvarnen.js`) | -372,315 (one outline for three houses) | 16.6 | **10, 7 and 6**; six at Kungsgatan | about 37, 25, 22 |
| **Folksam house**, Södra vägen/Storgatan | 451,592 | 16.6 | **8** counted | 23.5 (base map) |
| Rosenlund office, Rosenlundsgatan | -602,610 | 16.8 | arcade + **4** + set-back attic, counted | about 22 |
| Yellow slabs above Hjalmar Brantingsgatan, Övre Hallegatan | -1750,-1257 | 16.3 | **4 to 7**, stepping | 13 to 22 |
| Medical library, Per Dubbsgatan | -317,2588 | 10.0 | **5** towards the street, 2 towards the campus | 17 over the rock |
| Covered walkway from the library to the hospital, over Per Dubbsgatan | -337,2620 | 10.5, a house on the street | one, high above the trams: the city's [plan description](https://www5.goteborg.se/prod/fastighetskontoret/etjanst/planobygg.nsf/vyFiler/%C3%84ngg%C3%A5rden%20-%20V%C3%A5rd%20och%20forskning%20vid%20Per%20Dubbsgatan-Plan%20ut%C3%B6kat%20f%C3%B6rfarande%20-%20samr%C3%A5d-Planbeskrivning/$File/02.%20Planbeskrivning.pdf) (consultation, October 2018) shows it in an air photo and confirms it as an existing connecting passage | roof 15.6 above the street (the city's base map: its edge lies 56.2 m above the sea, 54.2 in the game), underside 12.5 (**guess**); modelled in `landmarks/per-dubbsgatan-walkway.js` |

Right already, because the height is in the map: Hotel Panorama (44.4), the oval at Norra Liden (32.0), Otterhall (66), Vågmästareplatsen's point blocks (35),
Wieselgrensplatsen's slabs (24), Dalheimers hus (22.7), Masthuggsterrassen (22.7).

A cheap way in (assumed): a `floors` value in the list `SEEN` in `src/buildings/colours.js`, which already sets single houses by a point inside them (there y is
north, so -z), or the same kind of list in the pipeline. Where one outline holds several houses, the tall part needs an outline of its own.

## The same places, photo against game
**Better since #600 (23 December), looked at in Standard on c6afe4f:** police, Broströms, Rosenlund, Majviken, Vegahemmet, Chapmans torg, Ny Tid and Sahlgrenska's slab now have about the right material and number of floors. The right-hand column below describes the time before.
Left: Rosenlund's arcade and dark set-back attic; the orange plaster house at Vegahemmet's foot; the wall of granite slabs along Majviken; the canopy over Chapmans torg's shops.

Compared at 14:00 from the positions given: Standard on `main` 86168a0, the first eight and Opalen in Cinematic too (on 1519fc4), with the same faults. Majviken,
Vegahemmet, the police and the school of business checked again on 1a51b93, after #483 gave the eastern suburbs their own look: unchanged.

| Place, camera | Real | Game |
|---|---|---|
| **Police headquarters** 1000,208 facing west | See [police-headquarters.md](police-headquarters.md), which corrects what stood here: the windows are not all alike, but wide and narrow ones mixed, and the porch has eleven slots | White-grey plaster, five floors, stone ground floor with arches, wide gaps between single windows |
| **Scandinavium** 1132,850 facing east | **Grey** upright corrugated sheet `#64676b` to `#82858a` between **white** concrete posts `#919398` that run from ground to roof, white swept rim, high at one side and low at the other. A low white entrance wing with a curved glass roof in front | Fixed (#582): grey upright sheet, pale posts, the swept rim, the white entrance house with its glass roof |
| **Rosenlund** -602,698 facing north | **White Carrara marble** grid `#acaeaa` to `#d5d6d2`, deep square windows, dark. Arcade at the foot. Dark set-back attic `#2b3541`, a dark glass stair where the house bends | Beige concrete, light windows flush with the wall, shop fronts with striped awnings |
| **NK** 94,133 facing southeast | Nearly **closed** wall of polished grey-red labradorite `#64605e`, only a few tall narrow windows in pairs, glazed ground floor, a long pale green canopy, a glazed top floor with white awnings | Glass bands from side to side, one part in red brick, eight small shops |
| **SEB's house** in Nordstan, 34,-28 facing north-northeast | Five floors. **Rough cast-aluminium panels** in grey-brown `#5f6265`, projecting window boxes on the upper floors, paired dark pipes `#60605e` from ground to roof between them, sloping glazed attic. Sunlit gable `#cbccc9` | Fixed (#575): fourteen houses, this one with five floors, grey-brown metal and window boxes |
| **Broströms**, Östra Hamngatan 7–9, 25,-120 facing north | Six floors of **smooth white stone** `#a9aaa8` with small dark square windows without frames, black slate ground floor `#24241f`, a thin green roof edge, beige awnings at single windows | Cream plaster with cornices and old-town windows |
| **Kungsgatan/Ekelundsgatan** -322,428 facing northwest | Travertine-like slabs `#847d74` to `#9b948a`, square windows close together in long rows, set-back top floor | Better on e3070e1: beige stone, large square windows in rows. The shops below are still red, green and black boards side by side; the top floor is not set back |
| **School of business** -226,1053 facing southwest; the brick wing was pulled down in 2020, see [handelshogskolan.md](handelshogskolan.md) | Tower with a closed gable of pale marble `#aba29c` to `#cac3ba` and a grid front with **green glass** under each window; beside it a two-floor wing of brown-red brick `#544646` with white square windows | One five-floor block of ochre plaster on a grey stone ground floor |
| **Vegahemmet** -1203,1920 facing north | Tower clad in upright strips of **green copper** `#506560` to `#6c7e78`; below it an orange plaster house `#886952` with a copper roof; granite wall with a black iron fence | Red brick, six floors, white-framed windows, lawn without a fence |
| **Majviken** -2712,1338 facing west | **Dark red plaster** `#4e2923`, unbroken **white window bands**, copper turned down over the roof edge, a man-high wall of brown granite slabs `#59453d` along the footway | Ochre-brown brick, five floors, separate small windows, no wall |
| **Chapmans torg** -2790,1545 facing north | Eight floors, warm red-brown brick `#8c685c`, a stack of white balconies per stair and white upright window strips between, copper roof edge `#aec3bf`; shops under a thin canopy along the whole foot; square of grey setts with trees in a ring, benches, globe lamps | Cream and white plaster, red pitched roofs, a square of bare pale paving |
| **Opalen**, Burgårdsplatsen 1150,818 facing north-northwest | Brown brick `#5b3f38` with **blue panels** `#687176` between the windows, white balconies stacked, stepped copper top | A plain dark glass tower |

## Parts that come back in many houses
- **Copper roof edge.** Green sheet turned down 0.5 to 1 m over the wall, on many flat-roofed houses of the 1950s and 60s: police, Chapmans torg,
  Majviken, Vegahemmet, Opalen, Broströms. Cheap, and it dates a house at once.
- **Top floor set back** 2 to 3 m, often dark or glazed (Rosenlund, Kungsgatan, Sidenvävaren).
- **Window bands** or windows with only a pier between them. Never single windows with a frame and a wide wall between.
- **Ground floor darker than the rest**: black slate, brown granite or a recessed arcade on pillars. Shops fill it from pillar to pillar, all with one sign height.
- **Balconies in a stack**, one or two stacks per stair: white sheet, salmon `#a65f50` (Wieselgrensplatsen) or pale blue-grey `#a4aba5` (Masthuggsterrassen); some of them glazed in.
- **No cornices, no corner stones, no stone base with arches.** These three do most to make a house of 1965 look like one of 1890.

## More houses to set by hand
Position (a) = placed by street and corner, not by plot.

| House | Position | Walls | Roof, details |
|---|---|---|---|
| **Sahlgrenska**, tall part | in -329,2800 | Two faces: pale **yellow brick** `#b7a18e` sun with rows of small windows, and a slim **red** stair tower `#8e4f56` at the end; low houses around in dark red plaster `#794955` | Flat, a pale green copper box on top; the low roofs are green copper `#8ca2aa` too |
| **Medical library** | -317,2588 | Yellow brick `#9c8f7d`. Three rows of tiny square windows, one row of larger ones, then a band of windows under a projecting roof | **Hangs out over a rock face** `#736d68` on short concrete brackets, beside the street; ivy on the rock. 1957; five floors and about 45 m long, seen from the tram stop at -326,2638. The game (checked in Standard on c88141e) has pink plaster under a red pitched roof, straight on the ground |
| **Ny Tid's house**, Järntorget | -760,836 | Ground and two floors in **black slate and glass** `#342d32`, above them five floors of **white glass bands** `#c9cdd7` and dark windows, each floor stepped slightly back | Flat with a railing; 8 floors in the book, 22.7 m in the data. The game has white plaster with small windows and a red pitched roof |
| **Folksam house** | 451,592 | Shiny **violet-brown enamelled sheet** `#676c7c` (sky reflected) between bands of windows; shops under a thin green copper canopy | Flat, with a turning ring sign on a mast (leave the name out). Built by hand: `src/buildings/districts/violet-office.js` |
| **Sidenvävaren**, Kungsgatan/Ekelundsgatan | -294,408 (a) | Upright strips of beige stone `#9c9790`; between them wide windows with fields of **dark violet mosaic** `#3e333c` under each | Set-back attic with a green copper box. Built as a model: `src/features/landmarks/sidenvavaren.js` |
| Vågmästareplatsen, six point blocks, T-shaped | -1625,-1584 and around | Yellow-grey brick `#7d7362`, white windows, one glazed column of balconies up the inner corner | Low hipped roofs of dark sheet; car park, concrete footbridge and a flat glass-and-mosaic centre in front |
| Wieselgrensplatsen, slabs | -1871,-1619 | Cream plaster `#d5cebc`, eight floors, salmon balconies | Dark sign band under a copper roof edge; opposite, a centre house clad in dark copper with orange fields; between them grey block paving `#575758`, benches, a glass pyramid, a covered walk along the shops |
| Masthuggsterrassen | -1547,1137 and around | **Corrugated aluminium sheet**, brown-beige `#857560` with orange window frames at Klingners plats, elsewhere yellow and white, six floors, V-shaped | Yards with timber-edged beds, a playground, clipped bushes |
| Dalheimers hus, Slottsskogsgatan 12 | -2872,1967 | Gable of **ribbed raw concrete** `#84817e`; long side with dark green sheet and slanting grey sun shades over every row | Low wing with red-brown and white upright panels |
| Köpmansgatan 16–26 | -122,-16 | Pale yellow-brown brick `#9c8c7b`, piers about every 6 m with stepped bands between them, windows in groups of two to four, climbing plants on wires | Street of setts `#756b67` with one strip of pinkish slabs `#9c8e92`; the game has brick since, but still large square windows in a flat wall: [row 202](kopmansgatan-residenset.md) |
| Dockepiren, Eriksberg | -3044,839 | Two floors of red-brown brick `#5a443b` with a three-sided addition in brown copper `#463935`, glass veranda along the water | Stands on a pier faced with grey upright boards `#565750`; the game has a white five-floor block |

## The shore at Röda Sten
Seen [lundby], evening, from -3930,2035 facing north-northeast: **rough stones, tall yellow grass and red-brown gravel** down to the water, a low wooden fishing pier with
people on it. The game has a pale paved quay with old-town lanterns. The bridge above is right since #491: green truss, no green towers. Only its towers are paler than in the photo,
where they are dark brown-grey (evening light, so no colour to copy).
