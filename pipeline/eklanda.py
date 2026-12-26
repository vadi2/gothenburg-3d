"""Eklanda in Mölndal, x 0 to 560, z 5740 to 6480: its houses, lanes, drives, paths and hedges (T63). The city's survey and western_villas.py end north of here.

Usage: python3 -I pipeline/eklanda.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data; needs pyarrow, shapely, pyproj, numpy, pillow)
Then:  python3 -I pipeline/far_houses.py RAW_DIR DATA_DIR lists

Sources: outlines, streets and paths from Overture Maps (OpenStreetMap), into RAW_DIR/eklanda; the City of Gothenburg's aerial photo of 2021 (CC0), into RAW_DIR/west.
Read off the photo: the colours and shapes of the roofs, 84 garages and sheds that the map lacks (GARAGES and SHEDS), eight houses that it has metres beside their roofs (MOVED), what it has twice or for nothing (GONE), and the hedges.
Guessed: every height (from the shadows: two storeys nearly everywhere), and on which side a house has its door: towards the nearest street that no other house hides.
Writes pipeline/far/eklanda-houses.json (one house a line, as in far_houses.py; `look` and `front`, twelfths of a turn from east over north, are for src/buildings/districts/eklanda.js)
and src/yards/eklanda-ground.js. Running it twice changes nothing.
"""
import json, math, pathlib, sys

import numpy as np
import pyarrow.parquet as pq
import shapely
import shapely.affinity
from shapely.geometry import LineString, Point, Polygon, box

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import extract_overture
import measure_heights as heights
import roof_colours
from western_villas import PER_M, Photo, biggest, colour, ring_of, words

HERE = pathlib.Path(__file__).resolve().parent
AREA = 0, 5740, 560, 6480  # x0, z0, x1, z1, m: a house belongs here if its middle does
YEAR = 2021  # of the photo: later ones end at the border of the city
LINE, FLIGHT = 6060, 900  # m: the plane flew over about this z, and the houses lean away from it, north of it to the north: so many metres high for one of lean
LEAST, HOME = 8, 45  # m2: smaller outlines are left out; from HOME on it is a house

# Outlines that are no house on the photo, or stand for some that GARAGES has one by one: x, z, m
GONE = [(132.9, 5791.6), (194.8, 5808.8), (17.3, 6071.8), (12, 6036), (74, 6069), (-5, 6038), (40.6, 6174.5), (43.7, 6187.7), (30.1, 6204), (32.7, 6212), (45.2, 6203), (45.6, 6213), (48.2, 6224.5), (118.9, 6358.4),
        (138.4, 6409.4), (164, 6356.2), (172, 6356.2), (200, 6344.5), (190.5, 6414.5), (319.5, 6320.3), (428, 6050.5), (339.8, 6055), (495, 5874), (376, 5988.8), (128, 6165), (128, 6162), (173.5, 6165.5)]
