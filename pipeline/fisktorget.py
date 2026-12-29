"""The setts of the quay at Fisktorget, from the edge of the square beside Feskekörka to the canal and the drive in the east, where the map has nothing.

Usage: python3 -I pipeline/fisktorget.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Read off the city's aerial photos of 2021 and 2025. The bronzes that stand there are src/features/landmarks-city/fisktorget.js.
Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

# x, z in metres: along the southern and eastern edge of the square, then back along the drive and the quay's edge stone
QUAY = [(-517.6, 702.8), (-496.6, 707.7), (-493.1, 693.0), (-490.2, 693.8), (-493.6, 709.4), (-498.6, 712.3), (-502.0, 712.5), (-518.0, 709.5)]


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    ring = [v for x, z in QUAY for v in (round(x * 10), round(-z * 10))]
    item = {"c": "pedestrian", "r": [ring]}
    kept = [o for o in layer["landuse"] if o["c"] != "pedestrian" or o["r"][0][:2] != ring[:2]]
    layer["landuse"] = kept + [item]
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
