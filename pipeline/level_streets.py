"""Streets and cycle paths on hillsides lie level from side to side, in finer steps than the height grid has: writes terrain-fine.bin.

Usage: python3 pipeline/level_streets.py [DATA_DIR [RAW_DIR]]   (default: public/data data-raw)
Needs: pip install numpy pillow scipy shapely pyproj pyshp tifffile. Run it again whenever the heights in terrain.bin or the streets change (after level_roads.py).
level_roads.py bends the 16 m grid, which cannot hold a level street beside steep rock, and leaves the ground round bridges alone. Where a
street still tilts, this puts its carriageway and pavements on a bed that is level across and even along, cut into the hill
above it and filled up below it. A road under a bridge, in a cutting too narrow for the big grid, gets its measured height,
and so does any street, cycle path or track where the big grid is metres off (WRONG; BUMP for a cycle path or a tram), or passes over a measured underpass. The heights of streets and tracks come first and don't notice the paths. The ground beside it runs back to the old height within a few metres, as a rock cut or a bank.
Rock faces that the big grid rounds off (Kvarnberget, Ramberget) get their measured shape, up to the streets beside them.
So do yards on hillsides where it is metres off, also round the houses beyond the streets of roads.json, and level ground (squares, pitches) where it has bumps, with the streets and tracks on it.

terrain-fine.bin, gzip: uint32 patches, uint32 N (steps per cell of the big grid); per patch uint32 its cell (row * cols + column), as the difference from
the one before; then the corrections in cm to the heights, int16, (N + 1)^2 per patch, first row = northernmost, each as its difference from
(left + up - up left), zigzag, all low bytes before all high bytes. Between them the correction is bilinear, and 0 round the outside.
After them come patches with steps of 1 m, for the ground at walls that hold it back: sharp_steps.py.
"""
import gzip, json, pathlib, re, sys
from collections import Counter
import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage as ndi, sparse
from scipy.sparse import linalg
from scipy.spatial import cKDTree
from shapely.geometry import LineString, Polygon
from shapely.ops import substring

# The one tram tunnel, a pair of mouths for each track; every other track that the map puts below ground runs on it.
TUNNELS = np.array(json.loads(re.search(r"TUNNELS = (.*);", (pathlib.Path(__file__).parents[1] / "src/core/tram-tunnels.js").read_text())[1])).reshape(-1, 2, 2) / 10
N = 5             # steps per cell of 16 m
STEP = 3.0        # m between the places looked at along a street
SIDE = 4.0        # m from the middle to where the tilt is measured
TILT = (0.10, 0.14)  # tilt that starts to count, and that counts in full
LANES, STEP_UP = 6.5, 0.12  # m between the middles of two highways that share lanes; difference in height from which that counts, and twice that in full
SPREAD = 20.0     # m further along the street that is levelled too, fading out
WALK = 2.6        # m of pavement beside the carriageway
PATH = 30         # dm, a cycle path whose width is not known
VERGE = 0.3       # m beside a cycle path that are as level as the path
ABREAST = 1.0     # m between the edges of a cycle path and of what runs beside it, up to which they lie at the same height
TOGETHER = 60.0   # how firmly: between them the ground is too coarse for a step
SMOOTH_PATH = 300.0  # the same for a cycle path as SMOOTH, below: it follows the ground more closely
SMOOTH = 1500.0   # how even the street is along its length: larger = longer waves are ironed out
SIDEWAYS = 11.0   # m between streets, or their two halves, that lie at the same height
TERRACE = (0.25, 0.5)  # slope between two streets or tracks, by their measured heights, from which that holds less, and not at all: Masthuggsterrassen, 8 m higher, pulled Andra Långgatan up by 0.9 m
MOST = 4.0        # m that a bed may rise or sink, about, from the ground down its middle or from its measured height
EVEN = (12.0, 0.5)  # m along which it may lie as high and as low as that in a car park, and m beyond: ironed out, the slope of a lane that comes down to it went on to its end, 2 m into the ground
BANK = (5.0, 14.0)   # m wide, by the height it has to climb: 2.2 times that for a cut, which is rock
FILL = (5.0, 19.0)   # and 4.5 times for what is filled up, gentle enough for grass
KEEP = {"bridge": (0.0, 2.0), "landing": (0.0, 2.0), "tunnel": (5.0, 12.0), "underpass": (5.0, 12.0), "water": (4.0, 12.0), "pool": (4.0, 12.0), "tram": (8.0, 36.0)}  # m round these, of bridges their ends: nothing moves within the first, all may beyond the second. An underpass holds only cycle paths, unless a bridge is near
SHORE = (1.0, 5.0)  # m from water, instead of that, for rock faces and yards: the cliffs at the old dry dock at Lindholmen stand right beside it, but not on the path along the quay
# Along Mölndalsån the scan has the cycle path level up to the brink, 4 m from the water: within the first distance of this line (x, y) KEEP["water"] is the two after it
BRINK = LineString([(2010, -2616), (2023, -2652), (2034, -2694), (2046, -2723), (2067, -2788), (2096, -2867), (2114, -2916), (2133, -2958), (2152, -3003)]), 7.0, 0.5, 3.0
LANDS = (2.0, 8.0)  # m of a bridge from its end: within the first nothing moves, within the second nothing rises, or it would come through the deck. Paths pass below that near
MOUTH = 50.0     # m of a tunnel from either end: farther in it lies deep below the streets
UNDER = (12.0, 45.0)  # m from the middle of a bridge: roads there lie as low as they were measured, and beyond the second as the grid says. Likewise streets round an underpass, by their distance from it, but they take longer if they are far off; none if a bridge's edge is nearer to the underpass than the first
DEEP = 40.0       # m before the mouths of TUNNELS where a track has no say either: the hill above would pull it up
LOW = 0.4         # m that the grid has to be too high for that
WRONG = (2.0, 3.5)  # m that the grid is off, either way, where a street starts to get its measured height, and where it gets it in full
STEEPEST = (0.22, 0.08)  # of a street, of a track
OVER = 1.0        # m that the scan may lie above that where the map has a track below ground: more is what the track passes under
EASE = 40.0      # m along which that begins and ends
PASSES = 0.35    # times that, ENDS, for a cycle path: most of them pass beside the end of a bridge or tunnel, and do not land there
TRAIN = 3         # times that, and ENDS, for a railway, and for a tram that the map has below ground
ENDS = (24.0, 12.0, 90.0)  # and towards where nothing moves: m at least, m for every metre it is off, m at most
QUAY = 2.0        # m above the sea that is y = 0, as in build_terrain.py
CRAG = (0.5, 0.8)  # slope of the scanned ground, over 8 m, that starts to count as a rock face, and that counts in full
ROUND = (1.2, 2.2)  # m that the big grid is off there, likewise
# Courts that are level and that the big grid lets slope towards the land below them, so they get their measured height as well [west, south, east, north, m]
COURTS = [(1310, -1700, 1396, -1598), (1262, -1616, 1354, -1535),  # Carlanderska, and the hill top it lies on
          (2002, -2880, 2070, -2800),  # the shops above Mölndalsvägen
          (1448, -2902, 1552, -2812),  # the hill by the parking deck on Glasmästaregatan
          (-1246, -3000, -1192, -2950),  # the crossing above Dag Hammarskjöldsleden, where Margretebergsgatan's bridge ends
          (-3070, -4141, -2990, -4060),  # the terraces of the atrium homes in Högsbohöjd
          (-3885, 688, -3800, 780),  # the cutting of Södra Sälöfjordsgatan, see bridges_over_streets.py
          (480, -1912, 538, -1854),  # the drive and the court between the houses of physics on Origovägen
          (1108, -1726, 1184, -1648), (1210, -3240, 1266, -3190),  # the slope beside a house at (1155, 1707); the hill down from a wall at (1238, 3212)
          (698, -2345, 768, -2268),  # the street above the parking deck at (730, 2330), and its bend
          (-1948, -3664, -1912, -3636),  # the triangle of tracks at Marklandsgatan
          (-1165, -1745, -1138, -1655),  # the yards below the garden deck at Nordostpassagen
          (-1246, -1768, -1198, -1652),  # the level yard behind the long house there, and the rock face above it
          (-1978, -238, -1912, -166),  # the bank beside Plejadgatan, down to the dock
          (446, -1915, 474, -1850), (440, -1878, 456, -1846),  # level ground on the hill behind the wall of the tram tunnel at Chalmers, with Origovägen
          (-428, -300, -362, -204),  # Otterhällegatan in its cutting, 3 to 5 m too high, and the court of the house it runs round
          (-546, -486, -478, -442),  # the crossing on Kungsgatan at (-505, 468), 3 m too high
          (-422, -680, -390, -646),  # the yard at the foot of the rock at (-405, 645)
          (384, -1920, 430, -1858), (1340, -1650, 1424, -1556)]  # in front of the tram tunnel's mouths, with the streets the tracks cross there: src/core/tram-courts.js digs their floors
