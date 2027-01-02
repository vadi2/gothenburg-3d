"""The basin on Doktor Fries torg: on the map a pond of 9 by 9.5 m, a little beside the real one -> public/data/water.json.
Under it the square goes on: its hole there, round which grass grew, is closed -> public/data/landuse.json.

Usage: python3 -I pipeline/doktor_fries_basin.py [DATA_DIR]   (default: public/data)
The outline is measured in the city's aerial photo of 2025 (docs/reference/chalmers-and-guldheden.md), the same as BASIN in
src/yards/doktor-fries-torg.js. The name is a mark for that file; no visitor sees it. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

CORNER, U, V = (321.4, 2554.5), (-0.702, 0.712), (0.712, 0.702)
BASIN = (7, 6.1, 16.6, 17.2)
NAME, MIDDLE = "Doktor Fries torg", (3217, -25714)  # dm, of the pond on the map


def main(data):
    u0, v0, u1, v1 = BASIN
    ring = []
    for u, v in ((u0, v0), (u0, v1), (u1, v1), (u1, v0)):
        x, z = (c + a * u + b * v for c, a, b in zip(CORNER, U, V))
        ring += [round(x * 10), round(-z * 10)]
    on_map = lambda r: len(r) == 8 and all(abs(sum(r[k::2]) / 4 - MIDDLE[k]) < 5 for k in (0, 1))
    water = json.loads((data / "water.json").read_text())
    old = [w for w in water["water"] if w.get("n") == NAME or w["c"] == "pond" and w.get("r") and on_map(w["r"][0])]
    assert len(old) == 1, f"{len(old)} basins found"
    old[0].update(r=[ring], c="reflecting_pool", n=NAME)
    pack.write_layer(data / "water.json", water)
    land = json.loads((data / "landuse.json").read_text())
    for a in land["landuse"]:
        if a["c"] == "plaza":
            a["r"] = a["r"][:1] + [r for r in a["r"][1:] if not on_map(r)]
    pack.write_layer(data / "landuse.json", land)
    print("basin:", ring)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
