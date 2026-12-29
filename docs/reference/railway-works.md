# The works along the railway, beyond the northern edge (T65)

Between the brook, the railway and the street east of it: x -1000 to -485, z -3120 to -2636. The map used to end at z -2538, and here stood plain boxes of `outskirts.js`. Places are x, z in metres.

**Sources.** Outlines: Overture Maps and the city's base map (Baskarta, CC0). Heights and which way the roofs fall: its lines of eaves and roofs. Colours, what stands on the roofs, yards, containers and cars: the city's
aerial photo of 2025 (Ortofoto, CC0). No photo from the street was found: **walls, windows and gates are a guess**, but for the red walls, whose edges show from above.

## What is there
- **West of the brook, north of the street:** six long stores of one or two floors, 4.5 to 7 m high, 17 to 20 m deep. Each lies under one slope of about 4 degrees, in dark grey sheet; two and two turn their low sides to each other, with a strip of
  grass between them. Cars stand along both long sides, close together, and in a pound at -945,-2942.
- **Inside the bend of the street** (-1000 to -900, -2950 to -2780): halls under pale and dark roofs, a slate-grey wing with a glazed front (guessed), a yard with open containers along its fence.
- **South of that:** a club house in three parts (-952,-2717) and a yard of about 110 containers, blue, white and rust, from -960,-2706 to -926,-2637. That some stand two high is a guess from their shadows. The hall of white cloth is at -984,-2652 in the photo;
  the base map has it 8 m further east.
- **Between the brook and the railway street:** two dusty yards, with rows of open orange and rust-red containers (-820 to -795, -2895 to -2868), a hall in three parts (-778,-2787) and pale cabins. The ground is drawn as asphalt: the game's gravel is far more yellow than it is here.
- **The depot in the loop** (-740 to -612, -2915 to -2795): three low houses with red-brown roofs, and two white coaches.
- **The hall with an eight-sided entrance** (-638,-2763): pale roof, solar panels in the north-east, the entrance under a roof like a tent, 9 m high.
- **Two long houses with red walls** (-710,-2984 and -709,-3028), and a hall of 45 by 55 m with an office of brick round a court (-743,-3078).
- **Along the railway:** halls of 3 to 8 m, and a double row of blue containers 47 m long (-603,-3012).

## The works north of these, x -905 to -640, z -3562 to -3120
Between the brook and the railway, on both sides of the street; read off the same photo and the city's survey of heights.
- **The largest works** (-800,-3365) are six halls under pale sheet that grew into each other, 4 to 9 m high, with coolers on the highest. Behind them a yard with trailers and containers.
- **A long hall whose whole roof is solar panels**, 60 by 30 m (-751,-3509), in two fields with a path between them.
- **By the crossing** a cream building under a hipped roof of sheet (-726,-3401). South of it two grey halls and two white ones stand in one row along the street, about 200 m long.
- **A dark hall** of 64 by 31 m (-772,-3210), and a white one with a grey roof and lawns (-741,-3155). Red containers stand in a long row by the rails (-655,-3215).
- **By the brook** open gravel with cars, machines and containers.

## The villas of Skälltorp, x -505 to -250, z -3130 to -2712
About 130 houses on the slope between the railway and the wooded hill, all read off the same photo; nothing here has been seen from the street.
- **By the railway street:** a row of low garages of dark felt that open east onto their own lane, then five twin houses of two floors under low dark roofs (-519,-3096 to -491,-2988), seven single ones like them in lighter grey (-499,-3112 to -468,-2998), and two rows of one floor under grey sheet (-459,-2976; -486,-2965).
- **East and south of these:** villas from many decades, gabled with orange or brown tiles or dark felt, about a third with a gable or a dormer across. A red hipped house with panels on all slopes at -415,-3025, a pale house with a paved forecourt by the street at -446,-2756.
- Walls, fences and hedges round the plots: the city's survey, `pipeline/plot_edges.py`.
- **At -303,-2778** a round tent of pale sheets, 10 m wide. On the plot at -481,-2749 the map still has a house; the photo shows gravel.

## The streets north of these, x -645 to -240, z -3288 to -3120
- **Along the railway street:** more of the same garages, twin houses and single ones (-546,-3266 to -504,-3131). In the north four twin houses stand round a green, each two with their garages.
- **North of the cross street:** eight houses of one floor under grey felt, each round a corner of garden (-494,-3236 to -404,-3238).
- **On the slope in the east:** five terraces of one floor under dark sheet, two with an end wall of orange boards (-324,-3271; -288,-3239).
- **West of the railway street:** two dark villas joined by a lower roof (-598,-3178 to -592,-3157), panels on both sides of their ridges.
- **In the middle** a pitch of reddish gravel, 40 by 20 m with two small goals (-435,-3184), and a playground on beige, blue and green rubber (-411,-3193). Which things stand there is a guess from above.

## The hill's top, x -645 to -80, z -3562 to -3288
- **Villas** of one and a half and two floors, about half under orange and brown tiles, half under grey ones, most with a ridge along the house; (-484,-3304) has three gables side by side. A grey house with wings to both sides stands at (-466,-3346).
- **A row of five terraced homes** steps down the slope: (-327,-3432 to -286,-3440). Pairs of homes under one roof with a double garage in front of each at (-297,-3403; -269,-3407; -241,-3411).
- **A long low hall** under a white roof (-554,-3497), and a house with orange tiles, a terrace and a flat garage behind it (-637,-3468).
- **Solar panels** on seven roofs, on (-487,-3416), (-535,-3492), (-328,-3505) and (-238,-3303) on both sides of the ridge.

## How it is built
`beyond_edge.py houses` for `railwayworks` and `brookworks`, then `split_blocks.py` (`pipeline/blocks/railway_works.py`), `beyond_edge.py roofs`, and `krokslatt_sheds.py` with `railway-works.json`: that adds the halls the map lacks and takes out 30 outlines that are
vehicles, boats and containers. Looks: `src/buildings/districts/railway-works.js`. The villas: `skalltorp` in the same script, looks and roofs in `src/buildings/districts/skalltorp.js`; 36 garages, wings and back rooms that the map misses, from the city's survey: `pipeline/skalltorp-sheds.json`. North of z -3120: `skalltorpnorth`, `pipeline/blocks/skalltorp.py` and `pipeline/skalltorp-north-sheds.json`, `src/yards/skalltorp-play.js`. The works north of z -3120: `northworks`, `pipeline/blocks/railway_works_north.py`, `pipeline/railway-works-north.json`, `src/buildings/districts/railway-works-north.js` and `src/yards/railway-works-north.js`. North of z -3288: `skalltorptop`, and `pipeline/skalltorp-top-sheds.json` with 41 garages, wings and sheds. Walls, fences and hedges: `plot_edges.py`, moved off the streets that `outskirts.js` draws, which lie up to 2 m beside the real ones. Yards: `pipeline/asphalt_yards.py`; bays: `pipeline/railway_works_bays.py`; goods and loose cars: `src/yards/railway-works.js`. The yard for stone by the brook (-990 to -892, -3192 to -3078), with its asphalt, lorry and cars: `src/yards/far/railway-stone-yard.js`; the six boats beside it: `BROOK` in `pipeline/boat_yards.py`.

## Left
- The northern half of the football pitch (z -2742 to -2690) has the colour of a meadow: from 150 m beyond the old edge `outskirts.js` colours the ground.
- Machines and scrap in the yards. The houses north of z -3562 are still boxes: at z -3568 the height grid ends.