# Streets on hills in the inner city that lay 1 to 2 m off: the same, but what lies under the houses there slopes on, and is not cut level as in COURTS [west, south, east, north, m]
SLOPES = [(528, -1445, 635, -1398), (702, -1328, 748, -1315), (-1214, -1221, -1124, -1143),  # Teknologgatan with Läraregatan, Viktor Rydbergsgatan, round Oscar Fredriks kyrka
          (-446, -554, -330, -503), (-269, 120, -177, 197), (-166, 203, -105, 269),  # Hvitfeldtsgatan, Kvarnbergsgatan, Nedre Kvarnbergsgatan
          (-9, -1547, 31, -1477), (-21, -1912, 63, -1854), (851, -1436, 907, -1381),  # Malmstensgatan, Reutersgatan, Olof Wijksgatan
          (786, -1472, 843, -1436), (-543, -384, -524, -333), (-861, -1228, -829, -1183),  # Lennart Torstenssonsgatan, Norra Liden, Lilla Risåsgatan
          (-337, -292, -255, -246)]  # the crossing of Drottninggatan and Magasinsgatan
FLAT = [(-1156, -1728, -1149, -1677, 27.6),  # yards level up to a wall, where the grid of the scan makes a bank: nothing in them lies higher [west, south, east, north, m]. This one ends at the edge of a deck
        (-1216.5, -1690, -1208, -1672, 37.6), (-1220, -1702, -1210, -1688, 37.6), (-1222.9, -1714, -1210, -1702, 37.6),  # behind the long house there: gravel up to the foot of a cliff on the aerial photo
        (-3279, -2353, -3246, -2322, 10.9)]  # a heap of building soil in the scan, 4 m high, in the yard of the new houses at Guldkällegatan
# Kungsportsbron over the moat and the squares and quays beside it, as high as the scan has them up to the brink: KEEP["water"] made a dip to the height of the other quays there, up to 1.8 m deep.
# Each: its middle [(x, y, m above those quays), ...]; half its width, and m along which that ends all round. Where two overlap the later one counts. A quay goes on until the ground is right without it: where it ends, paving turns to grass on the slope
CLIMBS = [([(217, -409, 1.85), (250, -456, 1.8)], 12, 8), ([(208, -397, 1.85), (176, -353, 1.75)], 13, 8),  # Kungsportsavenyen, Kungsportsplatsen
          ([(200, -400, 1.8), (184, -391, 1.75), (174, -391, 1.6), (167, -398, 1.5), (158, -414, 1.35), (152, -428, 1.25), (148, -443, 1.15), (143, -455, 1.2), (136, -478, 1.1), (127, -496, 1.2), (119, -505, 1.25)], 9, 5),  # Basargatan
          ([(206, -386, 1.8), (211, -374, 1.75), (220, -365, 1.5), (229, -356, 1.3), (240, -350, 1.05), (312, -343, 1.0), (319, -339, 1.05), (338, -313, 1.0), (339, -300, 0.95), (335, -260, 0.95), (332, -224, 0.65)], 9, 5),  # Stora Nygatan
          ([(180, -395, 1.7), (169, -409, 1.5)], 7, 5), ([(318, -342, 1.0), (344, -342, 0.95)], 9, 5)]  # where they widen: in front of Basargatan, at the corner of the moat
# What stands here was built for the ground as it was until 29 December, up to 7 m off, and keeps that until it is moved itself: docs/found has the ride, the ponds and the decks; the doors, which
# tests/house-doors.mjs measures, would lie deeper in the ground. New rules (a tram's measured height, ground far off anywhere in the play area or by a house beyond it, MISSED) don't reach
# these places, but a tram beside one still eases into it. Take one out here to get its measured ground.
SPARED = [(1470, -1620, 1545, -1540),  # Liseberg's flume, at heights of its own
          (-736, -2292, -676, -2212), (42, -1480, 88, -1434), (-2602, -5036, -2538, -4990),  # doors of the old children's hospital, Fjäderborgen, Kaverös kyrka
          (-4982, -2824, -4868, -2706), (-384, -4224, -328, -4162),  # ponds, which lie as high as the ground round them
          (2212, 2396, 2304, 2556)]  # tram decks beside the railway in Kviberg
UNDUG = SPARED[5:6]  # here not even the yard of a house gets its measured height: it raises the shore, and the water with it
SOFT = 6.0        # m along which that ends
FIRM = 40.0       # how much more a street there keeps to its measured height, which is ironed out elsewhere: a short drive over a crest would lose a metre
DECKS = (2.0, 10.0)  # m from the edge of a bridge, likewise: riders pass below it, and its railings end on that ground
BESIDE = (0.5, 5.0)  # m from the edge of a street: nearer than the first the street decides, beyond the second the rock
YARD = 14.0       # m round a house where the ground gets its measured height too: the grid rounds off terraces and small hills
OFF = 1.8         # m that the big grid is off there, at least, and anywhere else in the play area; what of it goes on beyond is done to its end
LAWN = 200.0      # m2 off by that much, or it stays
PLOT = 0.8        # m that the big grid is off at a corner of a house, at least, for the house to get its measured height, however small its yard
ROUND_IT = (3.0, 6.0)  # m round such a house that get it too, and m beyond that along which it ends
FOOT = (0.6, 1.5)  # m that the ground may vary outside a wall to be level, and m that a cliff below the house rises above it, at least
SHED = (3.0, 0.5)  # m of wall up to which a house is a low one, and how much of it the ground may cover: garages are dug into slopes, and the scan, which sees nothing below roofs, draws the hill on to their walls
DUG = 1.5         # m that the ground there may lie below the scan for that
LEVEL = (10.0, 0.8)  # m around a place, and m that the scan may vary there: a square or a pitch, and a bump of the grid shows
BUMP = (0.8, 1.4)  # m that the grid is off on such ground where a street starts to get its measured height, and where it gets it in full; the ground from the first. For a cycle path or a tram anywhere
CAR_PARK = (4.0, 0.6)  # m around a place in a car park, and m that the scan may vary there, or it is no level one
AISLE = 5.0       # m from a car park or a row of bays to the middle of the street that leads there, which does as it does
BAYS = (0.3, 0.7)  # m that the grid is off there, as for BUMP: a car does not stand on a slope that the game has beside a wall or a rock
SQUARE = 40.0     # m2 off by that much, or it stays
FADE = 18.0       # m beyond that along which it ends
COARSE = 20       # cm: steps of the heights on a rock face; finer ones cost three times the space and don't show; yards that are this far off are slopes too
FINE = 5          # cm: likewise on level ground and in COURTS and FLOORS
# Built floors on a rock, each a circle (x, y, radius, m above the sea): the scan has a point every 4 m, too few for a floor of 17 m with a rock wall on one side.
FLOORS = [(-2606.4, -512.1, 8.6, 16.0)]  # the round lookout above Sörhallsberget's stair, src/landmarks/lookout-court.js
FLOOR_OUT = (1.6, 3.4)  # m beyond the radius that the points of the fine grid are still at that height, and that no rock stands above it: a cell is 4.5 m across
FACE = 60.0       # m2 off by that much, or it is a boulder and no face
RIM = 25.0        # m from the end of the scan where that begins
MEET = 1.8        # m from the edge of a street over which a yard gets there, for every metre between its measured height and that of the ground it comes from, but no more for each metre than
MISSED = 3.0      # times what the street itself is off its measured height: beside one that lies right a wall stands as it is
CLIMB = 18.0      # m that a rock face may differ from the big grid: the walls of the old dry dock at Lindholmen do by 17
GENTLY = 6.0      # m instead of that under a house that would come to stand less level, for then the rock covers its roof, and beside a stair that would get too steep for steps
BY_STAIR = (4.0, 10.0)  # m from such a stair to where that ends, and to where CLIMB holds in full
STEPS = 0.9       # slope of a stair, over 2 m, that is too steep
EDGE = 100.0      # m round the play area that is done too
OUTER = (15.0, 15.0)  # m round a house beyond that, as far as the height grid goes, where rocks and yards are done as well, and m along which that ends
TIP = 15.0        # m of a street before a dead end whose bed ends there: it went on by half its width, out over the brink of a rock, or into the hill
WIDTH = {"motorway": 9, "trunk": 8.5, "primary": 11, "secondary": 10, "tertiary": 8, "residential": 6.5, "unclassified": 6, "living_street": 5, "service": 4}  # as src/core/road-width.js


