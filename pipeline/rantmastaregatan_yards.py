"""The four courtyards between Nobelgatan and Räntmästaregatan, east of Danska Vägen, Lunden: lawn from wall to wall, with a paved strip along the houses, a few terraces and paths: into landuse.json (T41, issue #1422).

Usage: python3 -I pipeline/rantmastaregatan_yards.py [DATA_DIR]    (default: public/data; after inner_yards.py, whose lawns and gravel here it takes out, with the mapped lawn in the north-eastern yard; needs shapely; running it again changes nothing)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The southern part of every yard lies in the shade of its houses: there only the paths across the two eastern yards show (the northern one faintly), the rest is taken for lawn.
Marked "yard": 8, by which this script finds its own.
"""
import json, pathlib, sys

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

MARK = 8
WALL = 0.5   # m of paving that stays along every wall
LEAST = 6    # m2 of a lawn or a terrace
# m, x east and z south as in the game: [a point in the yard, what is paved in it]
YARDS = [
    ((2430, -730), [[(2376, -743), (2399, -741.5), (2397.5, -735.5), (2392.5, -734), (2391.5, -727.5), (2387, -726.5), (2383, -733), (2374, -737)]]),
    ((2520, -722), [[(2513, -733), (2545, -731), (2545, -728.7), (2513, -730.6)], [(2529, -731), (2530.4, -731), (2529.4, -712), (2528, -712)]]),
    ((2435, -668), [[(2417, -687), (2463, -683), (2463, -680.6), (2415.5, -684.6)], [(2432.2, -684), (2434, -684), (2433.6, -675.5), (2431.9, -675.5)], [(2434, -677.6), (2440.6, -677), (2440, -672.8), (2433.8, -673.4)]]),
    ((2510, -660), [[(2497, -679), (2542, -674), (2542, -671.8), (2497, -675.6)], [(2520.4, -676), (2521.6, -676), (2520.2, -648), (2519, -648)],
                    [(2498.4, -675.8), (2503, -675.4), (2502.6, -671), (2499, -670.4)], [(2515.2, -669.8), (2520.6, -669.4), (2520.3, -666.2), (2515, -666.6)],
                    [(2522, -669.4), (2526, -669), (2525.6, -665.4), (2521.6, -665.8)], [(2529.8, -669), (2535.8, -668.4), (2535.4, -664.8), (2529.6, -665.4)]]),
]


def shape(flat):
    return shapely.Polygon([(flat[i] / 10, -flat[i + 1] / 10) for i in range(0, len(flat), 2)])


def main(out="public/data"):
    data = pathlib.Path(out)
    path = data / "landuse.json"
    land = json.loads(path.read_text(encoding="utf-8"))
    houses = [b["r"] for b in json.loads((data / "buildings.json").read_text(encoding="utf-8"))["buildings"]]
    holes = [shape(r) for rings in houses for r in rings[1:]]
    outer = [shape(rings[0]).buffer(0) for rings in houses]
    made, yards = [], []
    for point, paved in YARDS:
        yard = next(h for h in holes if h.contains(shapely.Point(point)))
        yards.append(yard)
        paving = shapely.union_all([shapely.Polygon(p) for p in paved])
        free = yard.buffer(-WALL, join_style="mitre") - shapely.union_all([h.buffer(WALL, join_style="mitre") for h in outer if yard.contains(h)])
        for kind, area in (("garden", free - paving), ("court", free & paving)):
            made += [{"r": [[round(10 * v) for x, z in reversed(r.coords[1:]) for v in (x, -z)] for r in (p.exterior, *p.interiors)], "c": kind, "yard": MARK}
                     for p in shapely.get_parts(area) if p.area > LEAST]
    ours = lambda a: a.get("yard") == MARK or (a.get("yard") in (1, 2) or a["c"] == "grass") and any(y.contains(shape(a["r"][0]).representative_point()) for y in yards)
    land["landuse"] = [a for a in land["landuse"] if not ours(a)] + made
    pack.write_layer(path, land)
    print([(a["c"], round(shape(a["r"][0]).area), len(a["r"]) - 1) for a in made])


if __name__ == "__main__":
    main(*sys.argv[1:])
