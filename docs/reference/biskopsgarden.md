# Biskopsgården, Länsmansgården and Svartedalen beyond the edge of the map

x -4500 to -2600, z -3200 to 700: the part of Hisingen that `build_city.py` cuts off. Until 25 December the game drew a plain box there for every house. Now it has the 1531 outlines of Overture Maps
(`pipeline/beyond_edge.py`, strip `northwest`): the eaves of 1369 measured in the city's base map, the roofs in the colour of the aerial photo of 2025, and a look for each of the 202 big ones and 52 pieces of terraces
(`src/buildings/districts/biskopsgarden.js`).

## Seen in the aerial photo of 2025 (compared with 2019)

| Where (x, z) | What |
| --- | --- |
| Seven towers (-4400,-1299 to -4464,-1050) | 26 by 26 m with notched corners, 26 to 31 m high, dark flat roof with one long lift house; ochre fronts with upright bands of narrow windows |
| Six more (-4349,-925 to -4246,-854) | the same plan, 22 to 32 m, white to pale cream; solar cells on three; the one at (-4290,-826) stood in scaffolding |
| Slabs of three floors (-4302,-1175 and round it; -4459,-879) | about 11 m, low gabled roof of red-brown sheet, peach end walls, white balconies, up to 144 m long |
| The same in Länsmansgården (-4400,-3147 to -4342,-3002) | dark grey sheet, yellow brick end walls; one field of blue solar cells on the west side, 13 to 25 m long, on (-4421,-3015) three in a row; four small pale vents by the ridge and eight pairs of dark hatches on the east side, at the same places on all six; wide balconies on the west side only, eight on four houses, on the other two three broad ones and one at each end; low walls round patios along the east side, which the game does not have |
| (-4450,-2679), (-4406,-2708), (-4366,-2744) | grey-green sheet, walls of dark red-brown brick, white balconies |
| Three high slabs (-4218,-2146), (-4198,-2240), (-4176,-2331) | sand-yellow sheet, browner on the slope away from the sun, a red-brown rail along the ridge and four small dark boxes west of it; balconies on the west side. Roofs of the stair towers stand out 2 m on the east side (not in the game) |
| Four slabs of 22 m (-4066,-3074; -4062,-2985; -4058,-2897; -4086,-2806) | two under pink sheet, two under red-brown, cream walls |
| (-4301,-1932), (-4248,-1489), (-4306,-1623) | long bent houses under orange tiles, about 11 m |
| Slabs of 20 to 27 m (-4230,-1794; -4196,-1642; -4183,-1542; -4169,-1465) | flat, dark or grey-green, a row of lift houses, white walls; the first is yellow, see [the photos](biskopsgarden-photos.md) |
| Four round a green (-4354,-532; -4296,-566; -4260,-509; -4307,-439) | seven floors, stepped fronts, white; balconies to the east or south |
| The square at (-4440,-570) | see "The houses round Vårväderstorget" below |
| (-3984,-3150) and round it | angled houses under orange tiles, pale red walls |
| (-2705,-2698), (-2669,-2645), (-2611,-2595) | angled blocks of three floors under red tiles, a hipped roof |
| Two parking halls (-4125,-2329), (-4080,-2426) | sedum on the roof, two strips of pale sheet with a vent at the end of each. In the map a lane ends at a wall of each and a footpath at an end: there the game has a gate and a door. How wide they are and what the walls are made of shows in no photo |
| Terraces (-3012,-2891 to -2883,-2752) | two floors, cream walls, flat dark roofs, each a step from the next, green caps on the chimneys (not drawn) |
| Parking deck (-4186,-1384) | an L of pale concrete, 83 by 67 m, two rows of cars on its northern arm, with an asphalt car park in the inner corner at the same height: in the city's laser scan both lie 50.0 to 50.6 m above the sea, 48.3 m in the game. There the deck is 0.3 m higher, for the game's ground comes up to 48.5 m inside it. Its walls are a guess (`src/buildings/districts/biskop-deck.js`) |
| Rows of about 2020 (-4020,-1771 to -3988,-1637) | two floors, white, pale grey sheet |

West of x -4500 the houses go on in [svarte-mosse.md](svarte-mosse.md).

## Streets and the square (T16, 25 December)

