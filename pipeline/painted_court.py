"""The painted ball court at (2640, 2560), which no map has: its ground becomes a pitch in landuse.json, so that no tree or grass stands on it, and the parking bays that the map still has there go from bays.json (T46).

Usage: python3 -I pipeline/painted_court.py [DATA_DIR]    (default: public/data; after bays.py; running it again changes nothing)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The colours are in src/features/pitches.js, BESIDE.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import json

import shapely

import pack

OUTLINE = [(2636.9, -2545.3), (2644.9, -2546.0), (2647.1, -2547.1), (2649.8, -2556.0), (2648.7, -2569.8), (2646.6, -2582.4), (2642.5, -2581.8), (2630.7, -2576.7), (2632.2, -2564.4)]  # m east and north


def main(out="public/data"):
    path = pathlib.Path(out) / "landuse.json"
    data = json.loads(path.read_text())
    ring = [round(v * 10) for p in OUTLINE for v in p]
    if not any(l["r"][0] == ring for l in data["landuse"]):
        data["landuse"].append({"r": [ring], "c": "pitch"})
        pack.write_layer(path, data)
    path, court = pathlib.Path(out) / "bays.json", shapely.Polygon(OUTLINE)
    data = json.loads(path.read_text())
    rows = [b for b in data["rows"] if not court.buffer(-1).intersects(shapely.LineString([(b[0] / 10, b[1] / 10), (b[2] / 10, b[3] / 10)]))]
    if len(rows) < len(data["rows"]):
        text = ",\n".join(json.dumps(b, separators=(",", ":")) for b in rows)
        path.write_text(f'{{"rows":[\n{text}\n]}}\n')


if __name__ == "__main__":
    main(*sys.argv[1:])
