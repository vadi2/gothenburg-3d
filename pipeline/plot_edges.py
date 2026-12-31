"""Walls, fences and hedges round the plots, from the City of Gothenburg's survey (T42, T51, T52, T55, T57). src/yards/surveyed-edges.js sets them out.

To add a district: set its line in DISTRICTS to VILLAS, CLEARED, ALL, RAILED, INNER, WORKSHOPS or HELD, then python3 -I pipeline/plot_edges.py data-raw public/data "Its Name".
Two pull requests that each add one merge by themselves: every district has its own part of the file, worked out from nothing but its own ground.

Usage: python3 -I pipeline/plot_edges.py [RAW_DIR] [DATA_DIR] [DISTRICT ...]    (defaults: data-raw public/data and every district below: a minute, and six more the first time for the ground; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP by Göteborgs Stad, CC0, no account needed: lines of the types "Mur", "Staket" and "Häck"; for the height of walls the laser-scanned ground, Höjdmodell 2022, CC0 as well.
In these districts of src/ui/map/districts.js, and on the ground in BEYOND of outlines.py, the edges of villa plots are not invented any more (src/yards/plots.js).

Writes plot-edges.json: {district: {area: [x, y, x, y, ...], wall, blocks, fence, steel, railing, hedge: [[x, y, x, y, ...], ...]}}, all in decimetres. blocks: walls of smooth
blocks; steel: fences of steel mesh, a guess for those far from any villa; railing: of iron. Before the points of a wall, and of one of blocks, comes how high it stands over the
ground, as the mean of both sides, because the game's hill runs smoothly from the one to the other.
"""
import io, json, math, pathlib, sys, urllib.request

import numpy as np
import shapely, tifffile

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
import far_layers
from cemetery_hedges import surveyed
from garden_paving import ribbons
from measure_heights import M_LAT, M_LON, ORIGIN, SITE, TO_CITY
from outlines import outlines as all_outlines

VILLAS, CLEARED, ALL, RAILED, INNER, WORKSHOPS, HELD = "villas", "cleared", "all", "railed", "inner", "workshops", "held"  # HELD: only walls with a step in the ground behind them, HOLDS m or more; the others: which fences: only those near villas (the long ones stand along motorways and railways); the same, and no walls beside motorways, railways, bridges and the river, where the survey calls the edges of ramps, bridges, platforms and quays walls too; all, also those on a wall, and of steel far from villas; or there iron railings; all, but only near homes, of steel beside works, offices and schools, and nothing that the game draws from another source (drawn_inner), railings of iron except by villas and allotments, no short loose pieces
DISTRICTS = {  # None: not from the survey yet. The names of different sessions have a line between them, so that two pull requests never change lines that touch
    # T51
    "Johanneberg": RAILED,
    "Landala": RAILED,
    "Landala Egnahem": RAILED,
    # T52
    "Norra Guldheden": ALL,
    "Guldheden": ALL,
    "Änggården": ALL,
    # T53
    "Krokslätt": ALL,
    # T54
    "Skår": VILLAS,
    "Kallebäck": VILLAS,
    # T55
    "Överås": ALL,
    "Kärralund": ALL,
    # T56
    "Kålltorp": ALL,
    "Torpa": VILLAS,
    "Björkekärr": None,
    # T67
    "Torpa and Björkekärr, east of the outlines": VILLAS,
    "Allotments by Delsjövägen": ALL,
    # T68
    "Björkekärr, eastern part": VILLAS,
    "Utby, south of the railway": VILLAS,
    "Björkekärr to Utby, east of the height grid": VILLAS,
    # T57
    "Högsbotorp": ALL,
    "Högsbohöjd": ALL,
    "Grimmered": ALL,
    # T42: the yards between blocks of flats
    "Haga": INNER,
    "Linnéstaden": INNER,
    "Annedal": INNER,
    "Vasastaden": INNER,
    "Masthugget": INNER,
    "Stigberget": INNER,
    "Majorna": INNER,
    "Olskroken": INNER,
    "Redbergslid": INNER,
    # T28
    "Kyrkbyn": CLEARED,
    "Jättesten": CLEARED,
    "Kärrdalen": CLEARED,
    "Slätta Damm": CLEARED,
    "Brunnsbo": CLEARED,
    "Sanna": CLEARED,
    "Kungsladugård": CLEARED,
    "Härlanda": CLEARED,
    "Lunden": CLEARED,
    "Bagaregården": CLEARED,
    "Kvillebäcken": CLEARED,
    "Rambergsstaden": CLEARED,
    "Gamlestaden": CLEARED,
    "Eriksberg": CLEARED,
    "Lindholmen": CLEARED,
    "Svartedalen": CLEARED,
    "Hagen": CLEARED,
    "Tuve": CLEARED,
    "Arendal": CLEARED,
    "Biskopsgården and Tuve, beyond the outlines": CLEARED,
    # T73
    "North of Gulmårevägen": CLEARED,
    # T74
    "Gamlestaden, north of the outlines": ALL,
    # T70
    "West of Grimmered": CLEARED,
    "Nya Varvet, eastern part": CLEARED,
    "Påvelund, eastern part": CLEARED,
    "Southern Tynnered, beyond the height grid": ALL,
    # T65
    "Skälltorp": CLEARED, "Skälltorp north": CLEARED, "Skälltorp top": CLEARED,
    # T69
    "Nya Varvet, western Hagen and Påvelund": CLEARED,
    # T51
    "Bräcke, west of the outlines": CLEARED,
    # T66
    "Biskopsgården, west of the outlines": ALL,
    # T59
    "Norra Biskopsgården, by Svarte mosse": ALL,
    # T43
    "Ringön": WORKSHOPS,
    # T01
    "Inom Vallgraven": HELD, "Otterhällan": HELD, "Kvarnberget": HELD, "Heden": HELD, "Stampen": HELD,
}
SLIT, LINK = 0.15, 1.5  # m between the ends of two such walls that are one wall
HOLDS = 1.0
LOOK = {WORKSHOPS: {"look": {"tall": 0.8, "luck": 0.2}}}  # as in src/yards/traced-fences.js: 2 m high, a guess, and galvanised
TRACED = {"Toltorp west", "Toltorp terraces", "Toltorp under the rock", "Toltorp far villas", "Toltorp east", "Toltorp south-east", "Toltorp north-east", "Toltorp, Fredrikskulle"}  # south of the survey, read off an aerial photo by eye, in no outline of districts.js: toltorp_yards.py writes its part, and this script leaves it alone
APART = {"Nya Varvet, western Hagen and Påvelund": 1.1, "Nya Varvet, eastern part": 1.5, "Påvelund, eastern part": 1.5}  # m, how far apart the two sides of one wall, fence or hedge may be, if not 0.8: the wall round the cemetery is 0.9 m thick, the one through the wood by Nya Varvet 1.2
# Only this far west and east of a district, in m: the rest is industry, docks and motorway junctions
PART = {"Kvillebäcken": (-9999, -1260), "Gamlestaden": (2290, 9999)}
CLEAR = {"motorway": 14, "trunk": 14, "standard_gauge": 9}  # m from the middle of the lanes or the track: no walls (CLEARED)
EASTERN = {"Björkekärr, eastern part", "Utby, south of the railway", "Björkekärr to Utby, east of the height grid"}
TYNNERED = "Southern Tynnered, beyond the height grid"  # its hedges are in far-hedges.json (far_hedges.py), which also draws them from afar
OUTSKIRTS = EASTERN | {"Biskopsgården, west of the outlines", "Norra Biskopsgården, by Svarte mosse", TYNNERED}  # some or all of whose streets are only in outskirts.bin: nothing in the game moves a line off those
WITH_FAR = EASTERN | {"Torpa and Björkekärr, east of the outlines", "Gamlestaden, north of the outlines", TYNNERED}  # many of whose houses or sheds stand in far-houses.json
BAY = 1.7  # m from the middle of a row of parking bays: nothing stands so far inside one
BRIDGE, FOOTBRIDGE = 8, 3  # m, the same for every other street or track on a bridge, and for a path
QUAY = 6  # m from the water of the river and the docks: quays have walls of their own
ON_FOOT = {"footway", "cycleway", "path", "steps", "pedestrian"}
SMOOTH = [(-259, 1440, 300, 1840), (420, 1500, 760, 2360)]  # m east and south: Landala of the 1970s and the campus have walls of smooth blocks, but not Landala Egnahem
OFF_RAILS = 7  # m: in the districts with railings, fences between tracks belong to the tram
# No garden walls, though the survey calls them walls, in m east and north: the pit of the turntable at Torpa's roundhouse, under the tracks, and an underpass at Gamlestadsvägen.
NOT_HERE = shapely.union_all([shapely.Point(3086, 2022).buffer(14), shapely.Point(2496, 1867).buffer(11), shapely.box(3772, 1221, 3796, 1224),  # the last: the way out of the fire station
                               shapely.LineString([(-938, -2870.5), (-942, -2899)]).buffer(1.5)])  # the front of a shed by the Botanical garden, now its gates
