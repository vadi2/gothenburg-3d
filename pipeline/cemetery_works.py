"""Takes the works yard with its halls, the car park beside it and the paving before the chapel out of the cemetery they lie in, so that no graves and hedges stand on them (T74).

Usage: python3 -I pipeline/cemetery_works.py public/data         after build_city.py and before asphalt_yards.py, as often as you like.
The outlines are those of asphalt_yards.py, off the city's aerial photo of 2025 (CC0), and of the halls. The strips between them become lawn.
"""
import json, pathlib, sys
from shapely.geometry import Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack
from asphalt_yards import YARDS, outline
from blocks.ostra_kyrkogarden import BLOCKS
from build_city import dm
from car_park_ground import polygons, shape

NAMES = ("works yard of Östra kyrkogården", "car park of Östra kyrkogården", "before Östra kapellet")
BETWEEN = 12  # m: what is narrower than twice this between two of them goes too
LEAST = 20  # m2: less than this is only the rounding of corners


def main(data):
    path = pathlib.Path(data) / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    halls = [shape([ring]).buffer(1, join_style="mitre") for _, _, parts in BLOCKS for _, ring in parts]
    built = unary_union([outline(YARDS[n]) for n in NAMES] + halls)
    works = built.buffer(BETWEEN, join_style="mitre").buffer(1 - BETWEEN, join_style="mitre")
    lawns = []
    for a in layer["landuse"]:
        if a["c"] != "cemetery" or not (whole := shape(a["r"])).intersects(works) or whole.intersection(works).area < LEAST:
            continue
        left = max(polygons(whole.difference(works)), key=lambda p: p.area)  # the slivers outside the yard go
        print(f"{whole.area - left.area:.0f} m2 taken out of a cemetery of {whole.area:.0f} m2")
        a["r"] = [dm(list(r.coords)[:-1]) for r in (left.exterior, *left.interiors)]
        strips = whole.difference(left).difference(built).buffer(-0.3).buffer(0.3, join_style="mitre").simplify(0.3)
        lawns += [{"r": [dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors)], "c": "grass"} for p in polygons(strips) if p.area > LEAST]
    layer["landuse"] += lawns
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public/data")