MOVED = {(145.5, 5806.8): (3.6, 1.8), (152.7, 5822.8): (4.6, 1.4), (159.3, 5838.4): (4.4, 1.4), (165.4, 5854.8): (4.2, 2.2), (171.3, 5869.2): (3, 1), (176.6, 5886.6): (3.4, 2.6), (181, 5901.4): (3.4, 0.6), (197.9, 5853): (4.6, 0.4)}  # x, z of the outline, and how far its roof lies from there: east, north
# x, z of the middle, how long, how wide, m, and which way the long side goes, degrees from east over north: garages (first) and sheds
GARAGES = [(36.6, 6144.2, 6.6, 5.6, 7), (37.4, 6150, 6.6, 5.6, 7), (38.3, 6156, 6.6, 5.6, 7), (39, 6161.9, 6.6, 5.6, 7), (40.7, 6173.2, 6.5, 5.6, 6), (41.4, 6179, 6.5, 5.6, 6), (42.3, 6185, 6.5, 5.6, 6), (43, 6190.6, 6.8, 4.6, 6),
           (25.6, 6175, 6.5, 5.6, 6), (26.6, 6181.4, 6.5, 5.2, 6), (27.4, 6187.4, 6.5, 5.2, 6), (28.3, 6193.1, 6.3, 5.2, 6), (29.9, 6204.2, 6.4, 5.2, 6), (30.7, 6210, 6.4, 4.8, 6), (31.6, 6216, 6.6, 5.2, 6), (33.5, 6230.9, 6.6, 5.4, 6),
           (45.2, 6206.2, 6.4, 6.2, 6), (48, 6226.4, 6.2, 7.6, 6), (66.4, 6168.5, 7.6, 3.8, 97),
           (323, 6313.5, 9, 3, 90), (342.3, 6314, 9, 4, 90), (363.9, 6314.5, 9, 3.6, 90), (386.3, 6320.6, 9, 3.8, 75), (330.5, 6332.6, 9, 4.2, 8),
           (405.8, 6185.3, 9, 3.2, -8), (404, 6200.4, 9, 3.2, -10), (400.7, 6214.9, 9, 3.2, -14), (395.7, 6229, 9, 3.2, -20), (390.3, 6242.2, 9, 3.2, -22),
           (434.3, 6177.8, 8.6, 4.6, -5), (431.4, 6201.5, 9, 5.2, -4), (428.7, 6227.3, 9, 5, -4), (425.4, 6252.2, 9, 4, -4),
           (156.2, 6346.4, 9.4, 3.2, 0), (145.9, 6328.7, 5.8, 3.6, -4), (147.7, 6322.8, 7.4, 3.6, 0), (153.4, 6322.9, 3.4, 3.6, 0), (180.3, 6364.4, 9, 3.6, 0), (190.3, 6418, 5.2, 4, 0),
           (190.7, 5794.1, 8.5, 3.4, 5), (193.6, 5810.2, 8.5, 3.4, 8), (197, 5828.4, 8.5, 3.4, 13), (201.8, 5846.3, 8.5, 3.4, 18), (207.8, 5862.8, 8.5, 3.4, 22), (212.5, 5878.4, 8.5, 3.4, 27),
           (144.4, 5797.5, 8.5, 3.4, 22), (151.4, 5813.8, 8.5, 3.4, 22), (158.4, 5829.4, 8.5, 3.4, 22), (163.5, 5846, 8.5, 3.4, 22), (170.4, 5860.6, 8.5, 3.4, 21), (175.6, 5876.6, 8.5, 3.4, 20), (180.2, 5892.8, 8.5, 3.4, 18)]
SHEDS = [(44.2, 6199, 3.8, 3.6, 6), (45.6, 6216, 6, 3.8, 97), (107, 6355.6, 4.2, 3, 90), (124, 6357.5, 4, 3.2, 90), (119.8, 6361.8, 4, 3.4, 90), (117.7, 6378.7, 4, 3.2, 0), (119.2, 6390.5, 5, 3.2, 75), (130.4, 6410.8, 4.4, 4.4, 27),
         (139, 6413.2, 4.6, 3.4, 5), (143.4, 6345.7, 3.8, 3.4, 0), (84.6, 6362.6, 4, 3, 90), (164.4, 6359.6, 3.8, 3.4, 90), (172, 6359.7, 3.8, 3.2, 90), (189, 6360, 3.8, 3.2, 90), (200.1, 6348.2, 4, 3.4, 90), (212, 6354.2, 4, 3.4, 90),
         (211.8, 6372.6, 4.6, 3.6, 90), (173, 6380.6, 4.4, 4, 75), (166.7, 6399, 4.2, 3.6, -20), (175.6, 6409.4, 4.4, 3.4, 70), (152.6, 6329.2, 3.4, 2.6, 90), (278.2, 5919.6, 5.6, 3, 85), (371.6, 6139.2, 5.4, 4.6, 0),
         (340.9, 6050, 3.4, 3.4, 0), (340.7, 6056.4, 3.4, 3.4, 0), (340.3, 6062.4, 3.4, 3.4, 0), (358.8, 6082.4, 3.4, 3.4, -2), (364.8, 6082.4, 3.4, 3.4, -2), (371, 6082.6, 3.4, 3.4, -2), (398.8, 6083.4, 3.4, 3.4, -2), (404.8, 6083.6, 3.4, 3.4, -2), (411, 6083.8, 3.4, 3.4, -2)]
# Twins on the south side of Frölundagatan: a shed at the back of either side
BACK_SHEDS = [(6.2, 6290.5), (22.6, 6294.6), (54.8, 6300.9), (71.4, 6303.7), (88.6, 6305.5), (105.8, 6306.9), (122.7, 6308.1), (177.3, 6310.9), (193.8, 6311.7), (210.6, 6312.9), (227.3, 6313.7)]
# Eklandaskolan, one outline in the map: three halls under pyramids of sheet, the wing round the yard, and the low parts between them; x0, z0, x1, z1 or corners, look
SCHOOL_IS = (242.5, 6186)
SCHOOL = [((212.8, 6125.5, 238, 6150.8), "ekHall", 55), ((240, 6145.2, 265.2, 6170.3), "ekHall", 60), ((212, 6164, 237.4, 6189.2), "ekHall", 55), ((238, 6134.2, 243.4, 6145.2), "ekLink", 34), ((236.4, 6153, 240, 6161), "ekLink", 34),
          ((237.4, 6170.3, 241.8, 6189.2), "ekLink", 34), ((235.2, 6189.2, 239.8, 6198.8), "ekLink", 34), ([(219.6, 6198.8), (271.4, 6200), (271.4, 6218.7), (238.7, 6218.5), (238.4, 6246.2), (219.2, 6245.8)], "ekWing", 78)]
