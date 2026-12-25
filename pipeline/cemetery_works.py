"""Takes the works yard with its halls, the car park beside it and the paving before the chapel out of the cemetery they lie in, so that no graves and hedges stand on them (T74).

Usage: python3 -I pipeline/cemetery_works.py public/data         after build_city.py and before asphalt_yards.py, as often as you like.
The outlines are those of asphalt_yards.py, off the city's aerial photo of 2025 (CC0), and of the halls. The strips between them become lawn,
and cemetery-quarters.json loses its gravel there. After a new grave_quarters.py nothing is left to do: it reads the smaller cemetery.
"""
import json, pathlib, sys
from shapely.geometry import Point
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
    items = []
    for a in layer["landuse"]:
        items.append(a)
        if a["c"] != "cemetery" or not (whole := shape(a["r"])).intersects(works) or whole.intersection(works).area < LEAST:
            continue
        left = max(polygons(whole.difference(works)), key=lambda p: p.area)  # the slivers outside the yard go
        print(f"{whole.area - left.area:.0f} m2 taken out of a cemetery of {whole.area:.0f} m2")
        a["r"] = [dm(list(r.coords)[:-1]) for r in (left.exterior, *left.interiors)]
        strips = whole.difference(left).difference(built).buffer(-0.3).buffer(0.3, join_style="mitre").simplify(0.3)
        items += [{"r": [dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors)], "c": "grass", "new": 1} for p in polygons(strips) if p.area > LEAST]
    pack.write_layer(path, layer | {"landuse": items})

    path = path.with_name("cemetery-quarters.json")
    quarters = json.loads(path.read_text(encoding="utf-8"))
    cell, near = quarters["cell"], works.buffer(2 * BETWEEN)
    graves = unary_union([shape(a["r"]) for a in items if a["c"] == "cemetery"])
    outside = lambda p: near.contains(p) and not graves.contains(p)
    for yard in quarters["yards"]:
        yard["rows"] = ["".join("." if outside(Point(yard["x"] + (i + 0.5) * cell, yard["y"] - (j + 0.5) * cell)) else k for i, k in enumerate(row)) for j, row in enumerate(yard["rows"])]
    lines = ",\n".join(json.dumps(y, separators=(",", ":")) for y in quarters["yards"])
    path.write_text(f'{{"cell":{cell},"yards":[\n{lines}\n]}}\n', encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public/data")
