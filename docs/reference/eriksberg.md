# Eriksberg: east of the crane, and the old harbour

The harbour itself, with the halls and Kronjuvelen, is [further down](#the-harbour-west-of-the-crane).

Homes and offices from the 1990s on, in and round the old shipyard. **Real: dark red and brown brick next to white, grey set-back top floors, a wooded ridge in the middle and car parks. In the game: plain white blocks on open lawn, and two towers in cream.** Roads and outlines are right.
Sources in [photos.md](photos.md): [eriksberg-air], a drone photo in a city brochure of 2022, spring, bare trees, sun from the front; brick from [browser-finds](browser-finds.md) S3. **Seen** = in the photo, (w) = written, (a) = assumed. Hazy and against the light: colours are a direction.
Compared in Standard on 0ec170b from -2912,150, 62 m up, yaw 183, pitch -17 and from -2950,330 at eye level, yaw 190. Not in Cinematic. **The houses and the tower are built since #756** (seen on fdd8836); the ground is still lawn. The match of houses to positions is by their order in the picture (a).

| Place x,z | Real | In the game |
|---|---|---|
| **-2856,416** office | Long slab of four to five floors in **dark red brick** `#47454e` (against the light), flat pale roof `#9fa098`, rows of white windows | Pale plaster grid |
| **-2924,440 and behind** Eriksbergsgården | The shipyard's old head office: brown brick wings of four floors in a **half circle round a drive**, with a stone middle part, green copper edges, round lawn in front, big old trees. (Read from the north, against the light. [From the south in sun](#the-slope-above-sannegårdshamnen-from-the-air) the curve is pale beige and the west wing white, only the cube brick: that photo counts for the south sides) | A low red house and dark glass and sheet blocks |
| **-3006,385; -3017,414; -2990,358; -2963,497** and neighbours | Four to six alike houses one behind the other: **white plaster, five floors on a foot of red brick**, a **set-back top floor in grey sheet** `#626f80` with a slightly curved roof, black balconies at the short ends, thick grey pipes on the roof | White with small windows; no brick foot, no grey top, no balconies |
| -2785,392 and north | **Curved block along the road**: white glazed balconies in six rows between slim white uprights, brick at the ends | White houses, no curve of balconies |
| -2776,471 | Long house in **dark red brick**, seven floors, white balconies stacked in many columns, glass top floor; four rooms over the stairs in grey sheet on the eastern edge, 3.3 m above the top floor (base map) | White |
| towards the river, -2736,549 and west | Brick and cream houses under **orange-red hipped roofs** `#b18a8b` in haze | White and grey, some red roofs |
| **-2828,242** hall | Old workshop in orange-red brick `#b27f5f`, saw-tooth or glass strips in the roof, a car park in front | Built (T48), see [the park](#by-sannegardens-park-from-the-air-t48) |
| **-2956,415** tower, 72 m | Brf Celsius, finished 2024: **23 floors in light grey brick** (w, [brochure](https://peabbostad.se/siteassets/projektbilder/celsius/broschyr-brf-celsius.pdf)) with metal details that age, a glass cube on top, shared terraces on floors 7, 22 and 23. Still a building pit in the photo | Cream plaster, balconies like a block of the 1950s |
| -3129,512 Kronjuvelen, 85 m | Under construction in the photo, in scaffolding; finished: see below | |

## Ground
- **The ridge between the two roads is a thicket**: birch, willow, bushes and some pines, 5 to 10 m high, with rock and rough yellow grass `#8a7e63` at the edges. In the game open mown lawn with nothing on it. This was the largest difference from the air. **Since #840 (c1d45422) the thicket is there**; the bushes under the trees are closed now (T02, 25 December).
- **Car parks** at about -2925,250 and -2990,290 (a): asphalt `#89867b`, white bays, 10 to 30 cars, a row of small trees on both sides. Bays, asphalt and cars are in the game (`parking-bays.js`, from the mapped bays); the trees are not.
- Östra Eriksbergsgatan: two carriageways with a grass strip and a row of thin trees between them, a second row at the footway. The game has the rows.
- A dry stone or concrete wall by the open field to the west.

**Order by effect:** the thicket on the ridge; dark red brick on the office and the long house; brick foot and grey top floor on the white houses; light grey brick on the tower.

## The quay and the courts behind it, from the air (T48)
Source: the city's aerial photos of 2015, 2017, 2021 and 2023 (open data); 2017 and 2021 lean so that north walls show, 2015 and 2023 show south and west walls. Not seen from the street.
- **East of the villa** (-2926,594; -2937,617; -2965,627; -2996,602; -3000,645): **orange-red brick** under low hipped roofs of grey sheet, white balconies in stacks. The game had white and cream, one under a red roof.
- **The office Sjöporten** (-3045,649): orange-brown brick, one very low grey roof with a hip at each end (in the game a skirt round a flat top, as the house is so wide), a shaft at the north-west corner that rises above it under a low pyramid of the same sheet. No balcony is seen on it, though one drone photo was read so before.
- **-3073,598**: duller brown brick, even rows of windows, a flat dark roof.
- **-2866,580**: pale walls to the north and east; its roofs and those of the court beside it: [quay-courts.md](quay-courts.md). **-2736,549**: brick in the middle of the north front, all white round the yard; now in seven parts, on the same page. **-2688,551**: brick at the north end, red roof.
- **Four white point houses** (-2709,452; -2718,490; -2748,491; -2740,451): a body of 13 x 14 m under a **low pyramid of dark grey sheet**, 20 m to the eaves; to the north-east a wing of 5 x 6 m and to the north-west one of 2.4 x 6 m, **a storey lower with a terrace on top**; a wide stack of balconies in the middle of the south side. In the game they were one outline of an L under one pale roof, without the western wing. **Five north of them** (-2739,416 and on): white, flat white roofs, brick on the lowest floor, the top floor set back behind terraces, 1.8 m to the north, 4 m to the west, 5 m to the south, with two fields of solar panels on it; on the eastern one they join into an L. Built like that since 31 December 2026, as are the panels of the curved house at -2785,392, its wing, the row houses at -2779,313 and the plateau block at -3593,879: city aerial photo of 2025, right to about half a metre, in `src/buildings/districts/eriksberg-solar.js`. The four of one plan share one top floor, a mean of the four; that it is 3 m high is assumed. Not made: the strip of terraces a floor lower along the curved house's western side.
- **The two long houses with their ends to the quay** (-2965,627; -3000,645): 15.6 m to the eaves as the base map has both; the western one stood at 23 m. Low ridge of dark sheet with a raised strip along it, a pyramid over the southern end, and on either side of that end **a bay of dark glass, 9 x 2.8 m, with a terrace on top**, seen lit from the side in 2021 and with parasols in 2023. The two east of them (-2937,617; -2913,596) have a wide stack of white balconies on the end instead.
- **The white house with two arms** (-2985,535): dark felt, solar panels, a white head of the stairs where the arms meet and a grey one by the end of the eastern arm. In the corner between them three terraces 9 m under the roof, and a low part with a garden on it. Balconies along the street to the west. It was one block with a flat sheet roof over all of it.
- **-3032,475 and -3012,463**: brown brick to the north. **-3020,511**, 38 m: white, striped with balconies to the west.
- **-3073,598**: on the dark roof a pale gangway from end to end with short ones to some fifteen hoods. In its corner to the street a garden behind pale walls of 1.6 m or more, about 2 m above the street by the stair in the city's survey: two lawns, three beds of shrubs, a dark terrace with seats. In the game it lies level with the pavement, without that stair.
- **-3098,537**: a house of the old yard, brick, 7.4 m to the eaves, a steep dark roof. To the north, from the west: a white gabled dormer, a small one, a wide white gable, a small one, another gabled dormer; then a wall against fire, and east of it paler sheet on the southern slope. Three white stacks by the ridge. By the north-eastern eaves lies a pale triangle in all four photos (2017 to 2025): painted, what it is nobody has seen from the street. The game had an office of 17 m.
- Heights of all these are the measured ones since this round (Eriksbergsgården, -2930,443, has two parts since: [uneven-west.md](uneven-west.md)); -3059,523 is 28 m, not 17, which its shadow of 2017 bears out.

Assumed: brick on all sides where only the north and east sides are seen; the hue under haze; where balconies hang, except to the west of -3000,645; the shaft's height (23 m); that the wings of the four point houses are one storey lower and the bays of glass 13 m high (from their shadows); the heights of what stands on the roofs.
Missing: dark recesses between the brick fields on the street fronts, the brick strip up the north side of the five point houses, the lower southern ends of the wings of -2996,602 (the base map has their edges 3 m under the others), the plant beside Sjöporten's terrace, the pergolas on the wings of the four point houses. (What was called orange parts of the roofs are the brick north walls, which the leaning photos of 2017 and 2021 show.)

## By Sannegården's park, from the air (T48)
Source: the city's aerial photos of 2015, 2017, 2021, 2023 and 2025 (open data). Not seen from the street.
- **The workshop hall** (-2828,242; 65 x 92 m): three bays of **eleven curved north lights** in pale sheet between walls of orange-red brick that stand as high as the ridges; then 4 m of blue glass, 4 m of red roof and 11 m of grey sheet at the south end. In the game a flat roof. Built in `src/features/landmarks/eriksberg-workshop.js`; top of the walls 8.1 m as measured. Assumed: teeth 2.3 m high, every window and gate, which way each part of the south roof falls.
- **Four rows of homes** (-2750,177; -2751,242; -2751,307; -2779,313): grey sheet at a very low pitch, **red brick at the south ends**, small yards with sheds. Light long walls and brick at the north ends too are assumed. The sources disagree on the height: the city's base map gives the first three 5.8 m to the eaves and the fourth 8.3 m, but the shadows of the three give 8 to 10 m. They stand at 8 m here.
- **The tower** (-2789,142), 41 m: white, balconies from end to end to the south. **The long house** (-2709,111): white, balconies from end to end to the south, its east end round.
- **The two shop halls** (-2823,-160 and -2729,-239), by Gert Wingårdh, 2001: each has **one flat roof of grey sheet that leans**, 5 to 6 m high on the side away from the car park and at the ends, up to 10 m (west) and 8 m (east) at the middle of the fronts (base map, "Takkonturer"), an oval lantern on the western one. Before the middle of both fronts **a red-brown timber frame**, 10 to 13 m deep, hangs a metre higher on pairs of leaning posts; white in the aerial photo of 2023, in 2025 one sees through its rafters. Walls to the car park: pale concrete below, grey-brown boards between red-brown rails, upright battens under the roof; glass only in the entrances, red-brown boxes (photo of 2012 in Fastighetssverige, 16 October 2012). Built in `src/features/landmarks/eriksberg-shops.js`. Assumed: the walls to the streets, the entrances away from the inner corner, the two goods doors on the eastern hall.

Missing: the terraces cut into the roofs of the rows, solar panels, the tower's yellow recess.

# The harbour, west of the crane
Photo eriksberg-harbour, a drone picture with evening sun; game -3060,900, 70 m up, yaw 355, pitch -12, in Standard on fdd8836. **Real: shipyard halls in brown plaster and dark sheet with a red-brown brick tower behind them. In the game: white and cream palaces with green and red roofs.** The number is the place in `buildings.json`. The light is warm and low, so colours are a direction.

| No., place x,z | Real | In the game |
|---|---|---|
| **13714**, -3157,692 (64 x 144 m) the long hall to the left | Dark: a long sheet roof `#293b51`, an upper storey with open steel frames, red-brown brick below, a front of dark glass towards the water with a terrace before it | A white palace |
| **14000**, -3111,657 (61 x 116 m) Eriksbergshallen | One broad gable towards the water in **apricot to red-brown plaster**, `#634945` in evening shade, with a **window grid nearly as wide as the gable** and large letters above (leave out or invent). Shallow gabled roof in grey-blue sheet `#617186`, long side lanterns, a row of round vents | A cream palace with a green roof |
| **14004**, -3071,669 the villa hotel | Two floors in **grey-blue boards** `#5e707b`, white corners and window frames, hipped and gabled **orange tile roof** (`#7c3e27` in shade) | Pale turquoise; shape nearly right |
| **14024**, -3129,512 Kronjuvelen, 84.7 m | Finished. **Red-brown brick** `#54454c` in shade, an even grid of equal windows with pale frames, the top floors in bluish glass, set back (the architect's text and pictures give brick piers up to the rim instead, see [the mill](#the-old-flour-mill-and-kronjuvelen-close-up)) | Grey with bands then; on 88cd7bfe red-brown brick |
| Blocks behind | Red-brown and dark red brick, white balconies in unbroken bands, some white houses, flat roofs | White blocks |

**The hall once more**, photo [eriksberg-hall] (a drone photo, year not known) from -3076,851, 45 m up, yaw 351, field of view 23° (seven corners within 2 pixels, the roof's top within 10): on a42af9c9 the hall, its lettering, roof lights and ventilators, the two sails and the villa all fit. Left: low hedges in long boxes round the tables in front of the gable, and dense round trees.

**Built** (T08, round 40, `src/landmarks/eriksberg-halls.js`), after two sharper drone photos on the city's visitor site (goteborg.com, "Quality Hotel 11" and "Eriksbergshallen"). Measured in them against the width of each front, about 1 m either way; the map's heights are far too low:
- *Eriksbergshallen*: 34 x 111 m; eaves 11.8 m; two aisles rise to 13.4 m, then glass up to the nave's flat arch at 17 to 17.9 m; five bays, steel windows of 8 x 6 small panes in two rows; five white round ventilators on the ridge, low roof lights in rows; pale plinth; black block letters. Before it black tables between rusty steel boxes with grass.
- *The machine hall (hotel)*: brick to 15.6 m with a band of glass at 4.6 to 7.6 m, two storeys of dark glass to 23.6 m with a bow in the middle of the front, a glazed storey set back behind a roof terrace, a lantern with its ridge at about 31 m; on the east side white steel posts before glass, then brick with four rows of windows; white sails over the lane.
- *Villa*: grey-green boards, two storeys, gambrel roof in orange tiles, ridge 12.6 m; stair tower with a copper-yellow pyramid and a cross gable to the west, six yellow chimneys, a deck before the first floor.
- No photo shows the north ends, the west side of either hall or the villa's east side.

- **Left of the tower a wooded rocky hill** rises to about a third of its height (a); in the game lawn.
- **Quay**: pale paving, small trees in rows, parked cars along the halls, flagpoles; a floating stop with a white passenger ferry; sailing boats at piers on the east side; the red gantry crane to the right ([cranes](shipyard-cranes.md)).

### The first pier, the ferry stop and the propellers (was row 175)
**Built since #2628**: boats and stage looked at on 479e4324b.
Read off the aerial photo of 2025 (April, ±1 m) and the drone photo [eriksberg-hall] (summer, evening); the game in Standard on 1e02b8447, 30 December 2026.
- **Boats.** Along the pier's east side, x -3049 to -3011, z 725 to 825, lie **eleven sailing and motor boats** 8 to 14 m long, two of them 17 to 19 m, white hulls, some with blue covers, bows to the pier, sterns to thin lines in the water; two more along the quay at its root. There is a gap of 25 m in the middle in April; in the summer photo masts stand close together. Built on 30 December 2026: `src/landmarks/eriksberg-pier.js`, with the old ferry with tables on deck and the blue and white boat at the second pier. The rigs and heights are guesses.
- **The ferry's stage**: in the corner between quay and pier (-3070,741), a floating box of pale grey concrete or sheet (a), about 15 by 7.5 m, its long side turned to the south-west, a paler strip across the middle, railings round it, a gangway of steps and ramps to the quay. In the evening photo a white double-decked ferry with a blue stripe, about 35 m long, lies at it. Built, as high as the quay; the real one probably floats lower, with ramps. The ferry isn't built.
- **Two ship's propellers** lie on the paving, four blades each: a red one at **-3143,785**, 5.6 m across, and one of bronze at **-3130,768**, 5.4 m. The blades hang about 1.5 m up (their shadows); what they rest on can't be seen. Built.
- **The restaurant at the pier's end** (-3045,835): a brick house of 1956 with a brown rim, 6.5 m over the deck; along the water to the north-west a clad wing with a pale green roof; to the pier a **tower on a triangle**, 10.6 m, clad in dark brown with a green edge, windows behind white awnings to the east, two round windows above them; a white steel terrace with a stair, a glass veranda round the inner corner. Built in `src/features/landmarks/dockepiren.js` from the base map's heights and two photos from the south (alvstranden.se/hyresgast/fastigheter/dockepiren, 2024; one of about 2015). Assumed: the north and west sides (seen from the air only; [lundby] part 7 has a photo from there that the museum's site didn't hand out) and all under the tower.
- **The end of the pier**: a white lighthouse (-3014,904), about 8 m; a brick hut with a flat roof (-3042,896); five flagpoles in a row, about 11 m. Built, heights from the shadows. Missing: the tables, a white steel frame that the photo of 2015 shows (gone or moved in 2025), the four groups of piles in the water to the east. The deck is boards all over; the game's pier is pale.

**Order by effect:** the halls, the villa (#847) and Kronjuvelen are right on 3fb5b058. The brick block right of the villa is built (T48). Left: the hill's southern tip; the ferry at the stop, see above.

# The old flour mill and Kronjuvelen, close up
For T48. Sources: [valskvarn-plan], real photos in a plan of the city, taken by early 2016; [kronjuvelen-renderings], **the architect's drawings, not photos**, one of them drawn into a real drone photo. (r) = only in a drawing.
Compared in Standard on 88cd7bfe; not in Cinematic. From the hill -3085,350, 95 m up, yaw 195; -3248,596 yaw 62; -3122,572 yaw 52; -3085,430, 14 m up, yaw 122. **In the game place, height and brick are right.** The mill itself is built since (T48, [below](#the-mill-the-slope-and-the-school-as-built-t48)).

- **The mill of 1914 (w), now homes**: long house at -3063,533 (28 m) with wings behind it (-3041,545; -3026,474; -3012,463; whether -3020,511, 38 m, belongs to it is not known). Red-brown brick, about eight floors.
  - **A tower clad in bright green copper**, in two steps, stands by the southern half (about -3045,530, ±15 m, a) and rises 10 to 12 m (a) above the brick. It shows in the photo of the plan, in the drone photo and in the drawings. In the game: nothing.
  - Windows upright, dark, in small panes. **Balconies small, single, in dark steel**, not on every window. In the game white balconies in unbroken stacks.
  - A closed brick shaft like a wide chimney on the long side; a foot of pale stone at the street end (r); a storey of grey sheet and glass set back on the roof. In the game plain flat grey roofs.
- **The mill's white silo of 1951 is gone**: it is in the plan's photo, Kronjuvelen stands in its place (-3129,512). Don't build it.
- **Kronjuvelen**: 26 floors, red with a pattern of dark brick, the three lowest floors plain brick (w). **At the top windows three floors high between brick piers, like a crown** (w, r), a flat dark roof behind the rim. In the game the grid of small windows goes on to three set-back storeys in pale blue-grey.
- **The mill's old office** (-3098,537): two floors in dark red brick under a **pale grey** (r) hipped roof with dormers and a cross gable. In the game a plain gabled roof on a high plaster foot.
- **Bratteråsberget, west of the mill**: a steep face of dark rock with trees and scrub in every crack, on top one closed wood with a little bare rock (photo of the plan and the drone photo). In the game a closed wood by now; only the southern tip, about -3190,505, is still pale rock and grass (1e02b8447; T02, T46).
- The hall by the roundabout north of it is dull salmon red with green gates and a roof in two steps; in the game bright orange-red.

**Order by effect:** Bratteråsberget's southern tip; Kronjuvelen's crown; the office's roof.

## The slope above Sannegårdshamnen, from the air
For T48. Source: [sateri-plan], an aerial photo from the south in a plan of November 2016, summer, before the tower at -2956,415 and Kronjuvelen were built. The print is **very pale**: colours are a direction, white walls may be light grey.
Compared in Standard on 2b625d4b from -3043,1002, 432 m up, yaw 1, pitch -35, field of view 28 (the photo's own camera stood twice as far off); not in Cinematic.

| Place x,z | Real | In the game |
|---|---|---|
| **-2970,518; -2945,505; -2940,481**, three white houses in a row | To the south **a white frame round balconies from end to end**, on each floor, behind them walls in warm wood or ochre tones (a), a closed white strip near the east end. Roof one flat plane of grey sheet out to the edges; the set-back top floor known from the north does not show from here | Plain white wall, single windows, a blue-grey top floor all round, no balcony to the south |
| **-2912,520**, tower, 31 m | **Two parts**: in front a pale grey-green block `#c5cec9` with a field of balconies in the middle, their fronts **red, pink and yellow-green**, and a planted terrace with a pergola on its roof; behind it a white slab some two floors higher and wider, with few small windows | One cream block, even windows |
| **-2882,494**, one outline on the map, **two buildings**: cut it at about x -2869 | West part, the curve (x -2906 to -2872): **pale beige** `#e4ddd5`, four rows of small square windows, dark grey roof. East part, the arm (x -2867 to -2849, z 439 to 502): it belongs to the long office north of it, **red** west wall, **black** roof, a glazed top at its south end; a drive runs between the two | One building in brown brick, brown roof, green edge |
| -2856,416, long office, north half | West side **clearly red** in the sun; flat pale grey-green roof with rows of small lights | Dull red-brown |
| -2930,443, wing and cube west of the curve | The west wing white under a dark roof; the cube in the middle (about -2915,440, a) red brick | Brown brick |
| -2987,547, the house at the road | An open white frame with thin floors, a closed **orange field** at the west end, a glazed stair tower at the south corner | White with even windows, the orange field in the middle |
| The flour mill, -3060,523 and -3041,545 | Both south ends full of balconies, one or more on every floor; the yard behind them (about -3030,500, a) **under a roof of blue glass** | Bare brick ends; an open, dark yard |

The green copper tower of the mill (above) can't be made out: a stepped blue-white shape on the north part of -3041,545 may be it, bleached (a). T48 read -3020,511 (38 m) as white with balconies to the west from the city's aerial photos of 2015 to 2023 (above). In this photo nothing white stands out over the mill there, only a slab of about the mill's height with white balconies on both long sides (a; the photo leans). Not settled.
(Settled since: the tower stands on the long house, and there is no glass roof, see below.)
The workshop hall, the towers by the park and the quay's blocks are right.

Rows 1 to 4 and the mill's south ends are built: next section.

## The mill, the slope and the school as built (T48)
Sources: the two plans above, and the city's aerial photos of 2015, 2017, 2021 and 2025 (open data), in which each part was placed. Not seen from the street.
- **The mill's copper tower** stands on the long house at -3059,535, flush with the wall to the yard: 6.5 x 6.5 m, on it a step of 4.4 x 5 m. In the photos of 2021 and 2025 it is bright green. Its height, 7 and 11 m over the brick, is from the plan's one photo (a).
- **The rest of the mill**: a set-back floor of grey sheet and glass on the northern part of both roofs, flat roof behind the south ends; a closed brick shaft on the west wall at -3072,533, 3.9 m over the roof (base map); upright windows; single balconies of dark steel, and a wide one on every floor at the south ends. Which windows have a balcony is assumed.
- **There is no glass roof over the yard** (row above): it lies open in all four aerial photos. What looks like one in the pale print of 2016 may be a reflection.
- **The three white houses**: one flat grey roof out to the edges, no set-back floor; the stairs in a box on the north side, as high as the roof; solar cells in two fields to the south and a row to the north (2025; in 2021 only the rails). The colour of the wall behind the balconies is assumed, and which stretch of the frame is shut.
- **The tower**: the slab 31.3 m as measured; the front part 26.5 m, as its roof lies 5.7 m lower in the city's base map. The colours of the balconies follow the photo, but not floor by floor. The roof garden's beds are simplified, its pergola is left out.
- **The school is three parts since about 2021**: a grey link joins the curve and the arm where the drive ran in 2016. The roofs are brown sedum edged in green copper in 2025; the dark ones of 2016 are gone. The curve's and the arm's lie level (base map). Three boxes of one floor on them, 3 m high (a). The link's height is assumed. Colour and windows of the link are assumed. The curve has three floors above ground and a high foot in the game, the photo shows four rows of windows.
- **The long office** is redder, under a pale grey-green roof.

Missing: the glazed top at the arm's south end, the gutters and stairs on the school's roofs, the glass lifts west of the white houses, the open frame of -2987,547.

**The harbour railway at Pölsebo** (-4190 to -3973, 821 to 973), aerial photo of 2025 and survey: a bed of grey crushed stone 20 to 35 m wide in the west and below two road bridges, 10 to 15 m beside the yard, with a small plot of asphalt and a hut at (-4148,914); east of the bridge a level yard of grey gravel up to Västra Eriksbergsgatan, bushes at its
western end. By the laser scan the tracks there lie 2 to 3 m below the yard, behind a wall; in the game the yard slopes and the wall is lower (`src/yards/far/polsebo-rails.js`).
