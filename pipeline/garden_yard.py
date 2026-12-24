"""Lays the gravel of Trädgårdsföreningen: one wide yard round the Palm House, the greenhouse and the fountain, with the lawns as islands in it.
The map only has the middle lines of its paths. Outline read off the city's aerial photo of 2025 (Göteborgs Stad, CC0), lawns from the map.

Usage: python3 -I pipeline/garden_yard.py [DATA_DIR]   (default: public/data)
Run after build_city.py; needs shapely. Running it twice changes nothing.
"""
import json, pathlib, sys

from shapely.geometry import Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# x east and z south of Gustaf Adolfs torg, m. Where a lawn bounds the yard the line runs inside the lawn, which is then cut out.
OUTLINE = [
    (510.5, 86), (515, 78), (524, 78), (531, 84), (537, 92), (543, 102), (550, 105), (558, 107), (584, 118), (590, 124), (597, 134),  # north: houses, greenhouse
    (606, 138), (612, 146), (610, 155), (592, 154), (585, 156), (578, 157.5), (573.5, 161), (572.5, 166), (575.5, 173), (578, 181), (584, 190), (592, 199), (601, 207),  # round the rose garden
    (602, 212), (596, 232), (592, 250), (592, 262), (590, 278), (585, 283), (575, 282), (560, 275), (552, 275), (530, 290), (512, 305),  # the big lawn, the gate, in under the restaurant
    (500, 318), (486, 329), (479, 329), (480, 305), (479, 283), (472, 272), (464, 259), (441, 258),  # the avenue beside the playground
    (441, 246), (465, 243), (482, 236), (490, 237), (494, 231), (494, 215), (491, 205), (488, 198), (492, 150), (498.5, 137), (498.5, 124), (499, 117), (504, 101),  # the fountain, the long avenue
]


def shape(ring):
    return Polygon([(ring[i] / 10, ring[i + 1] / 10) for i in range(0, len(ring), 2)]).buffer(0)


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    outline = Polygon([(x, -z) for x, z in OUTLINE])
    lawns = []
    for item in layer["landuse"]:
        if item["c"] in ("grass", "garden"):
            lawn = shape(item["r"][0])
            if lawn.intersects(outline):
                lawns.append((item, lawn))
    left = outline.difference(unary_union([lawn for _, lawn in lawns]))
    parts = [p for p in getattr(left, "geoms", [left]) if p.area > 5]
    items = [a for a in layer["landuse"] if not (a["c"] == "gravel" and outline.contains(shape(a["r"][0]).representative_point()))]
    at = items.index(lawns[-1][0]) + 1  # in among its lawns, marked "new": see pack.py
    items[at:at] = [{"r": [dm(list(ring.coords)[:-1]) for ring in [p.exterior, *p.interiors]], "c": "gravel", "new": 1} for p in parts]
    layer["landuse"] = items
    pack.write_layer(path, layer)
    print([(round(p.area), len(p.interiors)) for p in parts], "m2, holes")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
