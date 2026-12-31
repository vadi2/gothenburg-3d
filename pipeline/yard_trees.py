"""Trees in yards of the inner city, read by eye off the city's aerial photo of 2025 (Ortofoto, CC0), to about a metre (T42).

Usage: python3 -I pipeline/yard_trees.py [DATA_DIR]   (default: public/data)
Run it after build_city.py, build_trees.py, crowns.py and wood_edges.py; running it again changes nothing. The trees that other sources have inside an outline go, and those below come. The photo is of
April, without leaves: which sort a tree is, is a guess.
"""
import json, pathlib, sys

from shapely.geometry import Point, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

# Name: (outline, {kind in trees.json: [(x, z), ...]}), in m, x east and z south
YARDS = {
    "the oval court on Kvarnberget": ([(-484, 300), (-404, 300), (-404, 366), (-484, 366)], {
        "broad": [(-457, 328), (-446.4, 336.5), (-434.6, 351.5), (-463, 353), (-459, 345.5), (-454, 342)], "leafy": [(-464.6, 335), (-435.5, 336.5)], "birch": [(-461.5, 311), (-479.2, 333)]}),
    "schoolyard on Bangatan": ([(-1658, 1396), (-1619, 1396), (-1619, 1432), (-1658, 1432)], {
        "broad": [(-1653.5, 1423), (-1648, 1425), (-1645.8, 1420.8), (-1641.5, 1426.5), (-1638.5, 1422), (-1635, 1427)], "any": [(-1616.8, 1416.4), (-1616.4, 1427.6), (-1616.4, 1423.2)]}),
    "the yard of Lundbyskolan": ([(-2292, -1476), (-2243, -1476), (-2243, -1428), (-2272, -1428), (-2292, -1436)], {  # the city's own survey has them all; planted with the school in 2024
        "young": [(-2287.6, -1463.2), (-2284.8, -1452.4), (-2281.6, -1441.2), (-2277.6, -1466), (-2275.6, -1456.8), (-2274.8, -1433.2), (-2274.4, -1441.6), (-2272.4, -1454.8), (-2270, -1465.6), (-2268.4, -1469.2), (-2264.4, -1450), (-2264, -1453.6), (-2260, -1436.4), (-2257.2, -1446.4), (-2254.8, -1454.4), (-2250.4, -1440.8), (-2254, -1473.2)]}),
    "Löjtnanten's yard in Haga": ([(-656, 910), (-630, 910), (-630, 942), (-656, 942)], {
        "broad": [(-650.4, 925.6), (-648.4, 919.6)], "birch": [(-638.2, 926.8)], "any": [(-652, 915.4)]}),
    # by the shadows of trees in a photo of the square (docs/reference/police-headquarters.md) two young ones on each side of the porch; the southern two mirror the northern
    "the square before the police": ([(949, 190), (968, 190), (968, 224), (949, 224)], {"any": [(957.6, 196), (963.2, 200), (957.6, 218.8), (963.2, 214.8)]}),
    "the strip on the edge of Heden": ([(543.5, 588), (549, 588), (571, 617), (564, 618), (543.5, 602)], {  # as far south-west of the photo as the paths beside it
        "birch": [(546, 589.6), (547.2, 592), (545.2, 594.4), (543.6, 598), (545.2, 601.2), (552, 606), (553.6, 608.4), (555.6, 606), (558, 607.6), (556.4, 611.2), (559.6, 610), (559.2, 613.2), (561.6, 612.8), (563.2, 615.6)]}),
    "the birches between the railway's store and the street in Gamlestaden": ([(2848, -2028), (2888, -2028), (2888, -2020.5), (2848, -2020.5)], {
        "birch": [(2852.4, -2023.6), (2854.8, -2025.2), (2856.8, -2022.8), (2859.6, -2024.8), (2862, -2023.2), (2864.4, -2025.2), (2866.8, -2024), (2869.2, -2025.6), (2871.6, -2024.4), (2874.4, -2025.2), (2884.8, -2024.8)]}),
}


def main(data="public/data"):
    file = pathlib.Path(data) / "trees.json"
    layer = json.loads(file.read_text(encoding="utf-8"))
    grid = lambda v: round(v * 10 / 4) * 4  # dm, as the file has them
    gone = come = 0
    for outline, planted in YARDS.values():
        yard = Polygon(outline)
        for kind, flat in layer["trees"].items():
            mine = {(grid(x), -grid(z)) for x, z in planted.get(kind, [])}
            points = list(zip(flat[::2], flat[1::2]))
            kept = [p for p in points if p in mine or not yard.contains(Point(p[0] / 10, -p[1] / 10))]
            new = sorted(mine - set(kept))
            gone, come = gone + len(points) - len(kept), come + len(new)
            layer["trees"][kind] = [v for p in kept + new for v in p]
    if gone or come:
        pack.write_layer(file, layer)
    print(f"{gone} trees gone, {come} planted")


if __name__ == "__main__":
    main(*sys.argv[1:2])
