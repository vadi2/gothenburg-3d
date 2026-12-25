"""Takes the works yard, the car park, the kiosk's ground and the paving before the chapel out of the cemetery they lie in, so that no graves and hedges stand on them (T74).

Usage: python3 -I pipeline/cemetery_works.py public/data         after build_city.py and before asphalt_yards.py, as often as you like.
The outlines are those of asphalt_yards.py, off the city's aerial photo of 2025 (CC0), with the halls and the grass strips between them.
"""
import json, pathlib, sys
from shapely.geometry import Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack
from asphalt_yards import YARDS, outline
from build_city import dm
from car_park_ground import polygons, shape

NAMES = ("works yard of Östra kyrkogården", "car park of Östra kyrkogården", "kiosk at Nobelplatsen", "before Östra kapellet")
BETWEEN = 12  # m: what is narrower than twice this between two of them goes too


def main(data):
    path = pathlib.Path(data) / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    works = unary_union([outline(YARDS[n]) for n in NAMES]).buffer(BETWEEN, join_style="mitre").buffer(1 - BETWEEN, join_style="mitre")
    for a in layer["landuse"]:
        if a["c"] != "cemetery" or not (whole := shape(a["r"])).intersects(works):
            continue
        left = max(polygons(whole.difference(works)), key=lambda p: p.area)  # the slivers outside the yard go
        print(f"{whole.area - left.area:.0f} m2 taken out of a cemetery of {whole.area:.0f} m2")
        a["r"] = [dm(list(r.coords)[:-1]) for r in (left.exterior, *left.interiors)]
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public/data")
