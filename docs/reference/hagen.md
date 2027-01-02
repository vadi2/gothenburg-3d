# Hagen

West of Sandarna, north of the tram and the motorway, just beyond the old edge of the map (x -4180 to -3973, z 2785 to 3130). Read off the City of Gothenburg's
air photo of 2025 and base map (CC0) and OpenStreetMap on 25 December.

- **Långedragsvägen** has the shops and offices. 24: dark grey roof, only its south wing red. 22: a bakery, dark grey roof. 20: a low roof, pale grey. 18: a gambrel roof with orange
  tiles, one floor and two in the roof. 21 and 23: orange-brown tiles, a wide box dormer to the north. 31: grey. The house at (-4090,3085): orange tiles, two eight-sided turrets under
  ochre roofs on the street side and a round red dormer between them. Asphalt round all of them.
- On an air photo a steep slope to the north lies in its own shade and looks nearly black. The colour of a roof is that of its south slope.
- **The villas** stand on Platinagatan, Silvergatan, Bronsgatan and Malmgatan: orange, brown and grey roofs, most with gables across the ridge, read one by one (`src/buildings/districts/hagen.js`).
- **Heights** come from the city's survey (eaves). Two that the map only guessed, and got far too high, were judged by their shadows: (-4089,2916) and (-4158,3023).
- **The walls are a guess**, on the shops as well as the villas: no open photo of them was found.
- The allotments between Långedragsvägen and the tram, and the houses west of x -4180, are in `pipeline/grimmered_grounds.py` and `beyond_edge.py` (T70).

## West of the villas along the tram: Carnegie Äng and round it (T69)

671 houses, garages and sheds stand here in place of the plain boxes of `outskirts.js` (`pipeline/hagen-west.json`, `src/buildings/districts/hagen-west.js`): 215 homes in 50 rows on Viggstigen and its neighbours,
x -4990 to -4640, z 3560 to 3930, 127 wings of theirs, and 90 villas: x -4775 to -4700 north of them, z 3090 to 3130 as far east as x -4590, and x -4830 to -4540 south-east of them, down to z 4130. The villas between are in
`grimmered-villas.json` (T70); the five rows of terraces that were single houses there are cut into homes here, and 24 small annexes, garages and sheds beside its villas are added.

- **From brokers' notices** for Skrattmåsgången 18, 22, 24 and 57: built 1977 and 1979, two and a half floors, a balcony on the upper one towards the garden, roof tiles, walls of sand-lime brick and wood
  (one says sandstone and wood). None says which part is wood or what colour it has: the pale brick in the game is a guess, and there is no wood yet but on the balconies.
- **Measured in the city's base map and height model:** outlines and eaves. Two kinds of row. The tall one has eaves at 5.6 m, and between its gardens wings whose roofs fall on from there to 3 m, 4.6 m further out: a slope of 0.58,
  which the main roof has too here. The low one has eaves at 3 m. Homes are 7.2 m wide, or 6.2 m in some low rows; the rows were cut in equal parts, and each part has a dormer of its own in the photo.
  Garages and annexes dug into the slope that get less than 1.9 m from the height model are 2.3 m, a guess.
- **Seen in the photo of 2025,** roof by roof: ridges, gables, dormers, the colour of each roof (many homes have new tiles beside old ones), solar panels on 27 homes and six villas, and the walls of villas where a strip of them
  shows. The walls of the others are a guess: eight in ten white and the rest cream, as among the 36 that show (28 white, 6 cream, 2 yellow). The panels on the homes are one rectangle each, though several go round a dormer.
- **A guess:** where doors and windows are. The way into a home in a row is on its north-west side.
- **Two boxes of the outskirts had no house:** a gravel yard at -4965,3597 and a playground at -4921,3918.
- **Fences, walls and hedges** are the city's survey (`pipeline/plot_edges.py`), here and in the rest of western Hagen; how high the hedges are is a guess.
- **Not there yet:** drives and the paving between the rows.

## The hill, the church and the school (T69)

