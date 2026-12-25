"""The school yard of Buråsskolan with its running track, green play ground and courts, and the ball court beside the sports hall on Varbergsgatan -> public/data/pitches.json (T53).

Usage: python3 -I pipeline/krokslatt_yards.py [DATA_DIR]    (default: public/data; after pitches.py; running it again replaces its own pieces)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre; the southern end of the track lies in the shadow of the school and is a guess.
What stands there: src/yards/krokslatt-play.js. See docs/reference/krokslatt-yards.md.
"""
import json, pathlib, sys

from shapely.geometry import LineString, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from bjorkekarr_yards import ABOVE, ground

# m, x east and z south, as in the game
TRACK = [(1559.6, 2531.1), (1566, 2531.1), (1568.6, 2535.5), (1571.6, 2543.5), (1574.2, 2552), (1575.6, 2560), (1575, 2568), (1572.4, 2577), (1568.6, 2587), (1564, 2597), (1561, 2602),
         (1557.4, 2602.6), (1554, 2598.4), (1550.6, 2591), (1547.8, 2582), (1546.2, 2573), (1545.7, 2565), (1546, 2558), (1547.6, 2551.4), (1551, 2544.4), (1555.4, 2536.8)]  # its outermost line
LANE, LINES, LINE = 1, 3, 0.12  # m from line to line; how many; how wide one is
GREEN = [
    [(1558.6, 2536.8), (1566.2, 2537.2), (1568.9, 2545.6), (1565.2, 2549.2), (1556.2, 2548), (1554.3, 2545.4)],
    [(1552.7, 2591.4), (1564.6, 2592), (1562.8, 2597.4), (1556.2, 2598.8)],
]
SAND = [(1560.9, 2533.6), (1563, 2533.2), (1564.2, 2534.6), (1563.6, 2536.6), (1561.4, 2536.8), (1560.4, 2535.4)]
# Middle, half length and half width, degrees from east to north, game, what it is made of.
BALL = [(1558.1, 2560.6), (10.4, 5.6), 83.5, "football", "mint"]
BASKET = [(1559.7, 2580.7), (8.9, 5.9), 86.3, "basketball", "asphalt"]  # with the 0.4 m that pitches.js leaves outside the lines
BY_HALL = [(1022.1, 2787.6), (10.5, 5.7), -65.6, "football", "mint"]
EDGE = [(1010.6, 2780.2), (1022.9, 2774.2), (1033.2, 2794.6), (1021, 2800.4)]  # the pale strip round it
MARKS = [  # painted on the green court: a line in front of each goal, and the area before it
    [(1553.7, 2550.7), (1564.5, 2551.8)], [(1555.8, 2551), (1555.5, 2554.2), (1561.9, 2554.7), (1562, 2551.4)],
    [(1554, 2570), (1554.2, 2567.4), (1560.3, 2568), (1560.1, 2570.6)],
]


def smooth(ring, times=3):
    """The ring with its corners cut off, `times` times over."""
    for _ in range(times):
        ring = [tuple(p + (q - p) * t for p, q in zip(a, b)) for a, b in zip(ring, ring[1:] + ring[:1]) for t in (0.25, 0.75)]
    return ring


def line(points):
    """A painted line as an outline of its own."""
    return ground("painted", list(LineString(points).buffer(LINE / 2, cap_style="flat", join_style="mitre").exterior.coords)[:-1])


def lanes():
    whole = Polygon(smooth(TRACK))
    for i in range(LINES):
        points = list(whole.buffer(-i * LANE).simplify(0.03).exterior.coords)
        half = len(points) // 2
        yield from (line(points[:half + 1]), line(points[half:]))  # in two pieces: an outline has no holes


def court(middle, size, turn, game, surface, *above):
    (x, z), (length, width) = middle, size
    return [round(10 * v, 1) for v in (x, -z, length, width)] + [turn, game, surface, *above]


def main(out="public/data"):
    path = pathlib.Path(out) / "pitches.json"
    rows = json.loads(path.read_text(encoding="utf-8"))["pitches"]
    # The school's yard is asphalt, which lies higher than other ground.
    school = [*(ground("mint", r) for r in GREEN), ground("sand", SAND), *lanes(), court(*BALL, None, ABOVE), court(*BASKET, None, ABOVE), *map(line, MARKS)]
    ours = [*school, ground("concrete", EDGE)[:-1], court(*BY_HALL)]
    box = lambda r: 15400 < r[0] < 15800 and 25200 < -r[1] < 26100 or 10100 < r[0] < 10350 and 27700 < -r[1] < 28050
    rows = [r for r in rows if not box(r)] + ours
    path.write_text('{"pitches":[\n' + ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows) + "\n]}\n", encoding="utf-8")
    print(f"{len(ours)} pieces of ground in {path}")


if __name__ == "__main__":
    main(*sys.argv[1:])
