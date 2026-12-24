"""The yard of Kronhuset, the old arsenal, after a photo taken in it: people walk there, under lanterns, with benches along the wall.

Usage: python3 -I pipeline/arsenal_yard.py [DATA_DIR]   (default: public/data)
Run after build_city.py. The map has the way through the yard as a street for cars at walking speed, so that it got asphalt and parked
vans, and it has no lamps or benches there. In the photo the yard is paved from wall to wall. Where the lamps and benches stand is read
off that photo by eye; the easternmost lamp and bench lie outside it and are guesses. Running it twice changes nothing.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

MIDDLE, TURN, HALF = (-187.6, 73.1), math.radians(16.6), 7.55  # Kronhuset as in src/features/landmarks/kronhuset.js, x east, y north
LAMPS = [(x, 4.3) for x in (-19, -9.5, 5.5, 18)]  # m along the house from its door, m out from its front
BENCHES = [(x, 0.75) for x in (-17.1, -12.8, -8.5, 4.3, 12.8)]  # under the windows, between the buttresses


def place(along, out):
    out += HALF
    return MIDDLE[0] + along * math.cos(TURN) + out * math.sin(TURN), MIDDLE[1] + along * math.sin(TURN) - out * math.cos(TURN)


def main(data):
    def change(name, edit):
        path = data / f"{name}.json"
        layer = json.loads(path.read_text())
        edit(layer)
        path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
        pack.write_bin(path, layer)

    def street(layer):
        for s in layer["segments"]:
            if s.get("n") == "Kronhusgården":
                s["c"] = "pedestrian"

    def things(layer):
        for kind, spots in (("street_lamp", LAMPS), ("bench", BENCHES)):
            flat, new = layer["points"][kind], dm([place(*p) for p in spots])
            there = set(zip(flat[::2], flat[1::2]))
            flat += [v for p in zip(new[::2], new[1::2]) if p not in there for v in p]

    change("roads", street)
    change("furniture", things)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
