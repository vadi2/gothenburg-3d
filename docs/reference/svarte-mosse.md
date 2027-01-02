# By Svarte mosse: Norra Biskopsgården's yards and Solvädersbyn

x -5008 to -4500, z -2538 to -1500, beyond the north-western edge of the map (T59). Until 26 December the game drew a plain box there for every house; now it has Overture's outlines (`pipeline/beyond_edge.py`, strip `farwest`):
155 houses, the eaves of 151 measured in the city's base map, roofs in the colour of the aerial photo of 2025. Looks: `src/buildings/districts/svarte-mosse.js`. The tower: `src/features/landmarks/blue-spider.js`.
What is written about the area: the city's "PM Kulturmiljö Biskopsgården" of 8 January 2020, with a picture of the tower above the rows and one of a yard (the address is in [t120.md](../found/t120.md)).

## Seen

| Where (x, z) | What |
| --- | --- |
| Eight closed yards (-4520.7,-2343.5 to -4557.6,-1927) | 1957 and 1958; dark red brick, four floors all the way round, one low hipped roof of dark grey sheet, white balconies on every front to the south and the east, towards the yard or away from it, in the report's picture between pale upright screens that go up to the eaves; large green yards with trees and bare rock |
| Water tower (-4728.3,-1781.9) | a drum about 27 m wide on twelve blue fins round a pale shaft; silvery sheet above, a rail and masts on the flat grey roof |
| Solvädersbyn (-4640,-1700) | 58 rows of two or three homes, some four, upright boards in white, pale yellow and pale blue, white corners; steep roofs, grey-brown tiles on 24 rows and redder ones on 34 (photo of 2025), one roof of black ones in the report's picture; white windows and doors, boards nearly down to the ground, one window in the middle of each end gable and none below it; for each home a small gable on both sides of the ridge, and a shed with a ridged roof in the garden by the lane. Eight rows in the north, z -1880 to -1815, have two floors under the roof: the city's survey (CC0) puts the roofs of their sheds 3 m below their own, those of the others level with them. Eleven rows on slopes go down a step of 0.2 to 1 m from home to home, by the same survey: `pipeline/blocks/solvadersbyn.py` |
| Nursery (-4645,-2201) | L-shaped, orange tiles; six fields of solar panels on the long eastern slope, a hood on the northern one (`svarte-mosse-tops.js`; how high it stands is a guess) |
| Garages (-4677,-2474.7 and round it) | ridged roofs of grey sheet in the north; by the pond (-4790,-2130) of orange tiles |
| Seven rows of two floors (-4587,-1553 and round it) | flat, blue-grey roofs with an edge of paler sheet |
| Slab in the north (-4636.3,-2528.2) | low ridged roof of grey-green sheet, white |
| Car parks | full in the photo between the yards, half full in Solvädersbyn: 51 rows of bays (`MOSSE` in `pipeline/molndal_bays.py`), 28 yards of asphalt (`pipeline/asphalt_yards.py`) |

`pipeline/svarte-mosse-sheds.json`, all of it read off the roof outlines of the city's base map (`byggnad_l`, Takkonturer), which lie on the photo of 2025 to a few decimetres:
- A low annexe under a pale flat roof north of the hall at (-4578,-2486), 193 m2, eaves 2.2 m, and a shed by the play yard at (-4768,-1847). Both heights are measured, what they are used for is not known.
- 117 garden sheds, most 3 by 4.3 m, with their measured eaves (3.0 m). They touch the walls in the survey; here they stand 0.15 m off. Left out: open roofs between two sheds, over the front doors.
- 97 houses that Overture has 0.4 to 3 m beside their place, most of them 1 to 2 m too far south: each is shifted to where it fits the survey best, small ones then a little on, clear of their neighbours.

**On the roofs of the yards** (`src/buildings/districts/svarte-mosse-tops.js`, 27 December), read off the photo of 2025 wing by wing: solar panels along the eaves of every southern and eastern wing, on five yards
also beside the ridge or towards the yard; 106 white hoods 3.3 m long beside the ridge of six yards; two small ones in each corner of three yards, a little house of pale sheet in those of two others.
How the roof slopes: the edges of roof and ridge in the photos of 2021 and 2025, which lean opposite ways, put the ridge only 1.2 to 1.7 m above the eaves; the outer slope is a little steeper in its lowest 3 m, which is not drawn.

## Between the houses

