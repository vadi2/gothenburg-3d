"""What the ground between the houses of Överås and Kärralund is made of: gardens where the game paves, school yards where it has lawn.

Usage: python3 -I pipeline/yards_east.py [DATA_DIR]   (default: public/data)
Needs: pip install numpy shapely. Run it after build_terrain.py, estate_lawns.mjs, garden_ground.py, car_park_ground.py and pitches.py; running it again changes nothing.
build_terrain.py paves wherever houses stand close together. Here they are rows with a garden to each house, and only the patio houses,
the tennis halls and a few courts stand on paving. The outlines of the school yards are read off the city's aerial photo of 2025
(docs/reference/overas.md, karralund.md), to a metre or so: asphalt goes to car-parks.json, whose ground is asphalt without any bays, gravel to landuse.json.
"""
import gzip, json, pathlib, sys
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
    box(3370, 620, 3620, 960),        # the tennis halls and the riding school
    box(2490, -146, 2790, 105),       # the schools in the north
    box(2140, 770, 2630, 885),        # along the tramway: not a yard
]
ASPHALT = [
    # Böskolan: round the three houses, less the planted middle
    [[(2146, 397), (2154, 396), (2181, 363), (2218, 363), (2227, 361), (2253, 354), (2272, 364), (2267, 373), (2256, 380), (2246, 390), (2236, 407), (2226, 418), (2214, 438),
      (2224, 443), (2212, 460), (2205, 463), (2188, 465), (2182, 450), (2174, 429), (2172, 411)],
     [(2206, 392), (2218, 386), (2224, 393), (2215, 401), (2209, 404), (2217, 418), (2212, 426), (2208, 420), (2205, 404)]],
    # the school at Bögatan: the yard behind it
    [[(2321, 704), (2331, 712), (2350, 711), (2349, 735), (2354, 739), (2353, 762), (2338, 766), (2318, 720)]],
    # Kärralundsskolan: the yard, with two planted beds; the ground behind it
    [[(3229, 446), (3238, 440), (3283, 409), (3305, 427), (3305, 433), (3296, 440), (3289, 451), (3280, 460), (3268, 466), (3249, 468), (3245, 457), (3238, 446)],
     [(3269, 421), (3280, 414), (3289, 421), (3275, 430)], [(3247, 440), (3257, 433), (3267, 435), (3254, 444)]],
    [[(3225, 411), (3272, 381), (3266, 371), (3324, 378), (3326, 390), (3314, 383), (3296, 398), (3285, 389), (3270, 390), (3226, 426)]],
    [[(3240, 191), (3247, 192), (3261, 251), (3286, 249), (3314, 241), (3316, 249), (3262, 255), (3253, 255)]],  # Broströmsgården: west and south of it
]
GRAVEL = [
    [(2226, 419), (2234, 426), (2217, 445), (2212, 440), (2215, 437)],                       # Böskolan, under the climbing frames
    [(2306, 777), (2322, 776), (2320, 789), (2304, 788)],                                   # Bögatan: two playgrounds
    [(3195, 467), (3225, 454), (3242, 476), (3216, 495), (3195, 482)],                       # Kärralundsskolan: the pitch, the corner to climb in, the front of the hall
    [(3229, 449), (3237, 447), (3248, 467), (3257, 466), (3255, 474), (3245, 476), (3230, 453)],
    [(3306, 426), (3315, 420), (3322, 409), (3329, 423), (3308, 436)],
    [(3213, 1020), (3219, 1021), (3236, 1000), (3242, 1005), (3256, 1012), (3240, 1035), (3238, 1040), (3224, 1032), (3213, 1025)],  # the yard of Stora Torp's farm
]
PAVED_FROM = 0.2                  # how paved the ground has to be to become garden, 0 to 1
VERGE = 2.6                       # m beside a carriageway that stay: its pavement
PATH = 1.3                        # m from the middle of a path
LEAST = 40.0                      # m2
WALKS = {"footway", "path", "cycleway", "pedestrian", "steps", "track"}
WIDTH = {"primary": 11, "secondary": 9, "tertiary": 7.5}  # m; others 6
DRIVEN = {"primary", "secondary", "tertiary", "residential", "living_street", "unclassified"}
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
    streets = shapely.union_all([beside(s) for s in segments if s["t"] == "road" and s.get("c") in DRIVEN and len(s["p"]) >= 4 and AREA.intersects(line(s))])
    path = data / "car-parks.json"
    yards = [Polygon(outer, holes) for outer, *holes in ASPHALT]
    # The map's own car parks do not touch these yards: what does is from an earlier run.
    parks = [a for a in json.loads(path.read_text())["areas"] if not any(y.buffer(-3).intersects(shape(a)) for y in yards)]
    ours = [corners(max(shapely.get_parts(y.difference(streets)), key=lambda g: g.area)) for y in yards]
    parks = sorted(parks + ours)
    path.write_text('{"areas":[\n' + ",\n".join(json.dumps(a, separators=(",", ":")) for a in parks) + "\n]}\n")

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
    old = [o for o in layer["landuse"] if o["c"] in (LAWN, "gravel") and AREA.contains(shape(o["r"]))]
    layer["landuse"] = [o for o in layer["landuse"] if o not in old]
    gravel = [{"r": [flat(r)], "c": "gravel"} for r in GRAVEL]
    lawns = gardens(data, layer["landuse"], segments, [shape(a) for a in ours])
    layer["landuse"] += gravel + [{"r": corners(g), "c": LAWN} for g in lawns]
    new = shapely.union_all([shape(o["r"]) for o in layer["landuse"][-len(gravel) - len(lawns):]])
    for o in old:
        g = shape(o["r"])
        if g.intersection(new).area < g.area / 2:
            print(f"Taken away, did somebody else put it there? {o['c']}, {g.area:.0f} m2 at {g.centroid.x:.0f}, {g.centroid.y:.0f}")
    pack.write_layer(path, layer)
    print(f"{len(lawns)} gardens, {sum(g.area for g in lawns) / 1e4:.1f} ha; {len(ours)} asphalt yards, {len(gravel)} of gravel")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