187 houses, garages and sheds in place of the boxes at x -5005 to -4766, z 2930 to 3560 (`pipeline/hagen-church.json`, `src/buildings/districts/hagen-church.js`): four rows with 41 homes, five blocks of flats on the hill,
Hagenskolan and the preschool across the road, Älvsborgs kyrka with its parish hall (`src/features/landmarks/alvsborgs-kyrka.js`), and 66 villas.

- **Measured in the city's base map and height model:** outlines and eaves. The church has its eaves at 35.8 m above the sea, the parish hall at 34.4 m, the old school at 40.3 m.
- **The church, written on the parish's page** (svenskakyrkan.se/vastra-frolunda-pastorat/alvsborgs-kyrka): burnt on 20 January 1918 down to the chimney and the outer walls of granite, built again in 1919 after Yngve Rasmussen's
  own drawings; long white plastered walls, a choir that stands out, large roofs of tiles with dormers, a slender tower with a spire, tower and gables of brown impregnated wood. Swedish Wikipedia has 1917 for the first building.
- **Seen in the city's photos of 2019, 2021, 2023 and 2025:** two broad dormers on each side of the nave, a lower west end and a lower choir, a chimney at the east end of the ridge, a gabled porch on the north side, a roofed passage
  from there to the parish hall, a spire of green copper that starts broad and goes on as a thin needle. That of 2021 looks at it from the south, from a slant.
- **From shadows in the photo of 2025:** the corner of the school's eaves, 10.7 m above the ground there, throws 14 m. By that the church's ridge is 12 to 13 m above the ground, the tower's walls end at 20 m and the spire at 31 m, all within a metre or two.
- **The parish hall,** seen in a photo on the parish's page: white plaster over red boards, white barge boards, pointed windows that stand up into the roof, awnings, a red box for the air on the roof. Permit 1954, more built in 1984 and 1985, with the passage.
  The same photo shows the school in the background: yellow plaster with a foot of granite under an orange hipped roof.
- **Seen in the photo of 2025:** the roofs of the villas, one by one; a dormer on both sides of every home in the rows and half-hipped ends, on orange tiles in one of the four; the brown shallow roofs of the flats, cream walls and white balconies on two of them.
- **A guess:** the windows and doors of the church, its walls inside the tower's foot, on which side three of the blocks have their balconies, the walls of the rows, the preschool, the new school wings and the villas.
- **Not there yet:** the houses with dark flat roofs at x -5110 to -4980, z 3300 to 3400, and the grey blocks west of the flats, beyond the end of the height grid; paths.

## The last houses before the edge of the height grid (T69)

16 houses in place of boxes at x -5018 to -4919, z 2948 to 4063 (`pipeline/hagen-edge.json`, `src/buildings/districts/hagen-edge.js`).

- **The school at -4945,3950,** in seven parts. Measured: outlines, and eaves at 11 m in the north, 12.8 m in the middle and 14 m in the south, with lower parts of 4 to 5 m along the yard. Seen in the photos of 2021 and 2025: orange tiles on the hipped north
  part and on the western half of the middle, dark flat roofs on the rest, a strip of red sheet to the east, black solar panels on nearly all of it since 2021. The western half falls to the west; how steep is a guess. The storey set back on the north part is left out.
- **The long house at -4990,4007:** orange hipped roof, balconies to the north, gardens to the south, white walls where the photo of 2021 shows a strip. Its western end stands 10 m past the grid, where the ground is coarse.
- **The yards round them:** car parks, lanes, the schoolyard and the sand yard, traced off the photo of 2025 as far as x -5007 (`pipeline/asphalt_yards.py`). Not there yet: the green rubber and the play things east of the school.
- **The preschool at -4978,4047:** a shallow brown gable; the fenced sand yard south of it says what it is. **The flats at -4976,3056** are one of Tigerstigen's blocks, below. **The villa at -4961,2963:** dark, with a gable on both sides.
- **A guess:** all other walls, doors and windows, and how the ridges stand on the villa.
- **Left as they are:** the villas at -4603,3335 and -4537,3306, whose uphill wall is two metres in the ground. The survey has their eaves no higher than the game: they are built into the hill.
- **Not there yet:** the block at -5010,4064. The two at -5011,3016 and -5054,3058 are with Tigerstigen, below.

