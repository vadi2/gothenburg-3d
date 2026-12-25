# Sävenäs and Kviberg: beyond the north-eastern edge (T68)

x 3759 to 4500, z -2360 to -3950 (north of it: `kortedala.md`): the works at Sävenäs with the heating plant, the new estate and the barracks at Kviberg, the first villas of Utby. Until 25 December plain boxes of `outskirts.js` stood here.
The houses are in `public/data/far-houses.json`, made by `python3 -I pipeline/far_houses.py data-raw public/data kviberg` (only the lines of this area change), their looks in `src/buildings/districts/kviberg.js`.

## Measured or read off
- **Outlines** Overture Maps, small ones off the city's base map; **eaves** off the base map. Not there in the photo of 2025, and left out: `GONE` in `far_houses.py`. The hall by the siding (3985, -2499) is new and drawn off the photo; its height, 6 m, is off its shadow.
- **Roofs** their shape, colour, solar panels and saw teeth: the city's aerial photo of 2025 (CC0). Six rows of teeth at (4196, -2599), steep side to the north, behind a front about 4.6 m higher (its shadow).
- **The heating plant** burns wood chips. The chimney at (4075.3, -2518) is 99.2 m (base map), 5.6 m across, with five flues. Its shadow is 1.39 times its height, which gives all other heights here: about 25 m for the tower where the conveyors meet. Two round stores, 22.6 m across, two standing and three lying tanks, a blue wall round the yard with one heap of chips and one of bark. All of it: `src/features/savenas-heat.js`.
- **The estate**: Kvibergs Landeri (4237, -2890; 4290, -2895; 4310, -2945) is clad in slate under sheet, with pale balconies, and Kvibergs Trädgård (4221, -3014 to -2947; 4275, -2938) are row houses of boards in white and grey-blue under tiles: the developer's brochures.
- **The barracks** (1892 to 1895, architect E. Josephson), a model of their own: `src/features/kviberg-barracks.js`. Corners, eaves and the ground round them are surveyed to the decimetre: towers 41.6 m above the sea at the main building and 36 m at the wings, eaves 35.6 and 31.5 m, the lower yard at about 20.5 m and the upper one at 28 m. Which part has a gable, a cone, a tent roof or a lantern is seen in the aerial photo, the number of steps in the gables off their shadows there. Red brick, black folded sheet, pale blind arches, green windows, the pointed gates and the rows of windows: the photos in the antiquarian report for the city.
- **The stables** north of them (1903 to 1905): a middle with eaves at 5 m between two sides of about 3 m, by the base map for the western one and by the photo for the two others; brick under black sheet.
- **The arena** at (3966 to 4142, -3480): eaves about 37 m above the sea at the front and 33.5 m behind it (base map), slopes, solar cells and the three naves with lights to the north off the photo. How high the slopes rise, and the grey of the walls, is a guess.
- **Kvibergsnäs** (4418, -2830), the only landeri of the city whose farm buildings still stand: a main house with two wings of about 1800, the barns partly from the middle of the 18th century, of boards in red under clay tiles (the owner's report on the repair of the eastern barn, 2018). The main house is of wood.
- **The car parks of the estate** and its shops, with the cars that stood there: off the aerial photo, `src/yards/kortedala-yards.js`. North-east of it lay a building site of gravel.
- **Their yards**: gravel, asphalt, the way up round the lawn and where cars stood, off the aerial photo.

## Guesses
The pale yellow of the main house at Kvibergsnäs and its wings, and the walls of the villas of Utby: the photo shows their roofs only. Colours of all walls that the photo from above does not show: the pale and grey sheet of the plant, the works along the road, the plastered and brick houses of the estate outside the two developments named. Where the gates and doors of the works are. The colours of the conveyors, the chimney and the two blue halls are seen in the photo.

## Left
- The row houses of the estate (4221, -3014 and the like) have one door each instead of one for every home, and no gardens.
- The barracks: how high ridges, cones and gables rise is by eye (the survey ends at the eaves), windows are counted only where a photo shows the wall; the walls that look away from both yards and the park are filled in the same way. The steps between the yards, their lamps and bollards are missing. The western wing had a tent over it in 2025: the wing is drawn like the eastern one.
- The villas of Utby have ordinary looks here; east of x 4500: `savenas-utby.md`. The estate has no yards and car parks of its own yet.
