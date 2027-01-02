"""Puts public/data/far-houses.json, far-hedges.json, far-paving.json and far-trees.bin together. None is in git: two places that met in them stopped each other's pull requests.

Usage: python3 -I pipeline/far_layers.py [DATA_DIR]   (default: public/data; the standard library is enough. `npm run build` and `npm run dev` do it as well, through pack.py)

Houses: pipeline/far-houses-areas.json, what far_houses.py reads in its AREAS; then the files of LISTS; then pipeline/far/<place>-houses.json, of western_villas.py.
Hedges: pipeline/far-hedges/<place>.json, of far_hedges.py; west.json has those from Hagen to Önnered.
Paving: pipeline/far-paving/<place>.json, of far_drives.py.
Trees: public/data/far-trees.txt, of far_trees.py: one a line, so that git merges those of two places by itself.
Nothing hangs over the edge of the land, where outskirts.bin ends: a large house ends there, a small one that does not fit is left out. The files named above keep them whole.
"""
import gzip, json, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
LISTS = [  # houses in none of the AREAS, as in the lists of krokslatt_sheds.py: beyond the edges of the height grid, z 5168, x 4784, x -5008 and z -3568. A new place is no line here, but a file in pipeline/far/
    "grimmered-far-south.json",
    "grimmered-flats.json",
    "backa-far.json",  # see backa_far.py
    "grimmered-hill.json",
    "grimmered-dealer.json",
    "grimmered-school.json",
    "kristinedal-east.json",
    "hogsbo-quarter.json",  # a new block of flats in the works south of Högsbo: the survey has its four houses as one (T61)
    "rya-west.json",  # beyond x -5008, as rya-refinery.json (T61)
    "stensjon-far.json",
    "lansmansgarden-far.json",  # north of the grid, z -3568; cut out of what beyond_edge.py finds in "lansmansgardenhill"
    "works-west.json",  # the works west of Biskopsgården's (T66)
    "rya-refinery.json",  # beyond the western edge of the grid, x -5008 (T61)
    "rya-north.json",  # the yard north of it (T66)
    "lokattsbacken.json",
    "guldringen-west.json",
    "hagen-far-west.json",
    "hagen-shops.json",
    "hagen-coast.json",
    "pavelund-west.json",
    "onnered-north.json",
    "onnered-south.json",
]
AREAS, HEDGES, PAVING, TREES = HERE / "far-houses-areas.json", HERE / "far-hedges", HERE / "far-paving", "far-trees.txt"
PAVING_UNIT = 0.2  # m, UNIT of far_drives.py
ROOM = 0.3  # m from a wall to the edge of the land, at least
CUT = 1.5  # m from the edge to the wall of a house that is cut there
LARGE = 250  # m2 that must be left of a house on the land, and a third of it


def lists():
    """The files of LISTS, and those that western_villas.py writes, one a place: a new place is a new file there, and no line here."""
    return [HERE / name for name in LISTS] + sorted((HERE / "far").glob("*-houses.json"))


def listed():
    """The houses of all lists, their courtyards among the rings as in far-houses.json."""
    return [{**{k: v for k, v in b.items() if k not in ("holes", "guess")}, "r": b["r"] if isinstance(b["r"][0], list) else [b["r"], *b.get("holes", [])]} for path in lists() for b in json.loads(path.read_text(encoding="utf-8"))]


def land(data):
    """west, south, east, north in m, y to the north: where the ground ends, from the head of outskirts.bin. The bytes after it are not needed."""
    with gzip.open(data / "outskirts.bin") as f:
        head = json.loads(f.readline())
    x0, z0, cell = head["x0"], head["z0"], head["cell"]
    return x0, -(z0 + (head["rows"] - 1) * cell), x0 + (head["cols"] - 1) * cell, -z0


def clipped(points, box):
    """A ring of (x, y) as far as it lies in the box [west, south, east, north]; empty if none of it does."""
    for axis, limit, sign in ((0, box[0], 1), (1, box[1], 1), (0, box[2], -1), (1, box[3], -1)):
        out = []
        for a, b in zip([*points[-1:], *points[:-1]], points):
            da, db = sign * (a[axis] - limit), sign * (b[axis] - limit)
            if da * db < 0:
                out.append(tuple(limit if i == axis else a[i] + (b[i] - a[i]) * da / (da - db) for i in (0, 1)))
            if db >= 0:
                out.append(b)
        points = out
    return points


def area(points):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip([*points[-1:], *points[:-1]], points))) / 2