ROWS = [[(404.2, 6151.2), (410.8, 6151.6), (417.2, 6152), (423.8, 6152.4), (430.6, 6152.9), (437.3, 6153.4)], [(373.9, 6264.1), (380, 6266.6), (386.2, 6269.3), (392.4, 6272.2)], [(403.4, 6275.4), (409.9, 6276.4), (416.4, 6277.3), (422.8, 6278.2)]]  # homes that the map has one by one, a row each
FRONT = {(230.6, 5944.4): 15, (239, 5975.7): 25, (257.3, 6004): 42, (276.6, 6027.4): 55, (308, 6043.4): 70, (329.5, 6049.5): 82, (351.6, 6055.6): 0, (367, 6073.2): 90, (402.7, 6073.6): 90, (420, 6058.5): 180, (451.3, 6053.4): 97, (485, 6046.5): 107,
         (227.4, 6313.7): 270,
         (421.4, 6150.6): 277, (383.3, 6268.2): 65, (411.2, 6277): 83}  # terraces, and one pair: the white ones have their doors towards the street, the brown ones between their garages; the gardens are behind them

# By place: the first that has the middle and the class decides. Corners or box, classes (None: any), look, height of the eaves in dm, shape of the roof (None: read off the photo)
BIG = {"detached", "house", "semidetached_house", "terrace", "apartments", None}
ZONES = [
    ((120, 5755, 215, 5790), BIG, "ekHigh", 62, "flat"), ((120, 5790, 235, 5915), BIG, "ekNew", 52, "gabled"),
    ((480, 5850, 560, 5900), BIG, "ekOld", 42, None),
    ((200, 5930, 540, 6135), {"terrace"}, "ekTerrace", 66, "flat"),
    ((490, 6015, 545, 6060), {None}, "ekOffice", 62, None),
    ([(240, 5870), (300, 5870), (330, 5960), (560, 5900), (560, 6010), (500, 6035), (320, 6035), (290, 6015), (240, 5950)], BIG, "ekEast", 56, "skillion"),
    ((170, 5930, 540, 6125), BIG, "ekFlat", 60, "flat"),
    ((120, 6025, 200, 6105), BIG, "ekDark", 52, None), ((0, 5985, 130, 6117), BIG, "ekOld", 42, None),
    ((0, 6110, 205, 6262), {"apartments"}, "ekRow", 54, "gabled"), ((0, 6110, 205, 6262), BIG, "ekTile", 54, "gabled"),
    ((0, 6275, 285, 6470), BIG, "ekVall", 56, "gabled"),
    ((310, 6300, 430, 6370), BIG, "ekBrown", 56, "gabled"), ((365, 6135, 445, 6290), BIG, "ekBrown", 56, "gabled"),
    ((325, 6145, 375, 6200), {"kindergarten"} | BIG, "ekNursery", 40, "gabled"), ((280, 6205, 310, 6240), {"school"} | BIG, "ekSports", 72, "flat"), ((310, 6205, 360, 6265), {"school"} | BIG, "ekSchool", 78, "flat"),
]
HEDGES = [  # x, z along each, m
    [(130.7, 5801.8), (158, 5865), (171.5, 5913.5), (199, 5903.5), (197, 5894)], [(140, 5814.6), (165, 5806.8)], [(165.7, 5811.4), (169, 5824), (150, 5829.5)], [(170.7, 5830), (174, 5840.7), (154.6, 5845)], [(175, 5800.7), (176.4, 5810.7), (184, 5813.6)],
    [(179, 5820.7), (183, 5832)], [(191.4, 5845), (215.7, 5840)], [(201, 5860), (221, 5854)], [(199, 5877), (204, 5884), (211.5, 5897.5), (232, 5887)], [(245, 5872), (245, 5895), (256, 5898)], [(247, 5918), (250, 5936), (254, 5952)],
    [(175, 5937), (177, 5948), (182, 5970), (200, 6010), (222.5, 6041), (237, 6050.5)], [(234, 5925), (239.5, 5948), (243, 5954)], [(240, 6052.5), (265, 6082.5), (295, 6102.5), (320, 6115), (340, 6117.5)],
    [(425, 6122.5), (470, 6112.5), (507.5, 6090), (532.5, 6067.5)], [(251, 5969), (262, 5985), (275, 5993)], [(278.5, 5995), (298, 6007)], [(300, 6013), (311, 6019)], [(324, 6025), (338, 6029), (357, 6029)], [(367, 6029), (383, 6029.5)], [(397.5, 6030), (431, 6031)],
    [(33, 6028), (55, 6046.4), (40, 6063.6), (19, 6048)], [(4.3, 6065), (7, 6073.6), (18, 6079), (20.7, 6070.7)], [(57, 6094), (64, 6109), (77, 6112)], [(149, 6109), (160.7, 6110.7), (172, 6101.4), (173, 6090.7)],
    [(172.4, 6045), (172.4, 6064), (195, 6063.6)], [(196.4, 6066.4), (200, 6092), (180, 6095)],
    [(0.5, 6134), (13, 6132)], [(-4, 6194), (15, 6249)], [(37, 6131.4), (55.7, 6135.7), (66.4, 6148), (63.6, 6153.6), (70.7, 6176.4), (78.6, 6273.6)], [(133, 6152), (138.6, 6263.6)], [(48.6, 6262), (77, 6274)], [(80.5, 6276), (107, 6278), (107, 6270.7)],
    [(167, 6120), (195, 6118.6), (200, 6205), (201.4, 6233.6), (200, 6280.7), (172, 6280.7), (171.4, 6260.7)], [(114, 6140), (137, 6128.6), (160.7, 6126.4)],
    [(2, 6279.3), (33.6, 6285.7), (29.3, 6304.3)], [(47, 6288.6), (131.4, 6297), (225, 6301.5)], [(40, 6318), (42, 6316), (58.5, 6321.5)], [(60.5, 6322), (59.5, 6338), (66.2, 6356.5), (80.5, 6372), (93.5, 6384), (86.5, 6398)], [(60, 6340.5), (100, 6344)],
    [(15.7, 6359), (24, 6385), (40, 6399), (60, 6416.5), (77, 6429), (100, 6443.5), (117, 6450)], [(120.7, 6451.5), (155.7, 6459), (194, 6460.5), (214, 6455), (229, 6448)], [(125.5, 6342), (122, 6389)], [(170, 6349), (164, 6383.6), (155.7, 6401)],
    [(221.4, 6335), (220.7, 6373.6), (208.6, 6405.7), (184, 6408)], [(278, 6320), (281.7, 6371.7), (273, 6401.7), (266.7, 6416.7), (250, 6435)], [(316, 6303), (361.7, 6304), (390, 6311.7), (389, 6321.7)],
    [(320.8, 6331), (325, 6348), (338, 6365), (360, 6368), (388, 6365), (416.7, 6350), (425.8, 6336.7), (425.8, 6318), (406.5, 6314), (404, 6321.7)],
    [(394, 6138), (445, 6141.7), (441.7, 6171.7)], [(397.5, 6173), (393, 6200), (380, 6240)], [(439.7, 6173), (434.7, 6253)], [(366.7, 6266.7), (391.7, 6284), (428, 6291.7)], [(268, 6285), (311.7, 6280), (353, 6253), (366.7, 6230)],
]
WIDE = {"residential": 5.4, "living_street": 5, "service": 4, "unclassified": 6, "tertiary": 7, "secondary": 7.5}  # m of asphalt; the residential streets that carry the estate's traffic are wider, see MAIN
MAIN = {"Frölundagatan": 7.5, "Eklanda Allé": 6.5}
ON_FOOT = {"footway": 2, "cycleway": 2.8, "path": 2.4, "pedestrian": 3}  # and those that the map calls gravel, or a path in the wood, are none here
PLACES = [[(13, 6141), (33, 6139), (35, 6161), (15, 6163)], [(86, 6158), (98, 6157), (99, 6176), (87, 6177)], [(145.6, 6124), (160, 6122), (162, 6147), (147, 6148)], [(103, 6322), (126, 6323), (126, 6339), (103, 6338)], [(170, 6328), (194, 6329), (194, 6343), (170, 6342)],
          [(98, 6400), (112, 6406), (110, 6416), (92, 6410)], [(150, 6424), (172, 6426), (172, 6437), (151, 6436)],
          [(204, 6246), (241, 6246), (241, 6286), (204, 6287)], [(243, 6244), (270, 6244), (270, 6281), (243, 6281)], [(18.5, 6245.5), (40, 6242), (41, 6252), (20, 6254.5)], [(26.5, 6257.5), (41, 6255), (43, 6266), (31, 6266.5)],
          [(108, 6271), (124, 6272), (124, 6279), (108, 6278)], [(143.5, 6271), (161.5, 6271.5), (161.5, 6279.5), (143.5, 6279)], [(352, 6135), (384, 6136), (385, 6152), (376, 6152), (360, 6146), (352, 6145)],
          [(539.5, 6022), (545, 6024), (550.5, 6040), (551.5, 6057), (545, 6058), (543.5, 6040)]]  # courts at the ends of lanes, and car parks