## Lokattsbacken and Tigerstigen, west of the school (T69)

141 houses, garages and sheds in place of the boxes at x -5203 to -4960, z 3240 to 3558, and x -5110 to -4960, z 2950 to 3180 (`pipeline/lokattsbacken.json`, `src/buildings/districts/lokattsbacken.js`), beyond the height grid of the city, on the coarser ground as it is drawn there (`far_houses.py`): four towers in two pairs, four long blocks of flats,
36 two-storey houses like boxes with their sheds and links, three rows of homes, and four villas; on Tigerstigen, north of them, five long blocks round a green, with their rows of garages. The street names are OpenStreetMap's.

- **Measured in the city's base map and height model:** outlines and eaves. The towers have their eaves at 49, 52, 48 and 45 m above the sea, five or six storeys. Two of the long blocks go down the hill in three steps, 1.1 and 1.7 m each.
  The rows have eaves 2.3 m higher on the side of the way in than on that of the garden, so their ridge stands off the middle.
- **Seen in the photo of 2025:** white walls on towers, blocks and boxes; dark grey flat roofs with a white edge on the boxes; brown-grey roofs on the flats, a white one on the northernmost tower; solar panels on four blocks' slopes, on that tower and
  on two of the boxes; balconies on the south or the west side of the long blocks; brown tiles on the rows and two of the garages, a white roof on one garage.
- **Tigerstigen's blocks, seen in the photos of 2019, 2021, 2023 and 2025:** cream walls, flat roofs of grey-brown felt with white edges, a top storey that stands back 4 to 6 m on the western side (of the northernmost block on the southern).
  The survey has eaves of one height all round, 45.5 to 48.1 m above the sea on the highest one, in three steps; the top storey throws a shadow of about 4 m on the lower roof, by which it is one storey higher.
- **A guess:** the height of the lower part between the two towers of each pair, which the survey leaves out: four storeys, as high as the balconies beside it, which it has. Where doors and windows are, and the walls of the rows and the villas.
- **Not there yet:** the beech hedges round the gardens of the boxes, the terraces on the towers' tops, the notches in the edge of Tigerstigen's top storeys, the yards between the blocks.

## The villas west of Lokattsbacken, to x -5525 (T69)

793 houses in place of the boxes north and west of the tram line, x -5525 to -5000, z 2900 to 4095 (`pipeline/western_villas.py`, `pipeline/hagen-far-west.json`, `src/buildings/districts/western-villas.js`): 382 villas, 26 homes in rows, 383 garages, sheds and wings, an office and a shop.

- **Measured in the city's base map and height model:** outlines and eaves. The survey has no ridges.
- **Read off the photo of 2025 by a program:** the colour of each roof, and its shape. The sun stands in the south-west, so two slopes of one roof differ in brightness where they meet: the program tries a ridge along the house, one across it, and hips. Of 301 villas farther east
  that had been read by eye it gives 231 the same shape. All 382 were then looked at in the photo, and 113 of them corrected or confirmed by eye: mainly dark roofs so shallow that both slopes are equally bright, 46 of them called flat.
- **Five rows of homes at x -5490 to -5395, z 3230 to 3400,** one storey high, each home a step behind the next and with a roof of its own colour. The survey has one outline for each row: the program cuts it at the walls between the homes. Of the last six homes of the western row
  it has only corners: they are copies of the one north of them, set where their garages stand.
- **A guess:** all walls. As many are white, cream, yellow, red and grey as among the villas of Grimmered that show theirs. Doors and windows are guesses as well.
- **Garages** from here to the sea and in Önnered, 979 of 1,236, open where the photo of 2025 shows paved ground before a wall (`pipeline/garage_fronts.py`). Most of the others are huts on a lawn, or stand back to back; these open by lot.
- **Not there yet:** solar panels, dormers, hedges and fences, the lawns' beds.