sys.path.insert(0, str(pathlib.Path(__file__).parent))
from real_ground import Ground  # noqa: E402
from underpasses import STREETS, ways_down  # noqa: E402
import bridge_ramps, bridges_over_streets  # noqa: E402


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def pack(raw):
    try:
        import zopfli.gzip
        return zopfli.gzip.compress(raw, numiterations=15)
    except ImportError:
        return gzip.compress(raw, 9, mtime=0)


def heights(data):
    head, buf = json.loads((data / "terrain.json").read_text()), gzip.decompress((data / "terrain.bin").read_bytes())
    n = head["cols"] * head["rows"]
    z = np.frombuffer(buf, np.uint8, n).astype(np.int32) | np.frombuffer(buf, np.uint8, n, n).astype(np.int32) << 8
    h = np.cumsum(np.cumsum(((z >> 1) ^ -(z & 1)).reshape(head["rows"], head["cols"]), axis=0), axis=1) * head["scale"]

    def at(p):
        u, v = np.clip((p[:, 0] - head["x0"]) / head["cell"], 0, head["cols"] - 1), np.clip((-p[:, 1] - head["z0"]) / head["cell"], 0, head["rows"] - 1)
        c, r = np.minimum(u.astype(int), head["cols"] - 2), np.minimum(v.astype(int), head["rows"] - 2)
        fu, fv = u - c, v - r
        return (h[r, c] * (1 - fu) + h[r, c + 1] * fu) * (1 - fv) + (h[r + 1, c] * (1 - fu) + h[r + 1, c + 1] * fu) * fv
    return head, at


def for_bikes(s):
    """A cycle path, also one of slabs or gravel; and a footway that has to lie as level."""
    return s["t"] == "road" and (s["c"] == "cycleway" or s["c"] == "path" and bool(s.get("w")) or bridges_over_streets.at_foot(s))


def half_width(s):
    """m from the middle to where the bed ends, with the pavement or verge that is as level as the lanes; and to the edge of the lanes or the track, 0 for a cycle path."""
    if s["t"] == "rail":
        return 1.6, 1.6
    if for_bikes(s):
        return s.get("w", PATH) / 20 + VERGE, 0
    lanes = (s["w"] / 10 if s.get("w") else WIDTH[s["c"]]) / 2
    return lanes + (0.8 if s["c"] in ("motorway", "trunk", "service") else WALK), lanes


def outside(line):
    """The parts of a track that do not run through one of TUNNELS, or into it."""
    for mouths in shapely.points(TUNNELS):
        if (shapely.distance(line, mouths) < 1).all():
            a, b = sorted(shapely.line_locate_point(line, mouths))
            return [part for part in (substring(line, 0, max(a - DEEP, 0)), substring(line, min(b + DEEP, line.length), line.length)) if part.length > STEP]
    return [line]


def off_bridges(s, line):
    """The pieces of a track without its bridges inside COURTS: the street below them lies as low as it was measured, whatever the track above it does."""
    pieces, at = [], 0
    for a, b in sorted(np.reshape(s.get("bs", []), (-1, 2)) / 10, key=lambda span: span[0]):
        if courts(*line.interpolate((a + b) / 2).coords[0]) > 0:
            pieces.append(substring(line, at, a))
            at = b
    return [piece for piece in [*pieces, substring(line, at, line.length)] if piece.length > STEP] if pieces else [line]


def streets(segments, which):
    """Places every STEP m on which, the numbers of segments: where, which way, half the width of the bed and of the lanes, street number; and rows of three in a line, also over the joints between segments."""
    P, D, W, drive, K, triples, ends = [], [], [], [], [], [], {}
    n = 0
    for k in which:
        s = segments[k]
        if s.get("tu") or s.get("br") or not (s["t"] == "rail" or s["t"] == "road" and s["c"] in WIDTH or for_bikes(s)):
            continue
        line = LineString(np.reshape(s["p"], (-1, 2)) / 10)
        for line in [part for piece in off_bridges(s, line) for part in outside(piece)] if s["t"] == "rail" else [line]:
            m = max(2, round(line.length / STEP))
            p = shapely.get_coordinates(shapely.line_interpolate_point(line, np.linspace(0, line.length, m + 1)))
            d = np.gradient(p, axis=0)
            P.append(p); D.append(d / np.maximum(np.hypot(*d.T), 1e-6)[:, None])
            for widths, half in zip((W, drive), half_width(s)):
                widths.append(np.full(m + 1, half))
            K.append(np.full(m + 1, k))
            i = np.arange(n, n + m + 1)
            triples.append(np.stack([i[:-2], i[1:-1], i[2:]], axis=1))
            for end, near in ((i[0], i[1]), (i[-1], i[-2])):
                ends.setdefault(tuple(np.round(P[-1][end - n], 1)) + (s["t"],), []).append((end, near))
            n += m + 1
    P, D = np.concatenate(P), np.concatenate(D)
    same = []
    for at in ends.values():
        for a, (e, near) in enumerate(at):
            for f, far in at[a + 1:]:
                same.append((e, f))
                if ((P[near] - P[e]) * (P[far] - P[f])).sum() < 0:  # straight on
                    triples.append(np.array([[near, e, far]]))
    return P, D, np.concatenate(W), np.concatenate(drive), np.concatenate(K), np.concatenate(triples), np.array(same)


