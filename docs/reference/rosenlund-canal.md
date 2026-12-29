# Feskekörka and the canal at Rosenlund

One photo from the air, [feske-air], August 2024, low evening sun, and one from the street, [feske-night], December 2024. The camera was worked out from five known corners
(they fall within 7 of the picture's 750 pixels): **-447,742, 37 m up, yaw 289, pitch -7.5, vertical field of view 40°**. Set beside the game in Standard on fdd8836.
**Seen** = in a photo, (a) = assumed or estimated. Colours are sampled in the evening sun, so they are warmer than by day.

## The canal and its edges: what is missing
In the game the water is empty but for a passing boat, and the quays are bare asphalt with patches of grass. In the photo:

**Looked at again on bf81771a, after #829** (Standard): the floating restaurant, the small boats and the mooring posts are in. The barge has three groups of parasols, in the photo an even row of seven or eight. Draken has its real width since #838 (87391084). Steps, car park, the row of cars and the quays without grass are still open.

| What | Where (computed from the photo, about ±5 m) | Looks like |
|---|---|---|
| **Floating restaurant** | Along the quay south of Feskekörka, from -529,712 to -567,702 | A flat wooden barge about 38 x 9 m, sides of red-brown planks, railing, **seven or eight square white parasols** in one row, tables on both sides, a short gangway |
| **Steps down to the water** | The whole quay on Feskekörka's south side, about 45 m | Three or four long low steps, grey stone or concrete, a row of low posts at the top |
| **Car park** | West of Feskekörka, on the tip where the canal bends (-600,684 to -640,670) | Asphalt, about 30 cars in three rows, right up to the granite edge |
| **Parked cars along the south quay** | From -593,731 round the bend to -719,613 | **One unbroken row of about 40**, nose to the water, then a one-way lane. The largest single difference in the street |
| **Small boats** | South quay, near -570,731 | Four open motor boats, 5 to 6 m, with covers; three or four **mooring posts** standing alone in the water |
| **Quay wall** | Both sides | Granite blocks, dark and wet for the lowest half metre, no grass on top |
| Water | | Almost smooth, olive to brown; it mirrors the whole tower to the top |

No grass is seen anywhere on these quays.

**Built since:** the steps, in the quay's granite: 47 m long, three treads of 28 cm, each 36 cm lower, 24 low posts (`src/bridges/water-steps.js`; sizes (a), the barge leaves
little more than a metre). The quays are paved on both sides from the river's mouth to about -490,725 (`STONE` in `src/core/terrain-mesh.js`). The car park on the tip has its bays from the map.

## Feskekörka, -535,690
Shape, roof and door are right in the game. Left:
- **Walls are brick**, small, yellow-grey, lively, `#78624b` in evening shade; paler by lamplight. Right in the game since #1058.
- **Roof**: pale grey sheet in long lanes, `#b7aeaa`, with a white shine; the lower points between the side windows reach nearly to the ground (right in the game).
- A **knob with a point** in sheet metal on each end of the ridge and on every side gable.
- **Side windows**: one tall pointed window in each gable, small panes, almost the gable's full height. At night they glow warm and are the brightest thing on the quay.
- At the door two **black lanterns** on brackets, about 3 m up. The square in front is grey slabs with setts along the wall, no lawn.

**From across the water**, photo [feske-water], September 2024, from about -583,720, 4 to 5 m up, yaw 60, field of view 43° (the corners fall within 20 pixels). *Game* on a42af9c9, Standard: gable, the seven side gables, ladder, quay stones and barge stand in the right place. Left:
- **Walls**: small brick, grey-yellow `#d0b89e` in full sun, `#47433f` in shade; the game's plaster is a clear yellow in both.
- **Roof** nearly white in the sun, `#e9e9e7`, in lanes about 0.6 m wide; the side gables' roofs a shade darker and greyer.
- **Windows** in the side gables: brown-red wood, small panes, with a level bar where the point begins; the outer ones start 1.5 m above the ground. In the game black iron down to the same height.
- **The barge's sides** are closed planks 1.2 m high right down to the water, and it is three pieces in a row. In the game the last half metre above the water is black.
- Thin chains hang between the quay's low stones. Two long red-brown benches against the wall.
- Behind to the left a **long house high on the hill**, cream and pink plaster under **red mansard roofs** with small towers. In the game a white one with a grey roof.

## Houses round it

| House | Real | In the game |
|---|---|---|
| **Draken's east side**, tower near -847,661 | **About 45 m wide** (47 m between its edges, seen nearly head-on at 408 m). Its south side is 22 to 25 m, measured in another photo ([towers](towers.md)): a slab, not a square. The top is right to within 1 m | 23 m deep, about 30 m between its edges. It lacks about 11 m to the north and 5 m to the south |
| **15895**, Rosenlund's office | White slabs, **five rows** of small square windows, then **two set-back floors in black glass**; pale roof with rows of roof lights | Right since #1157 (a8e7f1d1) |
| **15915**, east of Feskekörka | **Low and long: 11.8 m to the eaves (measured, #933), flat roof with a wide grey-blue edge `#3b414d`, below it nearly only dark glass behind thin upright bars**, in two high storeys [feske-water]. The house behind it (probably 15923) has **brown-yellow bands** with shaded windows between; an earlier version of this page had the two mixed up | Right since #1157 (a8e7f1d1); the end wall is plain grey |
| **15897, 15898**, at the canal's bend | **Ochre plaster, three floors** and a green copper roof; the next one grey-white, five to six floors, modern | Red brick, four to five floors; the green roof is right |
| **15913, 15911**, south quay | Cream plaster with a lot of white trim, four floors, **red tiled roof with rows of roof lights**, the ground floor in grooved plaster | Four to five floors, flat red sheet; close |
| Two houses left of Draken: Våghuset with Brick Studios (-990,705), and the slab (-1048,768) | **Three towers, not two** [wicona-vaghuset, sydney-brochure]: black glass with four round waves, yellow-ochre brick in shifted boxes (corrected 26 December, see [Första Långgatan](forsta-langgatan-2026.md)), dark green. The "dark red-brown" read off an old low-sun photo fits none of the three; details in [langgatorna](langgatorna.md) | Right since T47's model `vaghuset.js`, but for Brick Studios' colour |
