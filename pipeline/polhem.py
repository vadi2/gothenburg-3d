"""The round garden of the Polhem monument at Nya Allén: the paving round the basin and the five beds of perennials between its paths, where the map has the grass of the park.

Usage: python3 -I pipeline/polhem.py [DATA_DIR]   (default: public/data)
Needs: pip install shapely. Run after build_city.py. The monument itself is src/features/landmarks-city/polhem.js. The middle is the city's survey's (the wall of
the basin), the sizes are read off the city's aerial photo of 2021. Running it twice changes nothing.
"""
import json, pathlib, sys

from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

MIDDLE = Point(664.8, -233.23)  # m, y north
WATER, PAVED, BEDS, WALK = 2.1, 5.3, 5.45, 9.35  # m from the middle: the paving from and to, the beds from and to
KERB = 0.15  # m between a path and a bed
WIDE = {"NE": 1.7, "SW": 1.7}  # m, the paths outwards; the others:
NARROW = 1.5


def main(data):
    disc = lambda r: MIDDLE.buffer(r, quad_segs=12)
    segments = json.loads((data / "roads.json").read_text())["segments"]
    lines = [LineString([(p[i] / 10, p[i + 1] / 10) for i in range(0, len(p), 2)]) for s in segments if s["t"] == "road" and len(p := s["p"]) > 3]
    spokes = [l for l in lines if l.distance(MIDDLE) < BEDS and l.intersects(disc(WALK + 0.5).boundary)]
    assert len(spokes) == 5, f"{len(spokes)} paths lead to the monument, not five"
    way = lambda l: ("S" if l.interpolate(0.5, normalized=True).y < MIDDLE.y else "N") + ("W" if l.interpolate(0.5, normalized=True).x < MIDDLE.x else "E")
    beds = disc(WALK).difference(unary_union([disc(BEDS)] + [l.buffer(WIDE.get(way(l), NARROW) / 2 + KERB) for l in spokes]))
    beds = [b for b in beds.geoms if b.area > 1]
    assert len(beds) == 5

    path = data / "landuse.json"
    layer = json.loads(path.read_text())

    def outline(o):
        r = [v / 10 for v in o["r"][0]]
        return Polygon(list(zip(r[::2], r[1::2])))

    ours = [o for o in layer["landuse"] if o["c"] in ("pedestrian", "flowerbed") and disc(WALK + 0.3).contains(outline(o))]
    ring = lambda shape: dm(list(shape.exterior.coords)[:-1])
    new = [{"r": [ring(disc(PAVED)), ring(disc(WATER))], "c": "pedestrian"}] + [{"r": [ring(b.simplify(0.03))], "c": "flowerbed"} for b in beds]
    layer["landuse"] = [o for o in layer["landuse"] if o not in ours] + new
    pack.write_layer(path, layer)
    print(f"{len(ours)} areas replaced by {len(new)}: beds of {', '.join(f'{b.area:.0f}' for b in beds)} m2")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
