"""The estates east of x 4640, on the hills behind Kålltorp: Stabbegatan, Robertshöjd, Spåntorget; and what stands north of Björkekärr, up to the motorway; and from LISTS the works south-west of Grimmered, and in Mölndal the eastern part of Kristinedal, the villas south of Stensjön and those by Rådasjön and north of it, and the refinery of Rya. Writes pipeline/far-houses-areas.json, and with it public/data/far-houses.json (far_layers.py), for src/features/eastern-estates.js.
LISTS is in far_layers.py. Also from there: Backa north of Brunnsbo, z -3950 to -3560 (T72).

Usage: python3 -I pipeline/far_houses.py [RAW_DIR] [DATA_DIR] [AREA]   (defaults: data-raw public/data, all AREAS; with one of them the lines of the others stay as they are; "lists": only puts far-houses.json together, as far_layers.py does; needs pyarrow, shapely, pyproj, pyshp, tifffile, pillow, numpy)

beyond_edge.py stops at x 4640 and z -1910, and the height grid of the city ends at x 4784: houses farther out cannot stand in buildings.json, so these are built once outskirts.js has brought its hills.
Everything else is as for the houses west of there, see beyond_edge.py: outlines from Overture Maps, eaves off the city's base map, colours off its photo of 2025.
A wide house whose roofs lie more than 3 m apart, as at the hospital, is cut along the roof outlines of the base map.
Garages, sheds, annexes and what else Overture Maps lacks come off the base map as well, in the area "far", see small().
One house a line: r, h, c, e, g, ro as in buildings.json, k the colour of the roof, d the way the doors of a garage face, towards its street, and that of a shed against a house, away from it (0 to 7, eighths of a turn from east over north).
A home in a row of Robertshöjd or Sörensens gata has t, its place in the row from left to right seen from its front, and d for the way that front looks, see homes().
A garage in a place of western_villas.py has `way` instead of d: degrees from east over north, without a look of its own, see garage_fronts.py and gates() in far_drives.py.
"""
import json, pathlib, sys

import numpy as np
import pyarrow.parquet as pq
import shapely
import shapely.affinity
import shapely.ops

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge as edge
import far_layers
import measure_heights as heights
import roof_colours
from build_city import ORIGIN
from far_layers import lists  # for western_villas.py

AREAS = {"far": (4640, 300, 5800, 1910), "north": (3760, 1910, 4500, 2360)}  # m east and north: west, south, east, north. The second joins the "east" of beyond_edge.py
GROUND = {"WEST": 151600, "EAST": 154400}  # EPSG:3007
# The valley of Säveån north of the yards of the railway: the works at Sävenäs, the estate and the barracks at Kviberg, villas in Utby (T68). It has a piece of ground of its own, as heights() keeps only one.
AREAS["kviberg"] = (3759, 2360, 4500, 3330)
AREAS["kortedala"] = (3759, 3330, 4500, 5090)  # the stables and sports halls north of the barracks, and behind the wood the south of Kortedala (T68)
AREAS["frolunda"] = (-4500, -6750, -4000, -6112)  # the flats, villas and row houses south of the Freja school, and the slabs north-east of them (T70). The ground of outskirts.bin ends at z 6752
AREAS["frolunda-north"] = (-4280, -6112, -4000, -5995)
AREAS["tuve"] = (-3250, 3565, -2500, 4004)  # the villas on the hill in Tuve north of the strip "tuvevillas" of beyond_edge.py (T73): the height grid of the city ends at z -3568
AREAS["tuverows"] = (-2110, 4070, -1890, 4412)  # the rows of steep gables in the wood north-east of that hill (T73)
SOUTH = {"WEST": 143200, "EAST": 144300, "SOUTH": 6391000, "MIDDLE": 6391900, "NORTH": 6392900}
GROUNDS = {"kviberg": {"WEST": 151600, "EAST": 153600, "SOUTH": 6400800, "MIDDLE": 6401500, "NORTH": 6402400},
           "kortedala": {"WEST": 151600, "EAST": 153600, "SOUTH": 6401800, "MIDDLE": 6403000, "NORTH": 6404400},
           "frolunda": SOUTH, "frolunda-north": SOUTH,
           "tuve": {"WEST": 144500, "EAST": 145800, "SOUTH": 6402000, "MIDDLE": 6402400, "NORTH": 6403000},
           "tuverows": {"WEST": 145700, "EAST": 146400, "SOUTH": 6402500, "MIDDLE": 6402800, "NORTH": 6403300}}
