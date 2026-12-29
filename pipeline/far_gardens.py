"""Hedges between the gardens of the real villas beyond the southern edge of the height grid, which outskirts.bin has only up to 450 m from the play area. Writes src/yards/far-hedges.js, for src/features/outskirts.js.

Usage: python3 -I pipeline/far_gardens.py [DATA_DIR]   (default: public/data; needs what build_outskirts.py needs, but no download)
No map has them: they are made up as in gardens() there, one plot to the nearest house, a hedge where two plots or a plot and a street meet, one in three left out.
Run it again after a change of the houses in AREAS or of outskirts.bin.
"""
import gzip, json, pathlib, sys
import numpy as np
import pandas as pd
import shapely

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
from build_outskirts import KINDS, STREETS, gardens

# The houses, x0, z0, x1, z1 in m (north of z 5169 the ground is the city's), and what is kept of it: east of x 4000 mapped_places.py makes the hedges, but the houses there count, or every lot would be drawn anew
AREAS = {"South of Stensjön": (("stensjon-far.json", "mapped/homes/stensjon-hill.json"), (3375, 5169, 4405, 5425), (3375, 5169, 3998, 5425))}
WALK = shapely.box(3975, -5316, 3998, -5268)  # a walk of Stensjöhöjd comes through here: no hedges
GREEN = {"wood", "water", "rock", "yard", "paved"}  # no gardens there


def outskirts(path):
    """The streets of outskirts.bin as (kind, bridge, line), y north, and its ground map as a function of an area: what of GREEN lies in it."""
    raw = gzip.decompress(path.read_bytes())
    at = raw.index(b"\n") + 1
    head = json.loads(raw[:at])
    at += head["cols"] * head["rows"] * 2
    ground = np.frombuffer(raw, np.uint8, head["width"] * head["height"], at).reshape(head["height"], head["width"]) & 7
    at += ground.size + head["houses"] * 9
    n, m = head["streets"], head["points"]
    kind, count = (np.frombuffer(raw, np.uint8, n, at + i * n) for i in (0, 1))
    at += 2 * n

    def column(i):
        low, high = (np.frombuffer(raw, np.uint8, m, at + (2 * i + j) * m).astype(int) for j in (0, 1))
        d = low | high << 8
        return np.cumsum(d >> 1 ^ -(d & 1)) & 65535

    points = np.column_stack([head["x0"] + column(0) * head["unit"], -head["z0"] - column(1) * head["unit"]])
    lines = [(k & 15, bool(k & 16), shapely.LineString(p)) for k, p in zip(kind, np.split(points, np.cumsum(count)[:-1])) if len(p) > 1]

    def green(x0, z0, x1, z1):
        p = head["pixel"]
        c0, r0, c1, r1 = (int((v - o) // p) for v, o in ((x0, head["x0"]), (z0, head["z0"]), (x1, head["x0"]), (z1, head["z0"])))
        return shapely.union_all([shapely.box(head["x0"] + c * p, -head["z0"] - (r + 1) * p, head["x0"] + (c + 1) * p, -head["z0"] - r * p)
                                  for r in range(r0, min(r1 + 1, ground.shape[0])) for c in range(c0, min(c1 + 1, ground.shape[1])) if KINDS[ground[r, c]] in GREEN])

    return lines, green


def longer(line, by=2.0):
    """A street with m more at either end, so that no hedge closes it."""
    p = np.array(line.coords)
    a, b = p[0] - p[1], p[-1] - p[-2]
    return shapely.LineString([p[0] + a / np.hypot(*a) * by, *p[1:-1], p[-1] + b / np.hypot(*b) * by])


def main(data):
    lines, green = outskirts(data / "outskirts.bin")
    rows = []
    for name, (files, (x0, z0, x1, z1), (left, top, right, bottom)) in AREAS.items():
        listed = [b for file in files for b in json.loads((HERE / file).read_text())]
        table = pd.DataFrame({"geometry": [shapely.Polygon(np.array(b["r"]).reshape(-1, 2) / 10) for b in listed], "class": [b["c"] for b in listed]})
        area = shapely.box(x0, -z1, x1, -z0)
        ways = [(k, bridge, longer(line)) for k, bridge, line in lines if k < list(STREETS).index("hedge") and line.intersects(area)]
        hedges, _, _ = gardens(table, pd.DataFrame({"geometry": [area], "class": ["residential"]}), green(x0, z0, x1, z1), ways, area)
        kept = shapely.box(left, -bottom, right, -top).difference(WALK)
        hedges = [p for h in hedges for p in shapely.get_parts(h.intersection(kept)) if p.length > 3]
        rows.append(f"  // {name}\n" + "\n".join("  " + json.dumps([[round(x, 1), round(-y, 1)] for x, y in h.coords], separators=(",", ":")).replace(".0", "") + "," for h in hedges))
        print(f"{name}: {len(hedges)} hedges, {sum(h.length for h in hedges):.0f} m, round {sum(b['c'] == 'detached' for b in listed)} villas")
    (HERE.parent / "src/yards/far-hedges.js").write_text(
        "// Hedges between the gardens beyond the edge of the map, made up: written by pipeline/far_gardens.py, not by hand. x east, z south, in metres.\nexport const FAR_HEDGES = [\n" + "\n".join(rows) + "\n];\n", encoding="utf-8")


if __name__ == "__main__":
    main(pathlib.Path((sys.argv[1:] + ["public/data"])[0]))
