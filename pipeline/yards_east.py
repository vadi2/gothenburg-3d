"""What the ground between the houses of Överås and Kärralund is made of: gardens where the game paves, gravel in yards and playgrounds where it has lawn.

Usage: python3 -I pipeline/yards_east.py [DATA_DIR]   (default: public/data)
Needs: pip install numpy shapely. Run it after build_terrain.py, estate_lawns.mjs, garden_ground.py, asphalt_yards.py and pitches.py; running it again changes nothing.
build_terrain.py paves wherever houses stand close together. Here they are rows with a garden to each house, and only the patio houses,
the tennis halls and a few courts stand on paving. The outlines of the gravel are read off the city's aerial photo of 2025
(docs/reference/overas.md, karralund.md), to a metre or so. The school yards of asphalt are in asphalt_yards.py.
"""
import gzip, json, pathlib, re, sys
import numpy as np
import shapely
from shapely.geometry import LineString, Polygon, box

sys.path.insert(0, str(pathlib.Path(__file__).parent))  # -I leaves the script's folder out
import pack

# All in world metres, x and z as in the game.
AREA = box(1715, -146, 3758, 1087)  # both districts and a little of their neighbours
PAVED = [  # stays paved in the middle of the gardens
    Polygon([(2370, 225), (2745, 225), (2745, 366), (2650, 366), (2560, 374), (2480, 385), (2370, 397)]),  # patio houses, with lanes and garages
    box(2732, 526, 2758, 562),        # the court inside the rows at Daltorpsgatan
    box(2794, 484, 2850, 640),        # the tennis hall there
    box(3370, 620, 3620, 960).difference(  # the tennis halls and the riding school, but not the wood round Lilla Torp's gardener's house
        Polygon([(3365, 710), (3411, 726), (3443, 820), (3451, 841), (3473, 850), (3457, 879), (3489, 896), (3505, 920), (3505, 960), (3365, 960)])),
    box(2490, -146, 2790, 105),       # the schools in the north
    box(2140, 770, 2630, 885),        # along the tramway: not a yard
]
GRAVEL = [
    [(2226, 419), (2234, 426), (2217, 445), (2212, 440), (2215, 437)],                       # Böskolan, under the climbing frames
    [(2306, 777), (2322, 776), (2320, 789), (2304, 788)],                                   # Bögatan: two playgrounds
    [(3195, 467), (3225, 454), (3242, 476), (3216, 495), (3195, 482)],                       # Kärralundsskolan: the pitch, the corner to climb in, the front of the hall
    [(3229, 449), (3237, 447), (3248, 467), (3257, 466), (3255, 474), (3245, 476), (3230, 453)],
    [(3306, 426), (3315, 420), (3322, 409), (3329, 423), (3308, 436)],
    [(3213, 1020), (3219, 1021), (3236, 1000), (3242, 1005), (3256, 1012), (3240, 1035), (3238, 1040), (3224, 1032), (3213, 1025)],  # the yard of Stora Torp's farm
    [(3090, 865), (3090, 877), (3092, 885), (3096, 889), (3099, 895), (3105, 893), (3117, 892), (3121, 890), (3119, 880), (3113, 878), (3112, 872), (3111, 862), (3109, 862), (3109, 877), (3100, 878), (3094, 874), (3094, 865)],  # and the drive in front of the manor, round a lawn
    [(2279.5, 441), (2303, 441), (2306, 446), (2311.5, 449), (2319, 450), (2324.5, 459.5), (2325, 471), (2321, 478.5), (2316, 486), (2313, 495.5), (2308.5, 504), (2306.5, 509.5), (2268, 509.5), (2268, 489), (2273.5, 478.5), (2277, 468), (2280, 457)],  # Örgryte nya kyrka stands on gravel
    [(1987, 625), (1990, 624), (1996.5, 629), (2006, 636), (2016.5, 634.5), (2035.5, 621.5), (2036.5, 625), (2025, 634.5), (2013.5, 641), (2002.5, 652), (1995, 646), (1991.5, 644), (1990, 632)],  # the forecourt of villa Överås
    [(2779.5, 274.5), (2804, 274.5), (2804, 290), (2779.5, 290)],  # the preschool at 2803,272: sand to play in
    [(3590.5, 326), (3618.5, 327), (3621.5, 344), (3586, 350)],  # two paddocks at the riding school
    [(3579, 355), (3590.5, 355), (3594, 351.5), (3624.5, 347.5), (3635.5, 351), (3641.5, 366), (3586, 372), (3579, 372)],
    [(1873, 110.5), (1880.5, 104), (1897.5, 93), (1902.5, 97.5), (1905.5, 105), (1902.5, 119.5), (1880.5, 119.5), (1875, 116)],  # the preschool at 1880,97
    # the clinic by Lilla Torp: its two courts and the yard between its wings
    [(3381, 763.5), (3390.5, 761), (3393, 771), (3383, 773.5)], [(3365.5, 767), (3373, 765), (3375.5, 775), (3368, 777)], [(3371, 785), (3380, 783), (3382, 793), (3373, 795.5)],
]
PAVED_FROM = 0.2                  # how paved the ground has to be to become garden, 0 to 1
VERGE = 2.6                       # m beside a carriageway that stay: its pavement
PATH = 1.3                        # m from the middle of a path
LEAST = 40.0                      # m2
WALKS = {"footway", "path", "cycleway", "pedestrian", "steps", "track"}
WIDTH = {"primary": 11, "secondary": 9, "tertiary": 7.5}  # m; others 6
LAWN = "recreation_ground"        # not "garden": people.js seats picnics on those, and these are private


