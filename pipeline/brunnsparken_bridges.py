"""The bridges over Stora Hamnkanalen at Brunnsparken (T17) as wide as they are: the map has a line for each, and of Fontänbron only the lanes in its middle.

Usage: python3 -I pipeline/brunnsparken_bridges.py [DATA_DIR]   (default: public/data)
Run it after build_city.py; running it again changes nothing. Edges read off the city's aerial photo of 2025 (Ortofoto, CC0) to about half a metre: docs/reference/water-and-quays.md.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack

WIDE = {  # by the first point of its line, dm east and north: name and width in dm
    (1766, -166): ("Fredsbron", 90),
    (1286, -307): ("Brunnsparksbron", 50),
    (2376, 17): ("Palacehusets personalbro", 32),
}
OUTER = [([536, -373, 569, -523], 64), ([859, -265, 899, -422], 80)]  # Fontänbron's paving west and east of what the map has: the middle, and the width

QUAYS = {(900, -431): [915, -455], (2339, 142): [2325, 160]}  # points of the footways along the quays, that went through a pillar of Fontänbron and one of Palacehuset's bridge


def main(data):
    roads = json.loads((data / "roads.json").read_text(encoding="utf-8"))
    segments, before = roads["segments"], json.dumps(roads["segments"])
    for s in segments:
        if s.get("br") and tuple(s["p"][:2]) in WIDE:
            s["n"], s["w"] = WIDE[tuple(s["p"][:2])]
    for s in segments:
        for i in range(0, len(s["p"]), 2):
            if not s.get("br") and tuple(s["p"][i:i + 2]) in QUAYS:
                s["p"][i:i + 2] = QUAYS[tuple(s["p"][i:i + 2])]
    for p, w in OUTER:
        if not any(s["p"] == p for s in segments):
            segments.append({"t": "road", "c": "footway", "p": p, "br": 1, "lv": 1, "n": "Fontänbron", "s": 2, "w": w})
    if json.dumps(segments) != before:
        pack.write_layer(data / "roads.json", roads)
    print(f"{len(segments)} streets")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
