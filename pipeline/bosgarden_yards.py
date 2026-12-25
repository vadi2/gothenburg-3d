"""The playgrounds of Bosgården in Mölndal, beyond the southern edge of the map (T62): public/data/landuse.json. Its car parks and the pavement before shops and garages are laid by asphalt_yards.py.

Usage: python3 -I pipeline/bosgarden_yards.py [DATA_DIR]    before asphalt_yards.py; running it twice changes nothing.
bosgarden-yards.json: outlines from OpenStreetMap (ODbL), but "pavement" is a guess; x east, z south, in metres.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from bjorkekarr_yards import add

if __name__ == "__main__":
    places = json.loads(pathlib.Path(__file__).with_name("bosgarden-yards.json").read_text())["playground"]
    add(pathlib.Path(*sys.argv[1:2] or ["public/data"]) / "landuse.json", "landuse", [("playground", p) for p in places])