# Outlines in metres east and north, corner by corner, of what draws its own fences: the atrium houses of Högsbohöjd (src/features/landmarks/hogsbohojd-atrium.js);
# the terrace of the corset factory on Kastellgatan (src/features/landmarks/kastellgatan.js);
# the ball court behind the school in Björkekärr, whose 3 m of wire are in park-fences.json;
# and the gate of the pitch north of Slottsskogen's zoo, a corner that park_fences.py leaves open
# in Änggården the beams over the old shooting range and the two walls beside its grass (src/features/landmarks/shooting-range.js), and round the hospital's coolers (goods-yard.js)
OWN_FENCES = [[-3271, -4013, -3020, -4057, -3034, -4135, -3285, -4091], [-603, -1303, -589, -1305, -619, -1346, -622, -1344], [3888, 890, 3892, 884, 3908, 874, 3930, 907, 3912, 920],
              [-1767, -1990.5, -1764, -1990.5, -1764, -1994, -1767, -1994],
              [-1394, -3924.5, -1388.5, -3924.5, -1379.5, -3956.5, -1385.5, -3957.5], [-1403, -3982, -1378.8, -3974.5, -1378.2, -3976.2, -1402, -3984], [-1399, -3993, -1368.6, -3983.8, -1368.2, -3985.6, -1398.5, -3994.8],
              [-87.5, -3019.5, -70, -3026, -74.5, -3039, -94.5, -3031.5]]