- 1,952 streets and paths with the widths, pavements and crossings of Overture Maps, OpenStreetMap and the city's survey of kerbs (`pipeline/beyond_edge_streets.py`), instead of the bare ribbons of `outskirts.js`.
- Bays along the aisles of car parks the game works out itself. Trees that the map has between them, within 8 m of the lane, are left out: cars stand there in the game.
- Vårväderstorget (-4445,-580): reddish slabs with a pale grid from wall to wall between the shops (from the street: brown-grey slabs, and the pale grid is small setts; the game has it the other way round, see [the photos](biskopsgarden-photos.md) and row 116; `pipeline/varvaderstorget.py`; the game has its usual setts and slabs there), asphalt on both sides.
- Still grass: yards and forecourts that are on no map, playgrounds and pitches. The square's benches, beds and round seats are missing.

## The houses round Vårväderstorget (T66, 29 December)

Two rows of shops and offices and a larger house in the south-east, built 1956 to 1958 (Helge Zimdal), rebuilt about 1990. In `src/buildings/districts/varvaderstorget.js`, the fronts in
`varvaderstorget-art.js`, the outlines in `pipeline/blocks/varvaderstorget.py`. Sources, only looked at: a photo by Anna Reuter Metelius from the square to the north (B5 p. 48 in
[worst-first-team-b.md](worst-first-team-b.md)) and the city's aerial photo of 2025, in which the houses are still the same.

- *Seen from the square:* pale green render with level grooves; shop windows in dark frames between piers; before them a deep canopy of pale sheet on pairs of thin steel columns; above it one band of windows,
  wide and narrow by turns, two small panes over each wide one, pale posts between; an edge of grey sheet with standing seams. Each part of a row stands about 1.5 m higher than the next one south of it, its end
  wall without a window. The larger house comes forward on five round arches on slim columns, with a band of stone over them and windows on two sides.
- *Seen from above:* dark grey-blue roofs with two very flat slopes, a pale strip on the ridge and another along the square, the canopy; a lid of pale sheet over the arches; a higher middle with plant on the
  larger house. The western row has three parts, the eastern two. The map draws the walls at the edge of the canopy, and the eastern row about 2.4 m too far east: here walls stand where the edges of the roofs are.
- *From the map:* the footpath through the eastern row between its two parts. At its eastern end the photo from above shows a zebra crossing.
- *Guesses:* the sides towards the car parks (doors, gates, small windows), which shop has a door or a shutter, the wall behind the arches, and how high the floors lie: by the game's ground, which falls evenly
  where the real square has steps.
- *Left out:* names and signs of the shops, flags, and the lamps, bowls and beds of the square.

## Left out, or lower than the map has it

24 outlines have no house in the photo of 2025: lawns, playgrounds, a school's pitches, car parks (`GONE`). Three parking decks would have come out 13 m high from their size (`LOW`).

## Hedges, fences and walls

Since T28's round 39 those between the districts' outlines (x -4500 to -2600, z -3200 to 450) are from the city's survey, as inside them: `BEYOND` in `pipeline/outlines.py`. Laid over the aerial photo of 2025 the hedges fit at (-3465,-2885).

## Not known

- Walls that show in no photo from above have the colour of those that do; that some are brick is judged by the colour alone. No photo from the street was at hand: Wikimedia Commons answered 429.
- 162 heights are guesses by size (sheds 2.5 m).
- The balconies' colour and the storeys of the ground floors.

## The west of Tuve (x -4000 to -3250, z -3450 to -3200)

Read off the city's aerial photo of 2025; outlines from Overture Maps, heights from the city's survey (22 of 186 not measured and one measured wrongly: 15 judged by their shadow, to about 0.3 m, the rest by their size).

- Villas on both sides of the through road, which has a slower street along each side. The tiled roofs, red and orange, are the minority: most are dark grey sheet or felt. Thirteen have solar panels.
- At (-3307, -3256), between the road and a side street: a shop with a restaurant, a dark wing with a ridge and a lower grey one with a flat roof, seven places for cars before it.
- (-3619, -3448): only the foundation of a house in 2025. No house in the game.
- By (-3630, -3235): a playground with sand, a round red surface and a green court beside it. Not in the game yet.
- Not known: the colours of the walls, doors and windows. No photo from the street was found.

## The western end, x -5005 to -4500, z -1000 to 300

403 houses since 26 December (`pipeline/biskopsgarden-west.json`, `src/buildings/districts/biskopsgarden-west.js`): outlines of the city's survey, heights measured in its base map, roofs in the colour
of the aerial photo of 2025. West of x -5008 the ground of the game ends; what stands there is under "The works west of those".

Walls and balconies were read off the photos and texts of two reports, used only to look at: "PM Kulturmiljö Biskopsgården" (Göteborgs Stad, 2020) and "Kulturkonsekvensanalys Biskopsgården"
(Göteborgs stadsmuseum, 2019).