## The shops south of the tram line (T69)

140 houses in place of the boxes at x -5525 to -4940, z 3640 to 4205 (`pipeline/western_villas.py`, `pipeline/hagen-shops.json`, `src/buildings/districts/hagen-shops.js`): 21 shops and halls, six pieces of an office, a parking deck, three blocks of flats, two preschools, 42 villas, the rest garages and wings.

- **The green office by the crossroads,** (-5050,3820): seven roofs of pale green sheet round a court with a bare rock in it, low towards the streets and high towards the court, with a hall of glass at the bend. **Measured in the city's survey:** the outlines, in pieces that the program
  joins, and the higher eaves. **A guess:** how high the lower sides are, all walls and windows.
- **Round that office and the shop south of it** (`src/yards/far/hagen-offices.js`, traced on the photo of 2025): reddish slabs in the eastern court, lawn and grey paving in the western one; the way between the offices and the rock, its two beds and its turn in
  the south-east; the car park along the eastern wall with its hedge; the strip of shrubs and the point of lawn before the shop, (-5208,3945). Three pieces of `pipeline/far-paving/hagen-shops.json` lay on the courts and are gone: `far_drives.py` would bring them back.
- **Measured:** outlines and eaves of the others. **Seen in the photo of 2025:** flat, ridged or hipped, and the colours of the roofs. Two halls whose outline holds two roofs are cut where these meet. The hall of three
  gables at (-5280,4063) is faded pink sheet with ribs, paler than any other red roof there; the strip in its middle has solar cells and white boxes for the air, which are not in the game yet.
- **A guess:** walls, windows, doors, and what is a shop and what a workshop.
- **Not there yet:** signs, loading bays. The car parks are below.

## Between Hagen and the sea, and western Påvelund (T69)

2,051 houses in place of the boxes at x -6000 to -5525, z 2500 to 4205, x -5525 to -5000, z 2500 to 2900, and x -6000 to -5000, z 4205 to 5168 (`pipeline/western_villas.py`, `pipeline/hagen-coast.json`, `pipeline/pavelund-west.json`; looks in `src/buildings/districts/hagen-coast.js` and
`pavelund-west.js`, the villas in `western-villas.js`).

- **Measured in the city's survey:** outlines and eaves. A row in steps is cut where one home stands back from the next.
- **Seen in the photo of 2025:** 15 homes on the shore at z 2500 to 2560 under pale blue sheet, their ridges across the row; three rows round a green at (-5580,3270) under black felt and two under pale green sheet, with courts; four long cabins at (-5950,3235); the halls of the tram depot,
  the largest 118 m from corner to corner, and the workshops north of it; a crescent of shops with the tall house across the street, x -5710 to -5640, z 4095 to 4160; Påvelund's school, one new wing like a wedge, and south of it a pit where a hall was being built.
- **Roofs of the villas:** by the program of the section above, and 258 of them set by eye where it was unsure.
- **Heights:** the tall house at (-5708,4096) has its eaves 17.2 m up, the school's new wing 7.9 m.
- **A guess:** all walls but for the white ends that show, windows, doors, and which rows are of brick.
- **Too new for the survey, or not in it (photo of 2025, `western-villas-seen.json`, "more"):** two dark halls full of solar cells and a pale one between them at (-5035,4340), 5 m by their shadows; nine narrow garages in a row at (-5326,4870), one long triangle in the survey;
  fourteen more between those of the survey at (-5264,4814), so that both rows are closed. The long row at (-5500,4720) is 6.5 m to the eaves by its shadow, not 4, with terraces on a lower part to the south. Its north slope only looks black: that is shade.
- **Pärt Antons gata, x -5740 to -5600, z 4640 to 4900** (`src/buildings/districts/onnered-rows.js`): 15 rows of 1972-73 in upright panels, a colour for each front of a home, under roofs of one slope, as in the photo by Magnus Haglund in the city museum's programme, volume 3, part 6, page 24. In the photo of 2025 the
  balconies are on the side of the carports. Which home has which colour, and the side of the gardens, are a guess. The 15 outlines beside them that the survey has as houses are carports, open to the lane, with a store behind: they are cut in two, 2.6 m of the 8 m for the store, which is a guess.