# Gamlestaden north of the outlines: the wall and the terraces of its stadium, and the cages of the ball courts at its schools (src/yards/gamlestaden-north-things.js)
STADIUM = [2756, 3012, 2768, 3040, 2800, 3052, 2892, 3066, 2930, 3040, 2930, 2975, 2890, 2955, 2788.5, 2930, 2788.5, 2945, 2800, 2960, 2800, 3012]
OWN_FENCES += [STADIUM, [2733, 2757, 2752.5, 2757, 2752.5, 2786, 2733, 2786], [2728, 2727, 2752.5, 2727, 2752.5, 2742, 2728, 2742], [2749, 3050, 2803, 3050, 2803, 3072, 2749, 3072]]
# Juvelgatan, west of its four rows of homes: the fences between the patios (src/yards/far/juvelgatan.js)
OWN_FENCES += [[-4228.0, -6302.0, -4207.0, -6337.2, -4212.3, -6340.4, -4233.3, -6305.1], [-4255.3, -6317.8, -4233.3, -6355.3, -4238.7, -6358.5, -4260.6, -6320.9], [-4282.2, -6333.4, -4260.7, -6371.2, -4266.1, -6374.2, -4287.6, -6336.4], [-4309.8, -6348.9, -4287.2, -6388.3, -4292.3, -6391.3, -4315.0, -6351.8]]
# Called fences there, but white garden walls in the city's aerial photo: from the sheds to the homes of Grimmereds by, in m east and north (src/yards/traced-fences.js)
WHITE_WALLS = shapely.MultiLineString([((-4445.3, -4756.6), (-4439.9, -4754.2)), ((-4439.5, -4766.4), (-4437.3, -4765.4)), ((-4470.1, -4806), (-4467.9, -4814), (-4466.7, -4814.6), (-4464, -4814)), ((-4354.8, -4713), (-4352.2, -4717.6)), ((-4361.1, -4681.8), (-4360.1, -4684.8)), ((-4351.8, -4674.2), (-4350.4, -4678.2)), ((-4461.4, -4796.5), (-4462, -4794.5)), ((-4449.9, -4795.6), (-4450.7, -4792.5)), ((-4435.2, -4777.1), (-4432.6, -4775.8))]).buffer(0.5)
GONE = shapely.Polygon([(2003.5, 1058), (2015, 1058), (2015, 1071.5), (2003, 1071.5), (2002, 1077), (1999, 1077), (1999, 1071), (2001.4, 1066), (2003.5, 1064)])  # walls of the old garden behind the long house in Olskroken: the photo of 2025 has a pavilion and new beds there
IRON = shapely.box(-1700, -3440, -1555, -3178)  # m east and north: Slottsskogsvallen, whose fences are railings of iron
NO_PICKETS = shapely.union_all([shapely.box(1640, -2300, 2010, -1560), shapely.box(1400, -1945, 1640, -1690), shapely.box(1575, -2140, 1640, -1945)])  # Krokslätt's offices, brewery and blocks of flats: what would be a garden's fence is one of iron, thin and dark in the photo of 2025
PARK_HOTEL = shapely.box(1525, -1775, 1590, -1705)  # m east and north: the forecourt of the hotel on Södra Vägen: railings of iron round its terraces; the rims of its beds are drawn by src/features/landmarks/liseberg-forecourt.js
WIRE = shapely.MultiPoint([(-4930, 400), (-4732, 700)]).buffer(12)  # m east and north: long fences that touch gardens but are of wire, through the wood and along the parking west of Biskopsgården
FLATS = shapely.box(-5008, 1880, -4500, 2538)  # m east and north: the yards by Svarte mosse, where only what touches a house can be a garden's
WHITE = shapely.box(-1636, -3378, -1618, -3366)  # the way in through its rows, whose walls src/features/landmarks/slottsskogsvallen.js draws
# The same for walls, along their middle: round the old prison of Härlanda (src/features/landmarks/harlanda-prison.js), and that same terrace of the factory
OWN_WALLS = shapely.MultiLineString([[(2898, 1106), (2930, 1024)], [(2947, 1009), (2949, 1005), (2952, 1003), (2957, 1000), (2963, 998), (2969, 999), (2975, 1003), (2980, 1009), (2981, 1013), (2980, 1023), (2987, 1026)],
                                   [(-601, -1304.5), (-591, -1306.6), (-592, -1308), (-621, -1346)]]).buffer(2) | shapely.Polygon(np.reshape(STADIUM, (-1, 2)))
# The walls of the terraces round the track of Slottsskogsvallen: src/features/landmarks/slottsskogsvallen-terraces.js.
OWN_WALLS |= shapely.MultiLineString([[(-1632.5, -3190), (-1633, -3186), (-1636, -3181.9), (-1644.4, -3184.4), (-1651.9, -3187.9), (-1663.2, -3196.4), (-1671.3, -3206), (-1678.7, -3221)],
                                      [(-1615.6, -3189.5), (-1615.2, -3186), (-1611.2, -3181.8), (-1603.7, -3183.7), (-1591.8, -3189.4), (-1581.6, -3198), (-1574.5, -3207), (-1568, -3220)],
                                      [(-1581.9, -3209.7), (-1574.8, -3216.1), (-1574.7, -3224.5)], [(-1653.3, -3362.6), (-1660.3, -3356.8), (-1667.7, -3348), (-1670.9, -3342.7)],
                                      [(-1590.5, -3362.9), (-1583.2, -3356.8), (-1576.7, -3349.3)]]).buffer(1)
BESIDE = 0.8  # m from the middle of a wall to where the ground is read
LOW, HIGH = 0.3, 1.6  # m, of a wall
FLUSH, TERRACE = 0.1, 0.5  # m: in the inner city (INNER) a "wall" that stands up less than FLUSH is an edge in the paving, not a wall, unless the ground on its two sides differs by TERRACE; other low ones keep their height
CELL = 0.5  # m, of the scanned ground
STRIP = 600  # m, of it at once
# m east and north: the linked homes at its western edge, without the tennis court south of them. The fences between their gardens are of planks (src/yards/linked-fences.js), but go with
# the walls here, which keep a height: nearly all of them were measured at their top, 1.6 to 1.9 m over the ground; those that were not get TALL_WALL.
TALL_WALLS, TALL_WALL, TALL_FROM = shapely.box(-5000, -6645, -4775, -6400) - shapely.box(-5000, -6645, -4945, -6588), 1.7, (1.4, 2.0)
TYNNERED_ROWS = shapely.box(-4332, -6400, -4190, -6290)  # m east and north: four rows of small homes that the map calls flats
PASSING = shapely.MultiPoint([(-4375, -5917), (-4214, -6095), (-4187, -6160), (-4345, -6145), (-4958, -6595)]).buffer(12)  # fences of two pitches, a car park, flats and a preschool that come near a home
BY_FLATS = 12  # m
TYNNERED_BAYS = shapely.MultiLineString([  # m east and north: rows of bays drawn by src/yards/far-yards-tynnered.js and far-yards-south.js, a little nearer to a fence or a wall than the real ones
    [(-4216, -6354), (-4208, -6367)], [(-4137.8, -6255.5), (-4125, -6278.5)], [(-4340.5, -6722), (-4336.5, -6733)], [(-4094, -5178), (-4087.3, -5197)],
    [(-4090, -5366), (-4074.5, -5410)], [(-4130.7, -5441), (-4123.2, -5464)], [(-4092, -5440), (-4081, -5430)]]).buffer(2.2)
