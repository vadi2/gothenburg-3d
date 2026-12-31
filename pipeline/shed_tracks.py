"""Tracks that run into the sheds of the railway yards at Marieholm, Gamlestaden and Olskroken lie on the ground (T10).

Usage: python3 -I pipeline/shed_tracks.py [DATA_DIR]   (default: public/data)
In the map a track inside a house is a tunnel, so the game dug trenches with concrete walls before the doors. The city's aerial photos of 2021 and 2025 show a flat yard.
Running it again changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

TRACKS = {  # their first points, dm
    (31208, 20191), (31723, 20351),                                  # beside the round engine shed
    (32869, 20739), (32850, 20809), (35152, 20730), (35174, 20656),  # the large halls
    (36692, 21355), (36671, 21429),                                  # the brick shed
    (12683, 6692), (12737, 6581), (12660, 6739), (12716, 6626), (12981, 6156),  # Olskroken, below Skansen Lejonet: the long hall and the narrow one
}


def main(data):
    path = data / "roads.json"
    roads = json.loads(path.read_text(encoding="utf-8"))
    found = [s for s in roads["segments"] if s["t"] == "rail" and tuple(s["p"][:2]) in TRACKS]
    if lost := TRACKS - {tuple(s["p"][:2]) for s in found}:
        raise SystemExit(f"No track begins at {lost}")
    sunk = [s for s in found if s.pop("tu", 0) + abs(s.pop("lv", 0))]
    if sunk:
        pack.write_layer(path, roads)
    print(f"Tracks into the sheds: {len(sunk)} raised to the ground")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