- **Walks and lanes** (`pipeline/svarte_mosse_ground.py` writes `src/yards/far/svarte-mosse-ground.js`): the lines are OpenStreetMap's, 126 paths, 47 footways and 48 service ways among them, the widths the photo's: 3.4 m for the walk that runs round a yard, 2 to 2.2 m for the others, 4.6 m for a lane with cars. Where a strip of less than 3 m stayed green between a car park and a lane, it is asphalt too, as in the photo. OpenStreetMap's lines lay up to 4 m beside the photo, on fences and walls: they are moved off the lines they run along, and at five places first to the right side of them (`ASIDE`).
- **Walks to the front doors in the eight yards** (`TO_DOORS` in the same script): 49 short ones, 1.6 to 6 m wide, read off the photo of 2025 along the northern and western side of the yards, and a door where each meets the wall, 51 with the two that a walk of OpenStreetMap's leads to (`src/buildings/districts/svarte-mosse-doors.js`). The roof hides the last 2 m of them. The southern and eastern side lie in shadow: there the game guesses the doors, and no walk leads to them.
- **What one plays on** (`src/yards/far/svarte-mosse-play.js`): pits of sand, slabs, rubber and pink gravel in all eight yards, by three nurseries and at three places in Solvädersbyn, traced to half a metre. Asphalt round the red court for basketball and the green pitch in the middle of the estate (-4617,-2137); the courts themselves are in `pipeline/far_pitches.py`.
- **The school** (-4460,-2110), traced on the photo of 2025: asphalt between and round its houses (`pipeline/asphalt_yards.py`, three yards), and on it a small ball court of turf, earth and gravel to climb on, a terrace of planks, rubber in blue and orange
  and squares for king (`src/yards/mosse-school-yard.js`). Its roofs are dark grey sheet, that of the hall bluer (`biskopsgarden.js`); since 29 December each part has its own roof, most of them low vaults, and the bridge between two of the houses its green one, see [biskopsgarden-photos.md](biskopsgarden-photos.md).
- **Walls, fences and hedges** are the city's survey (`pipeline/plot_edges.py`, "Norra Biskopsgården, by Svarte mosse"): round nearly every garden of Solvädersbyn, along the ground floors outside the yards, round the nurseries. The survey says only "fence": here steel mesh by the flats and round the ball courts, boards round the gardens and where one touches a house.

## East of the tram, x -4390 to -3973

Compared with the photo of 2025 on 27 December. Looks: `src/buildings/districts/biskopsgarden.js`. Outlines from the city's base map in `pipeline/missing_houses.json`:
- **The curved garage** (-4125,-2329), 1285 m2 under sedum, with the base map's roof edge at 61.0 m, was a hut of 34 m2. New as well: the annexe under sedum (-4495,-1689) and seven sheds.
- **Twelve houses stood 1.3 to 4.6 m beside their place**: the terraces at (-4021,-1775) and (-4071,-1639) over their own car bays, two rows more, three high slabs and five villas. Each has the outline of its roof edge now.
- **Between the houses** (`pipeline/biskop_courts.py` writes `src/yards/far/biskop-courts.js`; `biskop-play.js` has what one plays on): four playgrounds, the yard of the nursery (-4282,-1965), patios, asphalt along the walls of the two southern courts, a bay before each home of the terraces.
- Not known: what the walls of the garages are made of, and which sort each thing on the playgrounds is.

- **From the air, 28 December:** the preschool (-4749, -1877) is three houses under low ridges with the entrances between them (`pipeline/blocks/svarte_mosse_preschool.py`); Klarvädersgatan opens at its southern end (-4408, -1655) into a car park.
- **Also from the air, 28 December, by the photo of 2025:** the precinct beside the long block (-4446,-1930), paved, with lawns and pits of sand; the playground (-4040,-2005) with asphalt, green rubber and a yard of sand; the yard of the preschool (-3985,-2005) with red paving, paths, beds, sheds and a round stage (all in `pipeline/biskop_courts.py`, `biskop-play.js`, `src/yards/biskop-north-play.js`). The knolls in the courts at (-4275,-1630) and (-4285,-2245) are bare rock among heath: the slabs are in `BY_HAND` of `pipeline/bare_rock.py`, so that the ground itself is rock, with ledges on them (`src/yards/placed-rocks.js`) and bushes and young evergreens (`src/yards/biskop-knolls.js`). Where each lies is seen; how high it is and its shape are guesses. So are the height of the tubs in the precinct and what grows in them (`src/yards/biskop-tubs.js`).

## Not known

- What the report's picture of a yard also shows and the game does not draw: white doors with a pane beside them, a white panel under each window of the stairwells.
- The front doors of the rows and the doors of the sheds: how they look is a guess, and also that a shed has one on each long side.
- Which row has which colour: the photo in the report shows the mix, not every house. The colours of the sheds are a guess.
- The walls of the seven flat rows, the nurseries and the slab: no photo from the street.
- Not drawn: the green keys of the court for basketball, the fenced patios before the ground floors.
- Which sort each thing on the playgrounds is: read off its shadow. What the walks are made of: grey and pinkish in the photo, asphalt here.
- `beyond_edge_streets.py` and `beyond_edge_green.py` have not run here: the streets with a name and the woods are still those of the coarse map.