FAR = "Gamlestaden, north of the outlines"  # beyond the streets of roads.json; from outskirts.bin those that outskirts.js draws there
# m east and north. Called walls there: the edges of the platforms and slabs along the railway, the kerb of a roundabout, and the tables and round seats in a schoolyard, which gamlestaden-north-things.js has
FAR_WALLS = shapely.union_all([shapely.box(2218, 2500, 2290, 3450), shapely.Point(2399, 2872).buffer(12), shapely.box(2680, 2700, 2756, 2862)])
FAR_GARDENS = shapely.box(2385, 2850, 2490, 3075)  # its cottages: only their fences are of wood
KINDS = {"wall": "Mur", "fence": "Staket", "hedge": "Häck"}
SHORTEST = 1.0  # m
BY_STREET, CROSSES = 0.35, 2.4  # m: from the edge of a street of outskirts.js to a line beside it; how far a line that lies on one is moved at most
RIBBONS = {"Skälltorp", "Skälltorp north", "Skälltorp top"}  # districts whose streets are those ribbons
VILLA_KINDS = {"detached", "house", "semidetached_house", "terrace", "bungalow"}
HOME_KINDS = VILLA_KINDS | {"apartments", "residential", "dormitory"}
OWN = [(-655, -954, 25), (-814, -833, 20), (-130, -876, 20)]  # x, y, m: Dickson's house, the fountain on Järntorget and a café draw their own
COTTAGE = 14  # m2, as in src/yards/allotments.js: smaller ones are sheds
PRESCHOOL = 2.5  # m from the outline of its yard: there the game puts a fence of its own
TERMINAL = shapely.box(-2300, -775, -1250, -600)  # m east and north: the ferries' quays at Masthuggskajen, whose fences are of steel though the huts beside them look like homes on the map
LEFT_OUT = shapely.union_all([
    shapely.LineString([(-4833.5, -6173.6), (-4828.5, -6168.4), (-4821.3, -6167), (-4814.1, -6170.3), (-4808.6, -6175.5), (-4803.7, -6184.8), (-4804, -6191.7), (-4814.2, -6201)]).buffer(1.5),  # the low rim of an oval of gravel behind the villas of Tynnered: src/yards/far/oval-clearing.js
    shapely.LineString([(-4449.2, -5220.2), (-4446.6, -5221.5), (-4423.2, -5252.4), (-4375.4, -5302), (-4334.8, -5353.9), (-4325.6, -5365.8), (-4282.6, -5430.5), (-4257.9, -5464.5)]).buffer(0.6, cap_style="flat"),  # the noise wall of Tynnered: src/yards/far/tynnered-noise-wall.js
    shapely.LineString([(977.8, -3196), (982.5, -3192.2), (994.2, -3189.7), (998.8, -3212.4)]).union(shapely.LineString([(977.8, -3196), (978.6, -3199.9)])).buffer(0.3),  # the railing of a parking deck: src/features/landmarks/forselius-deck.js
    # Gamlestaden: gates to the nursery's yard and to its small pen, where the survey has none; a long table; and rows of bays that the game has a little nearer to a fence
    shapely.MultiPoint([(2457.5, 2982.5), (2454, 2992.5)]).buffer(1.6), shapely.LineString([(2753.4, 2761), (2753.4, 2780)]).buffer(1),
    shapely.union_all([shapely.LineString(p) for p in ([(2733, 2709.4), (2751.8, 2711.2)], [(2561.2, 2747.3), (2558.2, 2733)], [(2134.4, 2741.4), (2137.6, 2741.4)], [(2793.8, 2849), (2791.8, 2836)], [(2854, 2875.6), (2864.4, 2873.4)], [(2880, 2839), (2882.4, 2839)], [(2601, 2992), (2603.8, 2992)], [(2668, 2920.4), (2681, 2916.2)])]).buffer(2.7),
    shapely.Polygon([(37, -1013), (47, -1011), (60, -1068), (51.5, -1068)]) | shapely.Polygon([(84, -1001), (93.7, -999), (112, -1061), (102, -1064)]),  # the hedges on the square south of Vasagatan: src/yards/vasagatan-square.js
    shapely.box(-2960, -1180, -2725, -1040),  # the quay with containers west of Masthugget: no garden fences
    shapely.box(2080, -2030, 2270, -1740),  # by Kallebäcksmotet, where the city blurs its aerial photo, and the works yard beside it: nothing is added there (docs/reference/skar.md)
    shapely.box(2594, -2534, 2633, -2490),  # a parking deck whose wall stands in src/features/kalleback-decks.js
    shapely.Polygon([(-4700, -300), (-4700, -240), (-4625, -130), (-4590, -90), (-4590, 60), (-4500, 110), (-4500, -300)]),  # the motorway south of Biskopsgården: the game has its guard rails
    shapely.box(-3330, -1010, -3312, -957),  # the solid beams of the old slipway at Eriksberg
    shapely.Polygon([(-1684, -3056), (-1526.5, -3055), (-1516, -3062), (-1516, -3160), (-1562, -3160), (-1562, -3140), (-1600, -3140), (-1634, -3125), (-1684, -3070)]),  # the entrance park of Slottsskogsvallen: concrete walls and hedges by pipeline/small_parks.py
])
# Works, tracks and Gullbergsmotet between the homes of Olskroken and Gamlestaden, with the edges of Brunnsbo and Torpa: no walls there, hedges only
WORKS = shapely.Polygon([(1500, 1700), (1500, 2520), (2262, 2520), (2262, 2225), (2420, 2232), (2800, 2225), (2800, 1885), (2680, 1860), (2480, 1820), (2300, 1800)])
SMALL = 250  # m2: a house without a kind on the map that is smaller is taken for a villa
LIVED_IN = {"residential", "garden", "kindergarten", "allotments", "park"}
LOOSE, LOOSE_STEEL, JOINED = 5, 10, 0.8  # m: a shorter fence, or one of steel, that comes no nearer than that to a house, a wall, a hedge or another fence is left out (INNER)
GARDEN = 15  # m from a villa in the inner city: its fence may be one of pickets, and so may those of allotments; every other one is an iron railing
BY_RAILS = 6  # m from the middle of a track beyond the map: a fence that near is one of steel (CLEARED)
PLOT = 25  # m from a villa: further off a fence is one of steel along a track or a sports ground, not one of a garden


def pieces(geoms):
    return [p for g in geoms for p in shapely.get_parts(shapely.line_merge(g)) if p.geom_type == "LineString" and p.length >= SHORTEST]


def tiles(g, box=None):
    """g cut into pieces with few corners, for cut()."""
    x0, y0, x1, y1 = box or g.bounds
    if shapely.get_num_coordinates(g) < 200 or x1 - x0 < 20:
        return list(shapely.get_parts(g))
    x, y = (x0 + x1) / 2, (y0 + y1) / 2
    quarters = [(x0, y0, x, y), (x, y0, x1, y), (x0, y, x, y1), (x, y, x1, y1)]
    return [p for q in quarters for part in [shapely.intersection(g, shapely.box(*q))] if not part.is_empty for p in tiles(part, q)]


