"""Real houses just beyond the edge of the map. In the east Björcksgatan's rows, Torpa and Kålltorp's villas run on, and Rosendal (T56);
in the south-west Högsbotorp, Högsbohöjd and Grimmered, and south of these the old hospital and the works by the motorway (T57), north of them the rest of Hagen (T39);
in the north-west Biskopsgården, Länsmansgården and Svartedalen (T48), and west of them the yards by Svarte mosse and Solvädersbyn (T59); in the north the ends of Brunnsbo and the hills behind (T72) and Slätta Damm (T73); in the south-east Skatås, the allotments and what stands by Delsjön (T54).

Usage: python3 -I pipeline/beyond_edge.py houses|roofs [RAW_DIR] [DATA_DIR] [east|southeast|southwest|south|west|southcorner|northwest|lansmansgarden|lansmansgardennorth|lansmansgardenhill|hagen|north|brunnsbohills|brunnsbonorth|slattadamm|scholandersgatan|gulmarevagen|tuveworks|tuvevagen|tuvevillas|farwest|tuvewest|mistralen]   (defaults: data-raw public/data east)
"houses" goes after build_city.py, then comes split_blocks.py, which cuts the long rows, and then "roofs", after roof_colours.py:
that one writes roofs.json anew and has no photo of the far end. Needs pyproj, pyshp, tifffile, pillow.
set_heights.py and set_roofs.py treat these houses like all others.
One more strip, "farsouth": Kaverös and Flatås (T60), 320 m farther in the south-west; looks in flatas.js and kaveros.js there.

build_city.py cuts the city off along a straight line, and beyond it outskirts.js draws every house as a plain box. One can ride on there for a
kilometre, so the first 900 m east of the line and the first 200 to 720 m in the south-west, 500 to 700 m in the north-west and 170 to 900 m in the north get the same houses as the city: outlines from Overture Maps, eaves measured as in
measure_heights.py, roofs in the colour of the city's aerial photo of 2025. A house across the line is the city's or one of these: see in_city().
Their looks are in src/buildings/districts/kalltorp.js, rosendal.js, eastern-edge.js, beyond-hogsbo.js, south-of-the-hospital.js, biskopsgarden.js, lansmansgarden-west.js, svarte-mosse.js, brunnsbo.js, brunnsbo-hills.js, slatta-damm-north.js, gulmarevagen-north.js, tuve-works.js, tuvevagen-works.js, tuvevagen-villas.js, tuve-west.js and mistralen.js. outskirts.js leaves out a box where such a house stands.
And in the north the works along the railway and the villas of Skälltorp east of them (T65): railwayworks|brookworks|northworks and skalltorp|skalltorpnorth|skalltorptop. Their looks: railway-works.js, railway-works-north.js and skalltorp.js.
"""
import json, pathlib, sys, time

import numpy as np
import pyarrow.dataset as ds
import pyarrow.fs as pafs
import pyarrow.parquet as pq
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge_works as works
import measure_heights as heights
import pack, roof_colours
from build_city import CLIP, M_PER_DEG_LAT, M_PER_DEG_LON, ORIGIN, guess_height, in_city, polys, proj_geom, rings
from extract_overture import RELEASE, THEMES