def on_land(house, edge):
    """The house as it is, or what stands of it on the land, or None: see the head of this file."""
    grown = lambda m: [v * 10 + side * m * 10 for v, side in zip(edge, (1, 1, -1, -1))]  # dm
    west, south, east, north = grown(ROOM)
    outline = house["r"][0]
    if min(outline[::2]) >= west and max(outline[::2]) <= east and min(outline[1::2]) >= south and max(outline[1::2]) <= north:
        return house
    cut, whole = grown(CUT), list(zip(outline[::2], outline[1::2]))
    left = clipped(whole, cut)
    if area(left) < max(LARGE * 100, area(whole) / 3):
        return None
    rings = [clipped(list(zip(r[::2], r[1::2])), cut) for r in house["r"]]
    house = {**house, "r": [[round(v) for p in ring for v in p] for ring in rings if ring]}
    if "doors" in house:  # x, z, x, z ... in m
        doors = list(zip(house["doors"][::2], house["doors"][1::2]))
        house["doors"] = [v for x, z in doors if cut[0] <= x * 10 <= cut[2] and cut[1] <= -z * 10 <= cut[3] for v in (x, z)]
    return house


def rows(items, indent=""):
    """One a line. The parts are indented and the whole is not: else git takes a part for the old file under a new name, and merges into it what a branch had added there."""
    return ",\n".join(indent + json.dumps(v, separators=(",", ":"), ensure_ascii=False) for v in items)


def write_areas(houses):
    AREAS.write_text(f'{{"buildings":[\n{rows(houses, " ")}\n]}}\n', encoding="utf-8")


def write_hedges(place, unit, hedges):
    HEDGES.mkdir(exist_ok=True)
    (HEDGES / f"{place}.json").write_text(f'{{"unit":{unit},"hedges":[\n{rows(hedges, " ")}\n]}}\n', encoding="utf-8")


def write_trees(data, rows):
    """[x, z, height, sort], as the head of far_trees.py says."""
    (data / TREES).write_text("".join(f"{x} {z} {high} {sort}\n" for x, z, high, sort in rows), encoding="utf-8")


def varints(values):
    out = bytearray()
    for v in values:
        while v > 127:
            out.append(v & 127 | 128)
            v >>= 7
        out.append(v)
    return bytes(out)


def packed_trees(rows):
    x, z, high, sort = zip(*rows)
    steps = lambda values: [v << 1 if v >= 0 else -v * 2 - 1 for v in (b - a for a, b in zip((0, *values), values))]
    return gzip.compress(len(rows).to_bytes(4, "little") + varints(steps(x)) + varints(steps(z)) + varints(high) + varints(sort), 9, mtime=0)


def put(path, text):
    if not path.exists() or path.read_text(encoding="utf-8") != text:
        path.write_text(text, encoding="utf-8")
        print(f"{path.name}: {len(text) / 1e6:.2f} MB")


def pools(data):
    """The swimming pools of water.json with 0.6 m around, in m, y to the north: nothing is paved there. Needs shapely, unlike the rest."""
    import numpy as np
    import shapely
    rings = [w["r"] for w in json.loads((pathlib.Path(data) / "water.json").read_text())["water"] if w["c"] == "swimming_pool"]
    return shapely.union_all([shapely.Polygon(np.reshape(r[0], (-1, 2)) / 10) for r in rings]).buffer(0.6)


def main(data="public/data", trees=True):
    """trees=False: for far_trees.py, which is about to write them again."""
    data = pathlib.Path(data)
    houses = json.loads(AREAS.read_text(encoding="utf-8"))["buildings"] + listed()
    edge = land(data)
    houses = [b for b in (on_land(house, edge) for house in houses) if b]
    put(data / "far-houses.json", f'{{"buildings":[\n{rows(houses)}\n]}}\n')
    parts = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(HEDGES.glob("*.json"))]
    units = {p["unit"] for p in parts}
    if len(units) != 1:
        raise SystemExit(f"pipeline/far-hedges/: one unit for all, not {sorted(units)}")
    put(data / "far-hedges.json", f'{{"unit":{units.pop()},"hedges":[\n{rows(h for p in parts for h in p["hedges"])}\n]}}\n')
    pieces = sorted((r for p in PAVING.glob("*.json") for r in json.loads(p.read_text(encoding="utf-8"))), key=lambda r: (r[1][0], r[1][1], r[0]))
    put(data / "far-paving.json", f'{{"unit":{PAVING_UNIT},"paving":[\n{rows(pieces)}\n]}}\n')
    if trees:
        text = (data / TREES).read_text(encoding="utf-8")
        if "<<<<<<<" in text:
            raise SystemExit("far-trees.txt has a conflict: git checkout --theirs public/data/far-trees.txt, then run far_trees.py again")
        packed, out = packed_trees([[int(v) for v in line.split()] for line in text.splitlines()]), data / "far-trees.bin"
        if not out.exists() or out.read_bytes() != packed:
            out.write_bytes(packed)
            print(f"far-trees.bin: {len(packed) / 1e6:.2f} MB")
    return houses


if __name__ == "__main__":
    print(len(main(*sys.argv[1:])), "houses")
