"""The houses of Backa that reach beyond the northern edge of the city's height grid, z -3568 (T72). In buildings.json they would get their ground from the edge of the grid, up to 24 m too high or too low.

Usage: python3 -I pipeline/backa_far.py [DATA_DIR]   (default: public/data; twice changes nothing)

After beyond_edge.py ... selma, split_blocks.py and krokslatt_sheds.py ... backa-sheds.json: takes them out of buildings.json and roofs.json and lists them in pipeline/backa-far.json, one of the LISTS of
far_houses.py. Then: python3 -I pipeline/far_houses.py data-raw public/data lists
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

WEST, SOUTH, EAST, NORTH = 0, 34500, 10030, 39500  # dm: the strip "selma" of beyond_edge.py
GRID = 35600  # dm north: the last row of heights is 80 dm farther out
KEEP = ("h", "e", "g", "c", "f", "rs", "ro")


def middle(b):
    xs, ys = b["r"][0][::2], b["r"][0][1::2]
    return (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2


def is_far(b):
    x, y = middle(b)
    return bool(b.get("new")) and WEST <= x <= EAST and SOUTH <= y <= NORTH and max(b["r"][0][1::2]) > GRID


def main(data):
    houses, roofs = (json.loads((data / f"{name}.json").read_text()) for name in ("buildings", "roofs"))
    far = [b for b in houses["buildings"] if is_far(b)]
    if not far:
        sys.exit("none there: moved already")
    lines = []
    for b in far:
        n, ring = len(b["r"][0]) // 2, b["r"][0]
        x, y = sum(ring[::2]) / n / 10, sum(ring[1::2]) / n / 10
        own = [r for r in roofs["roofs"] if r.get("new") and abs(r["p"][0] - x) < 1.5 and abs(r["p"][1] - y) < 1.5]
        row = min(own, key=lambda r: abs(r["p"][0] - x) + abs(r["p"][1] - y), default=None)
        if row:
            roofs["roofs"].remove(row)
        out = {"r": ring} | {k: b[k] for k in KEEP if k in b} | ({"holes": b["r"][1:]} if len(b["r"]) > 1 else {}) | ({"k": row["k"]} if row else {})
        lines.append(json.dumps(out, separators=(",", ":")))
    houses["buildings"] = [b for b in houses["buildings"] if not is_far(b)]
    pathlib.Path(__file__).with_name("backa-far.json").write_text("[\n" + ",\n".join(lines) + "\n]\n")
    for name, layer in (("buildings", houses), ("roofs", roofs)):
        pack.write_layer(data / f"{name}.json", layer)
    print(f"{len(far)} houses moved, {sum('\"k\"' in line for line in lines)} with the colour of their roof")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
