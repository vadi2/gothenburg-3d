"""Gives villas the colour of their walls, as read by eye off the City of Gothenburg's aerial photos of 2015 to 2025 (CC0), T48.

Usage: python3 -I pipeline/wall_colours.py public/data      (after roof_colours.py, which writes roofs.json anew)

A house leans in an aerial photo, so that the wall on one side shows, and in each of the years it leans another way. wall_colours.json holds
what somebody saw on a wall in the sun: [middle of the house in m, east and north; one of WORDS]. It says no more than the word: the shades are
in src/buildings/colours.js. A house whose walls could not be told is not in the list. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack

WORDS = {"white", "cream", "yellow", "peach", "red", "brown", "grey", "dark", "blue", "green"}


def main(data):
    seen = {(x, y): word for x, y, word in json.loads(pathlib.Path(__file__).with_suffix(".json").read_text())}
    if not WORDS.issuperset(seen.values()):
        sys.exit(f"unknown colours: {set(seen.values()) - WORDS}")
    path = data / "roofs.json"
    layer = json.loads(path.read_text())
    found = 0
    for roof in layer["roofs"]:
        word = seen.get(tuple(roof["p"]))
        roof.pop("w", None)
        if word:
            roof["w"] = word
            found += 1
    pack.write_layer(path, layer)
    print(f"{found} of {len(seen)} walls given to their house")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