ISLANDS = [(22.5, 6150.2, 2.6), (93.6, 6166.5, 2.6), (156.3, 6137.6, 1.8), (257, 5906.5, 3)]  # x, z, radius: planted, in the middle of these
DOORSTEP, FAR = 1.4, 24  # m: the width of a path to a door; so far a drive or a path goes to its street
LANDING = 1.6  # m: the slabs before a door from which no path leads straight to a street
ONE = {"ekOld", "ekDark", "ekOffice", "ekNew", "ekEast", "ekLow"}  # these have one front door, whatever the map calls them
UNIT = {"ekHigh": 6.4, "ekTerrace": 6.4}  # m from home to home, as in src/buildings/districts/eklanda.js; 6.2 elsewhere


def fetch(folder, area=AREA, more=()):
    lonlat = lambda x, z: (heights.ORIGIN[0] + x / heights.M_LON, heights.ORIGIN[1] - z / heights.M_LAT)
    (west, north), (east, south) = lonlat(area[0] - 60, area[1] - 60), lonlat(area[2] + 60, area[3] + 60)
    extract_overture.BBOX = dict(xmin=west, xmax=east, ymin=south, ymax=north)
    folder.mkdir(parents=True, exist_ok=True)
    if missing := [t for t in ("buildings", "segments", *more) if not (folder / f"{t}.parquet").exists()]:
        extract_overture.main(str(folder), missing)


