"""Say what is painted where streets are crossed (T49).

Usage: python3 -I pipeline/crossing_marks.py CROSSINGS.json [public/data/furniture.json]   sets the marks in place
CROSSINGS.json is the answer of an Overpass server (OpenStreetMap, ODbL) to
  [out:json][timeout:120][bbox:57.669,11.899,57.731,12.031];(node["highway"="crossing"];node["crossing"];);out;

Overture passes on where a street is crossed, but not how, so the game painted a zebra at each of them. A third have no paint at all.
Compared with the city's aerial photo of 2025 at 60 places: "crossing:markings" is right about zebras, the white squares of a crossing
for bikes ("dots"; "dashes" and "yes" are squares as well) and red asphalt ("surface").
In the points of furniture.json: crossing = zebras, bike_crossing = squares, red_crossing = red asphalt, plain_crossing = a lowered kerb
only. One place can be in several of the first three. After running this by hand, run pack.py too.
"""
import collections, json, math, pathlib, sys

LON, LAT = 11.9668, 57.7072
M_LAT = 111320.0
M_LON = M_LAT * math.cos(math.radians(LAT))
NEAR = 40  # dm: some points have moved with their street (street_room.py)
KEYS = ["crossing", "bike_crossing", "red_crossing", "plain_crossing"]


def kinds(tags):
    """The lists that a crossing belongs in. What nobody has described stays a zebra."""
    marks = set(tags.get("crossing:markings", "").split(";")) - {""}
    out = [k for k, words in (("crossing", {"zebra", "zebra:double"}), ("bike_crossing", {"dots", "dashes", "yes"}), ("red_crossing", {"surface"})) if marks & words]
    if out:
        return out
    return ["plain_crossing"] if "no" in marks or (not marks and tags.get("crossing") in ("unmarked", "informal")) else ["crossing"]


def fix(points, nodes):
    """points: those of furniture.json. nodes: elements of Overpass. Returns how many crossings each list has."""
    grid = collections.defaultdict(list)
    for n in nodes:
        if n["type"] == "node" and ("crossing" in n.get("tags", {}) or n.get("tags", {}).get("highway") == "crossing"):
            x, y = (n["lon"] - LON) * M_LON * 10, (n["lat"] - LAT) * M_LAT * 10
            grid[int(x // NEAR), int(y // NEAR)].append((x, y, n["tags"]))
    places = dict.fromkeys((p[i], p[i + 1]) for p in (points.get(k, []) for k in KEYS) for i in range(0, len(p), 2))
    out = {k: [] for k in KEYS}
    for x, y in places:
        near = [(math.hypot(a - x, b - y), i, t) for i in range(-1, 2) for j in range(-1, 2) for a, b, t in grid[int(x // NEAR) + i, int(y // NEAR) + j]]
        d, _, tags = min(near, key=lambda n: n[0], default=(NEAR, 0, {}))
        for k in kinds(tags if d < NEAR else {}):
            out[k] += [x, y]
    points.update(out)
    return {k: len(v) // 2 for k, v in out.items()}


if __name__ == "__main__":
    file = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data/furniture.json")
    layer = json.loads(file.read_text(encoding="utf-8"))
    print(fix(layer["points"], json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))["elements"]))
    file.write_text(json.dumps(layer, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
