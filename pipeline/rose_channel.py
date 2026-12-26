"""Takes the footpath out of the map that runs along the water channel in the rose garden of Trädgårdsföreningen: on the city's aerial photos of 2021 and 2025
there is only the water (src/features/landmarks-city/rose-channel.js), and people walked in it.

Usage: python3 -I pipeline/rose_channel.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

CHANNEL = [5646, -848, 5947, -642]  # dm


def main(data):
    path = data / "roads.json"
    layer = json.loads(path.read_text())
    segments = layer["segments"]
    at = next((i for i, s in enumerate(segments) if s["p"] == CHANNEL), None)
    if at is not None:
        last = segments.pop()  # much is drawn by lot, from a street's place in the list: so the others keep theirs
        if at < len(segments):
            segments[at] = last
        pack.write_layer(path, layer)
    print("the path was out already" if at is None else "one path taken out")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
