# Heden's southern side: the brick front, the playground, the hotel; the court; Opalen

Source: [heden-air], page 7, one large air photo from the city, spring, sun from the south, no later than 2020 (chestnuts in flower). Position fitted to nine corners of houses, right to about 20 of 1900 pixels:
**-64,643, 557 m up, facing yaw 95, pitch -29, field of view 11.4**. Places on the ground are worked out from that, good to about 5 m; colours are what the pixel shows. (a) = assumed, (w) = written there.
**Corrected on 24 December, late:** the first version said that the grove and nearly all trees are missing in the game. That was a fault in how the pictures were taken ([why](photos.md)); the trees were looked at again on 43847963.
*Game* = Standard on a8e7f1d1 from the same position, and close from 765,740 (40 m up, yaw 75) and 800,615 (14 m up, yaw 95). Not compared in Cinematic.
**Since the photo** building of the tramway in Engelbrektsgatan has begun (May 2026, to open in 2027 at the earliest; the map has it already, `pipeline/planned_tracks.py` leaves it out); it was to take two old trees by the hotel (w). Parking and young street trees along the street may have changed too. The large hall north-west of the hotel in the game is not in the photo: newer or wrong, not known.

## Engelbrektsgatan's front towards Heden: brick, not plaster (T40)
**Three blocks, all in red-brown to orange brick under red roofs; in the game two of them are white and cream plaster.** Sunlit brick `#cfa58d` to `#d09d7f`, dark brown in shade. From Södra Vägen to the north-east:

| Where | Real | In the game |
|---|---|---|
| **Corner of Södra Vägen, 783,832** | Orange-brown brick, **round corner with four curved pale balconies**, one above the other; red sheet roof with dormers, small stone gables on the roof edge; tables on the pavement round the corner | Yellow-brown plaster, square cut corner, no balconies |
| Middle of the same block, 800,815 (a) | Dark red-brown brick, bays, two **curved stone gables** on the roof edge, dark iron balconies | Pale plaster |
| East end, 843,784 | Dark brick with **white surrounds round every window** and pale bands | Yellow-brown plaster |
| **Next block, 855,770 to 905,736** | One long house in **red-brown brick**, probably one of the 1980s blocks that replaced houses of the 1890s (w: that there are such; a: that this is one): seven floors, bays running up the whole front, balconies set in beside them, steep roof in orange-brown tile. A lower part behind it in dark red brick has a green copper roof | One long **white** front, evenly spaced windows, arched shops along the whole street |
| **Third block, 916,729 to 965,688** | Red-brown brick with orange tiles and a bay at the corner; then a narrow pale house with balconies; then **dark brown brick** to Sten Sturegatan | Cream and yellow-brown plaster |

**Built since** (T40, `src/buildings/districts/engelbrektsgatan.js`), counted on the enlarged photo: five floors in the old block (corner 20 m to the eaves, its neighbours 18), seven in the house of the 1980s and at the corner of the third block,
six in the pale house and in the dark brown one. Round dormers and stone gables on the old block, square dormers on the third. On Södra Vägen follow a pale pink house, then peach ones, the first two under dark violet-grey sheet. The two pavilions are white.
Not seen in the photo: the fronts towards Hedåsgatan and Sten Sturegatan, and shop fronts in the shade.

The long back of the third block towards the yard is cream plaster, as in the game: brick to the street, plaster to the yard is the rule here.

## The southern end of Heden (T46; cars T14)
- **Playground, about 740 to 810 by 680 to 770.** Ground of **pink-brown gravel** `#cebfb0`, no lawn. In it: a **bright blue ball court** `#68a9d4` with its corners at 783,754, 771,765, 754,743 and 767,733; round places in pink rubber `#cc8f8b` (771,710; 787,744) joined by a pink path, sand circles with a pale rim, small grass mounds.
  About 25 young trees in no order, thin fence round it all. *Game* (since 25 December): the same gravel, court, rubber, sand and paths, in their places; no mounds. 27 young trees, about as many as in the photo, some very thin.