def flat(g):
    """In metres, x east and y north."""
    return shapely.transform(g, lambda p: np.c_[(p[:, 0] - heights.ORIGIN[0]) * heights.M_LON, (p[:, 1] - heights.ORIGIN[1]) * heights.M_LAT])


def middle(p):
    x0, y0, x1, y1 = p.bounds
    return (x0 + x1) / 2, -(y0 + y1) / 2


def plan(shape):
    """A box or corners of x, z as an outline."""
    return box(shape[0], -shape[3], shape[2], -shape[1]) if len(shape) == 4 and not isinstance(shape[0], tuple) else Polygon([(x, -z) for x, z in shape])


def slab(x, z, long, wide, turn):
    return shapely.affinity.rotate(box(x - long / 2, -z - wide / 2, x + long / 2, -z + wide / 2), turn)


def at(table, p, within=2.5):
    """The key of `table` that means this house, or None."""
    x, z = middle(p)
    best = min(table, key=lambda k: math.dist(k[:2], (x, z)), default=None)
    return best if best and math.dist(best[:2], (x, z)) < within else None


def gable_walls(p):
    """The four sides of the box round a house: the middle of each, the way out, and how long it is."""
    c = np.array(shapely.geometry.polygon.orient(p.minimum_rotated_rectangle, 1).exterior.coords)
    return [((a + b) / 2, np.array([(b - a)[1], -(b - a)[0]]) / np.hypot(*(b - a)), np.hypot(*(b - a))) for a, b in zip(c, c[1:])]


def to_street(walls, streets, others):
    """The wall from which one gets to a street first, straight out and past no other house: how far that is, and its number."""
    best = []
    for i, (m, out, _) in enumerate(walls):
        ray = LineString([m + out * 0.3, m + out * FAR])
        hit = ray.intersection(streets)
        if hit.is_empty:
            continue
        d = Point(m).distance(hit)
        if not any(others.geometries[j].intersects(LineString([m + out * 0.5, m + out * (d + 0.3)])) for j in others.query(ray)):
            best.append((d, i))
    return min(best, default=None)


def front_walls(ring, front):
    """How long each wall is that looks the way `front`, and its middle, the longest first: there src/buildings/districts/eklanda.js and terrace.js put the doors."""
    way = np.array([math.cos(math.radians(front * 30)), math.sin(math.radians(front * 30))])
    turn = 1 if Polygon(ring).exterior.is_ccw else -1
    sides = [(np.array(a), np.array(b)) for a, b in zip(ring, ring[1:] + ring[:1])]
    looks = [(math.dist(a, b), (a + b) / 2) for a, b in sides if turn * np.array([(b - a)[1], -(b - a)[0]]) @ way > 0.8 * math.dist(a, b) > 0]
    return sorted(looks, key=lambda s: -s[0])


