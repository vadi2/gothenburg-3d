"""The playgrounds of Bosgården and Bifrost in Mölndal, beyond the southern edge of the map (T62): public/data/landuse.json. Their car parks and the pavement before shops and garages are laid by asphalt_yards.py.

Usage: python3 -I pipeline/bosgarden_yards.py [DATA_DIR]    before asphalt_yards.py; running it twice changes nothing.
bosgarden-yards.json, bifrost-yards.json: outlines from OpenStreetMap (ODbL), but "asphalt" is off the city's photo of 2021 "pavement" a guess, and "paths" are lines with a width in front; x east, z south, in metres.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from bjorkekarr_yards import add

if __name__ == "__main__":
    places = [p for name in ("bosgarden-yards.json", "bifrost-yards.json") for p in json.loads(pathlib.Path(__file__).with_name(name).read_text())["playground"]]
    add(pathlib.Path(*sys.argv[1:2] or ["public/data"]) / "landuse.json", "landuse", [("playground", p) for p in places])