LINKED = {"tuverows"}  # homes joined by flat garages, which the map has and the survey has no roof for: they stay, though smaller than LEAST
SURVEYED = {"tuve", "tuverows"}  # villas whose outlines the map has metres beside their roofs: from_survey() of beyond_edge.py draws them anew
ALIGNED, FITS = {"frolunda", "frolunda-north"}, 0.85  # houses that the map has in their own shape, but 1 to 2 m beside their roofs: align() moves them, if they then share that much with the roofs
CHAIN, ONE_FLOOR = (-2920, 3880, -2640, 4000), 3.4  # m: the houses of one storey east on that hill, joined by their garages, for which the survey has one roof; and how high their eaves are at most. See chain()
LOWEST = 18  # dm: a garage or shed on the slope there, whose eaves are lower than that above the middle of its ground, is drawn that high
# Backa north of what backa_far.py lists: Sägengatan, Litteraturtorget, the church and the north of Backa Röd (T72), all of it off the height grid
AREAS["sagengatan"] = (0, 3950, 1003, 4500)
GROUNDS["sagengatan"] = {"WEST": 147700, "EAST": 149200, "SOUTH": 6402350, "MIDDLE": 6402850, "NORTH": 6403400}
AREAS["backatop"] = (0, 4500, 1003, 5150)  # and what is left of Backa north of that: the houses round its centre, slabs, villas in the north-west (T72). After it, selma_wings.py
GROUNDS["backatop"] = {"WEST": 147700, "EAST": 149200, "SOUTH": 6402900, "MIDDLE": 6403450, "NORTH": 6404100}
# Between the hospital and the railway: the villas of Sävenäs, and those of Partille beyond the edge of the city, which since then come from far/savedalen-west.json, see HANDED_OVER (T56)
AREAS["savenas"] = (4640, 1910, 5800, 2560)
AREAS["savenaswest"] = (4500, 1910, 4640, 2560)
# North of the railway: the works round the city's plant for waste, and Utby up to where the hills of outskirts.js have houses; in the south-east works in Partille, where neither the base map nor the photo of 2025 reaches (T56)
AREAS["utby"] = (4500, 2560, 5800, 3330)
GROUNDS["utby"] = {"WEST": 152300, "EAST": 154100, "SOUTH": 6401000, "MIDDLE": 6401600, "NORTH": 6402200}
LIKE = {"savenas", "utby"}  # where a villa that nobody measured gets the height of a measured one of the same area, by its place: the usual guess is 7 to 8 m, theirs are 2.9 to 6.8
# West of the barracks: the new quarter by the tram, the brick quarters of the forties and the small wooden houses north of it, works by Säveån, and behind the fields the south of Kortedala (T54)
AREAS["kvibergwest"] = (3200, 2500, 3759, 3330)
GROUNDS["kvibergwest"] = {"WEST": 151000, "EAST": 152100, "SOUTH": 6401000, "MIDDLE": 6402400, "NORTH": 6404400}
# North of them: Kvibergshusen, the two long slabs, the white estate round Alivallsgatan and the south of Kortedala (T54)
AREAS["kvibergshusen"] = (3200, 3330, 3753, 5090)  # the two houses whose middles lie on the line to x 3759 are in "kortedala"
GROUNDS["kvibergshusen"] = GROUNDS["kvibergwest"]
LEAST_WALL = heights.LEAST  # m: how low eaves may be elsewhere
VILLAS, VILLA = {"savenas", "savenaswest", "utby"}, (36, 160)  # and where a measured house that the map has no word for is one of the villas round it, if it has this many m2: nearly all have a ridge in the photo
HOUSE = 28  # dm: a villa with lower eaves is a garage or an annexe the map calls a house
LEAST = 60  # m2: smaller ones are sheds, which small() takes off the base map in "far"
COTTAGE = 18  # m2: but not the cottages of the allotments, which stand along the edge of the map; all but a few have a ridge, whatever the colour of their roofs
WIDE, PART, STEP = 1500, 200, 3  # m2: houses that may be cut, and the smallest part; m between the roofs of two parts
APART = {(4846.9, -786.7): 100, (4196.1, -2598.6): 150, (4376.6, -2892.2): 60}  # x, z and smallest part, m2: cut whatever the heights, because the photo shows another roof on each: the school, with a wing under tiles between two flat ones; the works with saw teeth and a low wing; two stables at Kviberg under one outline
SHED = 400  # m2: a smaller house that nobody measured and the map has no word for is taken for a shed or a row of garages
GONE = [(-3206.5, -3566.7), (-3186.7, -3915.35), (-2938.2, -3892),  # Tuve: a wing of a villa in buildings.json, a deck and a patio
        (4132.4, -2658.7), (4417.7, -2829.6), (4945, -1502), (4874.5, -959.7), (4948.5, -1372.8), (5090.1, -1743.2), (4860.4, -1519), (5538.4, -1453.9), (5350.8, -876.5),  # x, z: not there in the photo: an old wing of the hospital, a patch of ground by the school, sheds that made way for lawn, bays and a building site
        (5066.2, -542.9), (5066, -544.6),  # the water tower: src/features/bjorkekarr-tower.js
        (2315.7, -2830.2), (2751.3, -2818.8), (2746.4, -2792.6), (2737.8, -2775.8), (2742.8, -2723.1), (2693.6, -3015.1), (2590.9, -3010.9), (2957.8, -2625.2), (2405.4, -3187.0),  # Gamlestaden: where a house stood and cars park now, play grounds at Gamlestadsskolan, a pitch, bays, a sandpit; and the church, in two parts in ADDED
        (3001.2, -2615.2), (2981.9, -2913.9), (3188.4, -2589.6),  # west of Kviberg: a playground, a corner of the nursery, and the front of the great hall by Artillerigatan, which outskirts.js has whole
        (2011.8, -3243.6), (2049.6, -3222.2), (2072.3, -3216.9), (2053.4, -3203.7), (2204.5, -2876.3), (2182.8, -2857.6), (2171.8, -2608.6), (2157.8, -2583.8), (2205.9, -2965.2), (2063.9, -3335.6),  # by the river: containers, heaps of stone and goods, a slab, railway wagons
        (2135.1, -2725.8), (2138.0, -2730.8), (2140.9, -2735.8), (2147.8, -2757.6), (2017.3, -2747.8), (2102.2, -2797.3), (2106.3, -2797.8), (2069.2, -3157.4), (2036.5, -3168.5), (2142.8, -2717.2), (2172.6, -2696.8),  # ... vans, containers, tanks and small things in the yards
        (3774.5, -2269.6),  # a shed by the railway where cars are parked
        (4764.7, -757.2),  # Björkekärrs kyrka, one outline for five roofs: in ADDED
        (5100.5, -847.9),  # a long house at Trätorget and the shops before it, one outline: in ADDED
        (4736.5, -834.9), (4703.6, -838.4),  # two houses south of Stabbetorget, one outline each for a block that stands out of a longer house: in ADDED
        (4641.2, -824.6), (4660, -794.6), (3804.2, -2486.05), (3772.8, -2477.2), (3793.65, -2479.5),  # buildings.json has these
        (5156, -1455.7), (4745.2, -867), (4833.2, -895.5), (4973.9, -1424.6), (4990.8, -1338.7), (5062.6, -1869),  # "roofs" of the base map that the photo does not show: a car park, a fringe, spots under trees and in a flower bed
        (4714.5, -681.8), (5320.9, -1466.7), (5334.3, -1502.4), (5413.8, -1386.3), (5579.1, -1322.4), (5594.4, -1323.4), (5732.6, -966.2), (5655.6, -994.8),  # ... and pieces of balconies, bays and a ridge, and two sheds as one that the look of the homes has
        (4082.8, -2456.5), (4128.2, -2491.8), (4135.9, -2482.8), (4139.9, -2474.3), (4092.7, -2530.2), (4075.3, -2518.0), (4050.3, -2487.0),  # the heating plant: a slab and bunkers without a roof, a bridge, and what src/features/savenas-heat.js builds: tanks and the chimney
        (4640.3, -2133.8), (4500.7, -2857.7),  # villas on the line between two areas, which the other one has
        (4513.9, -2546.8), (4589.4, -2553.9), (4980.6, -2535), (4993.3, -2539.3),  # by the railway: a yard with heaps, a track and young trees today
        (4562.4, -2640.9), (4533.8, -2742.7), (5131.7, -2732.6),  # works north of the railway: two pulled down, paved yards today, and the chimney of the waste plant, which src/features/savenas-waste.js builds
        (3838.3, -2481.2), (3978.3, -2492.8), (3884.9, -2495.8), (4136.6, -3101.3), (3960.4, -2887.6), (3981.7, -3100.1), (4210.3, -2504), (4205.7, -2502.2),
        (4194.75, -3455.6), (4070.4, -4807.05), (3781.4, -3376.2), (3844.1, -3378.2), (3908.1, -3380.0), (4323.4, -3766.2), (4318.2, -3769.4), (4348.4, -3820.3), (4344.1, -3823.1),
        (-4117.0, 6268.6), (-4407.3, 6365.9), (-4438.1, 6391.2), (-4462.4, 6449.4), (-4150.9, 6717.6), (-4200.4, 6736.9), (-4079.6, 6747.4), (-4079.15, 6746.25), (-4448.6, 6751.3), (-4030.35, 6239.25),  # Tynnered: a ramp, a lorry, spots under trees, an open car park, two houses pulled down, and two that reach past the end of the ground (the first as each of the two sources has it; it is in far/turkosgatan-end-houses.json), and the western end of a slab that is whole in far/tynnered-slab.json
        (3759.3, -4578.9)]  # two houses pulled down, a lorry, a playground, a row of patios, a house in two parts that ADDED has, the foot of the conveyor, a beach for volleyball, a playground, houses that ADDED has in parts or as one, and one that a box across the edge of this area has already

# Gamlestaden north of the city's edge: the quarters round Lars Kaggsgatan, the rendered slabs below the hill, works along the railway (T74)
AREAS["gamlestaden"] = (2290, 2500, 2990, 3260)
GROUNDS["gamlestaden"] = {"WEST": 150000, "EAST": 151300, "SOUTH": 6401000, "MIDDLE": 6401600, "NORTH": 6402200}
# On either side of it: the flats below the cemetery of Kviberg, and the works between the river and the railway (T74)
AREAS["kviberg-west"] = (2990, 2500, 3200, 3450)
GROUNDS["kviberg-west"] = {"WEST": 150600, "EAST": 151500, "SOUTH": 6401000, "MIDDLE": 6401600, "NORTH": 6402500}
AREAS["riverside"] = (2000, 2500, 2290, 3450)
GROUNDS["riverside"] = {"WEST": 149600, "EAST": 150500, "SOUTH": 6401000, "MIDDLE": 6401600, "NORTH": 6402500}
# North of these: the works on both banks of the river and east of the railway up to the end of the city's ground, the shops at the foot of the hill, the chapel in the wood (T74)
AREAS["marieholm"] = (2000, 3450, 3200, 5150)
GROUNDS["marieholm"] = {"WEST": 149600, "EAST": 151500, "SOUTH": 6402000, "MIDDLE": 6403100, "NORTH": 6404500}