def seen(p, h, photo, pad=4):
    """The picture round a roof, the roof's outline in it, and the pixel of a point."""
    x0, y0, x1, y1 = p.bounds
    b = math.floor(x0 - pad), math.floor(y0 - pad), math.ceil(x1 + pad), math.ceil(y1 + pad)
    px, lean = photo.crop(*b), (LINE + (y0 + y1) / 2) / FLIGHT * h
    pix = lambda x, y: (((x - b[0]) * PER_M).astype(int), ((b[3] - y - lean) * PER_M).astype(int))
    return px, [((x - b[0]) * PER_M, (b[3] - y - lean) * PER_M) for x, y in p.exterior.coords[:-1]], pix


def houses(raw):
    """(outline, class, look, height in dm, shape of the roof or None) of all of them."""
    mapped = []
    for r in pq.read_table(raw / "buildings.parquet").to_pylist():
        p = biggest(flat(shapely.from_wkb(r["geometry"])))
        x, z = middle(p)
        if AREA[0] <= x < AREA[2] and AREA[1] <= z < AREA[3] and p.area > LEAST and not at(GONE, p) and r["sources"][0]["dataset"] == "OpenStreetMap":
            mapped.append((p, r["class"]))
    out = [(plan(s), "school", look, h, "hipped" if look == "ekHall" else "flat") for s, look, h in SCHOOL]
    taken = {i for row in ROWS for m in row for i, (p, _) in enumerate(mapped) if at([m], p, 3)}
    for row in ROWS:
        homes = [p for p, _ in mapped if at(row, p, 3)]
        if len(homes) != len(row):
            raise SystemExit(f"{len(homes)} of {len(row)} homes found at {row[0]}")
        out.append((biggest(shapely.union_all([p.buffer(0.15, join_style=2) for p in homes]).buffer(-0.15, join_style=2)), "terrace", "ekBrown", 56, "gabled"))
    for i, (p, c) in enumerate(mapped):
        if i in taken or at([SCHOOL_IS], p, 6):
            continue
        if key := at(MOVED, p):
            p = shapely.affinity.translate(p, *MOVED[key])
        x, z = middle(p)
        if c == "garage" or p.area < HOME:
            out.append((p, "garage" if c == "garage" or p.area >= 20 else "shed", "ekGarage" if c == "garage" or p.area >= 20 else "ekShed", 27 if p.area >= 20 else 24, "flat"))
            continue
        zone = next((v for v in ZONES if c in v[1] and plan(v[0]).contains(Point(x, -z))), None)
        if zone is None or c is None and p.area < 90 and zone[2] != "ekVall" and zone[2] != "ekOld":  # a large shed or carport by a school or a car park
            out.append((p, "shed", "ekShed", 28, "flat"))
            continue
        out.append((p, (c if c != "house" else "detached") or ("school" if zone[2] in ("ekSchool", "ekSports") else "office" if zone[2] == "ekOffice" else "detached"), *zone[2:]))
    out += [(slab(*g), "garage", "ekGarage", 27, "flat") for g in GARAGES] + [(slab(*g), "shed", "ekShed", 24, "flat") for g in SHEDS]
    for m in BACK_SHEDS:
        p = next(p for p, c in mapped if at([m], p, 3))
        rear, way, _ = max(gable_walls(p), key=lambda w: w[1][1])  # the north side
        for mid, side, _ in gable_walls(p):
            if abs(side @ way) < 0.1:
                q = mid + side * 1.55 + way * ((rear - mid) @ way - 2.6)
                out.append((shapely.affinity.rotate(box(q[0] - 1.5, q[1] - 2.1, q[0] + 1.5, q[1] + 2.1), math.degrees(math.atan2(way[1], way[0])) - 90), "shed", "ekShed", 24, "flat"))
    return out


def ground(raw, area=AREA, places=(), woods=()):
    """The streets, with `places` of asphalt beside them, and the paths, but for those in `woods`, where they are trodden earth."""
    streets, walks = [], []
    for r in pq.read_table(raw / "segments.parquet").to_pylist():
        if r["subtype"] != "road":
            continue
        g, c = flat(shapely.from_wkb(r["geometry"])), r["class"]
        name = (r["names"] or {}).get("primary")
        wide = MAIN.get(name) or WIDE.get(c)
        if wide:
            streets.append(g.buffer(wide / 2, cap_style="round"))
        elif c in ON_FOOT:
            walks.append(g.buffer(ON_FOOT[c] / 2, cap_style="flat"))
    here = box(area[0], -area[3], area[2], -area[1])
    wood = shapely.union_all([plan(w) for w in woods])
    return shapely.union_all(streets + [plan(p) for p in places]).intersection(here), shapely.union_all(walks).intersection(here).difference(wood)


WOODS = [(0, 5740, 118, 5985), (118, 5798, 165, 5985), (30, 5960, 105, 6012), (200, 5740, 245, 5880), (245, 5740, 560, 5868), (285, 5868, 505, 5985)]