def cut(lines, area, keep):
    """The lines within `area` (keep) or outside it, in pieces. Each is cut only against the ground round it: against all at once, ten districts took half an hour."""
    parts = np.array([p for p in tiles(area) if p.geom_type == "Polygon"])
    tree, near = shapely.STRtree(parts), {}
    for line, part in tree.query(lines, "intersects").T if len(lines) else ():
        near.setdefault(line, []).append(parts[part])
    act = shapely.intersection if keep else shapely.difference
    return pieces([act(g, shapely.union_all(near[i])) if i in near else g for i, g in enumerate(lines) if i in near or not keep])


def cells(g, more=0):
    """The squares of 20 m that the box round g touches, and `more` squares further on every side."""
    x0, y0, x1, y1 = (int(v // 20) for v in g.bounds)
    return [(i, j) for i in range(x0 - more, x1 + more + 1) for j in range(y0 - more, y1 + more + 1)]


def once(lines, apart, meet=False):
    """The survey draws walls and many hedges twice, once for each side: what runs within `apart` metres of a longer line is left out.
    That also takes the last `apart` metres of a line that only ends on another, or crosses it: meet gives them back."""
    kept, tree = [], {}
    for g in sorted(lines, key=lambda g: (-g.length, g.coords[0])):
        near = {id(k): k for c in cells(g, 1) for k in tree.get(c, ()) if k.dwithin(g, apart)}
        others = shapely.union_all(list(near.values()))
        for p in pieces([g.difference(others.buffer(apart))]) if near else [g]:
            if near and meet:
                p = meeting(p, g, others, apart)
            kept.append(p)
            for cell in cells(p):
                tree.setdefault(cell, []).append(p)
    return kept


def meeting(p, g, others, apart, step=0.05):
    """The piece p of g, each end that was cut off beside `others` taken on along g for as long as it comes nearer to them: up to the line it ends on, or to the corner from where it runs beside it."""
    points = list(p.coords)
    for _ in range(2):
        d, far = g.project(shapely.Point(points[-1])), others.distance(shapely.Point(points[-1]))
        way = 1 if g.project(p.interpolate(p.length - step if points[-1] == p.coords[-1] else step)) < d else -1
        tail = []
        while abs(far - apart) < 0.02 or tail:
            d += way * step
            if not 0 <= d <= g.length and g.is_closed:
                d %= g.length
            q = g.interpolate(min(g.length, max(0, d)))
            if (now := others.distance(q)) > far - step / 5:
                break
            tail.append(q.coords[0])
            far = now
        if tail:
            points += list(shapely.LineString([points[-1], *tail]).simplify(0.02).coords)[1:]
        points.reverse()
    return shapely.LineString(points).simplify(0.02)


def scanned(w, s, e, n):
    """The laser-scanned ground in this box of the city's own coordinates, from the north down."""
    url = (f"{SITE}/services/hojdmodell/wcs/v2?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=hojdmodell-v2__hojdgrid"
           f"&FORMAT=image/tiff&SUBSET=E({w},{e})&SUBSET=N({s},{n})")
    data = urllib.request.urlopen(url, timeout=300).read()
    with tifffile.TiffFile(io.BytesIO(data)) as tif:
        if any(at + many > len(data) for at, many in zip(tif.pages[0].dataoffsets, tif.pages[0].databytecounts)):
            raise SystemExit(f"The ground from {w},{s} to {e},{n} was cut off on its way here: run this again")
        return tif.asarray()


def ground(raw, box):
    """height(x, y) of the laser-scanned ground, in metres of the game."""
    file = raw / ("ground-%d-%d-%d-%d.tif" % tuple(box))
    (w, s), (e, n) = (TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] + y / M_LAT) for x, y in (box[:2], box[2:]))
    w, s, e, n = int(w) - 20, int(s) - 20, int(e) + 20, int(n) + 20
    if not file.exists():
        parts = [scanned(w, max(s, top - STRIP), e, top) for top in range(n, s, -STRIP)]  # the server cuts off what takes long
        tifffile.imwrite(file, np.vstack(parts))
    grid = tifffile.imread(file)
    if grid.shape != (round((n - s) / CELL), round((e - w) / CELL)):
        raise SystemExit(f"{file}: {grid.shape} values for {n - s} x {e - w} m")

    def height(xy):
        a, b = TO_CITY.transform(ORIGIN[0] + xy[:, 0] / M_LON, ORIGIN[1] + xy[:, 1] / M_LAT)
        return grid[np.clip(((n - b) / CELL).astype(int), 0, grid.shape[0] - 1), np.clip(((a - w) / CELL).astype(int), 0, grid.shape[1] - 1)]
    return height


def wall_height(g, height):
    """Top of the wall over the ground, as the mean of both sides; the middle one of the values along it. The points of g have the top as their z."""
    return wall_measures(g, height)[0]


def wall_measures(g, height):
    """(wall_height(), how much the ground on its two sides differs)."""
    many = max(2, int(g.length / 0.5))
    at = np.array([g.interpolate((i + 0.5) / many, normalized=True).coords[0] for i in range(many)])
    on = np.array([g.interpolate(min(1, (i + 0.6) / many), normalized=True).coords[0][:2] for i in range(many)]) - at[:, :2]
    side = np.c_[-on[:, 1], on[:, 0]] / np.maximum(np.hypot(*on.T), 1e-6)[:, None] * BESIDE
    left, right = height(at[:, :2] + side), height(at[:, :2] - side)
    return float(np.median(at[:, 2] - (left + right) / 2)), float(np.median(abs(left - right)))


def links(lines):
    """What closes the slits between the ends of lines, LINK m wide at most: the ground would run out through them."""
    ends = [(g.coords[k], g) for g in lines for k in (0, -1)]
    near = lambda i: min(((math.dist(ends[i][0][:2], p[:2]), k) for k, (p, g) in enumerate(ends) if g is not ends[i][1]), default=(math.inf, i))
    pairs = {tuple(sorted((i, k))) for i in range(len(ends)) for d, k in [near(i)] if SLIT < d < LINK}
    return [shapely.LineString([ends[i][0], ends[k][0]]) for i, k in sorted(pairs)]


