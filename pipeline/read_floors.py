"""Read the number of floors that people counted, from a copy of OpenStreetMap, into floors.json (T44).

Usage: python3 -I pipeline/read_floors.py goteborg.osm.pbf public/data   (needs osmium; the copy: https://download.bbbike.org/osm/bbbike/Goeteborg/)

floors.json: [x, y, floors], x and y the middle of the box around the house in decimetres. A house on the map counts for one in the game
when the two outlines cover the same ground. "building:levels" is the floors below the roof, so an attic with dormers is not among them.
"""
import json, pathlib, sys
import numpy as np
import osmium
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from set_heights import middle

LON, LAT, ALIKE = 11.9668, 57.7072, 0.6  # the middle of the game's map; shared ground by all ground the two cover


def main(pbf, data):
    buildings = json.loads((pathlib.Path(data) / "buildings.json").read_text())["buildings"]
    plans = np.array([shapely.make_valid(shapely.Polygon(np.array(b["r"][0]).reshape(-1, 2) / 10)) for b in buildings])
    tree, found, metre = shapely.STRtree(plans), {}, 111320
    east = metre * np.cos(np.radians(LAT))
    for area in osmium.FileProcessor(pbf).with_areas().with_filter(osmium.filter.KeyFilter("building:levels")):
        if not area.is_area() or "building" not in area.tags:
            continue
        try:
            floors = round(float(area.tags["building:levels"].replace(",", ".")))
        except ValueError:
            continue  # "3-5"
        for ring in area.outer_rings():
            line = [((n.lon - LON) * east, (n.lat - LAT) * metre) for n in ring if n.location.valid()]
            if len(line) < 4 or floors < 1:
                continue
            house = shapely.make_valid(shapely.Polygon(line))
            for i in tree.query(house, "intersects"):
                same = plans[i].intersection(house).area
                same /= plans[i].area + house.area - same
                if same > max(ALIKE, found.get(i, (0,))[0]):
                    found[i] = same, floors
    rows = sorted([*middle(buildings[i]), n] for i, (_, n) in found.items())
    path = pathlib.Path(__file__).with_name("floors.json")
    path.write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows) + "\n]\n")
    print(f"{len(rows)} houses with their floors counted")


if __name__ == "__main__":
    main(*sys.argv[1:3])
