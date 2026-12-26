"""The ground round the fountain at Vasaplatsen: grey paving under its ring of paths and the beds of flowers between them, where the map has the grass of the park.

Usage: python3 -I pipeline/vasaplatsen.py [DATA_DIR]   (default: public/data)
Needs: pip install shapely. Run after build_city.py. The fountain itself is src/features/landmarks-city/vasaplatsen.js. All sizes are read off the city's
aerial photo of 2025; the basin is the city's survey's. Running it twice changes nothing.
"""
import json, math, pathlib, sys

from shapely.geometry import Point, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

X, Y = 172.6, -877.75  # m, the middle of the basin
PAVED = Point(174.5, -880.2).buffer(9.75, quad_segs=12)  # out to the seat wall in the south
BEDS = [(71, 235, 4.85, 6.2), (117, 190, 8.3, 10.3), (76, 107, 8.0, 9.0)]  # degrees clockwise from north, from and to m from the middle
INNER = [1789, -8726]  # dm, where the path between the first bed and the others begins
WIDE = 20  # dm, that path


def bed(a, b, near, far):
    n = round((b - a) / 6)
    line = lambda r: [(X + math.sin(t) * r, Y + math.cos(t) * r) for t in (math.radians(a + (b - a) * i / n) for i in range(n + 1))]
    return Polygon(line(far) + line(near)[::-1])


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())

    def outline(o):
        r = [v / 10 for v in o["r"][0]]
        return Polygon(list(zip(r[::2], r[1::2])))

    ours = [o for o in layer["landuse"] if o["c"] in ("pedestrian", "flowerbed") and PAVED.contains(outline(o).buffer(-0.2))]
    beds = [dm(bed(*b).exterior.coords[:-1]) for b in BEDS]
    new = [{"r": [dm(PAVED.exterior.coords[:-1]), *beds], "c": "pedestrian"}] + [{"r": [b], "c": "flowerbed"} for b in beds]  # holes: or people stand among the flowers
    layer["landuse"] = [o for o in layer["landuse"] if o not in ours] + new
    pack.write_layer(path, layer)

    path = data / "roads.json"
    layer = json.loads(path.read_text())
    inner = [s for s in layer["segments"] if s["t"] == "road" and s["p"][:2] == INNER and s.get("w") in (33, WIDE)]
    assert len(inner) == 1, "the path round the basin has changed: look at INNER"
    inner[0]["w"] = WIDE
    pack.write_layer(path, layer)
    print(f"{len(ours)} areas replaced by {len(new)}")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
