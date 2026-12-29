"""Car parks round the inner city that the map does not have, and how full they are: into bays.json and car-park-fill.json (T14). With them, in roads.json, the lanes that would run through these cars.

Usage: python3 -I pipeline/inner_car_parks.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; running it again changes nothing; after a change in ROWS or MOVED take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The buses, and the cars that stand without lines, are in src/traffic/inner-depots.js.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack
from torpa_bays import main as add

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car
ROWS = [
    # Ringön: behind the halls south of Järnmalmsgatan (the first row has four bays more, where the game has a hall)
    (66.9, -1436, 123.2, -1450.7, 24, 8), (77.3, -1426.6, 125.4, -1439.1, 21, 6), (81.1, -1422.1, 127.5, -1434.4, 20, 7), (92.1, -1413.3, 128.2, -1423.4, 16, 9), (96.1, -1408.2, 130.1, -1418.4, 15, 10),
    (105.7, -1399.7, 134.9, -1407.7, 13, 10),
    # Regulusgatan by Rambergsstaden: five double rows, all full, a short row, and one along the hall that is empty
    (-2651.5, -623.6, -2632.2, -628.4, 9, 9), (-2650.2, -618.3, -2630.6, -623.1, 9, 9), (-2643, -608.4, -2628.3, -612.5, 7, 7), (-2641.2, -603.2, -2626.5, -607.5, 7, 7), (-2639, -592.5, -2624.2, -596.2, 7, 7),
    (-2637.4, -587.3, -2622.6, -591.1, 7, 7), (-2637.4, -576.1, -2620.5, -580.7, 8, 8), (-2635.8, -570.9, -2618.5, -575.5, 8, 8), (-2633.3, -559.8, -2616, -564.5, 8, 8), (-2631.8, -554.7, -2622.2, -557.7, 5, 5),
    (-2621.4, -637, -2616.5, -637.6, 3, 3), (-2662.5, -545.2, -2642.2, -550.5, 9, 0),
    # Kruthusgatan: along the street in front of the long hall, and at its wall
    (947.3, -572.3, 1021, -608, 33, 31), (926.2, -562.8, 936.2, -567, 5, 5), (942.1, -555.3, 983.3, -576.8, 20, 7),
]
# Lanes, by their first two points (dm, x east and y north), and what stands on the photo beside them: car_park_fill.py took the railway bridges over them for cars.
EMPTY = [[19178, 22523, 19363, 22457], [19126, 22369, 19170, 22504], [20251, 22663, 20223, 22604], [20251, 22663, 20375, 22730]]
# (first two points of a lane, which of its points are replaced, the new ones)
MOVED = [
    ([9794, 5938, 9823, 5916], (0, 7), [9451, 5626, 9596, 5704, 10126, 5954, 10270, 6065]),  # Kruthusgatan: between the two rows, not through the first
    # Regulusgatan: round the first double row, not over its end
    ([-26103, 5566, -26148, 5749], (5, 7), [-26262, 6260, -26265, 6290]),
    ([-26848, 6575, -26795, 6504], (4, 8), [-26560, 6310, -26500, 6345, -26400, 6365, -26300, 6340, -26265, 6290]),
    # Ringön, the car park of gravel: between the rows
    ([7404, 16602, 7500, 16440], (1, 2), [7485, 16447, 7563, 16503]),
    ([7591, 16289, 7616, 16247], (0, 2), [7597, 16310, 7599, 16217]),
    ([7500, 16440, 7591, 16289], (0, 2), [7597, 16310]),
]
GONE = [[-26848, 6575, -26294, 6271]]  # a lane that ends elsewhere now, and has no bays of its own (TRACED in src/traffic/parked.js)


def lanes(out):
    """Moves the lanes, and says how full the empty ones are."""
    roads, moved = json.loads((out / "roads.json").read_text(encoding="utf-8")), 0
    for first, (a, b), new in MOVED:
        for s in roads["segments"]:
            if s["p"][:4] == first and s["p"][2 * a:2 * a + len(new)] != new:
                s["p"][2 * a:2 * b] = new
                moved += 1
    if moved:
        pack.write_layer(out / "roads.json", roads)
    path = out / "car-park-fill.json"
    fill = {tuple(r[:4]): r[4] for r in json.loads(path.read_text())["rows"]}
    fill |= {(*s["p"][:2], *s["p"][-2:]): 0 for s in roads["segments"] if s["p"][:4] in EMPTY}
    for key in GONE:
        fill.pop(tuple(key), None)
    path.write_text('{"rows":[\n' + ",\n".join(json.dumps([*k, share], separators=(",", ":")) for k, share in fill.items()) + "\n]}\n")
    print(f"{moved} lanes moved")


if __name__ == "__main__":
    data = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data")
    lanes(data)
    add(data, ROWS)
