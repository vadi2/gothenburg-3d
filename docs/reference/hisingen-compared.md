# Hisingen: places compared one by one

Lindholmen's dock, the painted hall, the theatre in the shipyard, the sauna in Frihamnen, the market hall at Kvillebäcken, World of Volvo (across the river, but the same round).
Set beside the game in Standard on ff10f30, 24 December 2026. **Seen** = in the photo, (a) = assumed or estimated. Photo names: [photos.md](photos.md).

## Lindholmen's dock, from -1430,90, 5 m up, facing yaw 313
Photo [lindholmen-dock], April 2025 (a), and [lindholmen-air]. Karlatornet, the hotel with its slanting end and the white houses to the right of it are right. Left:

| House | Real | In the game |
|---|---|---|
| Navet, **14829**, long side to the dock (69 m of zigzag) | **Four pointed bays of blue-green glass**, `#355972` to `#28475c`, all of one height (26.0 to 26.2 m in the base map; they step down in the photo only because of the perspective). They hang out over **two darker floors set back**; a car road and parked cars in front | Built by hand (T43): `src/features/landmarks/navet.js` |
| **14834**, south of it | Glass in a pale frame, green and brown planting on the roof (from the air) | Done: dark green glass, pale frame, planted roof |
| **Hotel 14825** | Right: glass on the narrow side; the long side in **silvery panels with small windows spread unevenly**, `#637f9e` in blue shade | Done (`src/features/landmarks/lindholmen-hotel.js`); the shore below it is left: [more](klippan-karl-johansgatan-hotel.md) |
| Between the two | A **low brown house with bands of windows**, four floors. From the air (2025): a car park behind level boards with a slit at every floor, a bay with white crosses on the south side, a planted roof that falls from 14.1 to 12.4 m | Built by hand (T43): `src/features/landmarks/lindholmen-car-park.js`; three of the four walls are guesses; the ways in are where the map's lanes and its cycleway end at the house |

- **A church of metal in the water.** In the dock near its western quay stands Kent Karlsson's "Tempel för tvivel och hopp" (1994): a small house with a pointed roof and, behind it, a **thin spire** you can see the sky through, all of expanded metal, grey-brown `#80786d`, 19 m high (goteborg.com, "Art along the river"). At -1529,1 (aerial photo of 2025). In the game: `src/features/dock-temple.js`.
- **The north end of the dock is a deck of pale planks**, `#f0c98a` in sun, two low steps down to the water, over the whole width, with people sitting. In the game: `src/bridges/plank-shore.js`.
- The east quay is concrete with a **row of timber benches**, no railing.

## The painted hall, house 19374, -1102,-269
Photos [lindholmen-painted] and [lindholmen-air]; game -985,-375 facing yaw 216. The map's outline has it as the boiler shop ([gotaverken-halls.md](gotaverken-halls.md)); that page's orange stepped gable is at the other end. In the game maroon sheet with three gables towards the water.
- **The north-east end (its right-hand 45 m or so of 72) and the north-west side are painted**, the long side as far as the air photo shows it, well over 100 m (a): upright fields one gate-panel wide, each with a half round at the foot or the top, in **turquoise, blue, violet, wine red, orange, yellow** and back again, white between them. Colours run into each other like ink in water.
- Three bands from the ground: about 6 m painted sheet, 2 m **grey unpainted sheet or old glass**, 1.5 m painted again under the edge (a).
- **One very low roof** from side to side, no gables to be seen from the ground, dark grey felt with **three long white strips of roof light**.
- To the left of the end wall a lower black part with two white gates, one with red rings, one with blue shapes.
- The ground in front: **grey gravel and broken asphalt**, puddles, concrete blocks. Tall narrow poplars behind.
- [lindholmen-mural] shows a second painting on sheet with the same grey band: orange crane, white gull, yellow and blue circles. It is a work of 2026 on another hall, some hundred metres further west along the quay (goteborg.com); which one is not clear.
Paint something of the same kind, not a copy: the pictures have their artists.