| Where (x, z) | Seen |
| --- | --- |
| Erik Väderhatts gata (-4926,-450 to -4741,-766) | rows of homes 5.5 m wide, two floors, brick with fields of boards, by now each in its owner's colours; tiles from orange to brown; pairs of garages on the northern side |
| Five towers on Blåsvädersgatan (-4584,-880 to -4548,-707) | about eight floors, by Lund & Valentin: half the plates pale, half ochre, glazed balconies; two have a white roof |
| Two (-4686,-921; -4637,-910) | cream, by Klang |
| Eleven towers (-4514,-591 to -4642,-388) | white, eight to eleven floors, dark blue balconies in stacks, almost flat roofs of green sheet (drawn flat) |
| Three slabs by the school (-4632,-664; -4694,-877; -4607,-783) | red brick with black balconies; yellow brick under red-orange tiles; the third has brown tiles |
| Helge Zimdahls gata (-4789,-408 to -4507,-310) | point blocks of four floors in blue plaster under hipped grey roofs, slabs of three floors under low roofs between them |
| East of the towers (-4600..-4505, -460..-325) | houses of two homes under pink-brown tiles, a flat-roofed garage at the end of each |
| (-4718,-567) | one storey under black felt, by the roundabout |
| (-4875,60) and round it | works, shops and halls with flat roofs |

Guessed: which slabs of the horseshoe are red brick and which are white (inner and outer row here), the yellow brick of the bent slab at (-4607,-783) and of the houses of two homes, the colours of each single home on Erik Väderhatts gata,
the balconies' side on the horseshoe, and every wall of the works in the south.

### The ground between those houses

- Parking: 1119 bays and eight car parks of the map (`pipeline/beyond_edge_parking.py data-raw public/data listed`, which leaves the rest of the city alone). On the photo of 2025 each row lies on a real one.
- Asphalt: 28 yards traced off that photo, and two of gravel, the substation's and that of the machines on the lane west of the wood (`pipeline/biskopsgarden-yards.json`, read by `pipeline/asphalt_yards.py`).
  The works are one area up to their fences; their pale, dusty yards at (-4840,-160) and (-4800,-130) are drawn as asphalt too.
- Walls, fences and hedges: the city's survey, as "Biskopsgården, west of the outlines" in `pipeline/plot_edges.py`. Two long fences beside gardens are of wire there, which is a guess: the survey only says "fence".
- The football pitch of green artificial turf at (-4701,-104) is not in the map; it was measured on the photo (`ADDED` in `pipeline/pitches.py`). The activity court west of it (`src/yards/biskopsgarden-west-play.js`), seen: a running track in red and pink, inside it a blue field with bars, a grey one and a green strip with obstacles, and north of it a round pale plate in artificial grass. **Guessed:** which sort each thing on it is. Not built: a white thing with three lobes at (-4750,-85), about 3 m high, and the arcs painted on the grey.
- Round Helge Zimdahls gata and the towers, x -4910 to -4490, z -640 to -180 (`src/yards/far/helge-zimdahls.js`), traced by hand on the photo of 2025, seen: foot paths between the houses, yards of asphalt before garages and towers,
  sand with play things, two patches of blue rubber, a dark ball court at (-4756,-498), nine long beds on slabs at (-4675,-293), and a round allotment inside its hedge at (-4650,-326). **Guessed:** which sort each play thing is, and what grows where in the allotment.
  The roofs of the towers are clear mint green on that photo, about `#a0c7b9`; the game's sun makes them paler, so their colour in the code is darker than that.
- Round Ryaskolan and the towers on Blåsvädersgatan, x -4860 to -4480, z -1000 to -636 (`src/yards/far/ryaskolan.js`), traced in the same way, seen: the path along the wood in the west, the paths to the trams' stop, the road beside the street, the lanes and
  courts between the houses, a round of sand north of the school's red ball court (which is in pitches.json), two trodden places at (-4707,-846) and (-4684,-840), slabs east of the long low house at (-4553,-653). **Guessed:** what stands on the sand and the trodden places.
  Left out: the bare ground at (-4722,-945), where a house was being built in 2025.
- **Solar cells** on three of the works, seen: two large fields on (-4808,10), three on (-4894,-31), two narrow ones on (-4978,-114).