ADDED = [[[47529, 7778, 47568, 7791, 47578, 7760, 47539, 7747]],  # Björkekärrs kyrka, roof by roof off the base map: the bell tower, the church, its higher northern end, the parish hall, and the low part by the door
         [[47543, 7486, 47779, 7564, 47745, 7653, 47602, 7606, 47583, 7665, 47491, 7634]], [[47491, 7634, 47592, 7668, 47566, 7756, 47539, 7747, 47528, 7783, 47463, 7763]],
         [[47760, 7401, 47830, 7429, 47778, 7564, 47705, 7540]], [[47602, 7606, 47648, 7621, 47631, 7705, 47639, 7726, 47615, 7737, 47603, 7714, 47579, 7711, 47583, 7665]],
         [[50958, 8114, 51078, 8124, 51027, 8775, 50908, 8765]], [[51058, 8384, 51097, 8387, 51086, 8529, 51047, 8526]], [[51047, 8526, 51086, 8529, 51076, 8672, 51035, 8668]], [[51035, 8668, 51076, 8672, 51065, 8814, 51024, 8812, 51027, 8775]], [[50922, 8766, 51027, 8775, 51024, 8812, 51015, 8834, 50965, 8857, 50916, 8854]],  # Trätorget: the long house, the shops along it in three steps, and round its end
         [[47182, 8608, 47453, 8646, 47495, 8358, 47502, 8309, 47546, 8146, 47250, 8042, 47215, 8141, 47413, 8209, 47398, 8296, 47376, 8438, 47367, 8531, 47198, 8504]], [[47315, 8429, 47336, 8287, 47457, 8304, 47436, 8446]], [[47453, 8646, 47511, 8654, 47553, 8367, 47495, 8358]],  # south of Stabbetorget: a house round three sides of a yard, the block on it, the low part along the street; the house west of it, and its block. Base map, the depth of the blocks off the photo
         [[47132, 8516, 46881, 8388, 46929, 8294, 47179, 8423]], [[47019, 8270, 47148, 8336, 47092, 8444, 46963, 8378]],
         [[50035, 14678, 50036, 14586, 50453, 14586, 50450, 14678]],  # outlines as in the file: in the photo, but not in the map; the long low house north of the children's hospital
         [[51119, 13117, 51119, 13001, 51188, 13001, 51184, 12715, 51438, 12711, 51438, 12687, 51552, 12685, 51557, 13112], [51303, 12998, 51441, 12998, 51439, 12824, 51301, 12826]],  # the one round a yard south-east of it, off the base map
         [[50923, 12995, 51045, 12995, 51045, 12905, 50923, 12905]],  # and the dark one beside its western end, not on the base map either
         [[44595, 22409, 44672, 22462, 44697, 22424, 44615, 22369]], [[44589, 22084, 44689, 22139, 44739, 22039, 44649, 21974]], [[38654, 19728, 38692, 19735, 38707, 19665, 38670, 19650]], [[40830, 20690, 40875, 20720, 40915, 20630, 40867, 20600]], [[41172, 19680, 41264, 19760, 41299, 19710, 41214, 19635]],  # sheds and a house south of the railway, off the photo
         [[44077, 28330, 44235, 28375, 44259, 28274, 44104, 28231]], [[44236, 28365, 44267, 28375, 44278, 28343, 44244, 28333]],  # the manor at Kvibergsnäs without its porches, and the low part beside it
         [[41379, 26545, 41409, 26558, 41506, 26334, 41474, 26317]],  # a long white shed at the works by Säveån, where a house on the map is gone
         [[44155, 27300, 44224, 27325, 44251, 27242, 44175, 27220]], [[44472, 27360, 44536, 27374, 44564, 27232, 44480, 27212]], [[44405, 27060, 44600, 27140, 44618, 27060, 44420, 27005]],  # a shed, a hall under solar cells and an office round the blue hall there
         [[39801, 25070, 39947, 24974, 39899, 24913, 39755, 24995]],  # a new hall by the siding west of the heating plant
         [[39819, 31152, 39940, 31164, 39969, 30891, 39850, 30878]], [[39664, 30950, 39839, 30969, 39851, 30856, 39676, 30838]],  # a house at the barracks, one part under tiles and one under felt
         [[23954, 31833, 23976, 31702, 24202, 31747, 24174, 31917, 24050, 31897]], [[24120, 32012, 23916, 32038, 23906, 31926, 23978, 31918, 23981, 31946, 24035, 31943, 24050, 31897, 24126, 31908]],  # the church by Gamlestadsvägen, and its hall
         [[37691, 34129, 37837, 34133, 37856, 33394, 37709, 33390]], [[37667, 34105, 37692, 34105, 37709, 33408, 37685, 33407]],
         [[37838, 34112, 37873, 34112, 37890, 33411, 37856, 33410]], [[37880, 33823, 37952, 33824, 37961, 33457, 37889, 33456]],
         [[38349, 34129, 38496, 34133, 38512, 33433, 38369, 33429]], [[38316, 34128, 38349, 34129, 38369, 33429, 38335, 33428]],
         [[38496, 34133, 38528, 34134, 38542, 33434, 38512, 33433]], [[38528, 34134, 38562, 34135, 38565, 34025, 38528, 34024]],
         [[38996, 34169, 39144, 34173, 39165, 33431, 39015, 33427]], [[38968, 34147, 38997, 34148, 39015, 33446, 38988, 33446]],
         [[39144, 34149, 39174, 34150, 39194, 33452, 39165, 33451]],  # the three stables north of the barracks: a high middle between two low sides, and what is built against them
         [[43186, 37777, 43302, 37717, 43228, 37573, 43112, 37633]],
         [[43546, 38265, 43481, 38121, 43380, 38167, 43445, 38311]],  # two houses in the wood, which the map has as two halves, one for each side of the roof
         [[-28944, 39170, -28919, 39247, -28985, 39269, -29011, 39192]], [[-31535, 38975, -31512, 39051, -31556, 39064, -31578, 38988]],
         [[-28169, 38510, -28151, 38568, -28186, 38579, -28204, 38521]], [[-26629, 38216, -26631, 38265, -26669, 38264, -26667, 38215]]]  # Tuve: two garages and two sheds in the photo and on the map, for which the survey has no roof or one too low to be measured

# ... and what is corrected there: outlines that the photo of 2025 does not have, and houses the map draws as one
GONE += [(3271.6, -2956.8), (3200.8, -2976.6), (3626.9, -2989.8), (3733.8, -3278.6), (3281.5, -2853.4),  # half a yard, half of a house whose middle lies west of here, a stack of balconies, parking places, a lorry
         (3423.6, -3208.2),  # the filling station's roof, on posts in src/yards/kviberg-tram-yards.js
         (3276.5, -2942.4), (3268.3, -2548.6), (3244.4, -2536.4)]  # the block at Konstapelsgatan with its yard, which ADDED has roof by roof; a hall of which a quarter is left, and that quarter, which buildings.json has
GONE += [(3650.6, -4288.4)]  # beside the ball court of the estate under tiles
ADDED += [[[32305, 29812, 32758, 29734, 32775, 29833, 32322, 29911]], [[32758, 29734, 33106, 29675, 33067, 29448, 33185, 29428, 33230, 29680, 33146, 29694, 33159, 29767, 32775, 29833]],  # that block, roof by roof: pink tiles, orange tiles round the corner,
          [[33067, 29448, 33041, 29294, 33160, 29272, 33185, 29428]], [[32998, 29301, 32938, 28953, 33030, 28937, 33090, 29285]], [[32683, 29348, 32625, 29007, 32711, 28992, 32769, 29334]], [[32350, 29355, 32300, 29062, 32386, 29047, 32436, 29341]],  # brown ones, three of them across the street
          [[32405, 29163, 32386, 29047, 32625, 29007, 32644, 29122]], [[32729, 29104, 32711, 28992, 32938, 28953, 32958, 29065]]]  # and the low shops between those

