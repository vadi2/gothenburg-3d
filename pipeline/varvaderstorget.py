"""Paves Vårväderstorget in Biskopsgården, between its two rows of shops, where the ground shows as bare earth (T16, T66).

Usage: python3 -I pipeline/varvaderstorget.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Read off the city's aerial photo of 2025: reddish slabs with a pale grid from wall to wall. The asphalt round the shops is in
asphalt_yards.py. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# Metres east and south; the long sides lie about 1.5 m inside the houses, as pipeline/blocks/varvaderstorget.py has them.
CORNERS = [(-4432, -652), (-4419, -650), (-4415.5, -641.5), (-4428.2, -601.5), (-4424, -600), (-4436.9, -559.5), (-4433, -558), (-4446, -516.5), (-4434.5, -512.5), (-4435.1, -508.2),
           (-4447, -510.5), (-4474, -518.5), (-4491.2, -524.5), (-4490, -528.5), (-4474.5, -524), (-4462.3, -564), (-4459.4, -563), (-4446.9, -605.2), (-4444, -604.5), (-4431.2, -648)]
OLD = [(-4432, -652), (-4419, -650), (-4424, -642), (-4434, -603), (-4444, -558), (-4442, -544), (-4451, -512), (-4447, -510), (-4474, -518), (-4472, -524), (-4458, -567), (-4444, -608)]  # to 2026: taken out


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    rings, old = ([dm([(x, -z) for x, z in corners])] for corners in (CORNERS, OLD))
    if any(a["r"] == rings for a in layer["landuse"]):
        return
    square = next((a for a in layer["landuse"] if a["r"] == old), None)
    if square:
        square["r"] = rings
    else:
        layer["landuse"].append({"r": rings, "c": "plaza", "new": 1})  # see pack.py
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