def below(P, K, segments, y0, ends, under_streets, data, raw):
    """How much each place needs its measured height, 0..1: right below a bridge, on a street above or in front of an underpass, or where the grid is far off;
    how much higher than the grid its bed comes to lie; and how much it belongs to a car park, 0..1. ends: shapes near which only what is right below a bridge moves. under_streets: underpasses. Streets near them
    get their measured height, and cycle paths near them move as little as near ends."""
    decks = [line for s in segments if s.get("br") and not s.get("tu") and len(s["p"]) > 2 for line in [LineString(np.reshape(s["p"], (-1, 2)) / 10)]]
    roads = {k: LineString(np.reshape(segments[k]["p"], (-1, 2)) / 10) for k in np.unique(K)}
    over, under = shapely.STRtree(decks), np.zeros(len(P))
    for k, line in roads.items():
        spots = [shapely.get_coordinates(line.intersection(decks[i])) for i in over.query(line, predicate="crosses")]
        if spots:
            i = np.flatnonzero(K == k)
            far = cKDTree(np.concatenate(spots)).query(P[i])[0]
            under[i] = smooth((UNDER[1] - far) / (UNDER[1] - UNDER[0]))
    real = Ground(raw, json.loads((data / "meta.json").read_text())["origin"])
    z, known = real.at(P[:, 0], P[:, 1], soft=False)
    scan = np.where(known, np.maximum(z - QUAY, 0), 1e6)
    turn = np.arange(8) * np.pi / 4
    around, seen = real.at(P[:, 0] + LEVEL[0] * np.cos(turn)[:, None], P[:, 1] + LEVEL[0] * np.sin(turn)[:, None], soft=False)
    around = np.maximum(np.vstack([around, z]) - QUAY, 0)
    level = known & seen.all(axis=0) & (np.ptp(around, axis=0) < LEVEL[1]) & (scan > 0.1)
    beside = real.at(P[:, 0] + CAR_PARK[0] * np.cos(turn)[:, None], P[:, 1] + CAR_PARK[0] * np.sin(turn)[:, None], soft=False)[0]
    parked = shapely.STRtree(car_parks(data)).query_nearest(shapely.points(P), return_distance=True, all_matches=False)[1] < AISLE
    bays = known & parked & (np.ptp(np.vstack([beside, z]), axis=0) < CAR_PARK[1])
    bike, tram = (np.array(a)[K] for a in ([for_bikes(s) for s in segments], [s["t"] == "rail" and s["c"] == "tram" for s in segments]))
    tram &= courts(*P.T, SPARED) == 0
    some, full = np.where(bays, np.reshape(BAYS, (2, 1)), np.where(level | bike | tram, np.reshape(BUMP, (2, 1)), np.reshape(WRONG, (2, 1))))
    rail, train, low = (np.array(a)[K] for a in ([s["t"] == "rail" for s in segments], [s["c"] == "standard_gauge" for s in segments], [s.get("lv", 0) < 0 for s in segments]))
    low &= rail
    slow = np.where(train | low, TRAIN, 1)
    z = scan.copy()
    # What is left of a bridge on the scan, or a wall at the end of a street, is no hill to ride over.
    for k in roads:
        i = np.flatnonzero(K == k)
        along = np.r_[0, np.cumsum(np.hypot(*np.diff(P[i], axis=0).T))]
        deck = np.zeros(len(i), bool)  # the ground below a bridge is no measure for the bank it starts from
        for a, b in np.reshape(segments[k].get("bs", []), (-1, 2)) / 10:
            deck |= (along > a) & (along < b)
        z[i] = np.minimum(z[i], (np.where(deck, np.inf, z[i]) + STEEPEST[rail[i[0]] * 1] * np.abs(along[:, None] - along)).min(axis=1))
    off = np.where(known, z - y0, 0)
    under *= smooth(-off / LOW - 1)
    # Beside a cliff or a dock the grid is far off, also without a bridge.
    # But a drop at one end does not cut a street down where both the scan and the grid lie higher.
    bed = np.where(known, np.maximum(z, np.minimum(scan, y0)) - y0, 0)
    tree = cKDTree(P)

    def begins(much):
        return np.where(slow > 1, eased(tree, P, much, EASE * TRAIN), eased(tree, P, much, EASE))

    wrong = begins(smooth((np.abs(bed) - some) / (full - some)))
    # Whether a path fits below a street, and comes up before the next one, hangs on a metre. Farther out the street runs on to the grid, gently.
    drives = np.flatnonzero(~bike & ~rail & known)
    i, far = shapely.STRtree(under_streets).query_nearest(shapely.points(P[drives]), max_distance=UNDER[0] + ENDS[2], return_distance=True, all_matches=False)
    i = drives[i[0]]
    wrong[i] = np.maximum(wrong[i], smooth(1 - (far - UNDER[0]) / np.clip(2 * ENDS[1] * np.abs(bed[i]), UNDER[1] - UNDER[0], ENDS[2])))
    pace = np.where(bike, PASSES, slow)
    for shapes, whose, slower in (
        (ends, np.arange(len(P)), pace),
        (under_streets, np.flatnonzero(bike), pace),
        (shapely.points(TUNNELS.reshape(-1, 2)), np.flatnonzero(rail), np.ones(len(P))),
    ):
        i, far = shapely.STRtree(shapes).query_nearest(shapely.points(P[whose]), max_distance=ENDS[2] * TRAIN + 5, return_distance=True, all_matches=False)
        i = whose[i[0]]
        wrong[i] *= smooth((far - 5) / np.clip(ENDS[1] * np.abs(bed[i]), ENDS[0], ENDS[2]) / slower[i])
    # Two tracks side by side lie at about one height; where the scan has metres between them, something else was measured (Olskroken).
    i, j = cKDTree(P[rail]).query_pairs(SIDEWAYS, output_type="ndarray").T
    i, j = np.flatnonzero(rail)[i], np.flatnonzero(rail)[j]
    apart = 1.0 * (low & (scan - z > OVER))
    odd = np.abs(z[i] - z[j]) > 0.25 * np.hypot(*(P[i] - P[j]).T) + 2
    apart[i[odd]] = apart[j[odd]] = 1
    wrong *= 1 - rail * begins(apart)
    wrong = np.maximum(wrong, eased(tree, P, courts(*P.T) * known, SPREAD))
    wrong = np.maximum(under, wrong)
    return wrong, under * off + (wrong - under) * bed, eased(tree, P, parked * 1.0, SPREAD)


def mouths(tunnels):
    """The ends of these tunnels, but for one that ends below a court: that is deep there. So is a fork, where three or more pieces meet."""
    out, lines = [], shapely.get_parts(shapely.line_merge(shapely.MultiLineString(tunnels)))
    tips = Counter(tip for line in lines for tip in (line.coords[0], line.coords[-1]))
    for line in lines:
        first, last = (tips[line.coords[i]] < 3 for i in (0, -1))  # whether it comes out there
        if first and last and line.length < 2 * MOUTH:
            out.append(line)
            continue
        if first:
            out.append(substring(line, 0, min(MOUTH, line.length)))
        if last:
            out.append(substring(line, max(line.length - MOUTH, 0), line.length))
    return [e for e in out if not courts(*shapely.get_coordinates(e).T).any()]


def eased(tree, P, much, reach):
    """much, 0..1, and what the places within reach have of it, fading out."""
    out, some = much.copy(), np.flatnonzero(much > 0)
    pairs = tree.sparse_distance_matrix(cKDTree(P[some]), reach, output_type="coo_matrix")
    np.maximum.at(out, pairs.row, much[some][pairs.col] * smooth(1.4 * (1 - pairs.data / reach)))
    return out


def courts(x, y, boxes=(*COURTS, *SLOPES)):
    """How far each place is inside one of these, 0..1."""
    return np.max([smooth(np.minimum.reduce([x - w, e - x, y - s, n - y]) / SOFT) for w, s, e, n in boxes], axis=0)


def floors(x, y, z):
    """The ground z with FLOORS in it, and where they changed it."""
    new = z.copy()
    for e, n, r, level in FLOORS:
        away = np.hypot(x - e, y - n) - r
        new[away < FLOOR_OUT[0]] = level - QUAY
        cut = away < FLOOR_OUT[1]
        new[cut] = np.minimum(new[cut], level - QUAY)
    return new, new != z


def car_parks(data):
    """The car parks, and the rows of bays that lie outside of them. In whole decimetres a small hole can shrink to a point: left out."""
    areas, rows = json.loads((data / "car-parks.json").read_text())["areas"], json.loads((data / "bays.json").read_text())["rows"]
    lines = shapely.linestrings(np.array([[r[:2], r[2:4]] for r in rows]) / 10)
    return [Polygon(np.reshape(a[0], (-1, 2)) / 10, [np.reshape(r, (-1, 2)) / 10 for r in a[1:] if len(r) > 4]).buffer(0) for a in areas] + list(shapely.buffer(lines, 3))