PALE_ROOFS = {"ekTerrace", "ekFlat", "ekGarage", "ekShed", "ekWing", "ekSchool", "ekSports", "ekLink"}  # white or grey felt, which the sky makes bluer on the photo


def greyer(tone):
    r, g, b = (int(tone[i:i + 2], 16) for i in (1, 3, 5))
    m = (r + g + b) / 3
    return "#" + "".join(f"{round(m + (c - m) * 0.35):02x}" for c in (r, g, b))


def rings(g):
    """An area as [[outline, hole, ...], ...], x and z in metres with one decimal."""
    out = []
    for p in getattr(g, "geoms", [g]):
        if p.geom_type == "Polygon" and p.area > 1:
            p = p.simplify(0.12)
            out.append([[[round(x, 1), round(-y, 1)] for x, y in r.coords[:-1]] for r in (p.exterior, *(h for h in p.interiors if Polygon(h).area > 1))])
    return sorted(out)


def apart(found):
    """The houses without what lies in another: (outline, its ring in dm, ...) of each, and the ground they stand on."""
    kept, used = [], shapely.Polygon()
    for p, *what in sorted(found, key=lambda h: (h[1] in ("garage", "shed"), -h[0].area)):  # a garage in a house's way gives way
        q = p.difference(used.buffer(0.02, join_style=2))
        if q.area < 0.6 * p.area or q.area < LEAST:
            print(f"in the way of another: {middle(p)[0]:.1f}, {middle(p)[1]:.1f} {what[0]}")
            continue
        r = ring_of(q)
        q = Polygon(r / 10)
        kept.append((q, r, *what))
        used = used | q
    return kept, used