# m east and north: west, south, east, north. Each reaches into the city, whose houses are left out below. Then the ground for measure_heights.py, EPSG:3007.
# beyond_edge_streets.py has not run for south, west, southcorner and farwest yet: before it does, REAL in outskirts.js must reach as far.
STRIPS = {
    "east": ((3700, -200, 4640, 1910), {"WEST": 151600, "EAST": 152900}),
    # by Delsjön, south of that strip (T54)
    "southeast": ((3700, -2500, 4760, -200), {"WEST": 151600, "EAST": 153000, "SOUTH": 6395800, "MIDDLE": 6397200, "NORTH": 6398600}),
    "north": ((-860, 2480, 1700, 2712), {"WEST": 146800, "EAST": 149800, "SOUTH": 6400900, "MIDDLE": 6401200, "NORTH": 6401600}),
    # the works along the railway west of Skälltorp's villas (T65), and those west of the brook as far as x -1000
    "railwayworks": ((-860, 2712, -505, 3120), {"WEST": 146600, "EAST": 147700, "SOUTH": 6401100, "MIDDLE": 6401400, "NORTH": 6401900}),
    "brookworks": ((-1000, 2480, -860, 3120), {"WEST": 146500, "EAST": 147200, "SOUTH": 6400900, "MIDDLE": 6401300, "NORTH": 6401900}),
    # the villas between those works and the wooded hill (T65)
    "skalltorp": ((-505, 2712, 0, 3120), {"WEST": 147000, "EAST": 148200, "SOUTH": 6401100, "MIDDLE": 6401400, "NORTH": 6401900}),
    # the streets north of these, up to the next one that crosses (T65)
    "skalltorpnorth": ((-645, 3120, 0, 3288), {"WEST": 147000, "EAST": 148200, "SOUTH": 6401400, "MIDDLE": 6401700, "NORTH": 6402100}),
    # the works between the brook and the railway farther north, and the houses along its eastern side (T65)
    "northworks": ((-1000, 3119.5, -645, 3562), {"WEST": 146500, "EAST": 147700, "SOUTH": 6401400, "MIDDLE": 6401900, "NORTH": 6402400}),
    "skalltorptop": ((-645, 3288, 0, 3562), {"WEST": 147000, "EAST": 148200, "SOUTH": 6401600, "MIDDLE": 6402000, "NORTH": 6402400}),
    # behind "north": the villas and the towers in the hills north of Brunnsbo (T72)
    "brunnsbohills": ((0, 2712, 1000, 3130), {"WEST": 147700, "EAST": 149000, "SOUTH": 6401100, "MIDDLE": 6401400, "NORTH": 6401900}),
    "brunnsbonorth": ((0, 3130, 1003, 3450), {"WEST": 147700, "EAST": 149200, "SOUTH": 6401600, "MIDDLE": 6401900, "NORTH": 6402250}),
    "selma": ((0, 3450, 1003, 3950), {"WEST": 147700, "EAST": 149200, "SOUTH": 6401850, "MIDDLE": 6402200, "NORTH": 6402800}),
    "southwest": ((-4180, -4480, -1600, -3034), {"WEST": 143700, "EAST": 146500, "SOUTH": 6394000, "MIDDLE": 6394900, "NORTH": 6395800}),
    "south": ((-4000, -4860, -1480, -4480), {"WEST": 143800, "EAST": 146700, "SOUTH": 6393700, "MIDDLE": 6394000, "NORTH": 6394400}),
    # the last streets one can ride to there (T60)
    "farsouth": ((-4000, -5180, -1500, -4860), {"WEST": 143800, "EAST": 146700, "SOUTH": 6393400, "MIDDLE": 6393700, "NORTH": 6394100}),
    "hagen": ((-4180, -3034, -3900, -2785), {"WEST": 143700, "EAST": 144400, "SOUTH": 6395400, "MIDDLE": 6395700, "NORTH": 6396100}),
    "northwest": ((-4500, -700, -2600, 3200), {"WEST": 143300, "EAST": 145700, "SOUTH": 6397700, "MIDDLE": 6399800, "NORTH": 6402100}),
    # Mistralen and Byvädersgatan, west of that strip (T62)
    "mistralen": ((-4960, 1000, -4500, 1500), {"WEST": 142700, "EAST": 143700, "SOUTH": 6399600, "MIDDLE": 6400000, "NORTH": 6400600}),
    # behind that one: the villas in the west of Tuve (T60)
    "tuvewest": ((-4000, 3200, -3250, 3450), {"WEST": 143800, "EAST": 145200, "SOUTH": 6401200, "MIDDLE": 6401700, "NORTH": 6402400}),
    # west of that strip, up to the end of the height grid (T59)
    "farwest": ((-5008, 1500, -4500, 2538), {"WEST": 142700, "EAST": 143700, "SOUTH": 6399800, "MIDDLE": 6400500, "NORTH": 6401400}),
    # Länsmansgården: its western half at the edge of the woods, and its northern end (T52)
    "lansmansgarden": ((-5000, 2538, -4500, 3200), {"WEST": 142900, "EAST": 143900, "SOUTH": 6400900, "MIDDLE": 6401300, "NORTH": 6402100}),
    "lansmansgardennorth": ((-5000, 3200, -4000, 3440), {"WEST": 142900, "EAST": 144400, "SOUTH": 6401500, "MIDDLE": 6401900, "NORTH": 6402400}),
    # and the hill behind that: the long houses above the tram's last stop (T52)
    "lansmansgardenhill": ((-4500, 3440, -4000, 3750), {"WEST": 143400, "EAST": 144400, "SOUTH": 6401700, "MIDDLE": 6402100, "NORTH": 6402700}),
    # west and south of Grimmered (T70)
    "west": ((-4330, -4700, -4180, -3034), {"WEST": 143500, "EAST": 144000, "SOUTH": 6393800, "MIDDLE": 6394700, "NORTH": 6395800}),
    "southcorner": ((-4180, -4700, -4000, -4480), {"WEST": 143600, "EAST": 144100, "SOUTH": 6393800, "MIDDLE": 6394300, "NORTH": 6394700}),
    "slattadamm": ((-2600, 2480, -1330, 2712), {"WEST": 144700, "EAST": 146700, "SOUTH": 6400900, "MIDDLE": 6401200, "NORTH": 6401600}),
    # the two long houses and their stores right behind that strip (T43)
    "scholandersgatan": ((-2010, 2712, -1920, 2770), {"WEST": 144700, "EAST": 146700, "SOUTH": 6400900, "MIDDLE": 6401200, "NORTH": 6401600}),
    # the slabs and square houses below the wood in Tuve, behind "slattadamm" and beside "northwest" (T73)
    "tuveslabs": ((-2600, 2712, -2230, 2850), {"WEST": 144300, "EAST": 145500, "SOUTH": 6401000, "MIDDLE": 6401250, "NORTH": 6401700}),
    # Gulmårevägen's northern half, the villas west of it and the long house by the wood (T73)
    "gulmarevagen": ((-1920, 2712, -1335, 3004), {"WEST": 144700, "EAST": 146700, "SOUTH": 6400900, "MIDDLE": 6401200, "NORTH": 6401900}),
    # the works between Tuvevägen and x -1000, behind the building market of tuve_edge.py (T73)
    "tuveworks": ((-1335, 2642, -1000, 3004), {"WEST": 145400, "EAST": 147100, "SOUTH": 6400900, "MIDDLE": 6401200, "NORTH": 6401900}),
    # both sides of Tuvevägen farther north: villas on the hill in the west, works along the road and in the east (T73)
    "tuvevagen": ((-2000, 3004, -1000, 3450), {"WEST": 144700, "EAST": 147100, "SOUTH": 6401200, "MIDDLE": 6401700, "NORTH": 6402400}),
    # the villas on the hill in Tuve, west of that (T73); see from_survey(). No farther than the height grid of the city, z -3568: beyond it houses belong in far-houses.json
    "tuvevillas": ((-3250, 3200, -2000, 3565), {"WEST": 144000, "EAST": 146200, "SOUTH": 6401400, "MIDDLE": 6401700, "NORTH": 6402400}),
}
AROUND = 90       # m: the biggest house reaches so far out of this
LEAST = 12        # m2: smaller ones are left out
SURVEYED = {"tuvevillas"}  # strips whose villas from_survey() draws anew
LEAST_SHED = 1.0  # m: how low the eaves of a shed or garage may be there, above the middle of its slope. Elsewhere 1.8, against decks and cellars; here the photo shows roofs down to 1 m
AGREE = 0.7       # an outline of the map that covers the survey's so well (the ground of both, over that of either) stays, if it is no villa's
ONE_ROOF = 1.3    # m: a part of a villa whose eaves are lower than that is an annex, a house of its own
# m, in the middle of a roof outline: what the photo shows to be a lawn on a wall, terraces, glass or sheets over them, a covered pool, a stack of wood
NO_HOUSE = [(-3206.5, -3429.0), (-3238.6, -3318.6), (-3074.4, -3274.3), (-2941.4, -3299.3), (-3030.1, -3529.0), (-3192.4, -3202.4)]
# First corners of outlines where the city's photo of 2025 shows no house: a square, a field, a school's football pitch, a lane, gravel courts, car parks, gardens, woods.
GONE = {(-40068, 37410), (-40083, 37249), (-40070, 37073), (-40039, 36899), (-40077, 36835), (-40841, 36790), (-41228, 35669), (-40268, 36285), (-40520, 35239),  # north of the height grid, z -3568: lansmansgarden-far.json, see far_houses.py
        (40600, 17414), (40232, 12458), (38781, 8513), (37897, 4982), (38780, 4911), (45087, 17813), (45134, 17656), (45122, 16946), (41859, 13706), (45962, 13115), (45556, 12561),
        (43407, 11349), (43047, 8840), (45321, 6802), (43099, 6288), (43110, 6098), (43400, 4597),
        # south-west: vehicles on the motorway and in a car park, a yard, a plot without its house, a sandpit
        (-40023, -30853), (-40652, -31267), (-18260, -42676), (-18199, -42699), (-16347, -43083), (-20703, -43646), (-40486, -36727),
        # south: trees by a car park, a lawn, a playground, the seats of a football pitch; a villa across the edge, which Grimmered has with its garages
        (-16845, -46436), (-21929, -46962), (-23050, -48560), (-33858, -46947), (-40017, -46404),
        # the far south: a building site, trees on a slope, a pavement, a lawn, a yard for lorries, a terrace in its wall, what stands under a tower's eaves, and a bare rock
        (-17512, -48834), (-15752, -48998), (-15473, -49038), (-23644, -49486), (-19774, -49782), (-15102, -49935), (-28467, -49751), (-31771, -51610), (-15571, -52150),
        # north: lorries and yards at a depot, a drive, a field, a football pitch, a lorry and stacks of containers among the works by the river
        (12446, 26706), (12539, 26532), (13668, 26652), (-4097, 25948), (10567, 25645), (14864, 25417), (15059, 25523), (10099, 25483),
        # below the wood in Tuve: worn ground
        (-23083, 28119),
        # behind these: a car park, a building site, a van
        (2724, 29960), (3954, 29241), (5544, 27695), (6710, 27368),
        # Mistralen: a piece of a carport, whole in missing_houses.json
        (-45799, 13793),
        # and north of these: paving, bare rock, brushwood, a pool, two pergolas
        (5606, 34446), (5858, 34298), (1986, 31371), (8234, 31585), (3849, 31782), (8424, 31569),
        # the west of Tuve: a plot with only the foundation of a house, a bush, two bare spots and a paved court
        (-36128, 34520), (-35573, 32687), (-33368, 33800), (-36792, 33709), (-37252, 32564),
        # round Sagogången: a ball court, lawns, a gravel yard
        (5812, 37477), (6052, 37804), (6025, 37669), (6464, 38509), (6884, 39001), (4826, 37198), (5341, 35165), (4717, 34851),
        # among the villas from Brunnsbo to Backa, none of them on the base map: lawns, beds, drives, a parked car, trees
        (8529, 30707), (8687, 30325), (782, 34282), (4501, 30174), (8860, 29879), (5714, 29057), (5618, 28863), (5602, 28481), (5908, 27977),
        (5934, 27939), (3832, 27456), (1853, 35504), (1543, 35508), (1993, 35345), (1943, 35122), (2190, 35069), (9627, 34979), (1806, 35944), (2193, 35746), (9584, 35747),
        # north-west: lawns, playgrounds, a school's pitches, car parks and yards
        (-39281, 28565), (-42856, 30982), (-40593, -81), (-40742, 16867), (-44392, 9468), (-33672, 27312), (-35190, 30688), (-42465, 16459), (-32605, 27194),
        (-30896, 27554), (-33874, 29416), (-27498, 27707), (-39065, 26463), (-41883, 16130), (-42392, 15340), (-42186, 9670), (-43781, 9273), (-43109, 5532),
        (-40372, 2243), (-41377, -3873), (-41539, -5286), (-44541, -5933), (-44835, -6769), (-39871, 19929),
        # west of the north-west: a car park, and cars in it that stood as sheds
        (-47601, 22132), (-47897, 20842), (-47811, 20822), (-47719, 20819), (-47907, 22376), (-47608, 20274),
        # Länsmansgården: the yard of a preschool
        (-45806, 31825),
        # south-east: caravans and pitches at the camping ground, car parks, the edge of a ball court, a ski jump, benches by the lake, beds
        (39125, -2275), (39080, -2487), (39566, -2864), (40062, -3062), (39185, -3297), (37612, -3553), (37680, -4321), (37991, -4471), (37655, -4492), (37770, -4503), (37803, -4687), (37796, -4708), (37778, -4711),
        (37781, -4771), (37776, -4833), (37684, -4861), (37680, -4937), (37752, -5027), (37817, -5107), (37649, -5102), (37738, -5180), (37646, -5243), (37729, -5253), (37773, -5337), (42394, -9711), (44841, -12165),
        (44150, -12304), (44624, -12316), (42040, -12509), (41375, -12531), (38171, -14383), (40201, -20615),
        # north of Gulmårevägen: a meadow
        (-17103, 27251),
        # the works by Tuvevägen: heaps, containers, parked goods, an empty yard
        (-11109, 27519), (-11467, 28888), (-10774, 28757), (-12535, 28691), (-12526, 28466), (-12350, 28457), (-10192, 28400), (-12358, 26524), (-12802, 26499), (-12721, 26469), (-12958, 26476),
        # in Tuve: a white terrace, a covered pool, a stack of wood
        (-29730, 33487), (-30274, 35272), (-31885, 32014),
        # along Tuvevägen farther north: containers, heaps, lorries, parked goods
        (-15576, 32321), (-15353, 32160), (-15714, 32237), (-15613, 31753), (-15429, 31696), (-13766, 31063), (-13985, 30812), (-15433, 32843), (-10063, 31782), (-12076, 30959), (-11006, 30731), (-12257, 30748), (-10209, 30630), (-11850, 30339), (-10609, 30267), (-12261, 33529), (-12191, 33214), (-10494, 32798), (-11862, 32334)}
