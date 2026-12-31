"""Leads a way through the yard of Kvillepiren round the houses instead of through them (T08), lays the new paths at Högsbo kyrka (T24),
takes the drives on top of two parking decks in Majorna off the ground (T39) and a loop out of a crane firm's yard (T36).

Usage: python3 -I pipeline/yard_ways.py [DATA_DIR]   (default: public/data)
The map draws it as one straight line, through a shed and two houses; people walk round them. Middle of the gaps
between the outlines in buildings.json, in the metres of build_city.py.
At the church the map has one path along the wall under the terrace. On the city's aerial photo of 2025 (none of it is there in 2023) that path is
pale and narrow, a second one lies beside it round a long bed, and a bow at their south end climbs to the terrace. Lines and widths are the photo's.
build_city.py calls fix() after path_surfaces.py, which would take the surfaces away; running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out

ALONG_WALL = [-21445, -39647, -21438, -39713, -21444, -39760, -21442, -39943, -21437, -40156, -21481, -40161]  # the path at the church that the map has too
# The way as the map has it, in decimetres, and as it is walked.
WAYS = {
    (-7889, 7877, -7917, 8479, -7922, 9080):
        [-7889, 7877, -7895, 8100, -7930, 8215, -7955, 8270, -7935, 8345, -7915, 8400, -7892, 8470, -7850, 8545, -7826, 8620, -7826, 8790, -7872, 8915, -7824, 9080],
    (-21445, -39647, -21438, -39713, -21429, -39935, -21421, -40161, -21481, -40161):
        ALONG_WALL,
    # On the parking decks of src/buildings/districts/parking-west.js: as ways on the ground they would be passages through a house.
    (-28201, -17203, -28144, -17279, -28077, -17330, -28015, -17364, -27947, -17376, -27895, -17360, -27844, -17318):
        [-28144, -17279, -28077, -17330, -28015, -17364, -27947, -17376, -27895, -17360, -27844, -17318],  # Seglaregatan: up to the wall
    (-27799, -12385, -27614, -12229, -27308, -12025):
        None,  # by Oscarsleden: all of it lies on the deck
    # A loop through the crane firm's yard by Minelundsvägen, of which the aerial photo of 2025 shows nothing (T36: src/yards/crane-yard.js).
    (-7789, 24646, -7715, 24649, -7632, 24625, -7560, 24574, -7530, 24500, -7517, 24401, -7522, 24305, -7552, 24243, -7582, 24208, -7655, 24186, -7974, 24105): None,
    (-7974, 24105, -7940, 24426, -7934, 24536, -7904, 24595, -7862, 24624, -7789, 24646): None,
}
SLABS = 2  # "s" of path_surfaces.py
# The paths at the church: line, width in decimetres. The others are laid only where the first is.
CHURCH = [
    (ALONG_WALL, 14),
    ([-21442, -39943, -21387, -39943, -21379, -39943], 14),  # to the outer edge of the next: two lines, as a bent one would get a round corner
    ([-21387, -39943, -21384, -40156], 16),
    ([-21437, -40156, -21384, -40156, -21368, -40156], 12),
    ([-21437, -40156, -21433, -40178, -21425, -40197, -21423, -40220, -21430, -40240, -21445, -40252, -21459, -40249, -21475, -40238, -21511, -40236], 14),
]


def fix(segs):
    """Returns the number of ways changed, added or taken away."""
    n = len(segs)
    segs[:] = [s for s in segs if WAYS.get(tuple(s["p"]), s) is not None]
    n -= len(segs)
    for s in segs:
        to = WAYS.get(tuple(s["p"]))
        if to:
            s["p"], n = list(to), n + 1
    known = {tuple(s["p"]): s for s in segs}
    if tuple(ALONG_WALL) not in known:
        print("yard_ways: the path at Högsbo kyrka is not where it was; its neighbours are left out")
        return n
    for line, width in CHURCH:
        look = {"w": width, "s": SLABS}
        way = known.get(tuple(line))
        if way is None:
            segs.append({"t": "road", "c": "footway", "p": list(line), **look})
        elif look.items() <= way.items():
            continue
        else:
            way.update(look)
        n += 1
    return n


if __name__ == "__main__":
    import pack
    path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data") / "roads.json"
    layer = json.loads(path.read_text())
    print("ways changed, added or taken away:", fix(layer["segments"]))
    pack.write_layer(path, layer)