- **The petrol station at (-5624,4275):** the shop is in the survey, the roof over the pumps is not. That it is a roof on posts, not a wing of the house, is read from that; how high it is, is a guess.
- **Yards there** (`src/yards/far/onnered-north.js`): four car parks with as many cars as in the photo, the school's ball court and climbing frame at (-5339,4570). **Pitches** (`HAND` in `pipeline/far_pitches.py`): one of turf and one of asphalt in a fence at (-5325,4797), a green tennis court
  with a red border at (-5831,4825), a field with a small pitch in it at (-6541,4313).
- **Not there yet:** the school's new hall south of the wing, balconies, hedges and fences.

## Hedges from Hagen to the sea and in Önnered

54 km of hedges in 2,906 pieces, where the city's survey has them (`pipeline/far_hedges.py`, `public/data/far-hedges.json`, to half a metre). How high each is, 0.8 to 1.7 m, is a guess. The survey has some 100 km of fences and 40 km of walls there too:
not drawn yet, as those of `plot-edges.json` stand on the height grid, which ends at x -5008 and z 5168.

## Paving from Hagen to the sea and in Önnered

4,500 pieces, `public/data/far-paving.json`, by `pipeline/far_drives.py` from the photo of 2025 and the edges of streets in the city's survey. What tells ground apart in that photo, measured in ten places: of all its light, asphalt and concrete have 0 to 3% more red than blue, the floor of a leafless
wood 4 to 5%, a worn field up to 6%, sand 6%, a meadow 10%. Over 1.75 m the light of asphalt varies by less than 2.2%, that of a wood by 4% and more. Rows of homes: a lane of 4 to 5 m on the side of the doors, patios of pale slabs of 15 to 40 m² on the other, a car park with garages at the end of the lanes.
Surveyed trees that no crown was seen of from space and that stand on asphalt here are gone in the photo; those in beds between the bays are not.

## The colour of the walls from Hagen to the sea and in Önnered

Nearly all white, and that is right. The photo of 2025 shows the south wall of houses some 300 to 500 m north of the plane's path (z about 3200 to 3450, 4220 to 4470 and 5280 to 5530). Of the 96 with most wall to see, 72 could be read by eye:
59 white, 8 cream, 2 of red brick, 2 red, 1 yellow (`western-walls.js`). The others get a guess with the same shares. A program that took the colour off that strip read roofs and patios as often as walls.

## Boats, car parks and yards from Hagen to the sea (T69)

Traced on the photo of April 2025, after T77 had compared the game with it from straight above. Beside each place, what the photo shows and the game now has:

- **Långedrag's northern boat yard, (-5580,3010):** one field of grey gravel with some 450 boats in rows, most of them bow to the east-north-east, white or under blue, green and grey covers (`pipeline/boat_yards.py`, `src/yards/far/langedrag-boats.js`). Two more boats on land at Hinsholmen's beach, (-5011,2482), bows to the west.
- **Car parks,** with as many cars as stood there (`src/yards/far/hagen-car-parks.js`, `hagen-carports.js`): five double rows on worn grey gravel at (-5945,3690), without lines; asphalt at (-5190,2578), (-5030,2474), (-6430,3340), (-5799,3872), (-5205,4009), (-5127,3828) and (-5004,3910);
  round the parking deck at (-5057,3852) and on top of it; under and between the carports at (-5040,2985).
- **Yards:** the reddish square between two rows of trees at (-5654,4017); the schoolyard at (-6420,3805) with sand, green rubber and a ball court with round ends, 9 x 20 m, between boards; the ring of paths and the court at Lokattsbacken, (-5150,3370).
- **The terrace at (-5201,3091):** 13 homes under one ridge, brick red, with two darker homes at the west end and a few paler ones in the east. Where one home ends and the next begins is a guess: 13 of equal width.
- **A guess:** how high the boards round the ball court are (1.1 m).