GONE |= {  # the same (T65)
        # Skälltorp: woods, a greenhouse, a paved corner, a plot without its house, gardens, a parking bay, a path, terraces, a yard full of goods, hedges, a drive
        (-2630, 29985), (-4020, 29416), (-4329, 27695), (-4739, 27588), (-3138, 27330), (-6021, 31516),
        (-6092, 26731), (-3411, 28745), (-3338, 28816), (-3628, 27306), (-3371, 26182), (-4071, 26299), (-4237, 28835), (-3316, 32743), (-5354, 32671), (-4509, 32421), (-4665, 31823),
        (-5346, 33679), (-5467, 33636), (-4748, 33500), (-4881, 35523), (-4406, 33782), (-1838, 33121), (-2787, 33083),
        (-4842, 35385), (-4432, 35298), (-4906, 35163), (-4388, 35204), (-4905, 34961),
        # among the works farther north: cars, containers and stacks of goods
        (-7777, 35473), (-8890, 35633), (-7359, 35445), (-7882, 34740), (-8443, 33581), (-6558, 32196), (-8105, 32647), (-8200, 32558), (-8019, 32407), (-8098, 32431), (-8180, 32417), (-7405, 32559), (-6451, 31525),}
# Heights in dm, judged by the shadows in that photo, for low houses that got too much from their size: a parking deck, a sports hall, two of one storey, a garden on a deck.
LOW = {(3102, 34517): 30, # a cottage in the hills north of Brunnsbo
       (45652, 18724): 30, (42983, 8781): 85, (45252, 7852): 28, (45123, 7471): 35, (45046, 6941): 35,
       # south-west: three rows like the measured ones beside them
       (-40779, -36862): 41, (-40105, -37190): 41, (-41270, -37763): 41,
       # south: a school's sports hall, a villa
       (-22725, -47127): 65, (-32611, -48473): 30,
       # the far south: the coolers of the ice rink, a store by the tram line, a shed in a car park
       (-33952, -49897): 30, (-25472, -50973): 30, (-16358, -51490): 30,
       # north: a canopy of white sheet, two villas
       (10945, 25616): 45, (6926, 25986): 45, (6965, 25731): 45,
       # by Tuvevägen: a shell of bare concrete, about one floor
       (-14397, 30036): 30,
       # Länsmansgården, the west: two parking decks, three rows of garages
       (-44414, 32994): 30, (-44992, 27906): 30, (-40851, 34967): 24, (-40722, 34927): 24, (-40600, 34879): 24,
       # behind these: a parking deck, four villas
       (2106, 29855): 32, (5352, 29339): 32, (5310, 29307): 42, (6012, 27979): 45, (4554, 30416): 35,
       # the west of Tuve: three villas, and ten sheds and garages by the length of their shadows (2.85 m for a measured shed of 2.2 m)
       (-36724, 33545): 35, (-36377, 33204): 33, (-36896, 32732): 38,
       (-37138, 34201): 29, (-35257, 33717): 28, (-38030, 33720): 40, (-36990, 34324): 28, (-36473, 33013): 14, (-36237, 32944): 22, (-33945, 32550): 22, (-33510, 32413): 18, (-32755, 34406): 22, (-37159, 31996): 20,
       # north-west: three parking decks, an open steel frame, a gym, and small houses and annexes
       (-42466, 31331): 30, (-43259, 26415): 30, (-40918, 14984): 28, (-35690, 30810): 28, (-43601, 9233): 30, (-41006, 7398): 45,
       (-39620, 30695): 96, (-28513, 28603): 58, (-28573, 28584): 58, (-28639, 28570): 58, (-44060, 28799): 90}
