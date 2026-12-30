"""Lays the gravel of Trädgårdsföreningen: one wide yard round the Palm House, the greenhouse and the fountain, with the lawns as islands in it; the yard
between the nursery's houses; the terrace of the café; and the two rose gardens, gravel with long beds between the paths.
The map only has the middle lines of its paths. Outlines read off the city's aerial photo of 2025 (Göteborgs Stad, CC0), lawns from the map.

Usage: python3 -I pipeline/garden_yard.py [DATA_DIR]   (default: public/data)
Run after build_city.py and small_parks.py, which redraws paths of the garden, and before gravel_tone.py; needs shapely. Running it twice changes nothing.
"""
import json, pathlib, sys

from shapely.geometry import LineString, Point, Polygon
from shapely import transform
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

NURSERY = [(536, 38.8), (538, 37.8), (543, 34.2), (548.6, 42), (553, 48.4), (560, 45), (551, 32), (542.5, 19), (545.5, 17), (553, 27), (562, 41), (573, 57), (566, 61), (561, 53), (553, 54), (540, 62.5), (534.5, 54), (539.5, 47.7)]
TERRACE = [(532.2, 66.4), (526.4, 68), (525.4, 74), (526.4, 80.4), (530, 84), (533.4, 82), (538, 78), (545, 74), (548.5, 71.5), (550, 76), (556, 71.5), (571, 61.5), (568, 56.5), (545, 72), (538, 74)]  # west of the café, and along its front
BORDER = [(574.8, 100.4), (611.6, 75), (614.8, 79.6), (577.4, 104.4)]  # a wide bed of perennials along the roses, in the south-east
ROSE_BED = 14  # "yard" of a bed without perennials, src/features/park-beds.js
# The rose gardens: an outline round the paths of each, points in the lawns between them, and what a bed is: "bare" soil (src/yards/park.js sets the roses), or perennials with roses among them.
ROSES = [([(545, 96), (549, 78), (583, 45), (608, 40), (620, 53), (614, 78), (572, 104), (556, 108)], [(579, 75)], ROSE_BED),
         ([(573, 158), (584, 146), (612, 143), (626, 160), (622, 186), (594, 204), (575, 184)], [(593, 162), (576, 166), (587, 190)], None)]
HEDGED = [(571, 101.4), (563.1, 106.6), (569.7, 117.3), (577.7, 112)]  # the small garden east of the Palm House: gravel, and four beds inside its hedge (src/yards/rose-garden.js)
HEDGE = 1.1  # m, with the gap to the beds
HALF, WIDE, EDGE, LEAST = 0.75, 2, 0.2, 3  # m: half a path between rose beds and half any other (gardenPath in src/core/garden.js), gravel beside it; m2 of the smallest bed


def shape(ring):
    return Polygon([(ring[i] / 10, ring[i + 1] / 10) for i in range(0, len(ring), 2)]).buffer(0)


def half(path, ring):
    """Half the width of a path as the game draws it: narrow if the middle of its middle piece is among the roses."""
    points = list(path.coords)
    m = len(points) // 2
    return HALF if ring.contains(LineString(points[m - 1:m + 1]).centroid) else WIDE


def rose_garden(paths, ponds, outline, lawns, mark):
    """The gravel of a rose garden, and the beds in it."""
    near = Polygon(outline).buffer(6)
    ways = unary_union([p.intersection(near).buffer(half(p, Polygon(outline))) for p in paths])
    ways = max(getattr(ways, "geoms", [ways]), key=lambda p: p.area)
    between = [Polygon(h) for h in ways.interiors]
    lawn = [p for p in between if any(p.contains(Point(q)) for q in lawns)]
    beds = [b for p in between if p not in lawn and not any(p.intersects(w) for w in ponds) for b in [p.buffer(-EDGE).simplify(0.05)] if b.geom_type == "Polygon" and b.area > LEAST]
    return Polygon(ways.exterior).difference(unary_union(lawn + ponds)), [(b, mark) for b in beds]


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
    water = [shape(w["r"][0]) for w in json.loads((data / "water.json").read_text())["water"] if w.get("r")]
    paths = [LineString(zip(s["p"][::2], s["p"][1::2])) for s in json.loads((data / "roads.json").read_text())["segments"] if s["c"] in ("footway", "path")]
    paths = [transform(p, lambda c: c / 10 * [1, -1]) for p in paths]  # m, z south, like the outlines
    ponds = [transform(w, lambda c: c * [1, -1]) for w in water]
    border = Polygon(BORDER)
    border_beds = border.difference(unary_union([p.buffer(half(p, Polygon(ROSES[0][0])) + EDGE) for p in paths]))
    beds = [(b, None) for b in getattr(border_beds, "geoms", [border_beds]) if b.area > LEAST]
    hedged = Polygon(HEDGED)
    within = hedged.buffer(-HEDGE, join_style="mitre").difference(unary_union([p.buffer(HALF) for p in paths]))
    beds += [(b, None) for b in getattr(within, "geoms", [within]) if b.area > LEAST]
    for ring, lawn, mark in ROSES:
        gravel, more = rose_garden(paths, [w for w in ponds if w.intersects(Polygon(ring))], ring, lawn, mark)
        parts += [gravel.union(hedged) if gravel.intersects(hedged) else gravel]
        beds += [(b, m) for b, m in more if not border.contains(b.centroid) and not hedged.contains(b.centroid)]
    north_up = lambda p: transform(p, lambda c: c * [1, -1])
    parts = parts[:-len(ROSES)] + [north_up(p) for p in parts[-len(ROSES):]] + [Polygon([(x, -z) for x, z in ring]) for ring in (NURSERY, TERRACE)]
    ours = unary_union([outline, *(Polygon(p.exterior) for p in parts)])
    border = north_up(border).buffer(0.1)
    items = [a for a in layer["landuse"] if not (a["c"] in ("gravel", "flowerbed") and ours.buffer(0.1).contains(shape(a["r"][0]).representative_point()) or a["c"] == "flowerbed" and border.contains(shape(a["r"][0])))]
    at = items.index(lawns[-1][0]) + 1  # in among its lawns, marked "new": see pack.py
    items[at:at] = [{"r": [dm(list(ring.coords)[:-1]) for ring in [p.exterior, *p.interiors]], "c": "gravel", "yard": 9, "new": 1} for p in parts]  # 9: by gravel_tone.py's measure
    items[at:at] = [{"r": [dm(list(north_up(b).exterior.coords)[:-1])], "c": "flowerbed", **({"yard": mark} if mark else {}), "new": 1} for b, mark in beds]
    layer["landuse"] = items
    pack.write_layer(path, layer)
    print([(round(p.area), len(p.interiors)) for p in parts], "m2, holes", len(beds), "beds")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
