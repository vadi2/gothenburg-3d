# Krokslätts Parkgata, Hökegårdsgatan and the blocks of yellow brick south of them

x 1300 to 1700, z 3300 to 3650, in Mölndal. Looks: `src/buildings/districts/hokegardsgatan.js`; the cuts: `pipeline/blocks/hokegardsgatan.py`. This replaces what
[toltorp.md](toltorp.md) says about these slabs, where Krokslätts Parkgata is called Häradsgatan. x is east, z south, in metres.

Sources: street photos of September 2024 and April 2025 along both streets on KartaView (CC BY-SA 4.0) and the city's aerial photos (Ortofoto, CC0) of 2015, 2017,
2019 and 2021. Looked at only, none of them is in the game. No street photo shows the ground south of z 3500.

## Seen from the street
| House | Walls | Balconies, roof |
| --- | --- | --- |
| 1577,3351 | yellow brick, dark green window frames, grey rendered cellar floor | pale lilac-grey, towards the street |
| 1389,3362 | golden yellow brick, white frames, white panels at the stairs | none towards the street |
| 1331,3411 | white-grey render, dark red foot | rows of small red dormers on both slopes |
| 1359,3427 | cream-white render | |
| 1388,3441 | cream render | glazed, to the west |
| 1416,3455 | grey-beige render, brown boards in the gable | a wide red dormer to the west on each half |
| 1445,3470 | green-grey render | |
| 1471,3483 | orange-brown render | two wide red dormers to the west |
| 1497,3496 | salmon render, brown boards in the gable | dark red, to the east; two wide red dormers to the west |
| 1531,3511 | beige render, brown boards in the gable | two wide red dormers to the west |
| 1470,3415 | yellow boards | yellow |
| 1497,3422 | white boards | |
| 1525,3431 | grey boards | grey, to the street |
| 1560,3444 | the northern third yellow boards with yellow balconies to the street, the rest white boards | |
| 1586,3455 | cream-yellow | |

## Seen from above
- Most slabs are two or three houses: the roof steps or changes colour at the cuts in `hokegardsgatan.py`, read off the photo of 2017 to about a metre.
- The four blocks (1550,3570), (1562,3607), (1653,3595) and (1647,3630) are of yellow brick with stacks of balconies on the south side: dark red and white, red, pinkish red, green.
  The roof of (1647,3630) was being laid anew in orange in 2021.
- Roof colours are the middle of the photos of 2015 and 2021, a little brighter; those of the four blocks are by eye.

## Entrances and slope
- From the air, footpaths lead across the lawn to the north side of (1528,3562), (1557,3570) and (1587,3579): the entrances are there, opposite the balconies. The ground on that side is about 2 m lower.
- The game measures a house from the ground near its uphill side, and gives no door to a wall whose ground is more than 0.7 m from there. The ten houses marked `downhill` are therefore measured
  from their lowest corner, and their height is larger by what that takes away: the eaves are where they were. Nine of them show four floors from below, (1552,3462) three. Uphill the lowest floor stands partly in the slope.
- (1332,3530), (1307,3524), (1358,3539), (1383,3544) and (1818,4065) are in `toltorp-slope.js`: a garage wing or a drive uphill, and a terrace or a balcony over a full floor on the other side.

## Guessed
- (1612,3467) yellow, (1635,3483) white and (1557,3522) tan come from OpenStreetMap's colours. The white walls of (1585,3531), (1612,3540) and (1638,3548) are seen from above only. So are the dormers of (1557,3522); the brown boards in its gable are taken from its neighbour.
- Heights of the eaves were read off shadows (up to 2 m off on a slope); (1389,3362) has 11.5 m, for four rows of windows, where the map had 13.4 m.
- On which side the entrances of (1567,3426), (1560,3444), (1552,3462) and of the three slabs at (1628,3584), (1653,3582) and (1677,3598) are: the game puts them where the ground allows.
- The heights of the five houses on the slope: two floors where the ground falls away, one at the drive.
- How far apart the balconies are, and the number of small windows.

## Still wrong
- (1497,3496) and (1471,3483) have no brown boards in the gable: with those the windows would no longer be level with the balconies.
- The dark red foot of 1331 and the shop fronts' red-brown ones are not there; every slab stands on the game's grey plinth.
- No shops: at the north ends of 1331, 1416, 1471, 1497 and 1531, the last in a low building in front of the gable, and where the white boards of 1560 begin.
- The ground between the slabs of Krokslätts Parkgata (x 1300 to 1690, z 3330 to 3530), off the photos of 2017 and 2021, in which the shadows lie on opposite sides: asphalt from the street up to the northern ends, with bays along both
  sides of the street; asphalt and bays below the southern ends and by the pre-school; a paved way along the second slab. In the middle there is lawn. The asphalt is in `pipeline/asphalt_yards.py`, eleven rows of bays that the map lacks,
  with as many cars as in one of the two photos, in `pipeline/toltorp_bays.py`. Good to about half a metre.
- **Between the long slabs south of Hökegårdsgatan** (x 1500 to 1612, z 3563 to 3634), off the same photos: a wide paved court behind the slab with the corner house, a lane along the northern side of the second slab to ten bays and out to the street, three bays at its western
  end, and a small paved place with seats on the lawn. The ten bays stand 1 to 2 m further north than in the photo, because the map's lane runs too close to them. The map's lawn ran across all of it: `pipeline/toltorp_lawns.py` cuts it. The game lays all of it as asphalt; the photo shows the court paler and a little red, of what is **not known**.

## Chimneys
Where the chimneys and vents stand on each of the 50 houses is read by eye off the city's aerial photo of 2021 (CC0), roof by roof, to about half a metre (`src/buildings/districts/hokegardsgatan-stacks.js`). Pale plaster or sheet on most of them, red brick on the others. Their height (0.9 to 1 m) and exact size are guesses.