def drawn_elsewhere(out, land, houses):
    """{kind of line: ground where the game already has it from another source}."""
    read = lambda name: json.loads((out / f"{name}.json").read_text())
    here = lambda geoms: shapely.union_all([g for g in geoms if g.intersects(land)])
    line = lambda p, step=2: shapely.LineString(np.reshape(p, (-1, step))[:, :2] / 10)
    use = read("landuse")["landuse"]
    yards = lambda kind: [shapely.make_valid(shapely.Polygon(np.reshape(a["r"][0], (-1, 2)) / 10)) for a in use if a["c"] == kind]
    cottages = shapely.STRtree([g.centroid for _, g in houses if g.area >= COTTAGE])
    allotments = here([g for g in yards("allotments") if len(cottages.query(g, "contains")) > 2]).buffer(1)  # src/yards/allotments.js lays out hedges and gates between cottages
    preschools = here([g.boundary for g in yards("kindergarten")]).buffer(PRESCHOOL)  # src/yards/preschool.js
    cemetery = read("cemetery-walls")  # cemetery_walls.py; five numbers for each point of a wall
    walls = here([line(w["p"], 5) for w in cemetery["walls"]]).buffer(1)
    fences = here([line(f["p"]) for f in cemetery["fences"] + read("park-fences")["fences"]]).buffer(1)
    hedges = here([line(p) for f in ("park-hedges", "cemetery-hedges") for p in read(f)["hedges"]]).buffer(1)  # cemetery_hedges.py
    return {"wall": walls, "fence": allotments | walls | fences | preschools, "hedge": allotments | hedges, "joins": allotments | walls | fences}  # joins: a preschool's own fence stands too far inside its strip for another to meet it


def river(out, land):
    """The water of the river, its docks and the canals."""
    water = [shapely.make_valid(shapely.Polygon(np.reshape(w["r"][0], (-1, 2)) / 10)) for w in json.loads((out / "water.json").read_text())["water"] if w.get("r") and w["c"] in ("strait", "river", "canal")]
    return shapely.union_all([g for g in water if g.intersects(land)])


def traffic(out, land):
    """Ground beside motorways, railways, bridges and the river."""
    segments = json.loads((out / "roads.json").read_text())["segments"]
    segments = [s for s in segments if not s.get("tu") and (s.get("c") in CLEAR or s.get("br"))]  # over a tunnel there are gardens
    strips = [shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10).buffer(CLEAR.get(s.get("c"), FOOTBRIDGE if s.get("c") in ON_FOOT else BRIDGE)) for s in segments]
    return shapely.union_all([g for g in strips if g.intersects(land)]) | river(out, land).buffer(QUAY)


def lived_in(out, land, kinds):
    """Ground of these kinds on the map: where a fence isn't one of steel, though the map does not call the houses there homes."""
    use = json.loads((out / "landuse.json").read_text())["landuse"]
    grounds = [shapely.make_valid(shapely.Polygon(np.reshape(a["r"][0], (-1, 2)) / 10)) for a in use if a["c"] in kinds]
    return [g for g in grounds if g.intersects(land)]


def outskirts(out, land, path=2.5):
    """Streets that outskirts.js draws, which lie a metre or two beside the real ones here and there, and the middle of the parking bays beside them. path: m to either side of a path's middle."""
    from garden_paving import ribbons  # here, for it needs more than the rest of this script
    rows = json.loads((out / "bays.json").read_text())["rows"]
    bays = [shapely.LineString(np.reshape(r[:4], (-1, 2)) / 10).buffer(BAY) for r in rows]
    return shapely.union_all([g for g in ribbons(out, path) + bays if g.intersects(land)])


def drawn_inner(out, land):
    """(for walls, for fences): what else the game draws in the inner city: bridges, what runs along highways and quays, single landmarks, the ground round pitches."""
    read = lambda f: json.loads((out / f"{f}.json").read_text())
    ring = lambda p: shapely.make_valid(shapely.Polygon(np.reshape(p, (-1, 2)) / 10))
    segments = [(s, shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10)) for s in read("roads")["segments"] if len(s["p"]) >= 4 and s["t"] != "water" and not s.get("tu")]
    segments = [(s, g, s.get("w", 100) / 20) for s, g in segments if g.intersects(land)]
    both = [g.buffer(half + 2.5) for s, g, half in segments if s.get("br")]
    fast = [(g, half) for s, g, half in segments if s["c"] in ("motorway", "trunk", "motorway_link", "trunk_link")]
    both += [g.buffer(half + 1.5) for g, half in fast]  # the guard rail stands at 0.6 m; a wall further off is one of its own
    both += [shapely.Point(x, y).buffer(r) for x, y, r in OWN]
    water = [g for w in read("water")["water"] if w.get("r") and w["c"] in ("strait", "river", "canal") and (g := ring(w["r"][0])).intersects(land)]
    pitches = [ring(o["r"][0]).boundary.buffer(3) for o in read("landuse")["landuse"] if o["c"] == "pitch"]
    both = shapely.union_all(both + [g.buffer(2) for g in water])
    return both, shapely.union_all([both, *(g.buffer(8) for g in water), *(g.buffer(half + 5) for g, half in fast), *(g for g in pitches if g.intersects(land))])


