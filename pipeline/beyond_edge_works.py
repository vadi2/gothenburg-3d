"""What beyond_edge.py must know of Kaverös in the south, and of the works behind Brunnsbo and in Marieholm in the north (T57): it adds these to its own lists."""

# As STRIPS there. Their looks are in src/buildings/districts/south-of-the-hospital.js, backa-works.js and backa-river.js.
STRIPS = {
    # behind Brunnsbo's works: the shops by the motorway, Backadalen and Backa's southern end (T57), and what lies east of the strip "north"; looks in backa-works.js
    "backa": ((1000, 2712, 2000, 3130), {"WEST": 148600, "EAST": 150100, "SOUTH": 6401100, "MIDDLE": 6401400, "NORTH": 6401900}),
    "backaeast": ((1700, 2480, 2000, 2712), {"WEST": 149300, "EAST": 150100, "SOUTH": 6400900, "MIDDLE": 6401200, "NORTH": 6401600}),
    # behind that: the halls between the motorway and the river, and the villas west of it (T57); looks in backa-river.js. The villa at (1000, 3504) came with it when it began at 1000
    "backariver": ((1003, 3130, 2000, 3530), {"WEST": 148600, "EAST": 150100, "SOUTH": 6401500, "MIDDLE": 6401800, "NORTH": 6402300}),
    # south of the strip "south", as far as the photo of 2025 reaches: the skating hall, and the blocks on both sides of the tram (T57)
    "kaveros": ((-4000, -5000, -1480, -4860), {"WEST": 143800, "EAST": 146700, "SOUTH": 6393500, "MIDDLE": 6393800, "NORTH": 6394100}),
}
# First corners of outlines where the photo of 2025 shows no house.
GONE = {
    # kaveros: rubble, woods, a hedge, a roof's own box
    (-17512, -48834), (-15752, -48998), (-15473, -49038), (-19774, -49782), (-15102, -49935),
    # behind Brunnsbo's works and at Marieholm: a cleared quay, where a hall of 115 by 110 m stood until 2025, and its two neighbours; the older halls under a new one; huts of a
    # building site, stacks of timber, containers, gas tanks and a yard where nothing stands
    (16128, 28642), (14837, 29235), (14594, 28492), (15988, 30169), (15944, 30121), (15952, 29955), (16171, 29821), (11429, 27796), (11099, 27214), (11272, 27198), (12213, 30116), (12225, 30080),
    (13131, 30346), (18772, 28283), (18651, 28215), (19414, 28643), (19313, 28052), (19274, 27948), (19128, 29568), (19615, 30794), (17789, 27557), (18027, 27917), (16282, 29388), (18466, 26216),
    # behind them, up to z -3530: two plots cleared of their halls, lorries and trailers, timber, the edge of the motorway, a yard
    (16676, 34399), (17906, 34523), (15949, 34900), (14042, 33972), (14965, 33377), (14910, 31414), (13564, 31428), (12099, 34774), (12510, 31501),
    (19782, 31734), (19635, 31692), (19419, 31527), (19653, 31266),
}
# Heights in dm, judged by the shadows in that photo.
LOW = {
    # kaveros: a stack of containers by the skating hall, a hut with a planted roof
    (-33952, -49897): 28, (-28467, -49751): 30,
    # behind Brunnsbo's works: a shed by the gas tanks
    (19364, 30697): 40,
}
# What a house is where the map is wrong, by its first corner.
CLASS = {(-34053, -50458): "sports_hall"}  # the skating hall, which the map has as a mere roof: it was open until 2023
# Middles, m, of houses across the southern edge of "kaveros", where the photo ends: they belong to it too.
ALSO = [(-1610, -5000.4), (-1512.7, -5032.2), (-2085.2, -5003.6), (-2287.4, -5029.8), (-2423.4, -5069.3), (-2177.6, -5017.5), (-2805.2, -5016.6), (-2984.3, -5003)]