# One that was measured too low, on a plot that climbs behind it: a tiled villa in the west of Tuve, by its shadow. In dm above the middle of its slope, like all that are measured.
TOO_LOW = {(-33901, 33375): 33}
# First corners of houses drawn from the photo before their strip was: they stay, and the map's outlines under them are left out.
BY_HAND = {(38872, -18722), (38903, -18693), (40275, -19429), (38972, -18647), (38698, -18575), (37620, -24054), (37582, -24515), (37791, -24579), (37686, -24362), (38028, -3624), (38422, -4297),
           (4045, 27270),  # the parking deck by Folkvisegatan's towers
           (-41494, 14189)}  # the parking deck in Biskopsgården, districts/biskop-deck.js
OPEN = {(10945, 25616)}  # a roof on posts that the map has as a house: canopies.js draws it
TILED = 1.25      # a roof this much redder than blue has tiles, and so a slope

STRIPS |= works.STRIPS
GONE |= works.GONE
LOW |= works.LOW


def lonlat(x, y):
    """Degrees east and north of a point in metres of the game."""
    return ORIGIN[0] + x / M_PER_DEG_LON, ORIGIN[1] + y / M_PER_DEG_LAT


def fetch(path, area, layer="buildings"):
    """The rows of a layer of Overture Maps for an area."""
    if path.exists():
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    f = lambda k: ds.field("bbox", k)
    (x0, y0), (x1, y1) = lonlat(*area[:2]), lonlat(*area[2:])
    where = (f("xmax") >= x0) & (f("xmin") <= x1) & (f("ymax") >= y0) & (f("ymin") <= y1)
    s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2")
    t0 = time.time()
    rows = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={THEMES[layer]}", filesystem=s3, format="parquet").to_table(filter=where)
    pq.write_table(rows, path, compression="zstd")
    print(f"{rows.num_rows} rows of {layer} in {time.time() - t0:.0f} s")