ADDED += [[[1715, 43491, 682, 44029, 597, 43866, 733, 43795, 706, 43745, 566, 43818, 433, 43563, 818, 43363, 853, 43430, 1082, 43310, 1205, 43317, 1170, 43531, 1186, 43561, 1149, 43580, 1163, 43608, 1813, 43270, 1912, 43460, 1745, 43547],
           [728, 43741, 766, 43817, 1110, 43645, 1087, 43597, 1038, 43622, 1023, 43593]],  # Skälltorpsskolan with the yard inside it, which the map leaves out
          [[8410, 41026, 8726, 40962, 8797, 40992, 8811, 41064, 8759, 41121, 8437, 41186]],  # Backa kyrka without its tower, which its look has
          [[4405, 42477, 4389, 42493, 4367, 42493, 4351, 42477, 4351, 42455, 4367, 42439, 4389, 42439, 4405, 42455]], [[4027, 41751, 4011, 41767, 3989, 41767, 3973, 41751, 3973, 41729, 3989, 41713, 4011, 41713, 4027, 41729]],  # two white pavilions between the houses of Backa Röd
          [[6412, 39200, 6652, 39640, 6346, 39806, 6106, 39366]],  # the large parking deck south of the church
          [[9750, 43254, 9829, 43248, 9836, 43342, 9758, 43347]]]  # a red shed beside a nursery school
GONE += [(117.2, -4365), (857.7, -4107.4), (105.6, -3973), (72.6, -4117.8), (57, -4120.8), (612.5, -4442.4)]  # these two, a lawn, and strips of wall
GONE += [(748.5, -5133.1)]  # an open car park at Backadalen, which the map has as a house
GONE += [(990.5, -4705.4)]  # one outline round three sides of a court: four houses in far/backa-court-houses.json
GONE += [(2646.0, -2841.6)]  # five houses in steps as one: in far/outer-places-houses.json
GONE += [(3899.4, -5032)]  # the Forum house on Kortedala torg: under copper, and its lower wing in far/kortedala-forum-houses.json
SHELTERS = [(33.7, -4035.5), (86.5, -3998.8), (193.5, -3982.4), (189.6, -3991.9)]  # x, z: roofs over bicycles between the slabs west of Litteraturgatan, off the photo; the map has none of them
ADDED += [[[354, 40442, 392, 40422, 322, 40268, 282, 40288]], [[880, 40075, 916, 40055, 850, 39900, 814, 39918]], [[1950, 39906, 1988, 39886, 1921, 39742, 1882, 39761]], [[1888, 39952, 1935, 39934, 1900, 39886, 1856, 39904]]]
GONE += [(2610.1, -5147.7), (2590, -5137.6), (2685.6, -5147.6), (2480.6, -5144.6), (2480.1, -5156.1), (2499.4, -5146.4)]  # those that reach over the end of the ground at z -5140, one of them in two halves cut slantwise: in ADDED up to there, but the one at 2685.6, of which too little is left
ADDED += [[[25836, 51200, 26240, 51204, 26238, 51400, 25836, 51400]], [[24922, 51178, 24920, 51400, 24514, 51400, 24516, 51175]], [[21633, 51400, 21737, 50972, 21788, 50984, 21793, 50962, 21953, 51001, 21949, 51018, 21991, 51028, 21966, 51133, 22249, 51202, 22264, 51140, 22419, 51178, 22382, 51333, 22312, 51316, 22291, 51400]],
          [[27340, 50853, 27464, 50854, 27463, 50945, 27752, 50940, 27748, 51157, 27361, 51157, 27361, 51122, 27340, 51122]]]  # the last: what joins the office to the white hall
GONE += [(2136, -3806.6), (2818.2, -5133.3), (2659.2, -5092.1), (2175.1, -4998.9), (2193.2, -4990.2), (2519.8, -4965.7), (2814.8, -4961.8), (2029.0, -4917.4), (2029.3, -4889.2), (2737.8, -4876.1), (2016.2, -4874.3), (2756.3, -4834.2), (2655.2, -4806.4), (2642.9, -4782.0), (2513.4, -4545.4), (2526.4, -4537.2), (2030.2, -4255.9), (2032.3, -4125.6), (2451.3, -4117.2), (2244.2, -4039.7), (2126.0, -4838.8), (2112.7, -4356.4), (2541.2, -5039.2), (2530.0, -5081.4), (2134.7, -4849.4), (2551.6, -4830.5), (2485.6, -4523.8), (2306.8, -3915.7), (2139.3, -4355.5), (2872.3, -4751.1)]  # between these works: lorries, containers, boats and cars in rows, a frame without a roof, jetties, two yards and what stands for trees
EXACT = (5465, 952, 5562, 1092)  # m east and north, a box: white houses in steps, each with a roof of one slope. The map has one outline for each group, the base map one for every roof, with the height of each corner
ROWS = {7: [(5573.4, -955.4), (5599.7, -939.1), (5555.7, -899), (5585.9, -881), (5529.2, -814.6), (5577.1, -786.1), (5512.3, -758), (5626.6, -756), (5560.1, -729.5), (5609.9, -699.5), (5485.1, -672), (5542.5, -639.2), (5590.4, -610.4)],
        3: [(5619.6, -927.4), (5605.6, -869.5), (5549.1, -802.6), (5596.9, -773.9), (5531.9, -746.1), (5646.4, -744.2), (5580.2, -717.3), (5629.7, -687.9), (5505.1, -660.1), (5562.3, -627.4), (5610.2, -598.6)],
        1: [(5741.2, -1070), (5710.6, -1054.6), (5680.1, -1038.8), (5652.1, -1022.5), (5638.1, -996.2)]}  # x, z: the 29 rows of Robertshöjd by the way their fronts look, eighths of a turn from east over north: where the sheds are
LONG = {1: [(4805.9, -658.6)], 5: [(4929.9, -687.7)], 2: [(4894.5, -599.4)]}  # and the three at Sörensens gata, whose fronts look to the garages by the street
FRANTORP = {**{p: (6, 0) for p in [(5242.4, -2518.4), (5209.9, -2508.2), (5177.8, -2498.1), (5146.6, -2484.7), (5114.4, -2474.5), (5082.7, -2464.2), (4923, -2406.2), (4890, -2393.2), (4857.3, -2380.2), (4824.3, -2367.4), (4791.4, -2354.7)]},
            (4482.7, -2244.6): (4, 0), (4449, -2231.8): (4, 0), (4410.7, -2212.8): (3, 0),
            (4957.4, -2415.5): (5, 0), (4594.2, -2282.4): (6, 0), (4515.6, -2258): (4, 0), (4624.1, -2290.5): (7, 0), (4709.4, -2323.7): (7, 0), (4682, -2310.7): (7, 3.6), (4653.7, -2300): (7, 3.6),
            (4590.65, -2036.15): (4, 0), (4610.35, -2008.85): (4, 0), (4572.3, -2001.35): (5, 4), (4630.3, -1982.2): (4, 0), (4590.7, -1974.2): (4, 0),
            **{p: (4, 0) for p in [(5276.2, -3185.9), (5281.7, -3149.6), (5248.4, -3144.7), (5215.3, -3139.7), (5221.6, -3100.5), (5227.3, -3065.6)]}, (5243.6, -3179.3): (3, 0), (5210.6, -3169.8): (3, 0), (5230.15, -3037.75): (2, 0)}  # x, z: the rows of Fräntorp, and those of the same type in Utby, how many homes each has, and how much wider the southernmost is, m, by their chimneys and roofs. All have their doors in the east or north-east
