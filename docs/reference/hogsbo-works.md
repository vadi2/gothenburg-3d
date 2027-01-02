# The works south of Högsbo, and Järnbrott's edge

Beyond the southern edge of the map, x -2000 to -1000, z 5168 to 5900. Read off the City of Gothenburg's air photo of 2025, base map and height model (all CC0) on 26 December.

- **Measured:** outlines and eaves of 227 houses (`pipeline/far/hogsbo-works-houses.json`, `jarnbrott-edge-houses.json`). The new block of flats at (-1590, 5270) is one outline in the survey; it is cut into its four houses, 17.6 to 21.2 m high (`pipeline/hogsbo-quarter.json`).
- **The school** at (-1293, 5287) stands round a court; its sports hall lies in the slope north-west of it, roof 2.6 m lower, with two football pitches on it. A third pitch is on the ground east of it.
- **Seen in the photo:** the colours of the roofs, the hall with ten rows of north-lights, solar cells, containers, and about 170 rows of parked cars, traced by eye.
- **Asphalt** comes off the photo by colour (`pipeline/works_ground.py`): 39 ha here. Where the trees or the shade of a house lie over it, it is a guess.
- **A guess:** all walls. White under a white roof; else brick, concrete or sheet by lot. What is 8.5 m high or more and small is an office.
- North of the road at (-1470, 5260) a quarter is being built: bare crushed rock in the photo. By now more of it may stand there.

## The long hall and the works north of here (61-25)

`src/yards/far/hogsbo-hall.js`, the asphalt in `pipeline/asphalt_yards.py`, the bays in `pipeline/hogsbo_bays.py`; x -1720 to -1320, z 4260 to 5168. All of it is traced by eye on the city's photo of 2025, to about a metre.

- **Seen in the photo:** what lies round the hall looks like a shooting ground: 13 slabs stand across the shots along its north-eastern side (-1605, 4307 to -1582, 4336), a square of grass has screens on two sides and a wall behind the targets.
  A lane of asphalt runs along its other side, from a loop at (-1652, 4265) to the street at (-1605, 4362); beside it a yard of grey crushed rock with boards, white packs, bundles of steel, crates, two blue containers and a lorry; south of the hall a car park where five cars stand; the photo shows no lines, the game has bays along both sides.
- **Asphalt instead of the ground of an industrial estate:** round the houses at (-1660, 4420) and the red hall at (-1665, 4485), between the brick office and the halls at (-1580, 4450), behind the great hall at (-1462, 4585), round the small house at (-1470, 4865).
- **Goods:** the yard west of that small house, and the one by the wood at (-1335, 4880) with skips, containers and rows of pallets.
- **The building ground** goes on to z 5073 in the north, with light roads for lorries on the darker rock.
- **The recycling yard** (-1160 to -1000, z 5535 to 5760) is paved all over; its heaps are waste, wood chips and soil. East of the street halls of concrete are being built: two decks are drawn as ground, for the slope would swallow slabs.
- **A guess:** all heights, what is in the packs and heaps, and the number of pallets.

## The factory by the motorway and the house of three wings (61-26)

Each was one flat roof in the game, for the map has one outline for each. `pipeline/blocks/hogsbo_works.py` cuts them; looks and roofs are in `src/buildings/districts/hogsbo-roofs.js`. From the city's survey and its aerial photo of 2025 (both CC0).

- **Measured:** the outlines and eaves of fourteen parts of the factory (-1713, 5119): the great hall 24.7 m above the sea, a cross block 32.6, the tall part 40.1 with a tower on it to 51.9 and a smaller one on that; and of the five parts of the house (-1510, 4680).
  In the survey the factory's walls stand at 15.0 to 15.4 m. The game's ground is up to 4 m lower in the west, so the walls there are longer than the real ones; the roofs lie where they should. Round the house the ground is 2 m too low: there the roofs lie 2 m low too, and the walls have their real height.
- **Seen in the photo, traced by eye to about a metre:** air ducts, air handling, coolers and vents on the roofs, and the colours of the roofs. Roofs lean south there by about a quarter of their height; that is taken off.
  The three wings have orange sheet, one ridge that turns two corners; the roof behind the court is nearly white, the hall grey with three low folds and rooflights, its south-eastern annex white. The letters painted on the hall are left out.
- **A guess:** how high the plant is, all walls but the pale blue of the tall part's northern front, and every window and gate.

## Seen from straight above: yards, courts and roofs (61-27)

Eleven places that were missing or wrong in the game, all read off the city's aerial photo of 2025 (CC0) to about a metre.

- **Ground:** `src/yards/far/gruvgatan-park.js` has the car park at (-1870, 4893) and the playground at (-1972, 4553); `hogsbo-school.js` the new yard behind the school at (-1285, 5205). Which apparatus stands there is a guess, the photo shows only its size.
- **Roofs:** the two ball courts on the sports hall (`src/buildings/districts/hogsbo-courts.js`); the two green hipped roofs with pyramids of glass at (-1639, 4902), cut in `pipeline/blocks/gruvgatan_pyramids.py`; the dark set-back floor on the western half of the white hall at (-1240, 6459).
- **Courts:** the halls at (-1895, 6234) and (-1418, 6463) are open in the middle.
- **The chimney** at (-1196, 5575): 41 m high by its shadow, `src/features/landmarks/hogsbo-chimney.js`. The ground there is at 27.5 m in the game since the new heights of 2 January; its `sea` is 2 m more.
- **Taken away:** a shed at (-1312, 5000) that the map has in the wood, where the photo shows only trees.
- **A guess:** the height of the stairs between the green roofs, of the upper floor of the white hall and of all plant; the brick of the chimney.