def within(area, x, y):
    return area[0] < x < area[2] and area[1] < y < area[3]


def houses(path, area):
    """The houses of the strip as items of buildings.json, north to south."""
    out = []
    for r in pq.read_table(path).to_pylist():
        g = proj_geom(shapely.from_wkb(r["geometry"]))
        x, y = g.centroid.coords[0]
        if r.get("is_underground") or in_city(g) or not within(area, x, y):
            continue
        for p in polys(g):
            ring = rings(p) if p.area >= LEAST else None
            if not ring or tuple(ring[0][:2]) in GONE:
                continue
            h, _, guessed = guess_height(r, p.area, x)
            b = {"r": ring, "h": round(h * 10), "c": "roof" if tuple(ring[0][:2]) in OPEN else r.get("class")}
            if guessed: b["g"] = 1
            if r.get("roof_shape"): b["rs"] = r["roof_shape"]
            out.append((-y, b))
    return [b for _, b in sorted(out, key=lambda v: v[0])]


def from_survey(new, area, survey, rest=True, drawn=()):
    """The houses of a strip with their outlines from the city's survey: Overture's villas on this hill are plain rectangles, up to 6 m beside the real roofs.

    A villa gets the outline of its largest roof and of what joins that at nearly the same height. Lower parts, and the garages and sheds the map lacks, become houses of their own.
    A garage of the map stays if its outline fits. What the survey has no roof for stays as it is.
    Without `rest` the roofs that belong to no house of the map are left out: small() of far_houses.py takes them. `drawn`: houses that stand already."""
    shapes, corners = heights.roofs(survey)
    eaves = [float(np.median(c[:, 2])) for c in corners]
    house = [outline(b).buffer(0) for b in new]
    out, taken = [], [outline(b).buffer(0) for b in drawn]

    def covered():
        return shapely.union_all(taken)

    def add(g, facts):
        g = shapely.make_valid(g).buffer(-0.05, join_style="mitre").buffer(0.05, join_style="mitre")  # no slivers
        g = max(polys(g), key=lambda p: p.area, default=None)
        ring = rings(shapely.Polygon(g.exterior)) if g is not None and g.area >= LEAST else None
        if ring:
            out.append({**facts, "r": ring})
            taken.append(g)

    def free(k):
        return shapes[k].difference(covered().buffer(0.1, join_style="mitre"))

    mine = {i: [k for k, s in enumerate(shapes) if s.intersection(o).area > 0.25 * min(s.area, o.area)] for i, o in enumerate(house)}
    villas = [i for i, b in enumerate(new) if b["c"] == "detached" and mine[i]]
    for i in villas:
        k0 = max(mine[i], key=lambda k: shapes[k].intersection(house[i]).area)
        whole = shapes[k0]
        near = [k for k, s in enumerate(shapes) if k != k0 and eaves[k] > eaves[k0] - ONE_ROOF and s.distance(whole) < 0.3 and s.area < whole.area]
        whole = shapely.union_all([whole, *(shapes[k] for k in near)]).buffer(0.2, join_style="mitre").buffer(-0.2, join_style="mitre")
        add(whole.difference(covered()), new[i])
    for i, b in enumerate(new):
        if i in villas:
            continue
        best = max(mine[i], key=lambda k: shapes[k].intersection(house[i]).area, default=None)
        fits = best is None or shapes[best].intersection(house[i]).area > AGREE * shapes[best].union(house[i]).area
        if fits and house[i].intersection(covered()).area < 1:
            out.append(b)
            taken.append(house[i])
        elif best is not None:
            add(free(best), b)
    lawns = [shapely.Point(x, -z) for x, z in NO_HOUSE]
    for k in sorted(range(len(shapes)) if rest else (), key=lambda k: -shapes[k].area):
        left = free(k)
        if within(area, *shapes[k].centroid.coords[0]) and left.area > 0.6 * shapes[k].area and not any(shapes[k].contains(p) for p in lawns):
            add(left, {"h": 25, "c": None, "g": 1})
    return sorted((b for b in out if within(area, *middle(b))), key=lambda b: -middle(b)[1])  # a house across the edge is the next strip's


