# Yards of southern Krokslätt

Read by eye off the city's aerial photo of 2025 (CC0), on 25 and 28 December 2026, to about half a metre. Which sort of thing stands somewhere, and how high it is, is partly a guess from its shadow.

| Place (x, z) | Seen | In the game |
|---|---|---|
| Yard of Buråsskolan, 1560,2566 | Three white lines, a metre apart, run round everything: a running track of about 160 m. Inside, from north to south: a green play ground with swings, a tower, logs and a round patch of sand; a green ball court of 20 by 11 m with white areas before the goals; a basketball court on the asphalt; a green play ground with a climbing frame. Fences behind the goals and round the south. | The same. The southern end of the track lies in the school's shadow and is a guess. The fences are the city's survey. Left out: six tables with benches in the west, 1543,2556 to 1543,2573 |
| Yard of the works, 1005,2575 | Asphalt from wall to wall. Four bundles of pipe, a container, a long dark row of goods, planks and crates along the wood, some vans. No house at 982,2573, where the map has one. | The same, without the vans. What lies in the row is a guess: a rack with pallets |
| Ball court by the sports hall, 1022,2787 | Green, 21 by 11 m, a pale strip along two sides, a small grey roof on its southern end | The same, but 17 m long: the map's shed stands on the southern end. The walls round it are the city's survey, the goals a guess |
| Round the old hospital for epidemics, 1674,2618 | Pale gravel round the north and east side, up to 8 m wide, stones in the west | Gravel |
| Yard of the preschool, 1380,2925 | Sand round a tower, a second pit of sand in the south-east, a shed under brown-red sheet, three open roofs (from the base map), and a low one for bicycles at the entrance | The same. Which things to play with stand there is a guess |
| Yard of the school, 2035,3165 | Grey-pink paving, two green ball courts side by side behind fences and a smaller one, a red ground for play, beds along the street. No passage for cars, no parking | The same, laid over the lanes of a car park that OpenStreetMap has there |
| Playground in the wood, 1372,2632 | A green ground of about 18 by 9 m, north of it gravel with two round green pieces and things to play with, one more by the path. Trees cover the rest | The same. Which things stand there is a guess |
| Below the wood, 1020,2712 | Gravel, about 16 cars: nine along the road, the others in the middle. Asphalt south of it, with a row of cars on either side | The same, without the heap of building material in the north-west |
| Eastern half of the parking deck, 1560,2900 | The same pale concrete to the end, one railing across. From the street it is entered on the level | Concrete on the ground |
| Ormgatan, 1735,3088 | Bays with lines before the garages; behind the terrace five narrow gardens full of shrubs, slabs along the houses | The same, but only asphalt before the garages: the game's street and pavement leave 3 m there, too little for a car. What grows there is a guess |
| Landshövdingegatan, 1708,3663 (photo of 2021) | Cars before the garages, no kerb between them and the street | Asphalt and cars; the game's pavement still runs between them and the street |
| Between the railway and Kungsbackaleden, 2335,2712 to 2956 (photo of 2025) | A bare strip of grey gravel without trees | The gravel is there, but trees of the game still stand on it |
| Between the halls, 2035,2845 | Roof decks in deep shade, grey where the photo is made brighter, with vans and cars along the edges and a pale walkway | The same |

`pipeline/krokslatt_yards.py` makes the courts and lines, `src/yards/krokslatt-play.js` what stands at the school, `src/features/landmarks/krokslatt-stock.js` the stock of the works.
The cars are in `src/features/krokslatt-yard-cars.js`, those on the roof in `src/buildings/districts/molndalsvagen.js`, the courts of the later places in `src/yards/krokslatt-courts.js`.
The asphalt and the gravel are in `pipeline/asphalt_yards.py`.