def crags(head, ground, data, raw, right):
    """How much each point of the fine grid belongs to a rock face that the big grid rounds off, or to one of COURTS, 0..1; how much to a yard that the
    big grid is far off in; how much higher the real ground is there; in what steps, cm, it is kept; and where houses stand.
    right: the places of streets, tracks and cycle paths that get their measured height."""
    fine, meta = head["cell"] / N, json.loads((data / "meta.json").read_text())
    west, south, east, north = meta["extent_m"]
    X, Y = np.meshgrid(head["x0"] + np.arange((head["cols"] - 1) * N + 1) * fine, -(head["z0"] + np.arange((head["rows"] - 1) * N + 1) * fine))
    z, known = Ground(raw, meta["origin"]).at(X, Y, soft=False)
    z, floor = floors(X, Y, np.maximum(z - QUAY, 0))
    off = np.where(known, z - ground(np.stack([X.ravel(), Y.ravel()], axis=1)).reshape(X.shape), 0)
    side = np.minimum(np.minimum(X - X[0, 0], X[0, -1] - X), np.minimum(Y[0, 0] - Y, Y - Y[-1, 0]))
    inner = smooth(np.minimum(ndi.distance_transform_edt(known) * fine, side) / RIM)  # the scan ends at the city's border, and nothing moves where the height grid ends
    done = smooth(np.minimum(np.minimum(X - west, east - X), np.minimum(north - Y, Y - south)) / RIM + EDGE / RIM)
    slope = np.hypot(*np.gradient(ndi.gaussian_filter(z, 4 / fine), fine))
    much = np.where(known, smooth((slope - CRAG[0]) / (CRAG[1] - CRAG[0])) * smooth((np.abs(off) - ROUND[0]) / (ROUND[1] - ROUND[0])), 0)
    part, _ = ndi.label(much > 0.3)
    much *= (np.bincount(part.ravel()) * fine * fine >= FACE)[part] * (part > 0)
    # The whole face, from below its foot to behind its edge, not only the spots that are off
    much = ndi.gaussian_filter(ndi.grey_dilation(much, footprint=np.hypot(*np.mgrid[-3:4, -3:4]) <= 3.2), 1.0)
    court = np.maximum(courts(X, Y), floor)
    grid, houses, tilted, plots, tall = z - off, *(Image.new("1", X.shape[::-1]) for _ in range(4))
    sheds = []
    for b in json.loads((data / "buildings.json").read_text())["buildings"]:
        q = np.reshape(b["r"][0], (-1, 2)) / 10
        q = np.stack([(q[:, 0] - X[0, 0]) / fine, (Y[0, 0] - q[:, 1]) / fine], axis=1)
        real, was, wrong = (ndi.map_coordinates(a, q.T[::-1], order=1, mode="nearest") for a in (z, grid, off))
        for image, drawn in ((houses, True), (tilted, np.ptp(real) > np.ptp(was) + 1), (plots, np.abs(wrong).max() > PLOT), (tall, b["h"] / 10 >= SHED[0])):
            if drawn: ImageDraw.Draw(image).polygon([tuple(a) for a in q], fill=1, outline=1)
        if b["h"] / 10 < SHED[0]: sheds.append((real.min() + SHED[1] * b["h"] / 10, [tuple(a) for a in q]))

    def large(where, least):
        part, _ = ndi.label(where)
        return where & (np.bincount(part.ravel()) * fine * fine >= least)[part]

    # What is far off in the play area or by a house, as a whole: cut off halfway it left a cliff on a hill, and a pit in a road
    to_house = ndi.distance_transform_edt(~np.array(houses)) * fine
    amiss = large(known & (ndi.gaussian_filter(np.abs(off), 0.8) > OFF), LAWN)
    part, _ = ndi.label(amiss)
    spared = courts(X, Y, SPARED)
    amiss &= np.isin(part, part[(to_house < YARD) | (X > west) & (X < east) & (Y > south) & (Y < north)])
    amiss &= (spared == 0) | large(amiss & (to_house < YARD), LAWN)
    inner *= np.maximum(done, (1 - spared) * np.maximum(smooth(1 - (to_house - OUTER[0]) / OUTER[1]), smooth(1 - ndi.distance_transform_edt(~amiss) * fine / FADE)))
    much = np.maximum(much * inner, court * known)
    top = Image.new("F", X.shape[::-1], 1e4)  # how high the ground may lie at low houses; where two meet, the lower counts
    for up, q in sorted(sheds, reverse=True): ImageDraw.Draw(top).polygon(q, fill=up, outline=up)
    top, beside = np.array(top), ndi.maximum_filter(np.array(tall), 3)  # the corners of a taller house next to one keep their height, or it would sink
    top = np.maximum(np.where(beside, top, ndi.minimum_filter(top, 3)), z - DUG)
    covers = known & (np.maximum(z, grid) > top + 0.1)
    off = np.where(covers, np.minimum(z, top) - grid, off)
    far = ndi.gaussian_filter(np.abs(off), 0.8)
    flat = 2 * round(LEVEL[0] / fine) + 1
    level = known & (z > 0.1) & (ndi.maximum_filter(z, flat) - ndi.minimum_filter(z, flat) < LEVEL[1])

    beside = np.ones(X.shape, bool)  # a street that lies right again needs ground to lie on, or it runs in a ditch or on a dam
    row, col = np.round((Y[0, 0] - right[:, 1]) / fine).astype(int), np.round((right[:, 0] - X[0, 0]) / fine).astype(int)
    on = (row >= 0) & (row < X.shape[0]) & (col >= 0) & (col < X.shape[1])
    beside[row[on], col[on]] = False
    beside = known & (z > 0.1) & (ndi.distance_transform_edt(beside) * fine < YARD)
    level = large((level | beside) & (far > BUMP[0]), SQUARE)
    wrong = amiss & (far > OFF) | level
    yard = smooth(1 - ndi.distance_transform_edt(~wrong) * fine / FADE)
    bays = Image.new("1", X.shape[::-1])
    for shape in car_parks(data):
        for part in shapely.get_parts(shape):
            q = np.array(part.exterior.coords)
            ImageDraw.Draw(bays).polygon([tuple(a) for a in np.stack([(q[:, 0] - X[0, 0]) / fine, (Y[0, 0] - q[:, 1]) / fine], axis=1)], fill=1)
    plots = np.array(plots) | covers | large(np.array(bays) & known & (ndi.maximum_filter(z, 3) - ndi.minimum_filter(z, 3) < CAR_PARK[1]) & (np.abs(off) > BAYS[0]), SQUARE)
    yard = np.maximum(yard, smooth(1 - (ndi.distance_transform_edt(~plots) * fine - ROUND_IT[0]) / ROUND_IT[1])) * inner * (1 - courts(X, Y, UNDUG))
    most = np.where(np.array(tilted), GENTLY, CLIMB)
    return np.where(much > 0.02, much, 0), np.where(yard > 0.02, yard, 0), np.clip(off, -most, most), np.where((court > 0) | ndi.binary_dilation(level, iterations=2), FINE, COARSE), np.array(houses)


def dead_ends(segments, places):
    """For each place near the end of a street where no other bed, bridge or tunnel goes on: where that end is, and which way out it points; no way elsewhere. Twice: a short street has two."""
    P, D, _, _, K, _, _ = places
    on = set(K.tolist()) | {k for k, s in enumerate(segments) if s.get("br") or s.get("tu")}
    met = Counter(q for k in on for q in {tuple(q) for q in np.reshape(segments[k]["p"], (-1, 2))})
    tip, out = np.stack([P, P]), np.zeros((2, *P.shape))
    first = np.flatnonzero(np.r_[True, K[1:] != K[:-1]])
    for a, b in zip(first, np.r_[first[1:], len(K)]):
        line = np.reshape(segments[K[a]]["p"], (-1, 2))
        for e, end, at, way in ((0, line[0], a, -1), (1, line[-1], b - 1, 1)):
            if segments[K[a]]["t"] == "road" and met[tuple(end)] == 1 and np.hypot(*(P[at] - end / 10)) < 0.1:
                near = np.arange(a, b)[np.abs(np.arange(a, b) - at) * STEP < TIP]
                tip[e, near], out[e, near] = P[at], way * D[at]
    return tip, out


