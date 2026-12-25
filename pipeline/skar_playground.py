"""The playground at 2588,1433 in Skår: the map's outline takes in the lawn east of it. This one follows the asphalt in the city's aerial photo of 2025.

Usage: python3 -I pipeline/skar_playground.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Running it twice changes nothing. What stands there: src/yards/skar-north-play.js.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

RING = dm([(2583, -1414.5), (2589.5, -1414), (2592, -1418), (2594.6, -1424.2), (2595.3, -1432.2), (2597, -1446), (2597.8, -1455.6), (2588, -1453.1), (2580.8, -1451.4), (2580.6, -1430)])

path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data") / "landuse.json"
layer = json.loads(path.read_text())
near = [a for a in layer["landuse"] if a["c"] == "playground" and abs(a["r"][0][0] / 10 - 2586) < 8 and abs(-a["r"][0][1] / 10 - 1440) < 30]
assert len(near) == 1, f"{len(near)} playgrounds there"
if near[0]["r"] != [RING]:
    near[0]["r"] = [RING]
    pack.write_layer(path, layer)
    print("outline replaced")
else:
    print("nothing to do")
