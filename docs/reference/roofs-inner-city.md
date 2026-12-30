# Roofs in the inner city, compared one by one

T29, 30 December 2026. x -740 to 1180, z -120 to 1320: the game from straight above (898f494db, Standard) beside the city's aerial photo of 2025, 1193 roofs sorted by how far their colours differ, the first 150 or so looked at,
and those below looked at again in the photo of 2021, where the sun stands differently and the houses lean another way. **Seen** in both unless marked (a) = assumed. Places are metres x, z of the house on the map; parts of a roof can be 5 m off, as tall houses lean.
Colours are read off the photos, in sun: paler than from the ground. What T40 already did here: [vasa-heden-roofs.md](vasa-heden-roofs.md). What T77 found: [from-above/middle.md](from-above/middle.md).

**Built on 30 December (T40)**, all of both tables but the stair towers under orange caps by (377,930): `src/buildings/districts/inner-roofs.js`; the storehouse in `otterhallan.js`, the hotel's dormers in `hotel-heden.js`, the corner on Vasagatan in `haga-corners.js`. The column "Game" is how it was before.
**Guessed there:** every height above the eaves (the photos show none; that the students' square stands higher than its northern wings follows from its shadow on them), the size and place of single vents and machines, the
number of gables on the students' house and of red boxes on Stampgatan. **Left out:** the terraces with furniture, the white cloth on Engelbrektsgatan, and the hotel's three round dormers have flat tops in the game.

## Don't be fooled by the shade
In the photo of 2025 the northern slopes in Haga look black. They are **tiled like the southern ones**: in 2021 they are plainly red-brown. Leave them one colour. Haga's rows are also right in shape: the ridges run through. What is missing there are
**dormers**, for example on the yard house at (-567,1134): four in pink-red sheet on its western slope and more on the eastern one.

## Whole roofs of another kind (row 268, fixed since)
| House | Real | Game |
|---|---|---|
| **University house on Vasagatan (360,763)** | Red sheet with a glass roof across the middle, about 5 x 15 m, its panes meeting in a cross, and a square one of about 5 x 6 m on each side of it, sunk between dozens of vents and hatches; both ends of the street front have broad roofs of their own with hipped and pointed parts | One smooth pinkish red roof from end to end, `#c26966`, with a row of small roof windows |
| **Corner of Östra Hamngatan by Kungsportsplatsen (115,314)** | The slopes towards the square (28 m) and the street (23 m) are **glass** in dark frames, about 5 m deep; behind them a flat pale top (`#c9d0cf`), a sunk glass roof with five corners, about 12 x 6 m, and a terrace with a wooden floor. In 2025 fields of solar cells on the flat part | A plain hipped roof of pale mint sheet with chimneys |
| **The students' house, Götabergsgatan (454,1169)** | Round a **flat square of dark grey felt**, about 19 x 20 m (`#66757a`, 2021 `#7b8381`): on its south-western side a long narrow roof of pale grey-green sheet, 6 x 26 m, on the south-eastern a lean-to of glass, about 5 x 18 m, on the two others grey roofs with small gables. The map has the house as two outlines, middles (455,1165) and (468,1161): the square lies across both | A hipped blue-grey roof on the north-eastern half, a flat dark one with two white boxes on the other |
| **Vasagatan (500,665)**, between Lorensbergsgatan and Södra Vägen | Two houses: the eastern one all orange-red with small dormers; the western one pale green sheet on top (`#b6cebd`), and towards the street a strip of **orange tiles with four broad dormers of pale green sheet** | One brick-red roof over the eastern part, grey on the western, no dormers |
| **Block at Östra Hamngatan and Kyrkogatan (154,213)** | Red sheet only as a strip of about 5 m along the streets; inside it flat, dark grey, with a round stair top, thick pale air ducts, and a large mauve-brown field (`#927f81`) | Red all over, one white box |
| **Kungsgatan next to it (174,233)** | Pale sheet along Kungsgatan and round the yards only; between them two open yards and a crowd of pale machines and ducts | One closed roof of mint sheet with rows of dormers |

## Right kind, wrong colour, or something large missing (row 269, fixed since)
| House | Real | Game |
|---|---|---|
| Vasagatan's south corner (-218,1101) | **Bright red sheet**, `#a6534b`, in three wings round a yard | Dark grey-brown; the colour is `ROOF` in `eaves()`, `src/features/landmarks/haga-corners.js` (the line in `src/buildings/colours.js` is for the house under that model) |
| Corner of Engelbrektsgatan and Aschebergsgatan (205,1130) | Flat and **pale grey** (`#a0a5a3`) with machines; the piece west of it, about 12 m wide, mauve-brown (`#867074`). White scaffolding stood round the corner in 2025: leave that out | Red sheet to the corner |
| Aschebergsgatan (174,1050) | Mauve-brown sheet, `#7b787b`. The house north of it (167,1036) is red: leave that one | Brick-pink |
| Vasaplatsen (130,900) | Red round the whole yard; **green only on the gabled front towards the square**, about 6 m deep | Green round the yard's eastern half |
| Götabergsgatan, corner of Kristinelundsgatan (377,930) | Red towards the streets; towards the yard the slope is **brown tile**, `#84665c`, with round stair towers under orange caps | Orange-red everywhere |
| Götabergsgatan (346,884) | Red sheet, and on it a long box under pale sheet, about 6 x 21 m, middle about (342,893) | Cream all over (`#cac7b9`), no box |
| Götabergsgatan (355,905), next to it | Towards the yard white terraces and tilted solar cells | Red, plain |
| Kungsgatan (-412,424) | **Red sheet**, nearly covered by blue solar cells | Grey sheet, with the solar cells in the right places |
| The old storehouse on Drottninggatan (-318,250) | Orange-brown **tiles** on the outer slopes (`#a87f68`), red sheet only on the flat part inside; the glass roof has hipped ends | Red sheet all over; glass roof, dormers and size right |
| Hotel Liseberg Heden, northern wing (854,581) | On the north three pointed dormers of about 5 m and three small round-topped ones take turns; on the south four pointed ones. The northern slope lies in shade in both years, so its colour cannot be read; probably pale pinkish grey like the southern one, `#b6aba9` (a) | The colour is near; six and four small equal dormers |
| Stampgatan (1145,-116) | In 2025 bright orange tiles with two rows of **box dormers with dark glass**; in 2021 brown without them: rebuilt between | Plain orange tiles |
| Small house by Vasa Kyrkoplan (549,1130) | Green sheet, `#88a48a`, with pointed gables on all sides | Plain grey hipped roof |

**Röhsska museet** (395,811; `src/features/landmarks/rohsska.js`, T09): the tiled roof has **eight big fields of pale glass**, about 3 x 4 m: six in the slope towards the yard, one near each end of the slope towards Vasagatan. The game has none. That is a fault of its own, besides
the tiles in [playgrounds-and-small-places.md](playgrounds-and-small-places.md).

## Looked at, leave as it is
- The house at (208,72) lay under a white weather roof in 2025: building work. In 2021 it had the red roof the game has.
- The bright yellow-orange tiles at (-471,1211) in Haga are new since 2021; the game's orange is near enough.
- Right in colour and kind: Korsvägen's western corner (967,1068), Skånegatan (1136,1030), the shell-gabled houses at Kungshöjd (-545,540), and most of the red, green and grey sheet round Vasagatan and Avenyn.
