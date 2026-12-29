"""The ground under the parking house on Heden, which the map still has as the open car park of before 2022 (T40).

Usage: python3 -I pipeline/heden_car_park.py [DATA_DIR]   (default: public/data)
Run it after build_city.py and bays.py; running it again changes nothing. The map's running track is on the roof, so the ground becomes asphalt; the lanes start at the way in from Sten Sturegatan,
keep clear of the shops along the path and no longer run out through the walls; the rows of bays below the shops go, and the one along the street moves inside the wall. How the lanes run on the
ground floor is a guess after the lanes and bays that were there: docs/reference/heden-car-park.md.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack

TRACK = [7317, -5226]  # dm east and north: the first corner of the track's area
OLD = [  # the points of the old lanes, and the new ones in metres in the frame of src/landmarks/heden-car-park.js; [] = gone
    ([7797, -4922, 7750, -4958, 7679, -5009], [(-28.4, 12.2), (-43.5, 12.2)]),
    ([7679, -5009, 7640, -5040, 7559, -5104], [(-43.5, 12.2), (-58.5, 12.2)]),
    ([7559, -5104, 7884, -5549, 8009, -5718, 8077, -5788], [(-58.5, 12.2), (-58.5, 79.6)]),
    ([7559, -5104, 7441, -5197, 7776, -5653, 7952, -5882], [(-58.5, 12.2), (-73.5, 12.2), (-73.5, 79.6)]),
    ([7679, -5009, 7941, -5368, 8057, -5526, 8189, -5697], [(-43.5, 12.2), (-43.5, 79.6)]),
    ([7797, -4922, 7973, -5161, 8102, -5336, 8230, -5508, 8302, -5605], [(-28.4, 12.2), (-28.4, 79.6)]),
    ([8420, -5509, 8383, -5455, 8352, -5415, 8136, -5138, 8066, -5036, 7920, -4838], [(-12, 84.8), (-12, 79.6), (-12, 12.2)]),
    ([7920, -4838, 7797, -4922], [(-12, 12.2), (-28.4, 12.2)]),
    ([8049, -4750, 8027, -4775, 8002, -4786, 7978, -4800, 7920, -4838], []),
    ([8608, -5227, 8558, -5262, 8482, -5317, 8458, -5333], [None, (-12, 79.6), (-28.4, 79.6), (-43.5, 79.6), (-58.5, 79.6), (-73.5, 79.6)]),  # None: what was there, and on from its end; a list: points of the map
    ([8493, -5377, 8520, -5358, 8596, -5308, 8646, -5275], [(-12, 84.8), (0, 84.2), [8520, -5358, 8596, -5308, 8646, -5275]]),
]
ROWS = {(7623, -5034): None, (7917, -4801): None, (8321, -5234): (-14, -11), (7837, -5803): (4, -3)}  # bays: gone, or moved by so many dm


def dm(q):
    a = math.radians(38.54)
    x, z = q
    return [round((795.9 + x * math.cos(a) + z * math.sin(a)) * 10), -round((470.6 - x * math.sin(a) + z * math.cos(a)) * 10)]


def main(data):
    land = json.loads((data / "landuse.json").read_text(encoding="utf-8"))
    ground = [o for o in land["landuse"] if o["r"][0][:2] == TRACK and o["c"] == "track"]
    for o in ground:
        o["c"] = "asphalt"
    if ground:
        pack.write_layer(data / "landuse.json", land)
    roads, moved = json.loads((data / "roads.json").read_text(encoding="utf-8")), 0
    for old, new in OLD:
        for s in [s for s in roads["segments"] if s["p"] == old]:
            moved += 1
            if new:
                s["p"] = [v for q in new for v in (old if q is None else q if isinstance(q, list) else dm(q))]
                s.pop("e", None)  # both its ends meet another lane now, see road_ends.py
            else:
                roads["segments"].remove(s)
    if moved:
        pack.write_layer(data / "roads.json", roads)
    path = data / "bays.json"
    lines, rows = path.read_text(encoding="utf-8").split("\n"), 0
    for i, line in reversed(list(enumerate(lines))):
        if not line.startswith("["):
            continue
        row = json.loads(line.rstrip(","))
        if tuple(row[:2]) in ROWS:
            by = ROWS[tuple(row[:2])]
            rows += 1
            if by:
                lines[i] = json.dumps([row[0] + by[0], row[1] + by[1], row[2] + by[0], row[3] + by[1], *row[4:]], separators=(",", ":")) + ("," if line.endswith(",") else "")
            else:
                del lines[i]
    if rows:
        path.write_text("\n".join(lines), encoding="utf-8")
    print(f"{len(ground)} ground, {moved} lanes, {rows} rows of bays")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
