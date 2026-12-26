"""Drives, forecourts and patios round the homes of a place beyond the height grid (pipeline/far/<place>.json), read off five of the city's aerial photos by garden_paving.py: src/yards/far/<place>-paving.js, which far-yards.js lays on the ground there (T56).

Usage: python3 -I pipeline/far_paving.py RAW_DIR DATA_DIR PLACE [PLACE ...]    (after far_houses.py; needs what garden_paving.py needs; the photos go to RAW_DIR/orto-<year>, some 25 MB for a square kilometre; a minute or two)
Source: Ortofoto 2017 to 2025 by Göteborgs Stad, CC0: nothing beyond the city's limits.
garden-paving.json is not for this: garden-paving.js lays it on the height grid, which ends there. Asphalt becomes YARDS, slabs PAVED; which of the two is a guess from the tone. Look at the result over the photo: worn lawn, rock and bare earth can be in it. A spot in pipeline/far/<place>.json, "bare": [[x, z], ...], takes a piece out.
Two more keys there, both optional: "drives": [[x0, z0, x1, z1], ...], where to look, if not in all "boxes" (works have yards traced by hand); "asphalt": [[x, z], ...], a spot in a piece that is asphalt, though its tone says slabs.
"""
import json, pathlib, sys, tempfile

import shapely

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import garden_paving

SLABS = "#a19b92"  # of concrete


def main(raw, data, *places):
    raw, data = pathlib.Path(raw).resolve(), pathlib.Path(data).resolve()
    for place in places:
        asked = json.loads((HERE / "far" / f"{place}.json").read_text())
        area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in asked.get("drives", asked["boxes"])])
        garden_paving.outlines = lambda: {place: area}
        garden_paving.DISTRICTS, garden_paving.PART, garden_paving.BARE = [place], {}, asked.get("bare") or [(0, 0)]
        with tempfile.TemporaryDirectory() as folder:  # the same layers, but with the houses out there
            there = pathlib.Path(folder)
            for name in ("roads.json", "car-parks.json", "landuse.json", "rocks.json", "trees.json", "outskirts.bin"):
                (there / name).symlink_to(data / name)
            (there / "buildings.json").symlink_to(data / "far-houses.json")
            garden_paving.main(raw, there)
            paved = json.loads((there / "garden-paving.json").read_text())["paved"]
        rings = lambda row: [[[x / 10, -y / 10] for x, y in zip(r[::2], r[1::2])] for r in row[1:]]
        roads = [shapely.Point(x, z) for x, z in asked.get("asphalt", [])]
        text = lambda rings: json.dumps(rings, separators=(",", ":")).replace(".0,", ",").replace(".0]", "]")
        found = {"YARDS": [], "PAVED": [], "COURTS": []}
        for kind, rings in ((row[0], [[[x / 10, -y / 10] for x, y in zip(r[::2], r[1::2])] for r in row[1:]]) for row in paved):
            slabs = kind == 1 and not any(shapely.Polygon(rings[0]).contains(p) for p in roads)
            found["YARDS" if not slabs else "PAVED" if len(rings) == 1 else "COURTS"].append(text([SLABS, *rings] if slabs else rings))  # PAVED knows no holes
        lists = [f"export const {name} = [\n" + "".join(f"  {row},\n" for row in rows) + "];\n" for name, rows in found.items() if rows]
        head = f"// Drives and patios of {place}, read off the city's aerial photos of 2017 to 2025 (CC0) by pipeline/far_paving.py, which writes this file: asphalt, then slabs. m, x east and z south.\n"
        (HERE.parent / "src/yards/far" / f"{place}-paving.js").write_text(head + "".join(lists))


if __name__ == "__main__":
    main(*sys.argv[1:])