- **Two pavilions at 830,672 and 822,712** (T40), a temporary preschool (w), so they may be gone; still on the map. Both **white, two floors**, flat dark roof in strips `#454e5c`, small stair boxes outside; between them a yard with a painted ball court (about 808,700). *Game*: one white, the other red brick.
- **A pink gravel path** `#a29291`, about 5 m wide (a), with a high net fence between playground and football pitches. The pitches are dark green artificial turf `#49533a`, much darker than the game's grass, with several sets of lines on top of each other.
- **Trees:** a **dense grove of old trees** from the hotel to Engelbrektsgatan and Sten Sturegatan, about 905,701 to 985,639, the crowns closed over most of it, lawn at the edges; another at the corner of Södra Vägen, about 736,766 to 760,820, and a dense belt of trees on the hotel's west side. *Game*: all three are there. The grove has about twenty large trees, looser than real; since 25 December in a lawn.
- Parking between playground and street: pale asphalt `#898f99`, white lines, full. The game has this.

## The restaurant garden on the northern side, 672,378 (row 267, fixed since)
Read off the city's aerial photos of April 2021 and 2025. Game: 700,400 from 20 m up facing yaw 310; 670,372 from 100 m up, straight down, Standard on 898f494db: the white house and the flat red one stand on one bare lawn that reaches from the car park in the west to the red house in the east.

- **A fenced yard**, corners about (653,366), (657,381), (665,389), (690,373) and (683,361), with a low green edge (hedge or planters, a) and full of tables: about ten rows of long tables and benches, parasols in pink and turquoise in 2025, grey and white ones in 2021. Floor pale brown, sand or boards (a); in 2021 its north-western half was grey.
- **Awnings, in 2025 only**: a big pale one, about 12 x 7 m, in the yard along the south side of the flat house, middle (659.5,367), and a narrow one, about 4 x 8 m, between the two houses (665,358). In both years a small turquoise square roof, about 3 m, stands at (676,372). In 2021 the part east of x 678 was an empty pale floor.
- **Round it no grass**: grey asphalt between car park, houses and yard, and south of it the gravel of the field. A pair of coloured containers stood at (690,377) in 2025.
- Names on parasols and signs: leave them out.
- **Built since** (T15, `src/yards/heden-garden.js`): the long tables, benches and parasols, placed after the aerial photo of 2025. Since then (T42) the floor, the fence and the ground round it (`pipeline/seen_ground.py`, `src/yards/seen-yards.js`), and the awnings, the turquoise roof and two containers outside the fence, one pink, one turquoise-blue (`src/yards/far/heden-things.js`; heights are guesses).

## Hotel Heden, 865,620 (T40)
**Low pitched roofs round small green yards.** Pink plaster walls, one floor and a roof; the long wing to the east in **slate grey** `#7f8b99` with small dormers and a middle part with three white-edged gables, the other wings **brown-red** `#936869`. Three yards with lawn and bushes. *Game*: one flat pinkish deck with holes, grey concrete walls with a band of windows, paved yards.
- **Built since** (T40, `src/buildings/districts/hotel-heden.js`, `pipeline/blocks/hotel_heden.py`, `pipeline/hotel_yards.py`), from the air photo enlarged and the aerial photo of 2025: the walls are upright boards, not plaster. Nine wings, three round rooms and the entrance, each with its own roof;
  the three gables stand on both sides of the eastern wing; two six-sided rooms under copper at the entrance and an eight-sided one with a glass lantern in the small yard; copper caps at the north-western and south-western corners, a pink cone in the second yard. In 2025 there was scaffolding round the western wing.
  Not built: the door of the entrance, three dormers of the slate wing by the red hall, the brown gables that take turns with the pink dormers on the northern wing, the white summer house in the northern yard, the fountain and flags before the entrance (T46), the terrace door and long glass front of the western wing. Not seen: the front towards Sten Sturegatan, hidden by trees; its dormers are from the aerial photo.