def district(raw, out, name, land, houses, survey, next_door):
    """Its walls, fences and hedges as rows of the file. next_door: the ground of the other districts set to INNER."""
    setting = DISTRICTS[name]
    near = [(c, g) for c, g in houses if g.dwithin(land, PLOT)]
    walls_of_houses = shapely.union_all([g for _, g in near]).buffer(0.4)
    gardens = shapely.union_all([g.buffer(PLOT) for c, g in near if c in VILLA_KINDS])
    elsewhere, height = drawn_elsewhere(out, land, near), ground(raw, land.bounds)
    data = {}
    elsewhere["wall"] |= WORKS | OWN_WALLS
    if setting in (CLEARED, WORKSHOPS, HELD):
        elsewhere["wall"] |= traffic(out, land)
    if setting == HELD:
        elsewhere["wall"] |= drawn_inner(out, land)[0]
    if name == FAR:
        streets = shapely.union_all([g for g in ribbons(out, 0.9) if g.intersects(land)]).buffer(0.4)  # the game does not know them as streets
        for kind in KINDS:
            elsewhere[kind] |= streets
        elsewhere["wall"] |= FAR_WALLS
    if name == TYNNERED:
        elsewhere["fence"] |= shapely.union_all([g for g in survey["hedge"] if land.intersects(g)]).buffer(0.5)
        elsewhere = {kind: ground | TYNNERED_BAYS for kind, ground in elsewhere.items()}
    if name in OUTSKIRTS:
        streets = outskirts(out, land)
        elsewhere = {kind: ground | streets for kind, ground in elsewhere.items()}
    if setting == INNER:
        near_homes, others = shapely.union_all([g.buffer(PLOT) for c, g in near if c is None or c in HOME_KINDS]), drawn_inner(out, land)
    shapely.prepare(land)
    for kind in KINDS:
        lines = [g for g in survey[kind] if land.intersects(g) and (kind == "wall" or setting != HELD)]
        lines = cut(lines, land & gardens if kind == "fence" and setting in (VILLAS, CLEARED) else land, True)
        if kind == "fence":
            lines = cut(lines, shapely.union_all([shapely.Polygon(np.reshape(o, (-1, 2))) for o in OWN_FENCES]) | WHITE_WALLS, False)
        if kind == "wall":
            lines = cut(lines, GONE, False)
        lines = once(cut([g.simplify(0.2) for g in lines], walls_of_houses | LEFT_OUT, False), APART.get(name, 0.8), setting == INNER)
        if kind == "fence" and setting in (VILLAS, CLEARED):  # on top of a wall it would stand in the middle of the stones
            lines = cut(lines, shapely.union_all(data["wall"]).buffer(0.5), False)
        data[kind] = cut(lines, elsewhere[kind], False)
        if setting == INNER:
            data[kind] = cut(data[kind], (land - near_homes) | others[kind == "fence"], False)
    data["steel"], data["railing"], data["blocks"] = [], [], []
    low = {}  # of walls that keep another height than one from LOW to HIGH: id -> m
    if name == TYNNERED:
        data["hedge"] = []
        tall = [g for g in data["fence"] if TALL_WALLS.contains(g)]
        data["fence"] = [g for g in data["fence"] if not TALL_WALLS.contains(g)]
        low = {id(g): h if TALL_FROM[0] < (h := wall_height(g, height)) < TALL_FROM[1] else TALL_WALL for g in tall}
        data["wall"] += tall
    if setting == CLEARED:  # along the tracks of the Saltholmen line, which roads.json doesn't have, no garden's pickets
        beyond = json.loads((out / "beyond-rails.json").read_text())["tracks"]
        rails = shapely.union_all([g.buffer(BY_RAILS) for t in beyond if (g := shapely.LineString(np.reshape(t["p"], (-1, 2)) / 10)).dwithin(land, BY_RAILS)])
        data["steel"], data["fence"] = cut(data["fence"], rails, True), cut(data["fence"], rails, False)
    if setting == WORKSHOPS:  # no gardens: all of steel mesh, on photos of Ringön; what the survey has on the floating docks is left out
        data["steel"], data["fence"] = cut(data["fence"], river(out, land), False), []
    if setting == ALL:
        homes = shapely.union_all([gardens, *(g.buffer(PLOT) for c, g in near if c in (None, "residential") and g.area < SMALL)])
        if name == FAR:
            homes &= FAR_GARDENS
        if name == TYNNERED:  # one that only passes a garden is not a garden's
            homes = shapely.union_all([homes, TYNNERED_ROWS])
            homes = shapely.union_all([g.buffer(0.1) for g in data["fence"] if g.intersection(homes).length > g.length / 2 and g.disjoint(PASSING)])
        wire = lambda g: g.disjoint(homes) or (g.length > 60 and g.intersects(WIRE)) or (FLATS.contains(g) and not g.dwithin(walls_of_houses, JOINED))
        data["steel"] = [g for g in data["fence"] if wire(g)]
        data["fence"] = [g for g in data["fence"] if not wire(g)]
        data["railing"] = [g for kind in ("fence", "steel") for g in data[kind] if IRON.contains(g.centroid)]
        for kind in ("fence", "steel"):
            data[kind] = [g for g in data[kind] if not IRON.contains(g.centroid)]
        if name == TYNNERED:  # as in the inner city (INNER): beside the doors and terraces of flats no mesh, but iron
            flats = shapely.union_all([g.buffer(BY_FLATS) for c, g in near if c == "apartments"])
            data["railing"] = [g for g in data["steel"] if flats.contains(g)]
            data["steel"] = [g for g in data["steel"] if not flats.contains(g)]
        data["railing"] += [g for g in data["fence"] if NO_PICKETS.contains(g.centroid)]
        data["fence"] = [g for g in data["fence"] if not NO_PICKETS.contains(g.centroid)]
    if setting == INNER:
        beyond = elsewhere["joins"] | (land.boundary & next_door.buffer(0.5))  # what joins a fence of another layer or of the next district isn't loose
        alone = lambda g, most: g.length < most and not g.dwithin(walls_of_houses, JOINED) and not g.dwithin(beyond, JOINED) and not any(g is not h and g.dwithin(h, JOINED) for kind in KINDS for h in data[kind])
        loose = {id(g) for g in data["fence"] if alone(g, LOOSE)}, {id(g) for g in data["fence"] if alone(g, LOOSE_STEEL)}
        homes = shapely.union_all([g.buffer(PLOT) for c, g in near if c in HOME_KINDS] + lived_in(out, land, LIVED_IN))
        works = lambda g: TERMINAL.contains(g) or g.disjoint(homes)
        data["steel"] = [g for g in data["fence"] if works(g) and id(g) not in loose[1]]
        data["fence"] = [g for g in data["fence"] if not works(g) and id(g) not in loose[0]]
        # Among blocks of flats a garden picket fence is out of place, most of all round the stairs to a cellar: railings of iron there. A guess: the survey says only "fence".
        cottages = shapely.union_all([g.buffer(GARDEN) for c, g in near if c in VILLA_KINDS] + lived_in(out, land, {"allotments"}))
        data["railing"] = [g for g in data["fence"] if g.disjoint(cottages)]
        data["fence"] = [g for g in data["fence"] if not g.disjoint(cottages)]
    if setting == RAILED:
        tracks = [shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in json.loads((out / "roads.json").read_text())["segments"] if s["t"] == "rail"]
        data["railing"] = cut(cut(data["fence"], gardens, False), shapely.union_all([g for g in tracks if g.dwithin(land, OFF_RAILS)]).buffer(OFF_RAILS), False)
        data["fence"] = cut(data["fence"], gardens, True)
    data["wall"] = [g for g in data["wall"] if not WHITE.contains(g.centroid)]
    if setting == RAILED and name != "Landala Egnahem":
        smooth = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in SMOOTH])
        data["blocks"] = [g for g in data["wall"] if smooth.contains(g.centroid)]
        data["wall"] = [g for g in data["wall"] if not smooth.contains(g.centroid)]
    data["wall"] = [g for g in data["wall"] if not PARK_HOTEL.contains(g.centroid)]
    data["railing"] += [g for g in data["steel"] if PARK_HOTEL.contains(g.centroid)]
    data["steel"] = [g for g in data["steel"] if not PARK_HOTEL.contains(g.centroid)]
    if name in RIBBONS:
        streets = shapely.STRtree([g.buffer(BY_STREET, join_style="mitre") for g in ribbons(out) if g.intersects(land)])
        data = {kind: once(cut(beside(lines, streets), walls_of_houses, False), 0.3) for kind, lines in data.items()}  # moved ones may have come into a house, or onto another
    if setting == INNER or name == TYNNERED:
        measured = {id(g): wall_measures(g, height) for g in data["wall"] if id(g) not in low}
        data["wall"] = [g for g in data["wall"] if id(g) in low or not (measured[id(g)][0] < FLUSH and measured[id(g)][1] < TERRACE)]
        low |= {id(g): measured[id(g)][0] for g in data["wall"] if id(g) not in low and FLUSH <= measured[id(g)][0] < LOW}
    if setting == HELD:
        holds = lambda lines: [g for g in lines if wall_measures(g, height)[1] >= HOLDS]
        data["wall"] = holds(data["wall"])
        data["wall"] += holds(links(data["wall"]))
    high = lambda g: [round(10 * (low.get(id(g)) or min(HIGH, max(LOW, wall_height(g, height)))))]
    return {kind: [(high(g) if kind in ("wall", "blocks") else []) + flat(g) for g in sorted(data[kind], key=lambda g: g.coords[0])] for kind in ("wall", "blocks", "fence", "steel", "railing", "hedge")}


