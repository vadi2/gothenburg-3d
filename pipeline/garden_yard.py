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
    (602, 212), (596, 232), (592, 250), (592, 262), (590, 278), (585, 283), (575, 282), (560, 275), (552, 264), (540, 257), (528, 262), (505, 277),  # the big lawn, the gate
    (498, 284), (493, 292), (493, 316), (486, 329), (479, 329), (480, 305), (479, 283), (472, 272), (464, 259), (441, 258),  # the avenue beside the playground
    (441, 246), (465, 243), (482, 236), (490, 237), (494, 231), (494, 215), (491, 205), (488, 198), (492, 150), (498.5, 137), (498.5, 124), (499, 117), (504, 101),  # the fountain, the long avenue
]


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    outline = Polygon([(x, -z) for x, z in OUTLINE])
    lawns = []
    for item in layer["landuse"]:
        if item["c"] in ("grass", "garden"):
            r = item["r"][0]
            lawn = Polygon([(r[i] / 10, r[i + 1] / 10) for i in range(0, len(r), 2)]).buffer(0)
            if lawn.intersects(outline):
                lawns.append(lawn)
    left = outline.difference(unary_union(lawns))
    parts = [p for p in getattr(left, "geoms", [left]) if p.area > 5]
    layer["landuse"] = [a for a in layer["landuse"] if not (a["c"] == "gravel" and outline.contains(Polygon([(a["r"][0][i] / 10, a["r"][0][i + 1] / 10) for i in range(0, len(a["r"][0]), 2)]).representative_point()))]
    for p in parts:
        layer["landuse"].append({"r": [dm(list(ring.coords)[:-1]) for ring in [p.exterior, *p.interiors]], "c": "gravel"})
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)
    print([(round(p.area), len(p.interiors)) for p in parts], "m2, holes")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
