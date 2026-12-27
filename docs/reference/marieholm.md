# The works north of Gamlestaden, on both banks (T74)

x 2000 to 3200, z -3450 to -5150: the shops at the foot of the hill, the halls by the river, the works along the street at the northern edge with the switchyard and its old homes, the works on the western bank, the allotments and the burial chapel in the wood. Until 26 December plain boxes of `outskirts.js` stood here.
The houses are in `public/data/far-houses.json` (`pipeline/far_houses.py`, area `marieholm`), their looks in `src/buildings/districts/marieholm.js`, yards, parked cars and the switchyard in `src/yards/far/marieholm.js`.

## Measured or read off
- **Outlines** Overture Maps, small ones and **eaves** the city's base map. **Roofs, solar cells, yards and where cars stood**: the city's aerial photo of 2025 (CC0).
- **The shops** (2514, -4025): one row of 250 m in five or six roofs of their own heights, one with a point, two with solar cells; a green hall south of it (2493, -3866), a dark one with a white strip (2422, -3806).
- **By the river**: a hall with seven ridges and one with three (2135, -3650), ridges at 2223, -3927 and 2197, -3849, then a chain of three halls from z -4040 to -4500, the southern one 12 m from the others: pale, dark and blue-grey roofs.
- **The quays by the halls** (`src/yards/far/marieholm-quay.js`), aerial photo of 2025: concrete with a kerb and fenders from 2096.5, -3739 to 2078, -3681 and from 2068, -3654 to 2060, -3629, between them only the timbers that bore a deck; two green containers; three pairs of crane rails from the hall to the water; boulders down the bank north and south of it. By the southern hall two loading towers with covered conveyors into its wall, and walkways round two basins. The map has the water's edge 3 to 10 m further inland than the photo, so the quays stand over its water and the list QUAYS lets one ride there. Guesses: how high the conveyors, their towers and the crane rails are, and what the towers look like.
- **At the northern edge**: solar cells at 2586, -4976 and 2767, -4982, a white hall with three low vaults (2783, -5063), a hall round three sides of its yard (2200, -5050), a tent of white cloth beside it and two more south of it (2172, -4905; 2196, -4912).
- **The old homes** by the switchyard: four under orange tiles along the street (2587 to 2611, -4540 to -4620), houses round a yard (2572 to 2611, -4440 to -4485), a row of four (2667, -4587).
- **The chapel** (3086, -3707): brown roofs with green copper edges, and a green copper roof with a ridge over the western wing.
- **The nursery** north-east of the switchyard (x 2645 to 2835, z -5020 to -4830, `src/yards/far/marieholm-nursery.js`): beds with bushes in pots, a frame for shade over tall plants, a show garden with a sheet over one bed, the lawns of the villa and of the long house, roads and parked cars between them.
- The city's ground ends at z -5140: three halls that reach over it end there, and a third, 2686, -5148, is left out.
- **The yard where waste is sorted** (2270, -4700, `src/yards/far/marieholm-recycling.js`): asphalt between the river and the main road, a wall of concrete blocks along the road and the northern end, bays along it, heaps of wood, chips, soil and mixed waste, open containers in rows along the shore, machines, a digger or two. It lies as on the day of the photo of 2025.
- **The garden shop** by the railway (2409, -3903): no house on the city's survey or our map, so its outline is read off the photo; pale roofs with a ridge, a fence along the road, beds of bushes for sale before it.

## Guesses
- **Every wall**: no photo of them was at hand. Colours, brick, boards, windows and doors are made up; so are the glass fronts of the shops.
- Height of the part between the office and the white hall (2755, -5101): that of the office. Rise of the ridges, height of the smaller building at the chapel, of the long shed 2684, -4680 and of the low house 2395, -3822, the masts of the switchyard: how many rows is roughly seen, their height is not.
- In the yard for waste and at the garden shop: how high the walls, the heaps, the shop and the plants are (off their shadows), and the shop's walls and gates.
- In the nursery: how high the plants and the frame are, and which bushes stand in a row.
- What Overture Maps or the base map has and the photo does not (lorries, containers, boats, jetties, a frame without a roof): left out, the second `GONE` list for this area.

## Left
- Tall grass grows through the concrete of the quays: `terrain-tall-grass.js` does not ask `ctx.farPaved` (Team A).
- The white hall at 2125, -3762 stands about 1 m over the edge of the bank.
