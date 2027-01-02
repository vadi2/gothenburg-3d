"""Puts public/data/far-houses.json, far-hedges.json, far-paving.json and far-trees.bin together. None is in git: two places that met in them stopped each other's pull requests.

Usage: python3 -I pipeline/far_layers.py [DATA_DIR]   (default: public/data; the standard library is enough. `npm run build` and `npm run dev` do it as well, through pack.py)

No house reaches over the rim of the map, whatever the lists say: main() cuts it off there, or leaves it out. Paving is cut off as it is drawn, cutInto() in src/features/far-yards.js.
Houses: pipeline/far-houses-areas.json, what far_houses.py reads in its AREAS; then the files of LISTS; then pipeline/far/<place>-houses.json, of western_villas.py.
Hedges: pipeline/far-hedges/<place>.json, of far_hedges.py; west.json has those from Hagen to Önnered.
Paving: pipeline/far-paving/<place>.json, of far_drives.py.
Trees: public/data/far-trees.txt, of far_trees.py: one a line, so that git merges those of two places by itself.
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
RIM = (-65920, -67520, 63680, 51520)  # dm east and north, in the order west, south, east, north. The ground of outskirts.bin ends there, and the map grows no further
BLOCK, MOST = 30000, 0.75  # dm2: a house larger than that ends at the rim, and so does a smaller one of which that share stands on the ground. The others are left out


def lists():
    """The files of LISTS, and those that western_villas.py writes, one a place: a new place is a new file there, and no line here."""
    return [HERE / name for name in LISTS] + sorted((HERE / "far").glob("*-houses.json"))


def listed():
    """The houses of all lists, their courtyards among the rings as in far-houses.json."""
    return [{**{k: v for k, v in b.items() if k not in ("holes", "guess")}, "r": b["r"] if isinstance(b["r"][0], list) else [b["r"], *b.get("holes", [])]} for path in lists() for b in json.loads(path.read_text(encoding="utf-8"))]


def area(ring):
    return abs(sum(ring[i - 2] * ring[i + 1] - ring[i] * ring[i - 1] for i in range(0, len(ring), 2))) / 2


def beyond(ring, rim):
    west, south, east, north = rim
    return min(ring[::2]) < west or max(ring[::2]) > east or min(ring[1::2]) < south or max(ring[1::2]) > north


def half(ring, axis, rim, side):
    """What lies of a ring on one side of a line across the map, in pieces. side 1: east or north of it."""
    points, chains = list(zip(ring[::2], ring[1::2])), []
    within = [side * (p[axis] - rim) >= 0 for p in points]
    if all(within):
        return [ring]
    start = within.index(False)
    for i in range(start - len(points), start):  # from a point beyond the line, once round: a chain of points for each time that the ring comes in
        p, q = points[i], points[i + 1]
        if within[i] != within[i + 1]:
            at = [round(a + (b - a) * (rim - p[axis]) / (q[axis] - p[axis])) for a, b in zip(p, q)]
            at[axis] = rim
            if within[i + 1]:
                chains.append([])
            chains[-1].append(tuple(at))
        if within[i + 1]:
            chains[-1].append(q)
    # Along the line the piece lies between the first and the second of the places where the ring crosses it, the third and the fourth ...
    ends = sorted((chain[k][1 - axis], n, k) for n, chain in enumerate(chains) for k in (0, -1))
    beside = {(n, k): ends[i ^ 1][1] for i, (_, n, k) in enumerate(ends)}
    pieces, left = [], set(range(len(chains)))
    while left:
        n, piece = min(left), []
        while n in left:
            left.remove(n)
            piece += chains[n]
            n = beside[n, -1]
        piece = [p for i, p in enumerate(piece) if p != piece[i - 1]]
        if len(piece) > 2:
            pieces.append([v for p in piece for v in p])
    return pieces


def cut(ring, rim):
    """What lies of a ring within the rim, in pieces."""
    west, south, east, north = rim
    pieces = [ring]
    for line in ((0, west, 1), (1, south, 1), (0, east, -1), (1, north, -1)):
        pieces = [part for piece in pieces for part in half(piece, *line)]
    return pieces


def on_the_ground(house):
    """The house as far as the ground goes, or None: none reaches over the rim of the map. A door beyond it goes as well.
    `whole`: the middle of the box round all of it, x and z in m, by which the districts know it (housesAt() in settle.js)."""
    ring, *courts = house["r"]
    if not beyond(ring, RIM):
        return house
    left, whole = max(cut(ring, RIM), key=area, default=[]), area(ring)
    if area(left) < (BLOCK / 2 if whole >= BLOCK else MOST * whole):
        return None
    if any(beyond(court, RIM) for court in courts):
        raise SystemExit(f"The courtyard of the house at {ring[0] / 10}, {-ring[1] / 10} reaches over the rim of the map: on_the_ground() in far_layers.py cannot cut that yet")
    middle = [(min(ring[::2]) + max(ring[::2])) / 20, -(min(ring[1::2]) + max(ring[1::2])) / 20]
    kept = {**house, "r": [left, *courts], "whole": middle}
    doors = kept.pop("doors", [])
    if doors := [v for x, z in zip(doors[::2], doors[1::2]) if not beyond([x * 10, -z * 10], RIM) for v in (x, z)]:
        kept["doors"] = doors  # with none left the game finds a place for one
    return kept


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
    houses = [b for b in map(on_the_ground, houses) if b]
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
