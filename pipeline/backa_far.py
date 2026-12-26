"""The houses of Backa that reach beyond the northern edge of the city's height grid, z -3568 (T72). In buildings.json they would get their ground from the edge of the grid, up to 24 m too high or too low.

Usage: python3 -I pipeline/backa_far.py [DATA_DIR]   (default: public/data; what the list has already stays in it)

After beyond_edge.py ... selma, split_blocks.py and krokslatt_sheds.py ... backa-sheds.json: takes them out of buildings.json and roofs.json and lists them in pipeline/backa-far.json, one of the LISTS of
far_houses.py. Then: python3 -I pipeline/far_houses.py data-raw public/data lists
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from roof_colours import middle_m

WEST, SOUTH, EAST, NORTH = 0, 34500, 10030, 39500  # dm: the strip "selma" of beyond_edge.py
GRID = 35600  # dm north: the last row of heights is 80 dm farther out
# The school on Skolörtsgatan, one outline for three roofs, cut where the photo of 2025 shows their edges: the old one under orange tiles, the sheet over the way between, and the new wing whose roof is planted.
# By the first corner of the outline: ring, height as measure_heights.py finds it, colour of the roof and its form
CUT = {(7294, 37865): [
    ([7294, 37865, 7217, 37901, 7129, 37738, 7198, 37700, 7213, 37721, 7348, 37650, 7337, 37626, 7409, 37584, 7490, 37759, 7424, 37794, 7401, 37753, 7271, 37826], 70, "#d08058", "gabled"),
    ([7337, 37626, 7288, 37521, 7403, 37465, 7396, 37420, 7470, 37478, 7432, 37591, 7430, 37573, 7409, 37584], 74, "#c8d0d8", "flat"),
    ([7396, 37420, 7392, 37396, 7780, 37302, 7805, 37419, 7826, 37415, 7845, 37504, 7434, 37590, 7470, 37478], 78, "#706050", "gabled")]}
KEEP = ("h", "e", "g", "c", "f", "rs", "ro")


def is_far(b):
    x, y = pack.middle(b)
    return bool(b.get("new")) and WEST <= x <= EAST and SOUTH <= y <= NORTH and max(b["r"][0][1::2]) > GRID


def main(data):
    houses, roofs = (json.loads((data / f"{name}.json").read_text()) for name in ("buildings", "roofs"))
    far = [b for b in houses["buildings"] if is_far(b)]
    if not far:
        sys.exit("none there: moved already")
    colours, moved = {tuple(r["p"]): r for r in roofs["roofs"]}, []
    for b in far:
        ring, *holes = b["r"]
        row = colours.get(middle_m(b))
        if row:
            roofs["roofs"].remove(row)
        out = {"r": ring, **{k: b[k] for k in KEEP if k in b}, **({"holes": holes} if holes else {}), **({"k": row["k"]} if row else {})}
        pieces = [out]
        if parts := CUT.get(tuple(ring[:2])):
            whole = {k: v for k, v in out.items() if k != "ro"}
            pieces = [{**whole, "r": r, "h": h, "k": k, "rs": rs} for r, h, k, rs in parts]
        moved += pieces
    houses["buildings"] = [b for b in houses["buildings"] if not is_far(b)]
    path = pathlib.Path(__file__).with_name("backa-far.json")
    listed = {tuple(b["r"]): b for b in json.loads(path.read_text())}
    for b in moved:  # one that is there already keeps the colour of its roof: its row left roofs.json the first time
        listed[tuple(b["r"])] = listed.get(tuple(b["r"]), {}) | b
    path.write_text("[\n" + ",\n".join(json.dumps(b, separators=(",", ":")) for b in listed.values()) + "\n]\n")
    for name, layer in (("buildings", houses), ("roofs", roofs)):
        pack.write_layer(data / f"{name}.json", layer)
    print(f"{len(far)} houses moved, {len(listed)} in the list, {sum('k' in b for b in listed.values())} with the colour of their roof")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
