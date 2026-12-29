"""The ground round two works of art in the centre (docs/reference/centre-artworks.md):
- the point where Stora Nygatan meets the moat: granite setts between the bend of the street and the quays, where the map has nothing and the game showed asphalt.
  Outline: the city's aerial photos of 2021 and 2025;
- the slab path past the statue of Charles Felix Lindberg: 3.2 m wide, and 1.25 m further north-west than the map has it, in the gap between the hedges (survey, aerial photos).

Usage: python3 -I pipeline/centre_artworks.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

# dm, y north
POINT = [4498, -505, 4502, -580, 4513, -645, 4528, -700, 4543, -765, 4708, -653, 4672, -620, 4630, -580, 4550, -512]
PATH, MOVED, WIDE = [3434, -5536, 3683, -5357, 3925, -5176], [3427, -5526, 3676, -5347, 3925, -5176], 32


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    if all(item["r"][0] != POINT for item in layer["landuse"]):
        layer["landuse"].append({"r": [POINT], "c": "pedestrian"})
        pack.write_layer(path, layer)

    path = data / "roads.json"
    layer = json.loads(path.read_text())
    for s in layer["segments"]:
        if s["p"] == PATH:
            s.update(p=MOVED, w=WIDE)
            pack.write_layer(path, layer)
            break


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