FRONTS = {**{p: way for rows in (ROWS, LONG) for way, places in rows.items() for p in places}, **{p: 0 for p in FRANTORP}}
END, HOME, EVEN = 7.8, 5.6, 6.9  # m: how wide the homes at the ends of a row of Robertshöjd are, and the six between them, by their chimneys and the steps in the roof; and about how wide all are at Sörensens gata, by the garages
HUT, SLIM = 8, 2.2  # m2 and m: the smallest roof of the base map that becomes a house of its own, and how wide it is at least
BESIDE, ROOM = 0.4, 25  # m: a roof that near to a house is an annexe of it; m2: or a shed against its wall, if it is smaller than this
PORCH = 12, 2.5  # m2 and m: a smaller one that near to a home in a row is its porch
GARAGE, DRIVE, LOW = (11, 70), 9, 45  # m2, m from the middle line of a street to its nearest wall, and dm: those are garages, the others sheds; none is higher
DRIVEN = {"residential", "living_street", "service", "unclassified", "tertiary", "unknown"}
ARCADES = {(5316.6, -960.2): (0.44, -0.9, 4.6), (5331.5, -927.7): (-0.43, 0.9, 4)}  # x, z: (east, north) and m, how far the wall of the shops at Spåntorget stands behind the edge of their roofs, on that side
KINDS = {(-4483.8, 6612.1): {"c": "carport"},  # the roof over the pumps at Grevegårdsvägen, on posts
         **dict.fromkeys([(-2896.5, -3922), (-3154.5, -3902)], {"c": "garage", "g": 1, "d": 6}), **dict.fromkeys([(-2817.8, -3854.5), (-2664.8, -3824)], {"c": "shed", "g": 1}),  # the four in Tuve, see ADDED
         **dict.fromkeys([(-4396.6, 6256.6), (-4394.1, 6234.9), (-4403.1, 6253.9), (-4362.6, 6619.9), (-4331.0, 6705.3), (-4356.5, 6636.7), (-4326.3, 6722.1), (-4367.4, 6651.3)], {"c": "shed"}), (-4107.4, 6280.8): {"c": "kiosk"},  # bicycles, bins and a kiosk in Tynnered
         (4827.4, -877.9): {"c": "garages", "g": 1}, (5099.3, -844.45): {"c": "apartments"},
         **dict.fromkeys([(4736.4, -834.4), (4738.6, -836.65), (4703, -840.5), (4705.55, -835.7)], {"c": "apartments"})}  # x, z: what a house is, where the map has no word for it: the row behind the shops at Stabbetorget, the long house at Trätorget, the two south of Stabbetorget
KINDS |= {(117.2, -4365): {"c": "school"}, (861.05, -4107.4): {"c": "church"},
          (639.8, -4404.4): {"h": 32, "g": 1, "c": None}, (487.9, -4122.1): {"h": 32, "g": 1, "c": None},  # raised yards between new blocks, over their garages
          (592.7, -4379.1): {"h": 28}, (555.3, -4312.2): {"h": 28}, (398.2, -3983.9): {"h": 140}, (637.9, -3950.3): {"h": 22, "c": "parking"},
          (979.3, -4329.75): {"h": 28, "g": 1, "c": "shed"}, **dict.fromkeys([(564, -4446), (531, -4382), (537, -4451)], {"c": "shed"})}  # two sheds under grass, the public house at Litteraturtorget by its shadow, and the large deck, level with the street in the east
KINDS |= dict.fromkeys(SHELTERS, {"c": "carport", "h": 25, "g": 1})
KINDS[894.25, -4696.7] = {"c": "parking"}  # the shops at Selma Lagerlöfs torg, with cars on their roof
KINDS[2108.8, -3285.2] = {"c": "parking"}  # by the scrap yard at Marieholm, with cars on its roof (T74)
KINDS[989.45, -4706.8] = {"c": "annexe"}  # a round stair tower against a house at Selma Lagerlöfs torg
LEAN = [(5247.0, -670.0), (5224.3, -643.2), (5193.0, -624.0), (5160.0, -606.0), (5124.0, -597.0)]  # x, z: rows at Stockvagnsgatan under one roof with eaves at two heights: the base map has them without the double garages, which stand before them
ACROSS = {  # x, z: long houses under tiles whose eaves step or whose tiles change: outlines off the base map, cut along these lines, x, z to x, z
    (4755.8, -996): [(4753.9, -1019.9, 4748.4, -1010)], (4705.6, -947.7): [(4692, -889.9, 4694, -901.5)], (4789.3, -1158): [(4787, -1170.9, 4792, -1164.6)], (4836.6, -911): [], (4893.9, -1031.3): [], (4831.1, -1175.3): [], (4756.9, -1075.8): [],
    (5132.8, -1048.8): [], (5185.2, -993.3): [], (5181, -874.5): [], (5022.1, -643.1): [],
    (5066.9, -988.9): [(5037.9, -998.2, 5024.8, -998.6), (5046.3, -961.8, 5049.5, -972.5)], (5198.2, -993.4): [(5211.2, -940.4, 5217.6, -931.1), (5229.4, -1003, 5238.6, -1009.5)],
    (5047.5, -856): [(5031, -891.7, 5022.4, -900)], (5056.6, -828.7): [(5059.6, -846.1, 5048.8, -846.2)], (5167.2, -818.8): [(5148.4, -809.3, 5147.5, -820.8)], (5172.4, -771.6): [(5158.4, -769, 5157.2, -780)],
    (5225.8, -774.1): [(5235.7, -749.5, 5223.2, -748.9)], (5171.2, -730.5): [(5159.7, -722.1, 5156.6, -733)], (5168.3, -684.5): [(5163, -677.5, 5158.2, -687.3)], (5084.9, -682.6): [(5092.9, -704, 5092.6, -714.7)]}
ACROSS.update({  # west of the barracks: three houses in steps under pink, orange and pink tiles, three under brown, two under orange
    (3243.1, -2879.3): [(3228.9, -2890.5, 3226, -2877), (3259.4, -2878, 3258, -2870.9)], (3366.9, -2932.9): [(3362.4, -2958.1, 3373.2, -2955.4), (3357.5, -2915.2, 3368.6, -2913.9)], (3267.9, -2814.7): [(3263.3, -2814.5, 3274.1, -2812.5)]})
DOORWAY = 23  # dm: no lower are the garages of those rows, whose floors are cut into the slope
JUMP = 2  # m between two corners on the same spot: there an outline of the base map goes from one roof to the next


def named(b, places):
    """The first of these places that is the middle of the box round the house, or None."""
    x0, y0, x1, y1 = edge.outline(b).bounds
    return next((p for p in places if abs((x0 + x1) / 2 - p[0]) < 1 and abs((y0 + y1) / 2 + p[1]) < 1), None)


def within(b, area):
    x, y = edge.outline(b).centroid.coords[0]
    return edge.within(area, x, y)


def of_areas(b):
    """Is it a house of AREAS, or one that reaches a little over their edges? What is in no list and not here either was in one once, and is gone."""
    return any(shapely.box(*area).distance(edge.outline(b).centroid) < 2 for area in AREAS.values())


def there(b):
    return named(b, GONE) is None  # the garages round the water tower have nearly the same middle


