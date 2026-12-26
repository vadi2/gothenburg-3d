"""Drives, forecourts and patios round the homes of a place beyond the height grid (pipeline/far/<place>.json), read off five of the city's aerial photos by garden_paving.py: src/yards/far/<place>-paving.js, which far-yards.js lays on the ground there (T56).

Usage: python3 -I pipeline/far_paving.py RAW_DIR DATA_DIR PLACE [PLACE ...]    (after far_houses.py; needs what garden_paving.py needs; the photos go to RAW_DIR/orto-<year>, some 25 MB for a square kilometre; a minute or two)
Source: Ortofoto 2017 to 2025 by Göteborgs Stad, CC0: nothing beyond the city's limits.
garden-paving.json is not for this: garden-paving.js lays it on the height grid, which ends there. Asphalt becomes YARDS, slabs PAVED; which of the two is a guess from the tone. Look at the result over the photo: worn lawn, rock and bare earth can be in it. A spot in pipeline/far/<place>.json, "bare": [[x, z], ...], takes a piece out; "asphalt": 100 makes asphalt of every piece larger than that many m2, where those are lanes and courts between rows.
"""
import json, math, pathlib, sys, tempfile

import shapely

HERE = pathlib.Path(__file__).resolve().parent
SLABS = "#8f897f"  # PAVED wants a colour before the rings
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import garden_paving


def main(raw, data, *places):
    raw, data = pathlib.Path(raw).resolve(), pathlib.Path(data).resolve()
    for place in places:
        asked = json.loads((HERE / "far" / f"{place}.json").read_text())
        area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in asked["boxes"]])
        garden_paving.outlines = lambda: {place: area}
        garden_paving.DISTRICTS, garden_paving.PART, garden_paving.BARE = [place], {}, asked.get("bare") or [(0, 0)]
        with tempfile.TemporaryDirectory() as folder:  # the same layers, but with the houses out there
            there = pathlib.Path(folder)
            for name in ("roads.json", "car-parks.json", "landuse.json", "rocks.json", "trees.json", "outskirts.bin"):
                (there / name).symlink_to(data / name)
            (there / "buildings.json").symlink_to(data / "far-houses.json")
            garden_paving.main(raw, there)
            paved = json.loads((there / "garden-paving.json").read_text())["paved"]
        paved = [[0 if shapely.Polygon(zip(row[1][::2], row[1][1::2])).area / 100 > asked.get("asphalt", math.inf) else row[0], *row[1:]] for row in paved]
        rings = lambda row: [*([SLABS] if row[0] else []), *([[x / 10, -y / 10] for x, y in zip(r[::2], r[1::2])] for r in row[1:])]
        lists = [f"export const {name} = [\n" + "".join(f"  {json.dumps(rings(row), separators=(',', ':')).replace('.0,', ',').replace('.0]', ']')},\n" for row in paved if row[0] == kind) + "];\n" for kind, name in enumerate(("YARDS", "PAVED"))]
        head = f"// Drives and patios of {place}, read off the city's aerial photos of 2017 to 2025 (CC0) by pipeline/far_paving.py, which writes this file: asphalt, then slabs. m, x east and z south.\n"
        (HERE.parent / "src/yards/far" / f"{place}-paving.js").write_text(head + "".join(lists))


if __name__ == "__main__":
    main(*sys.argv[1:])
