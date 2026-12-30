"""Where cars may stand along the kerb (T14): OpenStreetMap's parking:left, parking:right and parking:both -> public/data/kerb-parking.json.

Overture leaves these tags out, so they come from the extract of the city that BBBike makes every week:
       curl -o data-raw/osm/Goeteborg.osm.pbf https://download.bbbike.org/osm/bbbike/Goeteborg/Goeteborg.osm.pbf
       python3 -I pipeline/kerb_parking.py data-raw/osm/Goeteborg.osm.pbf public/data
Needs osmium (pip) and shapely.

{"streets": [[left, right, x, y, x, y, ...]]}: the sides as seen the way the line runs, 1 = cars along the kerb, 0 = none, -1 = not recorded;
dm, x east, y north. Only what the game cannot guess: every street with cars, and the residential ones without, see src/traffic/kerb-parking.js.
"""
import json, pathlib, sys
import osmium
from shapely.geometry import LineString
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from beyond_edge_streets import STRIPS
from build_city import CLIP, proj_geom

STREETS = {"primary", "secondary", "tertiary", "unclassified", "residential", "living_street"}
ROWS = {"lane", "street_side", "yes", "on_kerb", "half_on_kerb"}   # "separate": drawn by itself, those bays are in bays.json
SLANTED = {"diagonal", "perpendicular"}                          # not one behind the other: they need more room than a kerb has
EXACT = 0.4  # m
# Not in OpenStreetMap, but seen on the city's aerial photo of 2025: the two streets beside Masthuggstorget have cars at both kerbs (T39).
SEEN = [[1, 1, -14219, -9515, -14325, -8935], [1, 1, -13888, -8850, -13776, -9455]]
AREA = unary_union([CLIP, *(s.buffer(0.1) for s in STRIPS.values())])  # with the streets beyond the old edge


def side(tags, name):
    """1, 0 or -1 for the left or the right side."""
    value = tags.get(f"parking:{name}") or tags.get("parking:both")
    if value is None:
        return -1
    turned = tags.get(f"parking:{name}:orientation") or tags.get("parking:both:orientation")
    return int(value in ROWS and turned not in SLANTED)


class Streets(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.found = []

    def way(self, w):
        tags = {t.k: t.v for t in w.tags}
        if tags.get("highway") not in STREETS or tags.get("tunnel") == "yes":
            return
        sides = side(tags, "left"), side(tags, "right")
        if 1 not in sides and (0 not in sides or tags["highway"] != "residential"):
            return
        line = proj_geom(LineString([(n.lon, n.lat) for n in w.nodes]))
        if AREA.intersects(line):
            self.found.append([*sides, *(round(v * 10) for p in line.simplify(EXACT).coords for v in p)])


if __name__ == "__main__":
    streets = Streets()
    streets.apply_file(sys.argv[1], locations=True)
    rows = sorted(streets.found + SEEN, key=lambda s: s[2:4])
    (pathlib.Path(sys.argv[2]) / "kerb-parking.json").write_text(json.dumps({"streets": rows}, separators=(",", ":")) + "\n", encoding="utf-8")
    print(len(rows), "streets,", sum(1 in s[:2] for s in rows), "with cars")