def beds(data, raw, ground, segments, places, free, ends, under_streets, solid):
    """How much each place asks to be levelled, how high its bed lies, and how much it needs its measured height.
    solid: these three for the first of the places, which stay as they are. ends, under_streets: as for below."""
    P, D, W, _, K, triples, same = places
    west, south, east, north = json.loads((data / "meta.json").read_text())["extent_m"]
    bike = np.array([for_bikes(s) for s in segments])[K]
    far = np.where(bike, W, SIDE)
    side = np.stack([-D[:, 1], D[:, 0]], axis=1) * far[:, None]
    tilt = np.abs(ground(P + side) - ground(P - side)) / (2 * far)

    # How much each place asks to be levelled: its own tilt, or that of a place near it
    own = np.clip((tilt - TILT[0]) / (TILT[1] - TILT[0]), 0, 1)
    tree = cKDTree(P)
    # Two highways that part or join share their lanes for a while: at different heights there would be a step, in a cutting even a wall.
    fast = np.array([s["c"] in ("motorway", "trunk") for s in segments])[K]
    i, j = tree.query_pairs(LANES, output_type="ndarray").T
    step = np.abs(ground(P)[i] - ground(P)[j])
    shared = fast[i] & fast[j] & (K[i] != K[j]) & (np.abs(((P[i] - P[j]) * D[i]).sum(axis=1)) < STEP * 0.6) & (np.abs((D[i] * D[j]).sum(axis=1)) > 0.9)
    for a in (i, j):
        np.maximum.at(own, a[shared], np.clip(step[shared] / STEP_UP - 1, 0, 1))
    ask = eased(tree, P, own, SPREAD)
    inside = (P[:, 0] > west - EDGE) & (P[:, 0] < east + EDGE) & (P[:, 1] > south - EDGE) & (P[:, 1] < north + EDGE)
    y0, n = ground(P), len(P)
    under, higher, parked = below(P, K, segments, y0, ends, under_streets, data, raw)
    up = higher > -0.1
    may = np.where(bike, free(P, up, KEEP), free(P, up))
    ask *= may * inside
    under *= inside
    y0 += higher * inside
    ask = np.maximum(ask, under * may)
    fixed = 0
    if solid:
        fixed = len(solid[0])
        ask[:fixed], y0[:fixed], under[:fixed] = solid

    # The height of the bed: that of the ground down the middle, ironed out, and the same for streets side by side
    rows = np.arange(len(triples))
    bend = sparse.csr_matrix((np.tile([1.0, -2.0, 1.0], (len(rows), 1)).T.ravel(), (np.tile(rows, 3), triples.T.ravel())), (len(rows), n))
    beside = tree.query_pairs(SIDEWAYS, output_type="ndarray")
    beside = beside[K[beside[:, 0]] != K[beside[:, 1]]]
    d = P[beside[:, 0]] - P[beside[:, 1]]
    near = ~bike[beside].any(axis=1) | (np.hypot(*d.T) < W[beside].sum(axis=1) + ABREAST)  # a cycle path further off may run higher up the hillside
    beside, d = beside[near], d[near]
    touch = beside[np.hypot(*d.T) < STEP * 0.55]  # where one street begins on another
    across = np.abs((d * D[beside[:, 0]]).sum(axis=1)) < STEP * 0.6  # abreast, not one after the other
    beside = beside[across]
    firm = np.where(bike[beside].sum(axis=1) == 1, TOGETHER, 2)
    wide = np.hypot(*d[across].T)
    steep = np.abs(np.diff(y0[beside], axis=1)[:, 0]) / np.maximum(wide, 1)
    firm = firm * (1 - ~bike[beside].any(axis=1) * under[beside].min(axis=1) * smooth((steep - TERRACE[0]) / (TERRACE[1] - TERRACE[0])))
    weight = np.concatenate([np.full(len(same) + len(touch), SMOOTH), firm * np.clip(1.5 - wide / SIDEWAYS, 0, 1), np.full(shared.sum(), 60.0)])
    tie = np.concatenate([same, touch, beside, np.stack([i, j], axis=1)[shared]])
    rows = np.arange(len(tie))
    link = sparse.csr_matrix((np.r_[np.ones(len(tie)), -np.ones(len(tie))], (np.tile(rows, 2), tie.T.ravel())), (len(tie), n))
    hold = 1 + 1e4 * (1 - ask) ** 2 + FIRM * courts(*P.T)  # a place that does not ask stays as it is
    even = sparse.diags(np.where(bike[triples[:, 1]], SMOOTH_PATH, SMOOTH))
    A = (sparse.diags(hold) + bend.T @ even @ bend + link.T @ sparse.diags(weight) @ link).tocsr()[fixed:]
    y, rest = y0.copy(), A[:, fixed:]
    y[fixed:], info = linalg.cg(rest, (hold * y0)[fixed:] - A[:, :fixed] @ y0[:fixed], x0=y0[fixed:], rtol=1e-8, maxiter=4000, M=sparse.diags(1 / rest.diagonal()))
    y = y0 + MOST * np.tanh((y - y0) / MOST)
    low, high = y0.copy(), y0.copy()
    pairs = tree.query_pairs(EVEN[0], output_type="ndarray").T
    for a, b in (pairs, pairs[::-1]):
        np.minimum.at(low, a, y0[b])
        np.maximum.at(high, a, y0[b])
    near = np.clip(y, low, high)
    y += parked * (near + EVEN[1] * np.tanh((y - near) / EVEN[1]) - y)
    print(f"{len(P)} places, {3 * (own > 0).sum() / 1000:.1f} km ask; solver {info}; bed {np.abs(ask * (y - ground(P))).max():.1f} m from the grid at most")
    return ask, y, under


