# Exportgatan, Importgatan and the works by the river

x 1262 to 2000, z -4440 to -3530, and north of that x 1440 to 2000 up to z -5152, between the motorway and the river. Built by T74 in place of the plain boxes of the horizon.

## Measured
- Outlines and eaves: the city's base map and height model, by `pipeline/western_villas.py`. Nine pieces are missing in the survey's rings or crossed there, mostly the middles of halls: read off the photo (`more` in `pipeline/far/exportgatan.json`), their heights taken from the parts beside them. The hall of about 130 by 125 m (1660, -3615) is one of them; its 12 m are a guess from its shadow.
- Colours of the roofs, solar cells, red sheet, asphalt, rows of cars, trailers and containers: the city's aerial photo of 2025. The asphalt is traced by `pipeline/far_ground.py`; the dry fields, as grey as gravel there, were taken out by hand.
- **Set right by hand, off the photo of 2025, after the script** (a new run of `western_villas.py` loses it): in `exportgatan-houses.json` the hall (1733, -3798), which was a triangle, and its neighbour's corner, and the two halls (1591, -4038; 1584, -3972), which were one; in `exportgatan-north-houses.json` the middles of two office blocks (1881, -4457; 1909, -4454), which were thin strips.

## What the photo shows
- **By the motorway:** car dealers' yards with about 320 bays in tight rows round a hall and a tent of white cloth; a depot of tanks; an office of three storeys (1431, -4104); the slab of a works that has been pulled down (1400, -4030); a shop under one great dark roof with slanting bays; a haulier's long terminal, solar cells from end to end, trailers slantwise along both sides.
- **By the main street:** a four-storey office in a corner by the roundabout, round a yard with cars; halls in white, grey and blue-grey; an office with a round tower at its corner; a dairy-like works with tanks.
- **Towards the river:** the staff's car park in eight double rows, machine hire with lifts and diggers in blue and orange, a yard with stacks of steel and concrete, dry meadows between them.
- **North of z -4440** (`exportgatan-north`): seven white halls side by side with parked cars in the lanes between them; two great works of many parts, 208 by 188 m in the west, round a green court, and 173 by 105 m in the east; a haulier's terminal in the shape of an L with trailers along its docks; yards of a waste firm with green and rusty skips; builders' stacks of timber; an office of many parts round two yards, with a brown roof on posts over cars beside it. Nineteen pieces are missing in the survey, middles of halls, parts of that office and canopies, and were read off the photo (`more` in `pipeline/far/exportgatan-north.json`).

- **A low brick house at (1790, -4916):** three wings under pale green sheet and a flat dark one in the east, round a garden with a path. The survey has one outline round it all; the wings are read off the photo.
- **The hall at (1738, -4033):** dark roof with two rows of four skylights, a pale part 18 m wide east of them (how much higher, if at all, is a guess).
- **Halls of two colours:** (1977, -4215) nearly black, its eastern quarter cream with seven long roof lights; (1957, -3895) white in the west, blue-grey in the east.
- **Two halls wall to wall** (1591, -4038; 1584, -3972): white roof lights in a grid on the blue-grey northern one, two rows of vents on the green-grey southern one.
- **Four office blocks** (1870 to 1925, -4500 to -4420), two by two, a glass pavilion and a walk between each two.

## Guesses
All walls: no photo of them was at hand. The 7.9 m of the southern hall (1584, -3972) and the heights of the glass pavilions. Gates, windows and doors. Heights of trailers, containers and stacks. How many of each row of bays are taken is counted roughly, what cars they are is chance.

## The yards, January 2027
Off the same photo (`src/yards/far/hire-yards.js`, `outer-places.js`, `exportgatan.js`): the pale gravel of the hire firm behind its hall (1720, -3190), its second plot with machines, timber and boulders (1815, -3410), and of the one at (2545, -4615) with lifts, diggers, dumpers, pipes and cabins in rows; the black yard with white arrows and charging posts for lorries (1735, -4115); the floor of the hall pulled down at (1390, -4040), five kinds of floor side by side; the quay with parking bays (2015, -4990); the garden in the works' court (1610, -4860); the brush between motorway, cycle path and railway (1275, -3740).
Guesses: what each machine is and how high, what the lorries' posts are for, the pavilion's sides, the height of the brush.
