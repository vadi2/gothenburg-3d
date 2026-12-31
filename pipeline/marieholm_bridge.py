"""Rotfruktsgatan and the cycle path beside it lie on their bridge at Marieholm as in the city's aerial photo of 2025: the street in the middle between the two arches, the path straight beside them (T10).

Usage: python3 -I pipeline/marieholm_bridge.py [DATA_DIR]   (default: public/data)
Running it again changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

POINTS = {  # from, to, dm: where the bridge begins and ends
    (20497, 20980): (20490, 20976), (20867, 20358): (20858, 20357),  # the street
    (20441, 20947): (20430, 20941),                                  # the path
}
APPROACH = [20304, 21092, 20327, 21073]  # how the path from the roundabout to the bridge begins; it is 4 m wide between its railings, not 6
WIDE = 40


def main(data):
    path = data / "roads.json"
    roads = json.loads(path.read_text(encoding="utf-8"))
    moved = 0
    for s in roads["segments"]:
        p = s["p"]
        for i in range(0, len(p), 2):
            if to := POINTS.get((p[i], p[i + 1])):
                p[i:i + 2] = to
                moved += 1
        if p[:4] == APPROACH and s.get("w") != WIDE:
            s["w"] = WIDE
            moved += 1
    if moved:
        pack.write_layer(path, roads)
    print(f"Bridge at Marieholm: {moved} changes")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