def ways(p, r, c, look, tree, streets, walks, front=None):
    """Where a garage opens (`way`, degrees) or a house has its front door (`front`), and the drives and the slabs from there to the street. `front`: degrees, if it is known."""
    said, drives, slabs = {}, [], []
    walls = gable_walls(p)
    others = shapely.STRtree([q for q in tree.geometries[tree.query(p, "dwithin", FAR + 9)] if not q.equals(p)])
    long = max(w[2] for w in walls)
    if c == "garage":  # out of an end, unless it is nearly square or for several cars
        may = [w for w in walls if w[2] < long * 0.86 or long < 1.2 * min(v[2] for v in walls)]
        way = to_street(may, streets, others)
        if way:
            m, out, wide = may[way[1]]
            said["way"] = round(math.degrees(math.atan2(out[1], out[0]))) % 360
            drives.append(LineString([m + out * 0.05, m + out * (way[0] + 0.5)]).buffer(max(1.4, wide / 2 - 0.2), cap_style="flat"))
    elif c in ("detached", "semidetached_house", "terrace", "apartments", "office"):
        fronts = [i for i in range(4) if c in ("detached", "office") or walls[i][2] > 0.85 * long]  # homes side by side have none at the ends of the row
        way = to_street([walls[i] for i in fronts], streets, others)
        way = way and (way[0], fronts[way[1]])
        if front is not None:
            i = max(range(4), key=lambda i: walls[i][1] @ [math.cos(math.radians(front)), math.sin(math.radians(front))])
            way = Point(walls[i][0]).distance(streets), i
        if way is None and not streets.is_empty:  # behind a garage or in a second row: the side that looks to the nearest street
            near = np.array(shapely.ops.nearest_points(p, streets)[1].coords[0]) - np.array(p.centroid.coords[0])
            i = max(fronts, key=lambda i: walls[i][1] @ near)
            way = Point(walls[i][0]).distance(streets), i
        if way:
            out = walls[way[1]][1]
            said["front"] = round(math.degrees(math.atan2(out[1], out[0])) / 30) % 12
            along, unit = np.array([-out[1], out[0]]), UNIT.get(look, 6.2)
            alone = c == "detached" or look in ONE
            sides = front_walls([(x / 10, y / 10) for x, y in r], said["front"])
            for wide, m in sides[:1] if alone else [s for s in sides if s[0] > unit / 2]:
                homes = 2 if c == "semidetached_house" and wide > 15.4 else max(1, round(wide / unit))
                each = wide / homes  # doors stand in pairs by the wall between two homes, that of a last one by itself at its far end, as terrace.js has them
                doors = [(0, 1)] if alone else [((2 * k + 1) * each - wide / 2, 1.7) for k in range(homes // 2)] + ([(wide / 2 - each * 0.19, 1)] if homes % 2 else [])
                for d, broad in doors:
                    start = m + along * d
                    if broad > 1:  # before both doors of a pair
                        slabs.append(LineString([start, start + out * LANDING]).buffer(1.8 * each / unit, cap_style="flat").difference(shapely.union_all(others.geometries)))
                    end = LineString([start, start + out * FAR]).intersection(streets | walks)
                    reach = Point(start).distance(end) + 0.3 if not end.is_empty else LANDING
                    path = LineString([start, start + out * reach]).buffer(DOORSTEP / 2 * broad, cap_style="flat")
                    if any(others.geometries[j].intersects(path) for j in others.query(path)):  # behind a garage: only the slabs before the door
                        path = LineString([start, start + out * LANDING]).buffer(DOORSTEP / 2 * broad, cap_style="flat")
                    slabs.append(path)
    return said, drives, slabs


def write(place, about, rows, used, streets, walks, islands, drives, slabs, hedges, more=""):
    """pipeline/far/<place>-houses.json and src/yards/<place>-ground.js; how many hedges are left, and how much asphalt."""
    rows.sort(key=lambda b: (min(b["r"][1::2]) // -400, min(b["r"][::2])))
    (HERE / "far").mkdir(exist_ok=True)
    (HERE / "far" / f"{place}-houses.json").write_text("[\n" + ",\n".join(json.dumps(b, separators=(",", ":")) for b in rows) + "\n]\n")
    clear = used.buffer(0.05, join_style=2)
    asphalt = shapely.union_all([streets, walks, *drives]).difference(clear).difference(islands).buffer(-0.1).buffer(0.1)
    steps = shapely.union_all(slabs).difference(clear).difference(asphalt.buffer(0.05)).buffer(-0.2).buffer(0.2)
    open_ground = shapely.union_all([asphalt, steps]).buffer(0.5) | used.buffer(0.7)
    hedges = [g for h in hedges for g in shapely.get_parts(LineString([(x, -z) for x, z in h]).difference(open_ground)) if g.length > 1.5]
    lines = lambda name, about, items: f"/** {about} */\nexport const {place.upper()}_{name} = [\n" + "".join(f"  {json.dumps(i, separators=(',', ':'))},\n" for i in items) + "];\n"
    pathlib.Path(f"src/yards/{place}-ground.js").write_text(
        f"// {about}: written by pipeline/{place}.py, not by hand. x east, z south, in metres.\n"
        + lines("ASPHALT", "Streets, paths and drives: outlines and the holes in them.", rings(asphalt))
        + lines("SLABS", "From the front doors to the street.", rings(steps))
        + lines("HEDGES", "Hedges, traced on the photo and cut where a drive, a path or a house is.", [[[round(x, 1), round(-y, 1)] for x, y in g.coords] for g in hedges])
        + more)
    count = lambda key: {k: sum(b.get(key) == k for b in rows) for k in sorted({b.get(key) or "" for b in rows}) if k}
    print(len(rows), "houses", count("look"), count("words"), sum("way" in b for b in rows), "ways,", sum("front" in b for b in rows), "fronts,", len(hedges), "hedges,", round(asphalt.area), "m2 of asphalt")


def main(raw="data-raw", data="public/data"):
    raw = pathlib.Path(raw)
    fetch(raw / "eklanda")
    streets, walks = ground(raw / "eklanda", AREA, PLACES, WOODS)
    islands = shapely.union_all([Point(x, -z).buffer(r) for x, z, r in ISLANDS])
    streets = streets.difference(islands)
    photo, rows, drives, slabs = Photo(raw / "west", YEAR), [], [], []
    kept, used = apart(houses(raw / "eklanda"))
    tree = shapely.STRtree([k[0] for k in kept])
    for p, r, c, look, h, shape in kept:
        px, ring, pix = seen(p, h / 10, photo)
        b = {"r": r.reshape(-1).tolist(), "h": h, "c": c, "g": 1, "look": look}
        tone = colour(px, ring)
        if tone and look in PALE_ROOFS and tone[5:] > tone[1:3]:
            tone = greyer(tone)
        if tone and not (look == "ekShed" and int(tone[1:3], 16) < 80):  # that is the shadow of the house beside it
            b["k"] = tone
        if shape is None:
            b["words"] = words(p, px, pix)
            shape = "hipped" if "Hip" in b["words"] and "W" not in b["words"] else "gabled"
        b["rs"] = shape
        key = at(FRONT, p, 6)
        said, drive, steps = ways(p, r, c, look, tree, streets, walks, FRONT[key] if key else None)
        rows.append({**b, **said})
        drives += drive
        slabs += steps
    write("eklanda", "The ground between Eklanda's houses", rows, used, streets, walks, islands, drives, slabs, HEDGES)


if __name__ == "__main__":
    main(*sys.argv[1:])
