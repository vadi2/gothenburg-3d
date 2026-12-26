"""Paves Vårväderstorget in Biskopsgården, between its two rows of shops, where the ground shows as bare earth (T16).

Usage: python3 -I pipeline/varvaderstorget.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Read off the city's aerial photo of 2025: reddish slabs with a pale grid from wall to wall. The asphalt round the shops is in
asphalt_yards.py. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# Metres east and south; the long sides lie about 2 m inside the houses.
CORNERS = [(-4432, -652), (-4419, -650), (-4424, -642), (-4434, -603), (-4444, -558), (-4442, -544), (-4451, -512), (-4447, -510), (-4474, -518), (-4472, -524), (-4458, -567), (-4444, -608)]


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    rings = [dm([(x, -z) for x, z in CORNERS])]
    if not any(a["r"] == rings for a in layer["landuse"]):
        layer["landuse"].append({"r": rings, "c": "plaza", "new": 1})  # see pack.py
        pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
