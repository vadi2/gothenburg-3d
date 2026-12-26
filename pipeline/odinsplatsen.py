"""The ground of Odinsplatsen: pink gravel between its lawns and beds along the wall towards the streets, where the map has a pond.

Usage: python3 -I pipeline/odinsplatsen.py [DATA_DIR]   (default: public/data)
Needs: pip install shapely. Run after build_city.py. The "pond" of OpenStreetMap is the pool of a fountain, which src/features/odinsplatsen.js
builds with the walls; the lawns are the map's. Widths are read off the city's aerial photo of 2023. Running it twice changes nothing.
"""
import json, math, pathlib, sys

from shapely.geometry import Point, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

X, Y = 1070.0, 269.15  # m, the middle of the pool
EDGE, INSIDE = 32.0, 30.5  # m from there: the wall towards the streets, the beds along it
BEDS = [(-76, -24.5), (-115, -85.5), (-174, -122.5), (25.5, 55.5)]  # degrees clockwise from north


def at(angle, r):
    a = math.radians(angle)
    return X + math.sin(a) * r, Y + math.cos(a) * r


def bed(a, b):
    n = round((b - a) / 5)
    steps = [a + (b - a) * i / n for i in range(n + 1)]
    return Polygon([at(s, EDGE - 0.35) for s in steps] + [at(s, INSIDE) for s in reversed(steps)])


def main(data):
    middle = Point(X, Y)
    path = data / "water.json"
    layer = json.loads(path.read_text())
    layer["water"] = [w for w in layer["water"] if not (w["c"] == "pond" and Polygon(list(zip(w["r"][0][::2], w["r"][0][1::2]))).distance(Point(X * 10, Y * 10)) == 0)]
    pack.write_layer(path, layer)

    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    outline = lambda o: Polygon(list(zip((v / 10 for v in o["r"][0][::2]), (v / 10 for v in o["r"][0][1::2]))))
    ours = [o for o in layer["landuse"] if o["c"] in ("gravel", "flowerbed") and outline(o).representative_point().distance(middle) < 34]
    rest = [o for o in layer["landuse"] if o not in ours]
    ground = Point(X, Y).buffer(EDGE, quad_segs=18)
    for o in rest:
        if o["c"] == "grass" and outline(o).distance(middle) < EDGE:
            ground = ground.difference(outline(o).buffer(-0.05))
    parts = [ground] if ground.geom_type == "Polygon" else [g for g in ground.geoms if g.area > 1]
    new = [{"r": [dm(r.coords[:-1]) for r in (g.exterior, *g.interiors)], "c": "gravel"} for g in parts]
    new += [{"r": [dm(bed(*b).exterior.coords[:-1])], "c": "flowerbed"} for b in BEDS]
    layer["landuse"] = rest + new
    pack.write_layer(path, layer)
    # The western path meets the ring two metres further south on the map than on the photo, where the wall has its opening
    path = data / "roads.json"
    layer = json.loads(path.read_text())
    for s in layer["segments"]:
        if s["p"][:4] == [10571, 2714, 10420, 2734]:
            s["p"][:2] = [10578, 2739]
    pack.write_layer(path, layer)
    print(f"{len(ours)} areas replaced by {len(new)}")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