def middle(b):
    """The middle of a house, m, as houses() has it."""
    return outline(b).centroid.coords[0]


def beyond(b, area):
    """Whether a house of the layer is one of this strip."""
    return within(area, *middle(b)) and not in_city(outline(b)) and not by_hand(b)


def behind(area, middles):
    """The place in a list behind the last house of the city in the strip, or beside it if it has none."""
    wide = (area[0] - AROUND, area[1] - AROUND, area[2] + AROUND, area[3] + AROUND)
    return max([i for i, at in enumerate(middles) if within(area, *at)] or [i for i, at in enumerate(middles) if within(wide, *at)]) + 1


def by_hand(b):
    return tuple(b["r"][0][:2]) in BY_HAND


def outline(b):
    """The outline of a house, m."""
    return shapely.Polygon([(x / 10, y / 10) for x, y in zip(b["r"][0][::2], b["r"][0][1::2])])


def place(raw, data, name):
    area, ground = STRIPS[name]
    source, survey = raw / f"beyond-{name}.parquet", raw / f"city-{name}"
    fetch(source, area)
    path = data / "buildings.json"
    old = json.loads(path.read_text())["buildings"]
    drawn = shapely.union_all([outline(b).buffer(0) for b in old if by_hand(b)])
    new = [b for b in houses(source, area) if not drawn.intersects(outline(b).representative_point())]
    # The same measuring as in the city, with a piece of ground farther out.
    vars(heights).update(ground, REACH=((area[0] - AROUND, area[1] - AROUND), (area[2] + AROUND, area[3] + AROUND)))
    heights.download(survey)
    if name in SURVEYED:
        new = from_survey(new, area, survey)
        heights.LEAST = LEAST_SHED
    measured = heights.measure(new, survey)
    for i, b in enumerate(new):
        if i in measured:
            b.update(h=round(measured[i] * 10), e=1)
        elif outline(b).area < heights.HUT:  # a shed is low, whatever its class says
            b["h"] = min(b["h"], 25)
        low = LOW.get(tuple(b["r"][0][:2]))
        if low and i not in measured:  # two outlines can begin at one corner: a tower and its annex
            b["h"] = low
            b.pop("g", None)  # or set_heights.py would guess it anew
        if raised := TOO_LOW.get(tuple(b["r"][0][:2])):
            b["h"] = raised
        b["new"] = 1  # so that no house of the city gets another number: see pack.py

    # split_blocks.py may have cut houses that stand across the edge or across the line to the next strip. Their pieces go with the whole house, on whichever side they lie.
    whole = [proj_geom(shapely.from_wkb(g)) for g in pq.read_table(source, columns=["geometry"])["geometry"].to_pylist()]
    whole = [g for g in whole if g.overlaps(CLIP) or g.overlaps(shapely.box(*area))]
    across = shapely.STRtree(whole)

    def is_mine(house):
        return within(area, *house.centroid.coords[0]) and not in_city(house)

    def strip(b):
        if name in SURVEYED:  # drawn anew and uncut: the map's outline there may have its middle on the other side of the edge
            return beyond(b, area)
        if by_hand(b):
            return False
        house = across.query(outline(b).representative_point(), predicate="within")
        return is_mine(whole[house[0]] if len(house) else outline(b))

    city = [b for b in old if not strip(b)]
    # Behind the last house by the edge, not at the end of the file, where others add theirs.
    at = behind(area, [middle(b) for b in city])
    pack.write_layer(path, {"buildings": city[:at] + new + city[at:]})
    print(f"{len(new)} houses, {len(measured)} measured")