## The county's administrative court, Sten Sturegatan 14 (T40)
Main house about 865,470, set-back front about 885,508, wing towards the street about 893,532. Source: [court-front], a photo from before the rebuilding of 2023 to 2025, autumn, thin cloud. Its place was found by the shape of the house in the air photo of 2025 (a).
- **Red-brown brick**, `#a1705b` in light, `#93644c` in shade: broad upright piers from the ground to the top floor, brick between the windows as well. No white.
- **Five floors in the main house.** Windows in groups between the piers: large ones, and narrow ones side by side with small upright fins of brick between them; pale grey metal panels `#b9c3c3` between the two floors under the top one. Under the roof a band of low windows from pier to pier.
- **Over it an attic of blue-grey standing-seam sheet** `#91a7b4`, set back, and on that a second one under a thin dark roof that sticks out.
- **The entrance** is a bay of blue-grey glass over floors two to four, above a glass porch on the ground floor.
- **The wing: two floors of brick, and on them two floors entirely of blue-grey glass** in upright panes with dark bands at the floors, standing out a little over the brick.
- **Before it** a wide pale forecourt of slabs `#e3ddd7` and of setts `#b4aca0` near the street, small patches of lawn, a young tree in a square frame of dark posts, bicycles by the door. Old trees along the street further north-west (air).
- **Since then**: rebuilt and extended by Peab for Skandia Fastigheter: an extension of four floors, 2,200 to 2,300 m² in all, a new entrance, solar cells on the new roofs, done by the turn of 2025 to 2026 (w: [Peab](https://peab.se/projekt/forvaltningsratten-pa-heden-goteborg/), [Skandia](https://www.skandiafastigheter.se/om-oss/inspiration/social-hallbarhetsinsats-i-goteborgsprojekt/)).
  In 2025 solar cells lie on a long roof at the back, about (898,467) to (922,497), probably the extension (a) and a terrace with plants on the wing (air). No photo of the finished fronts found.
- **The finished front** stands on the owner's page after all ([court-hall], 2025 or later): before the set-back front a **hall of one floor** (roof 8.5 m above the sea), glass from pier to pier under a band of grey-brown brick in relief, the entrance towards the wing under a glass roof on white posts, a raised step with railings before it, boxes of stone with flowers.
- **The end towards the side street** ([court-end], during the work): the glass wing over brick, one bay like the front's, a blank shaft of brick, and glass again on the two upper floors at the back. The northern block has no sheet on top, its end over the hall is blank with one upright strip of windows.
- **Heights** (base map, above the sea; the pavement 4.0): northern block 23.1, main house with its sheet storey 24.9, the wings 21.4.
- **Roof** (aerial photo 2025): a sunken yard with three rows of white coolers on the northern block, a long flat house of machines under a dark roof that sticks out, a terrace with tables on the glass wing, three fields of solar cells on the new wing behind, an open yard between it and the main house.
- **Built** (T40, `src/features/landmarks/administrative-court.js`). Guesses: the windows of the northern block (as the front's, with blank brick above), of the back, the yard and the new wing. The sign boards are blank.

## Round Opalen, Skånegatan (T40)
- **The hotel tower, 1055,625**, 50 m: **nearly white** `#e4e3e0`, a close grid of pale panels with small dark windows in some of them, about ten floors (a), above them a band about five floors high (a) in blue-grey glass `#6a8292`, the line between them level; the narrow end is grey and closed, with one thin upright strip of glass. *Game*: dark grey bands from top to bottom.
- **Three slabs beside it, 1015,650 to 1070,740**: **long sides of dark window bands, cut by one or two upright piers of red-brown brick**; south-west ends half brick, half windows, on the two eastern slabs with blue panels and balconies one above the other; flat **green copper roofs** with a set-back top. The westernmost has blue awnings. *Game*: beige plaster with small single windows.
  The Opalen in [post-war buildings](post-war-buildings.md) is probably these slabs (a), not the hotel tower.
- The taller house at 1095,765 was behind scaffolding; since then raised to 36.8 m under a flat dark grey roof (aerial photo of 2025). Its finished front is not in any photo seen here.
- **Built since** (T40, `src/buildings/districts/opalen.js`), from this photo and the one from Burgårdsplatsen in [centrum](photos.md): the four slabs are of 1963, the hotel of 1964, raised by five floors in 2007 (w).
  Homes have blue bands between the windows, two stacks of balconies between fins of brick on the south-eastern side and one on the end towards Sten Sturegatan; the offices at Engelbrektsgatan bands of brick. In 2025 the
  offices have a dark grey roof inside a green edge. The map gave the low terrace behind them, 1027,664, the height of the slab.
- **Öster om Heden**, the stepped houses of 1989 to 1991 (950,560): shape and brick are close. Real: roofs and top floors in **blue-grey sheet** `#9aa8bd`, the game's nearly white; **rows of glazed bays** down every step, planted terraces, yards full of trees and round paved places.