def parts(b, shapes, corners, tree):
    """The house, or the parts of it that have roofs of their own height, and what is left of it if there is a roof on that."""
    whole, apart = edge.outline(b), named(b, APART)
    if whole.area < WIDE and not apart:
        return [b]
    least = APART[apart] if apart else PART
    on = [k for k in tree.query(whole, "intersects") if shapes[k].intersection(whole).area >= least]
    level = [float(np.median(corners[k][:, 2])) for k in on]
    if len(on) < 2 or (max(level) - min(level) < STEP and not apart):
        return [b]
    left, out = whole, []
    for k in sorted(on, key=lambda k: shapes[k].area):  # a small roof inside the outline of a large one is a part of its own
        out.append(left.intersection(shapes[k]))
        left = left.difference(shapes[k].buffer(0.05))
    if apart:
        out[-1] = out[-1].union(left.buffer(0.06))  # over the gap cut above; nothing of these houses is a yard: what lies under no roof of the base map goes to the largest
    else:
        out.append(left)
    rings = []
    for g in out:
        for p in shapely.get_parts(g.buffer(-1, join_style="mitre").buffer(1, join_style="mitre")):  # without slivers along the walls
            p = p.simplify(0.2)
            if p.area >= least and shapely.union_all(shapes[tree.query(p, "intersects")]).intersection(p).area > p.area / 2:  # else a yard
                rings.append([[round(v * 10) for xy in r.coords[:-1] for v in xy] for r in (p.exterior, *(r for r in p.interiors if shapely.Polygon(r).area > 20))])
    return [{**b, "r": r} for r in rings]


def exact(shapes, corners, tree):
    """The houses of EXACT, one for every roof: {r, low}, low the lowest corner of the roof in metres above the sea."""
    out = []
    for k in tree.query(shapely.box(*EXACT), "contains"):
        ring = corners[k][:-1] if np.allclose(corners[k][0], corners[k][-1]) else corners[k]
        n = len(ring)
        steps = [i for i in range(n) if abs(ring[i][2] - ring[(i + 1) % n][2]) > JUMP] or [n - 1]
        for a, b in zip(steps, steps[1:] + steps[:1]):
            part = ring[[(a + 1 + i) % n for i in range((b - a - 1) % n + 1)]]
            out.append({"r": [[round(v * 10) for x, y, _ in part.tolist() for v in (x, y)]], "low": float(part[:, 2].min())})
    return out


def lean(b, shapes, corners, tree):
    """One of the rows of LEAN as the base map has it, and its garages: {r, low}, low its lowest eaves in metres above the sea; or None for any other house."""
    if named(b, LEAN) is None:
        return None
    whole = edge.outline(b)
    row, *rest = sorted((k for k in tree.query(whole, "intersects") if shapes[k].intersection(whole).area > shapes[k].area / 2), key=lambda k: -shapes[k].area)
    ring = lambda k: [[round(v * 10) for xy in shapes[k].simplify(0.15).exterior.coords[:-1] for v in xy]]
    return [{**b, "r": ring(row), "low": float(np.median(np.sort(corners[row][:, 2])[:8]))}] + [
        {**b, "c": "garage", "twin": 1, "r": ring(k), "d": turn(shapely.ops.nearest_points(shapes[row], shapes[k].centroid)[0], shapes[k].centroid)} for k in rest]


def across(b, shapes, corners, tree):
    """The parts of one of the houses of ACROSS: {r, low}, low its eaves in metres above the sea, the mean of its corners; or None for any other house."""
    place = named(b, ACROSS)
    if place is None:
        return None
    whole, out = edge.outline(b), []
    for k in tree.query(whole, "intersects"):
        if shapes[k].area < PART or shapes[k].intersection(whole).area < shapes[k].area / 2:
            continue
        eaves, left = shapely.LineString(corners[k]), [shapes[k]]
        for x0, z0, x1, z1 in ACROSS[place]:
            line = shapely.LineString([(x0 - (x1 - x0) / 9, -z0 + (z1 - z0) / 9), (x1 + (x1 - x0) / 9, -z1 - (z1 - z0) / 9)])  # a little longer than from wall to wall
            left = [q for p in left for q in shapely.get_parts(shapely.ops.split(p, line)) if q.area > PART / 4]  # without slivers where the line meets a corner
        for p in left:
            if len(left) > 1:  # a cut that is not square to the walls leaves spurs, and with those a house gets no eaves
                p = max(shapely.get_parts(shapely.force_2d(p).buffer(-1, join_style="mitre").buffer(1, join_style="mitre")), key=lambda q: q.area).simplify(0.4)
            ring = shapely.geometry.polygon.orient(p.simplify(0.2)).exterior.coords[:-1]
            out.append({**b, "r": [[round(v * 10) for xy in ring for v in xy[:2]]], "low": float(np.mean([eaves.interpolate(eaves.project(shapely.Point(c[:2]))).z for c in ring]))})
    return out


def align(found, shapes, tree):
    """Moves each house to where its outline fits the roofs of the survey best (T70)."""
    for b in found:
        house = edge.outline(b)
        roof = shapely.union_all([shapes[k] for k in tree.query(house, "intersects") if shapes[k].intersection(house).area > 0.3 * min(shapes[k].area, house.area)])
        fit = lambda to: (g := shapely.affinity.translate(house, *to)).intersection(roof).area / g.union(roof).area
        best, step = (0.0, 0.0), 1.0
        while step > 0.1:
            to = max(((best[0] + i * step, best[1] + j * step) for i in (0, -1, 1) for j in (0, -1, 1)), key=fit)  # the first of equals: where it is
            if to == best:
                step /= 2
            best = to
        if fit(best) > max(FITS, fit((0, 0)) + 0.02):
            b["r"] = [[v + round(best[i % 2] * 10) for i, v in enumerate(ring)] for ring in b["r"]]


def chain(mapped, shapes, survey, streets):
    """The houses of CHAIN, one rectangle under a ridge each, then the garages and roofs between them; and those of `mapped` that are none.

    The map has each rectangle in its true size, with or without its garage, but a metre or two away: it is moved to where it lies on the roofs of the survey and most of its walls on their lines."""
    near = [s for s in shapes if s.intersects(shapely.box(*CHAIN).buffer(30))]
    lines, roofs, steps = shapely.union_all([s.boundary for s in near]).buffer(0.2), shapely.union_all(near), np.arange(-2.6, 2.7, 0.2)
    moved = {}
    for i, b in enumerate(mapped):
        if b["c"] != "detached" or not edge.within(CHAIN, *edge.outline(b).centroid.coords[0]):
            continue
        opened = edge.outline(b).buffer(-2.7, join_style="mitre").buffer(2.7, join_style="mitre")  # without the garage, up to 5 m wide
        p = max(shapely.get_parts(opened), key=lambda q: q.area).simplify(0.2)
        if p.area > LEAST and p.area > 0.95 * p.minimum_rotated_rectangle.area:
            def fit(at):
                q = shapely.affinity.translate(p, *at)
                return q.boundary.intersection(lines).length + 0.5 * q.intersection(roofs).area - np.hypot(*at) / 2

            at = max(((x, y) for x in steps for y in steps), key=fit)
            p = shapely.affinity.translate(p, *at)
            own = max(near, key=lambda s: s.intersection(p).area)
            if own.area > LEAST and own.area > 0.97 * own.minimum_rotated_rectangle.area:  # the survey has a roof for this house alone
                p = own.simplify(0.2)
            moved[i] = {**b, "r": [[round(v * 10) for xy in p.exterior.coords[:-1] for v in xy[:2]]]}
    keys = list(moved)
    low = {keys[k] for k, h in heights.measure(list(moved.values()), survey).items() if h < ONE_FLOOR}
    out, others = [moved[i] for i in keys if i in low], [b for i, b in enumerate(mapped) if i not in low]
    theirs = [edge.outline(b) for b in others if b["c"] == "detached"]
    left, near_street = shapely.union_all([edge.outline(b).buffer(0.05) for b in out]), shapely.STRtree(streets)
    for s in shapes:
        if not s.intersects(left) or any(s.intersection(t).area > t.area / 2 for t in theirs):  # the roof of another house
            continue
        for p in shapely.get_parts(s.difference(left).buffer(-SLIM / 2, join_style="mitre").buffer(SLIM / 2, join_style="mitre").simplify(0.15)):
            if p.area > HUT:
                out.append({"r": [[round(v * 10) for xy in p.exterior.coords[:-1] for v in xy]], "h": 25, "c": "annexe", "g": 1})
                k = near_street.query_nearest(p, max_distance=DRIVE)
                if len(k) and PORCH[0] < p.area < GARAGE[1]:
                    out[-1].update(c="garage", d=turn(p.centroid, shapely.ops.nearest_points(p.centroid, streets[k[0]])[1]))
    return out, others