def flat(points):
    """World metres to the layers' decimetres, x east and y north."""
    return [int(v) for x, z in points for v in (round(x * 10), round(-z * 10))]


def shape(rings):
    outer, *holes = [np.reshape(r, (-1, 2)) * (0.1, -0.1) for r in rings]
    return Polygon(outer, holes).buffer(0)


def paved_ground(data):
    """Where terrain.bin has the ground paved: round each paved point of its grid a square that reaches to the next points."""
    head = json.loads((data / "terrain.json").read_text())
    p, side = head["paved"], head["cell"] * head["paved"]["step"]
    ground = np.frombuffer(gzip.decompress((data / "terrain.bin").read_bytes()), np.uint8, offset=head["cols"] * head["rows"] * 2).reshape(p["rows"], p["cols"])
    rows, cols = np.nonzero(ground >> 4 > PAVED_FROM * 15)
    x, z = head["x0"] + cols * side, head["z0"] + rows * side
    return shapely.union_all(shapely.box(x - side, z - side, x + side, z + side)).intersection(AREA)


def kept_beside(s):
    """Metres on each side of the middle of a street, path or railway that stay as they are."""
    if s["t"] != "road":
        return 6
    if s.get("c") in WALKS:
        return PATH
    return WIDTH.get(s.get("c"), 6) / 2 + VERGE


def line(s):
    return LineString(np.reshape(s["p"], (-1, 2)) * (0.1, -0.1))


def beside(s):
    return line(s).buffer(kept_beside(s), quad_segs=2)


def outlines(*names):
    rows = dict(re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (pathlib.Path(__file__).parents[1] / "src/ui/map/districts.js").read_text()))
    return [Polygon(np.reshape([float(v) for v in rows[n].split(",")], (-1, 2))) for n in names]


def corners(g):
    return [flat(list(r.coords)[:-1]) for r in (g.exterior, *g.interiors)]


def gardens(data, land, segments, asphalt):
    streets = [beside(s) for s in segments if len(s["p"]) >= 4 and AREA.intersects(line(s))]
    taken = [shape(o["r"]) for o in land if o["c"] not in ("residential", "commercial", "retail", "industrial")]
    left = paved_ground(data).difference(shapely.union_all([*PAVED, *streets, *asphalt, *(g for g in taken if g.intersects(AREA))]))
    left = left.buffer(-0.8).buffer(0.8, quad_segs=2).simplify(0.3)  # no slivers
    return [g for g in shapely.get_parts(left) if g.area >= LEAST]


def main(data):
    segments = json.loads((data / "roads.json").read_text())["segments"]
    asphalt = [shape(a) for a in json.loads((data / "car-parks.json").read_text())["areas"]]

    # The courts for padel between the tennis halls: red in the photo, the map says nothing.
    path = data / "pitches.json"
    lines = path.read_text().split("\n")
    for i, row in enumerate(lines):
        if row.endswith(',"padel",""],') and AREA.contains(shapely.Point(*np.multiply(json.loads(row[:-1])[:2], (0.1, -0.1)))):
            lines[i] = row.replace('""', '"clay"')
    path.write_text("\n".join(lines))

    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    # The map has neither of the two here, so all of them should be from an earlier run; one that is not like any new one is named below.
    # Beyond the two districts there are lawns of others too: those stay, and so do ours of an earlier run.
    ours = shapely.union_all(outlines("Överås", "Kärralund"))
    old = [o for o in layer["landuse"] if o["c"] in (LAWN, "gravel") and (g := shape(o["r"])).intersects(ours) and AREA.contains(g)]
    layer["landuse"] = [o for o in layer["landuse"] if o not in old]
    gravel = [{"r": [flat(r)], "c": "gravel"} for r in GRAVEL]
    lawns = gardens(data, layer["landuse"], segments, [g for g in asphalt if g.intersects(AREA)])
    layer["landuse"] += gravel + [{"r": corners(g), "c": LAWN} for g in lawns]
    new = shapely.union_all([shape(o["r"]) for o in layer["landuse"][-len(gravel) - len(lawns):]])
    for o in old:
        g = shape(o["r"])
        if g.intersection(new).area < g.area / 2:
            print(f"Taken away, did somebody else put it there? {o['c']}, {g.area:.0f} m2 at {g.centroid.x:.0f}, {g.centroid.y:.0f}")
    pack.write_layer(path, layer)
    print(f"{len(lawns)} gardens, {sum(g.area for g in lawns) / 1e4:.1f} ha; {len(gravel)} yards of gravel")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