def beside(lines, streets):
    """The lines moved off the ribbons that outskirts.js draws for the streets beyond the old edge, which are not everywhere where the real ones are. What lies nearer the middle than CROSSES goes."""
    out, most = [], [min(CROSSES, 0.85 * g.area / g.length) for g in streets.geometries]  # the second: nearly half the width of a narrow one
    for g in lines:
        along = np.unique(np.r_[np.linspace(0, g.length, math.ceil(g.length / 0.5) + 1), np.cumsum([0, *(math.dist(a[:2], b[:2]) for a, b in zip(g.coords, g.coords[1:]))])].round(3))
        at = [g.interpolate(d) for d in along]
        on = [streets.query(p, "within") for p in at]
        if not any(map(len, on)):
            out.append(g)
            continue
        run, before = [], None
        for p, hits in zip(at, on):
            q = p
            for k in hits:
                rim = streets.geometries[k].exterior
                near = rim.interpolate(rim.project(q))
                q = near if streets.geometries[k].contains(q) and near.distance(q) < most[k] else q
            if len(streets.query(q.buffer(0.05), "within")):  # in the middle of a street, or pushed from one onto another
                out += [shapely.LineString(run)] if len(run) > 1 else []
                run, before = [], None
                continue
            # Two points that a corner has made change places: the second is one too many.
            if not run or (q.x - run[-1][0]) * (p.x - before.x) + (q.y - run[-1][1]) * (p.y - before.y) > 0:
                run.append((q.x, q.y, p.z))
                before = p
        out += [shapely.LineString(run)] if len(run) > 1 else []
    return [g for g in (g.simplify(0.1) for g in out) if g.length >= SHORTEST]


def flat(line):
    return [int(v) for v in np.round(np.array(line.coords)[:, :2] * 10).ravel()]


def text(block):
    """One item a line."""
    row = lambda v: json.dumps(v, separators=(",", ":"))
    return "{" + ",\n".join(f'"{key}":' + (row(v) if key in ("area", "look") else "[\n" + ",\n".join(map(row, v)) + "\n]") for key, v in block.items()) + "}"


def main(raw="data-raw", out="public/data", *names):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    if wrong := [n for n in names if not DISTRICTS.get(n)]:
        raise SystemExit(f"Not set to CLEARED, CLEARED, ALL, RAILED or INNER in DISTRICTS: {', '.join(wrong)}")
    far_layers.main(out)
    file = out / "plot-edges.json"
    blocks = json.loads(file.read_text())
    traced = {n: blocks.pop(n) for n in list(blocks) if n in TRACED}
    if not names:
        blocks = {}
    if names and (gone := [n for n, setting in DISTRICTS.items() if setting and n not in names and not blocks.get(n)]):
        raise SystemExit(f"{file} has nothing for {', '.join(gone)}: take the file of main first, or name them too")
    if unknown := blocks.keys() - DISTRICTS.keys():
        raise SystemExit(f"{file} has {', '.join(sorted(unknown))}, which DISTRICTS does not: take this script of main too, and set your line again")
    outlines = {n: g for n, g in all_outlines().items() if DISTRICTS.get(n)}
    outlines = {n: g & shapely.box(PART[n][0], -9999, PART[n][1], 9999) if n in PART else g for n, g in outlines.items()}
    read = lambda file: [(b.get("c"), shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10))) for b in json.loads((out / file).read_text())["buildings"]]
    houses = read("buildings.json")
    survey = {kind: list(surveyed(raw, word, True)) for kind, word in KINDS.items()}
    rank = lambda n: (DISTRICTS[n] == INNER, outlines[n].area)  # where two overlap, the smaller one has it, and one of the inner city never: after adding a small one, run the one round it again
    for n in names or outlines:
        whole = outlines[n]
        land = whole - NOT_HERE - shapely.union_all([g for m, g in outlines.items() if rank(m) < rank(n)])
        blocks[n] = {"area": flat(whole.exterior), **LOOK.get(DISTRICTS[n], {}), **district(raw, out, n, land, houses + (read("far-houses.json") if n in WITH_FAR else []), survey, shapely.union_all([g for m, g in outlines.items() if m != n and DISTRICTS[m] == INNER]))}
        print(n + ": " + ", ".join(f"{len(rows)} {kind}" for kind, rows in blocks[n].items() if kind not in ("area", "look")), flush=True)
    file.write_text("{\n" + "\n,\n".join(f'"{n}":\n' + text(b) for n, b in [*((n, blocks.get(n, {})) for n in DISTRICTS), *traced.items()]) + "\n}\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