def homes(b):
    """The homes of one of the ROWS, eight of them, of the LONG ones or of those of FRANTORP, or the house as it is."""
    place = named(b, FRONTS)
    if place is None:
        return [b]
    d = FRONTS[place]
    front = np.array([np.cos(d * np.pi / 4), np.sin(d * np.pi / 4)])
    p = np.array(edge.outline(b).minimum_rotated_rectangle.exterior.coords[:4])
    # the side that looks away from the front: its left and right end for one who sees the front, then the right and left end of the front
    a, z, y, c = max((np.roll(p, -i, axis=0) for i in range(4)), key=lambda q: float(np.dot(front, [q[1][1] - q[0][1], q[0][0] - q[1][0]])))
    if place in FRANTORP:
        n, more = FRANTORP[place]  # the first cut is at the southern end, the left one for who stands before the doors
        wide = float(np.hypot(*(z - a)))
        cuts = [0, *(1 - (n - i) * (wide - more) / n / wide for i in range(1, n)), 1]
    elif place in LONG.get(d, []):
        cuts = np.linspace(0, 1, round(float(np.hypot(*(z - a))) / EVEN) + 1).tolist()
    else:
        cuts = [0, *((END + HOME * i) / (END * 2 + HOME * 6) for i in range(7)), 1]
    at = lambda s, e, k: [round(v * 10) for v in (s + (e - s) * k).tolist()]
    return [{**b, "c": "terrace", "r": [at(a, z, k) + at(a, z, m) + at(c, y, m) + at(c, y, k)], "d": d, "t": i} for i, (k, m) in enumerate(zip(cuts, cuts[1:]))]


def arcade(b):
    """A house whose roof runs on over an arcade ends at its wall: far-yards-plan.js has the roof and the posts before it."""
    place = named(b, ARCADES)
    if place is None:
        return b
    *way, deep = ARCADES[place]
    p, n = edge.outline(b), np.array(way) / np.hypot(*way)
    end, side = max(np.dot(n, c) for c in p.exterior.coords) - deep, np.array([-n[1], n[0]])
    mid = n * end + side * np.dot(side, p.centroid.coords[0])
    kept = p.intersection(shapely.Polygon([mid + side * 99, mid - side * 99, mid - side * 99 - n * 99, mid + side * 99 - n * 99]))
    return {**b, "r": [[round(v * 10) for c in shapely.geometry.polygon.orient(kept).exterior.coords[:-1] for v in c]]}


def turn(a, b):
    """The way from one point to another, in eighths of a turn from east over north."""
    return round(np.arctan2(b.y - a.y, b.x - a.x) / (np.pi / 4)) % 8


def lanes(source, area):
    """The middle lines of the streets that cars use there."""
    edge.fetch(source, area, "segments")
    return [edge.proj_geom(shapely.from_wkb(s["geometry"])) for s in pq.read_table(source).to_pylist() if s["subtype"] == "road" and s["class"] in DRIVEN]


def small(shapes, found, source, area):
    """What the base map has a roof for where none of these houses stands: garages, sheds and annexes, a few larger ones too. Not what is left over of a roof whose house lies a metre beside it."""
    streets = lanes(source, area)
    ours, near, out = shapely.box(*area), shapely.STRtree(streets), []
    houses = [edge.outline(b) for b in found]
    tree, taken = shapely.STRtree(houses), []
    for roof in sorted(shapes, key=lambda s: -s.area):
        if roof.area < HUT or not ours.contains(roof.centroid) or edge.in_city(roof):
            continue
        by = shapely.union_all([houses[k] for k in tree.query(roof, "dwithin", BESIDE)] + [t for t in taken if t.distance(roof) < BESIDE])
        if by.intersection(roof).area > roof.area / 2:
            continue
        for p in shapely.get_parts(roof.difference(by.buffer(0.05)).buffer(-SLIM / 2, join_style="mitre").buffer(SLIM / 2, join_style="mitre").simplify(0.15)):
            if p.area < HUT:
                continue
            b = {"r": [[round(v * 10) for xy in p.exterior.coords[:-1] for v in xy]], "h": 28, "c": "shed", "g": 1}
            if not there(b):
                continue
            taken.append(p)
            away = lambda from_: turn(shapely.ops.nearest_points(p.centroid, from_)[1], p.centroid)
            row = next((h for h in found if "t" in h and edge.outline(h).distance(p) < (BESIDE if p.area > PORCH[0] else PORCH[1])), None)
            if row and p.area < ROOM and (away(edge.outline(row)) - row["d"] + 1) % 8 < 3:
                continue  # the shed or porch before a home in a row: its look has one for each
            if by.distance(p) < BESIDE:
                b.update(d=away(by)) if p.area < ROOM else b.update(c="annexe")
            elif p.area > LEAST:
                b["c"] = None
            k = near.query_nearest(p, max_distance=DRIVE)
            if len(k) and "d" not in b and b["c"] != "annexe" and GARAGE[0] < p.area < GARAGE[1]:
                home = tree.query_nearest(p, max_distance=DRIVE) if streets[k[0]].intersects(p) else []  # Overture Maps has the way to a row of garages through them: then the doors face away from the houses
                b.update(c="garage", d=away(houses[home[0]]) if len(home) else turn(p.centroid, shapely.ops.nearest_points(p.centroid, streets[k[0]])[1]))
            out.append(b)
    return out