def patch_bytes(at, patch, n):
    """One kind of patches in terrain-fine.bin, as described above, for the cells `at`, in order, with their corrections in cm."""
    d = np.diff(np.diff(patch, axis=1, prepend=0), axis=2, prepend=0).astype(np.int32)
    z = ((d << 1) ^ (d >> 31)).astype("<u2").ravel()
    return np.array([len(at), n], "<u4").tobytes() + np.diff(at, prepend=0).astype("<u4").tobytes() + (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()


def main(data, raw):
    head, ground = heights(data)
    segments = json.loads((data / "roads.json").read_text())["segments"]
    west, south, east, north = json.loads((data / "meta.json").read_text())["extent_m"]

    # Where nothing moves
    keep, decks, tunnels, passages = {"bridge": [], "landing": [], "tunnel": [], "water": [], "pool": [], "tram": []}, [], [], []
    for s in segments:
        if (s.get("br") or s.get("tu")) and len(s["p"]) > 2 and not bridges_over_streets.over_cutting(s):
            line = LineString(np.reshape(s["p"], (-1, 2)) / 10)
            if s.get("tu"):
                (passages if s.get("fl") else tunnels).append(line)
            else:  # near its ends a deck lies on the ground, as wide as it is; farther out it is high above what passes below
                half, q = s["w"] / 20 if s.get("w") else WIDTH.get(s["c"], 3) / 2, np.reshape(s["p"], (-1, 2)) / 10
                decks.append(line.buffer(half))
                for tip, back in ((q[0], q[1]), (q[-1], q[-2])):  # where the map ends, the game takes the bridge on to the hill (spanHills in src/bridges/plan.js)
                    if min(tip[0] - west, east - tip[0], tip[1] - south, north - tip[1]) < 1:
                        decks.append(LineString([tip, tip + (tip - back) / np.hypot(*(tip - back)) * 1.5 * EDGE]).buffer(half))
                for near, long in zip(("landing", "bridge"), LANDS):
                    for end in (substring(line, 0, long), substring(line, -long, line.length)) if line.length > long else (line,):
                        keep[near].append(end.buffer(half, cap_style="flat"))
    spans = [substring(LineString(np.reshape(s["p"], (-1, 2)) / 10), a, b) for s in segments for a, b in np.reshape(s.get("bs", []), (-1, 2)) / 10]  # bridges that are a part of a longer line
    by_bridge = shapely.distance(passages, shapely.union_all(decks + spans)) < UNDER[0]  # its edges hang on the ground as it is: there an underpass holds the streets too
    below_streets = []
    for line, near in zip(passages, by_bridge):
        (tunnels if near else below_streets).append(line)
    keep["tunnel"] = mouths(tunnels)
    keep["underpass"] = mouths(below_streets)  # these hold only the cycle paths: the street above lies as high as it was measured, and ways_down digs the paths in front
    keep["tram"] = [m for m in shapely.points(TUNNELS.reshape(-1, 2)) if not courts(m.x, m.y)]  # the measured cutting reaches past the wall at Chalmers, which would leave a notch in it. COURTS come first
    for w in json.loads((data / "water.json").read_text())["water"]:
        if "r" in w:
            keep["pool" if w["c"] == "swimming_pool" else "water"].append(Polygon(np.reshape(w["r"][0], (-1, 2)) / 10, [np.reshape(r, (-1, 2)) / 10 for r in w["r"][1:]]).buffer(0))

    def free(p, up, kinds=[k for k in KEEP if k != "underpass"], water=KEEP["water"]):
        """How far each place may move, 0..1, by these kinds of KEEP. up: which of them would rise. Underpasses only if asked for: they hold nothing but cycle paths. water: its two distances."""
        out, points = np.ones(len(p)), shapely.points(p)
        for k in kinds:
            none, full = water if k == "water" else KEEP[k]
            i, far = shapely.STRtree(keep[k]).query_nearest(points, max_distance=full, return_distance=True, all_matches=False)
            if k == "water":
                brink = shapely.distance(points[i[0]], BRINK[0]) < BRINK[1]
                none, full = np.where(brink, BRINK[2], none), np.where(brink, BRINK[3], full)
            much = smooth((far - none) / (full - none))
            if k == "tram":
                much = np.maximum(much, courts(*p[i[0]].T))
            out[i[0]] = np.minimum(out[i[0]], much if k != "bridge" else np.where(up[i[0]], much, 1))
        return out

    # The streets and tracks first, as if there were no cycle paths; then the paths too, which come to the streets as they lie
    of_bikes = np.array([for_bikes(s) for s in segments])
    solid = None
    for which in (np.flatnonzero(~of_bikes), np.argsort(of_bikes, kind="stable")):
        places = streets(segments, which)
        solid = ask, y, under = beds(data, raw, ground, segments, places, free, keep["bridge"] + keep["tunnel"] + keep["pool"], keep["underpass"], solid)
    P, _, W, drive, K = places[:5]
    bike = of_bikes[K]
    tip, out = dead_ends(segments, places)

    # The ground on the fine grid
    cell, cols, fine = head["cell"], head["cols"], head["cell"] / N
    reach = W.max() + FILL[1]
    active = P[ask > 0.02]
    lattice = set()
    span = int(np.ceil(reach / fine))
    base = np.round(np.stack([(active[:, 0] - head["x0"]) / fine, (-active[:, 1] - head["z0"]) / fine], axis=1)).astype(int)
    for a in range(-span, span + 1):
        for b in range(-span, span + 1):
            if a * a + b * b <= (span + 1) ** 2:
                lattice.update(map(tuple, np.unique(base + (a, b), axis=0)))
    much, yard, off, steps, houses = crags(head, ground, data, raw, P[under > 0.5])
    lattice.update(map(tuple, np.argwhere(np.maximum(much, yard) > 0)[:, ::-1]))
    real = Ground(raw, json.loads((data / "meta.json").read_text())["origin"])
    down = ways_down(segments, real)
    D = down[0]
    base = np.round(np.stack([(D[:, 0] - head["x0"]) / fine, (-D[:, 1] - head["z0"]) / fine], axis=1)).astype(int)
    span = int(np.ceil((down[1].max() + BANK[1]) / fine))
    lattice.update((int(c) + a, int(r) + b) for c, r in np.unique(base, axis=0) for a in range(-span, span + 1) for b in range(-span, span + 1))
    for _, middle, half, _, _ in bridge_ramps.RAMPS:
        w, s, e, n = LineString(middle).buffer(half + bridge_ramps.OUT + bridge_ramps.SOFT).bounds
        lattice.update((c, r) for c in range(int((w - head["x0"]) / fine), int((e - head["x0"]) / fine) + 2) for r in range(int((-n - head["z0"]) / fine), int((-s - head["z0"]) / fine) + 2))
    L = np.array(sorted(lattice))
    Q = np.stack([head["x0"] + L[:, 0] * fine, -(head["z0"] + L[:, 1] * fine)], axis=1)
    old, streets_, total, sum_, least = ground(Q), cKDTree(P), np.zeros(len(Q)), np.zeros(len(Q)), np.full(len(Q), 1e9)
    # Above an underpass that is not near a bridge, between its mouths and beside the streets, lies the bank that the scan has. The paths have no say there, nor right in front of it, where ways_down digs.
    may = free(P, None, ["underpass"])  # asked only for the paths
    roof, points = np.zeros(len(Q)), shapely.points(Q)
    for line in below_streets:
        at = shapely.line_locate_point(line, points)
        roof = np.maximum(roof, np.clip(np.minimum(at, line.length - at) / (fine / 2), 0, 1) * (1 - smooth(shapely.distance(line, points) / LANDS[1] - 1)))
    lies, known = real.at(*P.T, soft=False)
    error = np.where(known, np.abs(ground(P) + ask * (y - ground(P)) - np.maximum(lies - QUAY, 0)), 1e3)  # how far a street is off its measured height
    missed = np.zeros(len(Q))  # the same for the streets beside each place
    for part in np.array_split(np.arange(len(Q)), max(1, len(Q) // 20000)):
        m = cKDTree(Q[part]).sparse_distance_matrix(streets_, reach, output_type="coo_matrix")
        q, j, far = part[m.row], m.col, m.data
        edge = np.maximum(np.maximum(far - W[j], ((Q[q] - tip[:, j]) * out[:, j]).sum(axis=2).max(axis=0)) - fine * 0.6, 0)  # the bed's own corners are level too
        w = 1 / (edge + 0.7) ** 3 / (far + 1.5) ** 3
        lanes = np.zeros(len(Q), bool)
        lanes[q[far < drive[j]]] = True
        w[bike[j] & lanes[q]] *= 0.05  # there the street or track decides
        say = np.where(bike[j], (1 - roof[q]) * may[j], 1)
        w *= say
        np.add.at(total, q, w)
        np.add.at(sum_, q, w * ask[j] * (y[j] - old[q]))
        np.add.at(missed, q, w * error[j])
        np.minimum.at(least, q, edge + reach * (1 - say))
    missed = np.divide(missed, total, out=np.full(len(Q), 1e9), where=total > 0)
    move = np.divide(sum_, total, out=np.zeros(len(Q)), where=total > 0)
    wide = np.where(move > 0, np.clip(move * 4.5, *FILL), np.clip(-move * 2.2, *BANK))
    move *= (1 - smooth(least / wide)) * free(Q, move > 0)
    row, col = np.clip(L[:, 1], 0, much.shape[0] - 1), np.clip(L[:, 0], 0, much.shape[1] - 1)
    rock = much[row, col] * smooth((least - BESIDE[0]) / (BESIDE[1] - BESIDE[0]))
    rock = np.maximum(rock, yard[row, col] * smooth((least - BESIDE[0]) / np.maximum(BESIDE[1] - BESIDE[0], MEET * np.minimum(np.abs(off[row, col] - move), MISSED * missed + CLIMB * courts(*Q.T, SPARED)))))
    paths = [LineString(np.reshape(s["p"], (-1, 2)) / 10).buffer((s["w"] / 10 if s.get("w") else 3) / 2) for s in segments
             if s["t"] == "road" and s["c"] not in WIDTH and s["c"] != "steps" and not s.get("br") and not s.get("tu")]
    clear = smooth((shapely.STRtree(paths).query_nearest(shapely.points(Q), return_distance=True, all_matches=False)[1] - BESIDE[0]) / (BESIDE[1] - BESIDE[0]))
    up = off[row, col] > move
    rock *= np.maximum(free(Q, up), free(Q, up, water=SHORE) * clear)
    rock *= smooth((shapely.STRtree(decks).query_nearest(shapely.points(Q), return_distance=True, all_matches=False)[1] - DECKS[0]) / (DECKS[1] - DECKS[0]))
    stairs = [LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in segments if s["t"] == "road" and s["c"] == "steps" and not s.get("br") and not s.get("tu")]
    low = np.stack(np.meshgrid(head["x0"] + np.arange(much.shape[1]) * fine, -(head["z0"] + np.arange(much.shape[0]) * fine)), axis=-1)
    low = ground(low.reshape(-1, 2)).reshape(much.shape)
    new = low.copy()
    new[row, col] += move + rock * (off[row, col] - move)

    def slope(line, field):
        p = shapely.get_coordinates(shapely.line_interpolate_point(line, np.arange(0, line.length + 1)))
        y = ndi.map_coordinates(field, [(-p[:, 1] - head["z0"]) / fine, (p[:, 0] - head["x0"]) / fine], order=1, mode="nearest")
        return np.abs(y[2:] - y[:-2]).max(initial=0) / 2

    walls = [s for s in stairs if slope(s, new) > max(STEPS, slope(s, low) + 0.1)]
    print(f"{len(walls)} stairs would get too steep:", [tuple(int(v) for v in s.coords[0]) for s in walls])
    most = CLIMB
    if walls:
        near = shapely.STRtree(walls).query_nearest(shapely.points(Q), return_distance=True, all_matches=False)[1]
        most = GENTLY + (CLIMB - GENTLY) * smooth((near - BY_STAIR[0]) / (BY_STAIR[1] - BY_STAIR[0]))
    move += rock * (np.clip(off[row, col], -most, most) - move)
    # In COURTS, a cliff that ends below a house: between two points of the grid it would come out of the wall. Level ground outside goes on level to the wall and
    # just under it. Not in the whole city: there it lowers the corners of 500 houses that stand right.
    new = low.copy()
    new[row, col] += move
    clear_of = ndi.distance_transform_edt(~houses) > 1.5
    foot, top = ndi.minimum_filter(np.where(clear_of, new, np.inf), 5), ndi.maximum_filter(np.where(clear_of, new, -np.inf), 5)
    level = top - foot < FOOT[0]
    cliff = houses & level & (new - foot > FOOT[1])
    cliff |= ndi.binary_dilation(cliff, np.ones((3, 3))) & ~houses & level & (new > foot)
    move += np.where(cliff, foot - new, 0)[row, col] * smooth((least - BESIDE[0]) / (BESIDE[1] - BESIDE[0])) * (courts(*Q.T, COURTS) > 0)
    print(f"{(rock > 0.5).sum() * fine * fine / 1e4:.1f} ha of rock faces and yards")

    # In front of an underpass the paths, or the street if it is one's tunnel, go down to its floor. The other streets beside and above it stay where they are, with their pavements.
    far, i = cKDTree(D).query(Q, distance_upper_bound=down[1].max() + BANK[1])
    i = np.minimum(i, len(D) - 1)
    dig = old + move - down[2][i]

    def room(on):  # m to the nearest of these streets and tracks
        far, j = cKDTree(P[on]).query(Q, k=8, distance_upper_bound=20)
        return (far - np.append(W[on], 0)[np.minimum(j, on.sum())]).min(axis=1) - fine / 2  # that far, or the edge sags

    # Where a street goes down itself, it is only the others that stay
    clear = np.where(down[4][i] < 0, room(drive > 0), room((drive > 0) & ~np.isin(K, down[4])))
    dig = np.where(np.isfinite(far), np.maximum(dig, 0) * down[3][i] * (1 - smooth(np.maximum(far - down[1][i] - VERGE - fine * 0.6, 0) / np.clip(np.maximum(dig, 0) * 2.2, *BANK))) * smooth(clear / fine), 0)
    for s in segments:  # the hill over a street's tunnel stays: its front is a wall
        if s.get("fl") and s["c"] in STREETS:
            line = LineString(np.reshape(s["p"], (-1, 2)) / 10)
            at = shapely.line_locate_point(line, points)
            dig = np.where(shapely.distance(line, points) < BANK[1] * 2, dig * (1 - np.clip(np.minimum(at, line.length - at) / fine, 0, 1)), dig)
    move -= dig
    move += roof * smooth(clear / fine) * (off[row, col] - move)
    print(f"{(dig > 0.3).sum() * fine * fine:.0f} m2 dug out in front of underpasses, {dig.max():.1f} m at most")
    # Beside a bridge's ramp between walls the ground is flat; the big grid has a heap there.
    flat, y = bridge_ramps.beside(Q, lambda p: np.maximum(real.at(*p.T, soft=False)[0] - QUAY, 0))
    move += flat * (y - old - move)
    for w, south, e, n, top in FLAT:
        inside = (Q[:, 0] >= w) & (Q[:, 0] <= e) & (Q[:, 1] >= south) & (Q[:, 1] <= n)
        move = np.where(inside, np.minimum(move, top - old), move)
    for middle, half, soft in CLIMBS:
        line = LineString(middle)
        want = shapely.get_z(shapely.line_interpolate_point(line, shapely.line_locate_point(line, points))) - old
        much = 1 - smooth((shapely.distance(line, points) - half) / soft)
        move += much * (want - move)
    steps = np.where((rock > 0.02) & (least > BESIDE[0] + fine) & (flat == 0), steps[row, col], 1)
    cm = (np.round(move * 100 / steps) * steps).astype(int)
    cm[(steps == COARSE) & (np.abs(cm) <= COARSE)] = 0  # the last step at the rim: a tenth of all patches had nothing else

    # Patches: the cells of the big grid with anything in them. Outside of them all is 0, so their outer edges have to be as well.
    field = {(c, r): v for (c, r), v in zip(map(tuple, L), cm) if abs(v) > 3}
    cells = set()
    for c, r in field:
        for a in ({c // N, (c - 1) // N}):
            for b in ({r // N, (r - 1) // N}):
                cells.add((b, a))
    cells = np.array(sorted(cells))
    patch = np.array([[[field.get((a * N + i, b * N + j), 0) for i in range(N + 1)] for j in range(N + 1)] for b, a in cells])
    worth = np.abs(patch).max(axis=(1, 2)) > 3
    cells, patch = cells[worth], patch[worth]
    at = cells[:, 0] * cols + cells[:, 1]
    packed = pack(patch_bytes(at, patch, N))
    (data / "terrain-fine.bin").write_bytes(packed)
    print(f"{len(at)} patches, {len(packed)} bytes, moved {np.abs(patch).max() / 100:.1f} m at most")


def all_patches(data, raw):
    """The whole of terrain-fine.bin, with what other files add to it."""
    import far_cuttings, kvarnberget, skate_park, sharp_steps  # they import this file, so not at the top; and before main(), so that a missing package stops it before anything is written
    main(data, raw)
    far_cuttings.main(data, raw)
    skate_park.main(data, raw)
    kvarnberget.ground(data)
    sharp_steps.main(data, raw)


if __name__ == "__main__":
    all_patches(*[pathlib.Path(a) for a in (sys.argv[1:] + ["public/data", "data-raw"][len(sys.argv) - 1:])[:2]])
