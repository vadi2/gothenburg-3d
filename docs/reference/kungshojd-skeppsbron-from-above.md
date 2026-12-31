# From above: two roofs on Kungshöjd and at Kyrkogatan, the car park at Skeppsbron, the terminal's roof

T29, 31 December 2026. Read off the city's aerial photos (Ortofoto, CC0) of April 2025, 2023 and 2021, for the terminal also 2017, compared in Standard on 261aa8219 at 14:00.
**Seen** unless marked (a) = assumed. Places in metres, x east, z south, good to about half a metre on the ground and to about 5 m on roofs of this height: tall houses lean in the photos, each year another way. Colours are those in sun.

## Hvitfeldtsgatan 11 has a tiled roof, not a brown deck (-419,541; row 362)
Game: -421,541 from 60 m up, straight down; -375,548 from 30 m up facing yaw 290 shows it best. The house on the corner of Hvitfeldtsgatan and Kungshöjdsgatan, two wings round a yard; its walls are on [Kungshöjd's page](kungshojd.md).
- *Game*: a flat deck of brown sheet with two grey boxes in the middle. **The three pale blue boxes at the eastern edge are dormers with windows** (`lucarnes` of `ordnanceCorner` in `src/buildings/districts/kungshojd.js`), half of the six real ones: they stand free because the roof behind them is flat. The data asks for a pitched roof, so it seems to fail on this outline (a). At the edges of the deck, to the street and in the yard, narrow pieces of wall stand up above it on their own. The houses on both sides have pitched roofs, so it shows from the air at once.
- **Real, all three years: a pitched roof over both wings, in orange tiles**, `#b9937e` (2021), `#d7a79b` (2023), `#d29e86` (2025), more orange than the red sheet of the neighbours to the west and south. One ridge along each wing, each a thin dark line, and a hip where they meet at the street corner.
- **To Kungshöjdsgatan a row of six box dormers** close to the eaves, about 4 m apart, dark blue-grey on top (`#655e65`). **To Hvitfeldtsgatan six small ones** right at the eaves, from above only pale tops.
- Ten or so small chimneys and hatches along the ridges, some pale, some dark.
- **Yard side**: a round stair tower half in the eastern wing under a **pointed cone of the same tiles** (about -416,546); a slanting bay in the inner corner with a small hip of its own; a short wing with a tiled roof that ends in a cream gable wall; between them a narrow roof terrace along the northern wing with furniture and pots.
- The round corner bay under its green dome is there.

## The corner of Ekelundsgatan and Kyrkogatan: a terrace sunk in the roof (-315,318; row 364)
Game: -330,330 from 60 m up, straight down; -300,345 from 40 m up facing yaw 340.
- *Game*: a plain orange hipped roof with one chimney; the colour is right.
- **Real, all three years**: the three slopes to the streets and the eastern neighbour stand, but the middle is cut out: **a terrace of about 8 x 8 m on a dark red floor**, with tables, chairs and pots. Along its northern edge a low block with a flat red roof, about 8 x 4.5 m, with hatches.
- **Seven dormers: three with small pointed hoods in the western slope**, two in the southern one and beside them, at the south-eastern corner, a wider opening cut into the slope, with dark glass; two in the eastern slope.
- The long house in the north has a pale grey flat roof with a row of small skylights or a ladder along its middle and machines beside it, the one in the east pale green copper with **brown streaks along its southern slope**. The game has both colours, without the streaks.

## The car park at Skeppsbron has a strip of grass along the promenade (-640,272; row 363)
Game: -620,295 from 60 m up, straight down; -700,360 from 45 m up facing the terminal.

| From the river inwards | Real | Game |
|---|---|---|
| Promenade | about 7 m wide, pale grey asphalt, a small landing at (-659,282), lamp masts | a cycle path along the edge, darker, 4.6 m wide |
| **Grass** | **4 to 5 m wide.** At least 96 m long in 2021, 75 m unbroken in 2023 from (-662,297) to (-611,239); in April 2025 a pale paved crossing about 5 m wide cuts it near (-614,248). Dry green, `#6f7d5c` (2021), `#798c5e` (2023), `#868269` (2025, bare in patches) | none: asphalt, and pale slabs in pointed pieces |
| Edge between the two | a step or low wall, about 0.7 m high (a, from its shadow in 2023 and 2025): the promenade is the lower one | level |
| Lane | about 6 m, the same asphalt | there |
| Parking | long rows of slanting bays parallel to the quay, thin white lines, **one even sheet of asphalt**, `#bbbcbe` to `#b2aeab`; a narrow brown strip of earth or leaves between two rows | rows of cars in the right direction, but on asphalt in three greys and **among pointed patches of slabs with pinkish lines**: at (-650,289), (-638,300), (-600,306) and east of them |
| Way out in the south | two rounded islands of darker grey setts, one 14 x 4.5 m at (-635,298), one round it at (-649,307); a pink-red patch on the lane beside them | slabs |

The site is meant to be built on; in April 2025 it was still a car park.

## The terminal at Stenpiren: dark panels, not blue ones (-560,115; row 365)
Game: -560,110 from 45 m up, straight down. `src/landmarks/stenpiren.js`; the rest of the house is on [its own page](stenpiren.md).
- **Panels**: real **slate grey, nearly black**, in all four years, `#414745` (2017) to `#4f5c64` (2025), each with a thin pale rim. *Game*: strong navy blue, `#263a64` in the picture; the code's `#2a3450` is bluer than the real ones too.
- **Roof**: real off-white, `#c7c9c4` to `#d0d8da`. *Game*: light grey, `#a5a9a9`, fair but a little dark.
- **How they lie**: on the north-eastern plane **six rows in three close pairs, all in the outer half**: the second pair broken by a gap with a hatch near its western end, the third shorter. **The half towards the middle is bare**, with a low fold like a second, smaller triangle round it. *Game*: six single rows, evenly spread up to the middle (`stenpiren.js`, the loop over `k < 6`).
- On the south-western plane six full rows in pairs, and a shorter band above them at its eastern end.

## The photos
City aerials: Göteborgs Stad, Ortofoto, opengeodata.goteborg.se, CC0, 2017, 2021, 2023 and 2025. No photo from the street was used; the shape of the dormers from the side is not known.