def roofs(raw, data, name):
    """The colour of each roof, and from it whether a roof the map says nothing of is flat."""
    layer, colours = (json.loads((data / f"{file}.json").read_text()) for file in ("buildings", "roofs"))
    area, tile = STRIPS[name][0], roof_colours.TILE
    bbox = (*lonlat(area[0] // tile * tile, area[1]), *lonlat(area[2] + AROUND, area[3]))
    photo = roof_colours.Photo(roof_colours.fetch(raw / "orto", {"origin": ORIGIN, "bbox": bbox}))
    known = {tuple(r["p"]) for r in colours["roofs"]}

    def uncoloured_by_edge(b):
        """Whether this is a piece of a block by the edge that has no colour yet."""
        return within(area, *middle(b)) and CLIP.exterior.distance(outline(b)) < AROUND and roof_colours.middle_m(b) not in known

    mine = [b for b in layer["buildings"] if beyond(b, area) or uncoloured_by_edge(b)]
    strip = roof_colours.strips(mine, photo)
    old = {roof_colours.middle_m(b) for b in mine}
    city, new = [r for r in colours["roofs"] if tuple(r["p"]) not in old], []
    for i, b in enumerate(mine):
        col = roof_colours.dominant(roof_colours.roof_pixels(b, photo, strip[i]))
        if col is None:
            continue
        new.append({"p": list(roof_colours.middle_m(b)), "k": "#" + "".join(f"{min(255, int(v / 8 + 0.5) * 8):02x}" for v in col), "new": 1})  # see pack.py
        if "rs" not in b and (beyond(b, area) or "ro" not in b):
            b["ro"] = "pitched" if b["c"] == "detached" or col[0] > col[2] * TILED else "flat"
    pack.write_layer(data / "buildings.json", layer)
    at = behind(area, [r["p"] for r in city])
    pack.write_layer(data / "roofs.json", {"roofs": city[:at] + new + city[at:]})
    print(f"{len(mine)} roofs")


if __name__ == "__main__":
    what, *given = sys.argv[1:]
    raw, data, name = given + ["data-raw", "public/data", "east"][len(given):]
    {"houses": place, "roofs": roofs}[what](pathlib.Path(raw), pathlib.Path(data), name)