**Built** (T43, `src/features/landmarks/boiler-works.js`, after T08's first one): 13.3 m high after the base map; only the high hall's 34 m of the river end are painted, not 45, and the lower part beside it is 40 m wide. The rest of the house: [gotaverken-halls.md](gotaverken-halls.md#pannverkstaden).

## The theatre in the shipyard, about -1843,118
Photo [backa-teater]. An entrance squeezed in between halls: a **black box one floor high**, in the middle cut open as a **bright yellow funnel** of planks down to a glass door. Above it a black field with large letters (invent the name), above that brown brick, low roof edge in black sheet.
To the right a black wall of ribbed sheet, to the left orange-red plaster. Setts in front, large painted letters on the ground. **Not built** (30 December): a guess at the place, the house around it and the entrance in detail are in [Backa Teater](backa-teater-lattice-shore.md).

## The sauna in Frihamnen, house 19471, -577,-1080
Photo [frihamnen-sauna], autumn, evening; game -556,-1118 facing yaw 212. **Real: a grey tin animal on legs. In the game a brown box on a round deck.**
- **Skin**: corrugated sheet in upright pieces of different age, patched like a quilt: `#717b83`, some lighter, some with **rust** `#5d4b47`. No planks.
- **Shape**: a faceted head, about 7 m wide, that leans out on the left; below it the body narrows to **two broad legs**, also clad in sheet, with an open passage between them. Top edge nearly flat, with a thin white edge. All told about 10 m above its foot (a).
- **Foot**: an old concrete frame of the harbour, square, on four thick legs in the water, with **lorry tyres as fenders**. No round deck.
- A **steel stair with wooden steps** climbs through the passage and round the right side to a door on the upper floor. One small square window in a white frame.
- The bridge to land is a narrow steel truss with a railing, dark. On shore a thicket of birch and willow close to the water; in the game mown lawn.
The photo is from the north-east (a): behind it Götaverken's cranes and the houses on Masthugget's hill.

**Built** (T08 round 41, `src/landmarks/frihamnen-sauna.js`) after this photo and more of goteborg.com's from the west and the east, which show it better: **three legs and a stair core** stand at the corners of a square concrete slab on slanting piles; the stair goes up in three flights from under the belly, along the wall with the window and back to a door in the north-west corner, 5 m up; a cylinder of black rubber hangs on the harbour side. Height 9.4 m, measured against the map's outline.

## The market hall at Kvillebäcken, house 9298, -1322,-1541
**In the game since #846** (seen in Standard on 87391084): both houses in pale brick, the terrace and the set-back floor. The stalls and parasols have come since; left: the planted roof and the ground south of the hall ([Vågmästareplatsen](vagmastareplatsen-wieselgrensplatsen.md)). The text below compares with the time before.

Photo [kville-hall], September 2023; game -1300,-1500 from 7 m up facing yaw 348. **Real: a brick house of two floors with a terrace. In the game a cream shed, 4 m high, half hidden by a footbridge.**
- **Brick, pale yellow to pink-brown**, `#cdb59d`, darker in shade `#6a6566`, laid in lively bands; flat roof with a thin white edge. Ground floor about 4.5 m, upper floor about 4 m (a), and set back on top of the front part a **third low floor** with large windows and white blinds.
- **Terrace** along the whole east side at first-floor height, 4 m deep, railing of thin upright bars leaning at different angles, **flower boxes with red geraniums**, tables.
- Under the terrace shop windows between brick piers, a passage through the house in the middle.
- **The high house behind (9297)**: the **same yellow-pink brick**, `#dbc2aa` in sun, with a pattern of paler and darker bands; seven floors, windows in two sizes, no balconies to this side. In the game white plaster. Farther back the houses are white: right.
- The square: small red-brown and grey slabs, `#8b7c6f` from close by; from the air in sun they look pale grey, `#b9b7af`, so take the brown and grey of the close photo for the single stones and make the whole a little lighter; stalls with orange awnings, white parasols, dark green planters with box and conifers, sandwich boards, many parked bicycles. In the game bare pale slabs.

## World of Volvo, 1813,1960
Photo [volvo-hall], 2023 or 2024 (a); game 1722,1922 facing yaw 95. Mostly right: the round roof, the wooden beams, the grass on top. Left:
- The **glass is clear**, you see golden wood inside, white frames as thin as lines; in the game nearly black with a brown post at every pane.
- Under the roof the beams form a **net of triangles in pale spruce**, deepest in the middle; in the game single brackets.
- The roof's edge is a **thin white line** and curves, higher over the entrance.
- Towards the river a **grass slope** with paths, wooden benches and young trees with stakes, down to a dark quay edge; in the game paving.
- From the west bank the whole roof is mirrored in the river.

## Seen, not compared
- **A shop in Majorna** [majorna-shop], about -2822,2340: the house has two floors of **dark green boards** over a white ground floor, all of it shop windows; the whole pavement is full of wicker chairs, baskets and tables with china. The game has red brick there.
- **Plåtslagaregatan**, not Slottsberget as this page said [slottsberget-lane]: white-grey, yellow and pink-white boarded houses, the first on a high foot of rough granite, a dark green picket fence, a dark red wall of planks, a flowering tree over the fence; Karlatornet rises at the end of the lane, sharp and white, at 0.7 km (a). Compared since: [Wooden Lindholmen](lindholmen-wooden-streets.md).
- **Haga** [haga-banners]: lines of **black flags with one white letter each** hang across the street every 40 m or so (in the game since round 29 of T15); the house at the corner of Kaponjärgatan is grey-white boards with a green awning, opposite yellow plaster between red brick, with zigzag bands of yellow brick.