## The works west of those, beyond the height grid (x -5170 to -5000, z -177 to 262)
Houses: `pipeline/works-west.json`, by `far_houses.py` in `public/data/far-houses.json`, looks: `src/buildings/districts/works-west.js`. Asphalt and parked cars: `src/yards/far/works-west.js`. The city's survey does not reach here.
West of the halls, x -5248 to -5171, a builders' yard: its hall, bays, containers, stone and bags stand as in the photo of 2025, their heights are a guess; the hall is as high as its neighbour, whose shadow is as long. North of it a clearing of gravel in the wood.

**Read off the aerial photo of 2025**
- Place and size of 53 houses and parts of houses. The great hall east of the street has seven roofs side by side, a higher part in the north and a front of brick in the south; the one west of it is 84 by 91 m; solar cells on the hall at (-5135, 114).
- Heights by shadows, which are about 1.3 times as long as a thing is high; brick and yellow walls where a strip of them shows. About a hundred parked cars and in which rows.
- North and west of those (to x -5881, z -398), on the same photo: four halls of the substation, a white hall, two round basins with roofs in the wood, a yellow hall by the railway, a workshop and a shop out on the gravel. Four houses of the map are heaps of stone today (`GONE` in `src/features/outskirts.js`).

**Guesses**
- All other walls, windows and gates, storeys, which bays are empty. Sheds east of the great hall (x above -5000), stores of machines, containers and lorries are not there.

## The schools and courts at x -4170 to -4000, z -200 to 500 (T66)

`src/yards/biskopsgarden-schools.js` and `pipeline/blocks/biskopsgarden_school.py`, after the city's aerial photo of 2025.
- **Seen:** the large school at -4082,-178 has two courtyards, 21 x 21 m with a lawn in the middle, and 9 x 13 m, all paved; its forecourt is asphalt with four white lines in the north and a row of bays in the south, a clump of yellow-green shrubs, a play yard of reddish gravel with a sand pit in the west, and a pale bank south of the hedges. The middle wing of the school at -4113,28 has a dark grey-brown roof. At -4012,137 lies a ball court of asphalt, 30 x 20 m, with a strip of red gravel. The tennis court at -4153,479 is blue, 24 x 11 m, in greyish green inside a net.
- **Guessed:** what is planted on the bank, the height of the net (3 m) and of the shrubs, which sort each play thing is.

## Places seen from straight above, x -5005 to -4315, z -580 to 515 (T66)

After the city's aerial photo of 2025: `src/yards/biskopsgarden-station.js`, `src/yards/far/biskop-station.js`, `src/yards/far/biskop-works-yards.js`, roofs in `biskopsgarden.js` and `biskopsgarden-west.js`.
- **Seen:** a petrol station without a shop at -4461,148 (forecourt, island of grass, canopy of 16 x 11 m, six flagpoles, a tall yellow sign, a white pillar). The institution at -4394,40 has tiled slopes round a flat white middle; the two houses at -4328,-3 and -4326,24 one low ridge each.
  A saw-tooth roof of six teeth at -4718,-567. Works at -4864,-102: a cream and a grey roof with a ridge each, a flat dark strip in the west, a flat part in the north-east, green along the street. An L of plant on the dark roof at -4718,190.
  A road of grit in dry grass between the tanks at -4880,479. Grey grit with two pieces of grass, four transformers and switchgear at -4961,-258. About a dozen red machines, a long shed with roofs of five colours, two white huts and heaps of iron in the yard at -4853,-160; no trees there.
- **Guessed:** how many pumps there are, every height, what the switchgear, the machines and the iron look like from the side. **Left out:** the pylon at -4992,-290, whose lines the game does not have.

## The school with the stepped roof, (-3965, -2765)
- **Measured:** its outline, the edges of its yards, the boxes with bushes (the city's survey). **Read off the photo of 2025:** three roofs, one on the other, under sedum with a pale rim; on the top a field of solar cells of 29 by 11 m and a raised one of 32 by 20 m where the cells lie in glass; white hoods beside and among them. In the north yard a turf court, a basketball court, a track of three lanes, sand to play on and a stage with a fan of pale gravel; in the south-west a round garden with a blue spot.
- **From its shadow:** the roofs lie at about 3.4, 6.9 and 10.3 m. **Guessed:** the bands of windows, the colour of the walls, what stands on the sand. Left out: the steps to sit on at (-3945, -2815), the table tennis.

## The school with the gym, (-2825, -2790)
- **Read off the photo of 2025:** its three yards of asphalt, the ball court by the wood, the lawns, the green, red and sandy ground of the play yard, the cage round the green pitch, the lines on the ground, the moss on one slope of the gym's roof. The villa at -2722,-2873 has a red half-hipped roof with solar cells to the south.
- **Guessed:** what each thing to play on is, how high the cage is, what the villa's walls are.
