"""The ground in four places of Landala and Johanneberg where neither the map nor garden_ground.py has it right (T51, T59).

Usage: python3 -I pipeline/johanneberg_ground.py [DATA_DIR]   (default: public/data)
Needs: pip install numpy shapely. Run it after garden_ground.py; running it again changes nothing.
The map has two building sites, by the old Holtermanska hospital and in the wood west of Eklandagatan. In the city's aerial photo of 2025 the first
is a car park with a grove and lawns, the second untouched wood with last year's leaves on the ground, too brown to count as green.
Lawns: outlines read off the same photo, to a metre or so. How far the court's lawn goes on in the shade of its southern house is a guess.
"""
import gzip, json, pathlib, sys

import numpy as np
import shapely
from shapely.geometry import Point, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# All in world metres, x and z as in the game.
NO_SITES = [(298, 1885), (1143, 1573)]  # a point in each of the two
WOOD = Polygon([(1088, 1515), (1128, 1531), (1149, 1531), (1160, 1545), (1170, 1564), (1175, 1581), (1158, 1594), (1155, 1625), (1131, 1636), (1088, 1636)])
LAWNS = [
    # Holtermanska: along Landalagatan, south of the kitchen house, round the barrack, and the grove by the car park
    [(325, 1797), (330.8, 1802), (336.5, 1812), (343, 1823.7), (351, 1840), (357, 1850), (366, 1860), (376, 1871), (365, 1879), (345.5, 1895), (343, 1892), (357, 1880), (335, 1846), (314, 1807), (319, 1802)],
    [(292.7, 1871.3), (300.7, 1869.8), (308.6, 1876.4), (304.6, 1880)],
    [(312, 1877), (316.6, 1877), (329.7, 1898), (338.8, 1893), (342.8, 1895.8), (328, 1906), (318.9, 1900.3), (314.3, 1892.4), (309.2, 1885.5), (307.5, 1880.4)],
    [(260.8, 1864.5), (273.9, 1867.3), (282.4, 1877.6), (288.1, 1894.6), (295, 1901.5), (304, 1904.9), (316.6, 1903.8), (323.4, 1910), (318.9, 1912.9), (309.8, 1915.2), (298.4, 1914), (288.1, 1911.2),
     (274.5, 1904.9), (262, 1900.9), (255.1, 1899.8), (255.1, 1868.5)],
    # Chalmers: before the zigzag front of the institute for microtechnology, on both sides of its lane
    [(467.2, 1734.5), (469, 1733), (488, 1734.5), (490.8, 1743.5), (489, 1752), (458, 1752), (466, 1745.6)],
    [(490.2, 1734.6), (497.8, 1734.2), (512, 1733.7), (517, 1736.5), (517, 1738.5), (493.5, 1747), (492.8, 1743.3)],
    [(462, 1726.5), (470, 1722), (478, 1717), (484, 1715.5), (497.8, 1714.5), (502.8, 1715), (508.8, 1728.3), (488, 1729.2), (469, 1726.7)],
    # the court inside the block at 305, 2035; the sand of its playground is cut out
    [(296, 2008), (320, 2009), (325.7, 2025), (331, 2036.5), (338, 2049), (344, 2063), (318, 2076.8), (314.5, 2072.5), (309, 2059), (303.4, 2041), (296, 2016)],
]
# That court (T59): the walk along its walls is what the lawn leaves of it. Its southern end lies in the shade of the house: how wide the walk is there is a guess.
COURT = [(294, 2001), (317, 2001), (337.5, 2045), (348, 2065), (315, 2082), (312, 2075), (304.5, 2057.5), (299.5, 2040), (295.5, 2023)]
SAND = [(320.3, 2053), (325, 2052), (328.5, 2059.5), (326, 2061.5), (321, 2062.8)]
# Setts: the square before Sven Hultins gata 8, as in the owner's photo.
SQUARES = [[(602, 2323), (610, 2316), (617, 2318), (620, 2331), (622.3, 2335.2), (612, 2339), (606, 2342), (597, 2322)]]
MADE = "garden"
FREE = 0.6  # m from a wall


def shape(rings):
    outline, *holes = [np.reshape(r, (-1, 2)) / 10 * (1, -1) for r in rings]
    return Polygon(outline, holes).buffer(0)


def main(data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    layer, lawns = load("landuse"), shapely.union_all([Polygon(o) for o in LAWNS])
    court = Polygon(COURT)
    walls = shapely.union_all([g for g in (shape(b["r"]) for b in load("buildings")["buildings"]) if g.intersects(lawns) or g.intersects(court)]).buffer(FREE, join_style="mitre")
    ours = [{"r": [dm([(x, -z) for x, z in g.exterior.coords[:-1]])], "c": MADE, "new": 1} for g in shapely.get_parts(lawns.difference(walls.union(Polygon(SAND)))) if g.area > 5]
    walk = shapely.get_parts(court.difference(shapely.union_all([walls, lawns, Polygon(SAND)])).buffer(-0.4, join_style="mitre").buffer(0.4, join_style="mitre"))
    ours += [{"r": [dm([(x, -z) for x, z in r.coords[:-1]]) for r in (g.exterior, *g.interiors)], "c": c, **look, "new": 1}
             for parts, c, look in (([Polygon(SAND)], "playground", {}), (walk, "asphalt", {"yard": 1})) for g in parts if g.area > 5]

    squares = [{"r": [dm([(x, -z) for x, z in o])], "c": "plaza", "new": 1} for o in SQUARES]
    corners = [o["r"][0][:2] for o in squares]

    def stays(item):
        if item["c"] == "plaza":
            return item["r"][0][:2] not in corners
        g = shape(item["r"])
        if item["c"] == "construction":
            return not any(g.contains(Point(p)) for p in NO_SITES)
        if "new" in item and item["c"] in ("playground", "asphalt") and court.contains(g.representative_point()):
            return False
        return not (item["c"] == MADE and lawns.contains(g.representative_point()))

    items = [o for o in layer["landuse"] if stays(o)]
    here = 1 + max(k for k, o in enumerate(items) if o["c"] == "grass" and "new" not in o and lawns.envelope.contains(shape(o["r"])))  # not at the end, see pack.py
    layer["landuse"] = items[:here] + ours + squares + items[here:]
    pack.write_layer(data / "landuse.json", layer)

    head = load("terrain")
    terrain, paved = bytearray(gzip.decompress((data / "terrain.bin").read_bytes())), head["paved"]
    start, side, bare = head["cols"] * head["rows"] * 2, head["cell"] * paved["step"], 0
    for n in range(paved["rows"] * paved["cols"]):
        row, col = divmod(n, paved["cols"])
        if terrain[start + n] >> 4 and WOOD.contains(Point(head["x0"] + col * side, head["z0"] + row * side)):
            terrain[start + n] &= 15
            bare += 1
    (data / "terrain.bin").write_bytes(gzip.compress(bytes(terrain), 9, mtime=0))
    print(f"{len(ours)} areas, {sum(shape(o['r']).area for o in ours):.0f} m2; {bare} squares of the wood no longer paved")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