def read(raw, survey, name, area):
    """The houses of one area, with the colours of their roofs."""
    source, tile = raw / f"beyond-{name}.parquet", roof_colours.TILE
    edge.fetch(source, area)
    vars(heights).update(GROUNDS.get(name, GROUND), LEAST=edge.LEAST_SHED if name in SURVEYED else LEAST_WALL, REACH=((area[0] - edge.AROUND, area[1] - edge.AROUND), (area[2] + edge.AROUND, area[3] + edge.AROUND)))
    for x, y in ((area[i], area[j]) for i in (0, 2) for j in (1, 3)):  # measure() would give a house outside the ground that of its edge
        e, n = heights.TO_CITY.transform(ORIGIN[0] + x / heights.M_LON, ORIGIN[1] + y / heights.M_LAT)
        assert heights.WEST < e < heights.EAST and heights.SOUTH < n < heights.NORTH, f"{name}: no ground at {x}, {y}"
    heights.download(survey)
    shapes, corners = heights.roofs(survey)
    tree = shapely.STRtree(shapes)
    ours = shapely.box(area[0], area[1], area[2], area[3])
    drawn = [{"r": r, "h": 28, "c": None, "g": 1} for r in ADDED if ours.contains(edge.outline({"r": r}).centroid)]
    mapped = edge.houses(source, area)
    links = [b for b in mapped if name in LINKED and b.get("c") == "garage"]
    if links:
        mapped = [b for b in mapped if b not in links]
        streets = shapely.union_all(lanes(raw / f"streets-{name}.parquet", area))
        to_lane = lambda b: turn(edge.outline(b).centroid, shapely.ops.nearest_points(edge.outline(b).centroid, streets)[1])
        for b in links:
            b["d"] = to_lane(b)
    if name in SURVEYED:
        joined, others = chain(mapped, shapes, survey, lanes(raw / f"streets-{name}.parquet", area)) if name == "tuve" else ([], mapped)
        drawn += joined
        mapped = edge.from_survey(others, area, survey, False, joined)
    found = drawn + [p for b in mapped if edge.outline(b).area >= (COTTAGE if b.get("c") == "allotment_house" else LEAST) and there(b) for p in lean(b, shapes, corners, tree) or across(b, shapes, corners, tree) or parts(b, shapes, corners, tree) for p in homes(p)] + links
    if name in ALIGNED:
        align(found, shapes, tree)
    for i, h in heights.measure(found, survey).items():
        found[i].update(h=round(h * 10), e=1)
        found[i].pop("g", None)
    if links:  # those nobody measured are as high as the others
        high = round(float(np.median([b["h"] for b in links if "e" in b])))
        for b in links:
            b["h"] = b["h"] if "e" in b else high
    low = [b for b in found if "low" in b]
    sea = heights.measure(low, survey, above_sea=True) if low else {}
    for i, b in enumerate(low):
        b["h"] += round((b.pop("low") - sea[i]) * 10)
    for b in found:
        if b.pop("twin", 0):
            b.update(g=1, h=max(b["h"], DOORWAY))
    rows = [b for b in found if "t" in b]
    starts = [i for i, b in enumerate(rows) if b["t"] == 0]
    for row in (rows[i:k] for i, k in zip(starts, [*starts[1:], None])):  # one straight eaves on the base map, or with a step that the ground takes as well
        level = round(float(np.median([b["h"] for b in row if "e" in b])))
        for b in row:
            b.update(h=level, e=1)
    for b in found:
        if "e" not in b and not b.get("c") and edge.outline(b).area < SHED:
            b.update(h=28, g=1)
    if shapely.box(*area).contains(shapely.box(*EXACT)):
        own = exact(shapes, corners, tree)
        hut, heights.HUT = heights.HUT, 0  # extrude.js draws none of these as a shed
        sea, high = heights.measure(own, survey, above_sea=True), heights.measure(own, survey)
        heights.HUT = hut
        found = [b for b in found if not shapely.box(*EXACT).contains(edge.outline(b).centroid)]
        for i, h in high.items():
            h += own[i]["low"] - sea[i]
            if h >= heights.LEAST:  # all but a shed
                found.append({"r": own[i]["r"], "h": round(h * 10), "c": "detached", "e": 1})
    if name != "north":
        huts = small(shapes, found, raw / f"streets-{name}.parquet", area)
        high = heights.measure(huts, survey)
        for i, h in high.items():
            huts[i].update(h=round(h * 10), e=1)
            if huts[i]["h"] > LOW and huts[i]["c"] in ("garage", "shed"):
                huts[i]["c"] = None
                huts[i].pop("d", None)
        for b in huts if links else ():  # the garages at the ends of the rows, which only the survey has; and a hut across the street is none
            if b["c"] == "annexe":
                b.update(c="garage", d=to_lane(b))
            elif b["c"] == "garage":
                b["c"] = "shed"
        found += [huts[i] for i in sorted(high)]  # the rest is lower than a house
    if name in SURVEYED:
        for b in found:
            b["h"] = max(b["h"], LOWEST)
            if b["c"] == "garage":
                b["g"] = 1  # else it gets no gate: isLow() in classify.js
    if name in VILLAS:  # before the heights that others take from them
        for b in found:
            if b.get("c") is None and "e" in b and VILLA[0] <= edge.outline(b).area < VILLA[1] and b["h"] >= HOUSE:
                b["c"] = "detached"
    if name in LIKE:
        known = sorted(b["h"] for b in found if "e" in b and b["c"] == "detached" and b["h"] >= HOUSE)
        for b in found:
            if "e" not in b and b["c"] == "detached":
                b["h"] = known[(b["r"][0][0] * 31 + b["r"][0][1] * 17) % len(known)]
    box = (*edge.lonlat(area[0] // tile * tile, area[1]), *edge.lonlat(area[2] + edge.AROUND, area[3]))
    photo = roof_colours.Photo(roof_colours.fetch(raw / "orto", {"origin": ORIGIN, "bbox": box}))
    roof_colours.XS = np.arange(area[0], area[2] + 1, 25)  # else no house here has a say in where the strips of the photo meet
    strip = roof_colours.strips(found, photo)
    for i, b in enumerate(found):
        col = roof_colours.dominant(roof_colours.roof_pixels(b, photo, strip[i]))
        if col is None or min(col) > 250:  # white: beyond the edge of the photo
            continue
        b["k"] = "#" + "".join(f"{min(255, int(v / 8 + 0.5) * 8):02x}" for v in col)
        if "rs" not in b:
            b["ro"] = "pitched" if b["c"] in ("detached", "allotment_house") or col[0] > col[2] * edge.TILED else "flat"
    return [arcade({**b, **KINDS.get(named(b, KINDS), {})}) for b in found]


# The villas of Partille west of x 5800, which western_villas.py makes off the photo of 2021. Another place that takes ground from AREAS must be added here, or its houses stand there twice.
HANDED_OVER = [(x0, -z1, x1, -z0) for x0, z0, x1, z1 in json.loads((far_layers.HERE / "far" / "savedalen-west.json").read_text(encoding="utf-8"))["boxes"] + [[5285, -2990, 5800, -2672], [5385, -825, 5480, -690], [5365, -690, 5400, -650],
    [5080, -1385, 5095, -1375], [5010, -1570, 5025, -1550], [5265, -1862, 5275, -1854], [5226, -1874, 5238, -1866], [5315, -1492, 5326, -1480], [5384, -590, 5390, -585], [5448, -610, 5455, -604], [5028, -1322, 5034, -1316], [5094, -1240, 5101, -1230], [5414, -1572, 5421, -1565], [5442, -1350, 5449, -1343]]]  # its works, far/partille-works-houses.json, the new quarter at Robertshöjd, far/smorslottet-houses.json, and seven round the hospital with eaves at several heights under one outline, far/hospital-heights-houses.json, and the school south-east of it, far/robertshojd-school-houses.json, and two of the new quarter north of it, far/smorslottsparken-houses.json (T67)


def main(raw, data, only=None):
    def survey(name):
        return raw / (f"city-{name}" if name in GROUNDS else "city-far")

    if only != "lists":
        if only:
            old = json.loads(far_layers.AREAS.read_text(encoding="utf-8"))["buildings"]
            mine = [within(b, AREAS[only]) for b in old]
            at = mine.index(True) if True in mine else len(old)
            new = read(raw, survey(only), only, AREAS[only])
            again = {str(b["r"]) for b in new}  # a part of a house on the edge may have its own middle outside
            first, last = ([b for b, m in part if not m and str(b["r"]) not in again] for part in (list(zip(old, mine))[:at], list(zip(old, mine))[at:]))
            found = first + new + last
        else:
            found = [b for name, area in AREAS.items() for b in read(raw, survey(name), name, area)]
        lists_have = {str(b["r"]) for b in far_layers.listed()}
        far_layers.write_areas([b for b in found if str(b["r"]) not in lists_have and not any(within(b, box) for box in HANDED_OVER)])
    found = far_layers.main(data)
    print(f"{len(found)} houses, {sum('e' in b for b in found)} measured, {sum('k' in b for b in found)} roofs")


if __name__ == "__main__":
    given = sys.argv[1:]
    main(*(pathlib.Path(p) for p in given[:2] + ["data-raw", "public/data"][len(given):]), *given[2:])
