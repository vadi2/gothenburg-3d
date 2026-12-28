"""The rest of Mölndal's west, x 0 to 1000 from z 4980 south: the villas at Strågatan, the farms and houses of Fässbergs by, the car dealers on Jolengatan and the works on Alfagatan (T63). Eklanda, in the middle of it, is eklanda.py's.

Usage: python3 -I pipeline/fassberg.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data; needs what eklanda.py needs)
Then:  python3 -I pipeline/far_houses.py RAW_DIR DATA_DIR lists

Sources: outlines, streets and paths from Overture Maps (OpenStreetMap), into RAW_DIR/fassberg; the City of Gothenburg's aerial photo of 2021 (CC0), into RAW_DIR/west, as far as it reaches: PHOTO.
Read off the photo: the roofs of the farms, the garden centre and the halls there, their yards and rows of cars. Elsewhere no free photo from above was found: which house is a barn is by its size, and the roofs are red tiles,
as in the photos of the village in Mölndal's plan for the valley (Fördjupad översiktsplan för Fässbergsdalen, pages 14 and 17). Heights: OpenStreetMap has them for three of the works; those with a photo are by how far the roof lies from its foot in it; the others are a guess.
Writes pipeline/far/fassberg-houses.json and src/yards/fassberg-ground.js, as eklanda.py does. Running it twice changes nothing.
"""
import math, pathlib, sys

import pyarrow.parquet as pq
import shapely
from shapely.geometry import LineString, Point, Polygon, box

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import eklanda as ek
from western_villas import Photo, biggest, colour, words

AREA = 0, 4980, 1000, 6750  # x0, z0, x1, z1, m: a house belongs here if its middle does, and is not Eklanda's. The land of outskirts.bin ends at z 6752: the hall at (950, 6756) would hang over its edge
BEYOND = 50  # m east of AREA: the houses at that edge turn to the streets there as well, which are not drawn from here
PHOTO = (0, 4980, 612, 6750), (612, 6362, 850, 6750)  # x0, z0, x1, z1, m: so far the photo reaches
WRONG = [(641, 6427), (657, 6447), (687, 6418)]  # x, z of buildings of the map where the photo has a field, bales of hay and caravans
FARMHOUSE, FARM_GARAGE = (687, 6407), (678, 6401)  # x, z of a white house with dormers that the map calls a farm building, and of what stands beside it
# The garden centre is one outline in the map. On the photo it is five houses: x, z of the corners (those of the map, or on its walls), look, eaves in dm
GARDEN = (786, 6502)
PARTS = [
    ([(757.7, 6423.6), (769.7, 6419.4), (773, 6428.8), (761, 6433)], "faShop", 55),
    ([(761, 6433), (773, 6428.8), (785.2, 6463), (772.8, 6467.3)], "faGlassShop", 35),
    ([(778.7, 6445.1), (789.8, 6441.3), (800.5, 6472.2), (789.9, 6475.9)], "faDarkHall", 65),
    ([(754.5, 6473.7), (785.2, 6463), (812.1, 6539.4), (781.1, 6550.3)], "faGlass", 55),
    ([(749.9, 6561.2), (781.1, 6550.3), (812.1, 6539.4), (821.3, 6564.7), (780.3, 6577.5), (758.3, 6585.5)], "faNetted", 40),
]
VILLAS = 640, 5385, 900, 5665  # Strågatan, Slåttervallsgatan and Axgatan
WORKS = [  # x, z, look, eaves in dm: by the photo ...
    (78, 6508, "faDark", 78), (42, 6553, "faGrey", 60), (116, 6587, "faDark", 55), (185, 6600, "faWhite", 60), (123, 6721, "faBlue", 75),
    # ... and by the map, or a guess
    (891, 6687, "faOffice", 100), (920, 6680, "faLow", 50), (967, 6665, "faWhite", 80), (853, 6563, "faGrey", 70), (879, 6599, "faBlue", 60), (936, 6512, "faOffice", 105), (835, 6507, "faOffice", 70),
    (961, 6439, "faBrick", 75), (889, 6453, "faGrey", 75), (969, 6563, "faOffice", 105),
]
MORE = [  # x, z, length, width, turn, look, eaves in dm: not in the map, but on the photo
    (57.2, 6707.5, 21, 14.6, 88, "faTent", 40),  # a store of white cloth beside the southern dealer's hall
    (799, 6460.8, 6.4, 4.2, -71, "faShed", 24),  # red, behind the garden centre
    (67, 5768, 8, 5.2, -38, "ekShed", 26),  # by the car park in the wood
]
YARDS = [  # of asphalt or trodden gravel, off the photo: the dealer north of Jolengatan ...
    [(112, 6491), (143, 6502), (195, 6514), (232, 6542), (229, 6560), (219, 6625), (211, 6649), (143, 6612), (135, 6608), (105, 6600), (92, 6575), (96, 6561), (99, 6543), (99.5, 6537), (105, 6508)],
    [(0, 6478), (40, 6472), (57, 6488), (55, 6512), (95, 6526), (96, 6540), (80, 6545), (79, 6575), (66, 6582), (12, 6574), (0, 6571)],  # ... the works west of it ...
    [(68, 6648), (80, 6632), (95, 6637), (118, 6643), (170, 6670), (200, 6684), (209, 6692), (205, 6750), (36, 6750), (40, 6715), (50, 6684), (62, 6662)],  # ... and the dealer south of it
    [(0, 6608), (14, 6612), (46, 6622), (48, 6655), (40, 6668), (40, 6690), (36, 6715), (25, 6740), (10, 6748), (0, 6750)],  # the timber yard and the car park of the shop at the edge
    [(408, 6493), (420, 6494), (418, 6512), (411, 6518)], [(497, 6529), (508, 6513), (514, 6515), (514, 6540), (510, 6545), (506, 6537), (497, 6535)], [(601, 6525), (614, 6528), (609, 6556), (599, 6557), (600, 6530)],  # the farms in the fields
]
LOTS = [[(691, 6387), (706, 6390), (731, 6398.2), (750.7, 6405), (774, 6409.6), (790, 6413.6), (808, 6416.6), (806.9, 6436.6), (804.6, 6454.3), (801.7, 6465.7), (796.6, 6482), (790, 6478), (758, 6478), (772, 6515), (737, 6526.5),
          (751, 6562), (758.5, 6586), (785, 6582), (786, 6603), (755, 6605), (748, 6586), (737, 6547.3), (727, 6515), (716, 6490), (702.8, 6449), (709.8, 6446.6)]]  # the garden centre's car park and yards
LANE = [(84, 6606), (98, 6610), (125, 6618), (148, 6630), (175, 6645), (195, 6659), (215, 6673), (250, 6693)]  # the northern lane of Jolengatan, off the photo: the map has one line for both
BLOCKS = [  # x, z of the first and the last of two rows of cars back to back, off the photo
    (121, 6519.6, 116.2, 6538), (137.9, 6523.3, 132, 6543), (155, 6525, 148.3, 6547), (170, 6534.4, 164.2, 6553), (185.7, 6539.2, 180.3, 6558), (155.8, 6562, 150, 6584), (169.5, 6566, 164.2, 6592),
    (87, 6640, 79, 6653), (107, 6641, 93, 6663), (122.5, 6646, 106.5, 6673), (137, 6656, 122.5, 6677), (151.5, 6663, 139.5, 6677), (165, 6669, 157, 6678),
]
LINES = [(113, 6510, 102.5, 6533, -18, 90), (118, 6511, 145, 6518.5, 75, 95), (152, 6520, 187, 6530.5, 75, 95), (102, 6549.5, 127.5, 6555.5, 78, 85), (40.5, 6733, 62, 6735.5, 90, 80), (50, 6687, 63, 6688, 90, 75),
         (707.1, 6412.4, 727.1, 6405.7, 109, 0), (713.8, 6428.5, 736.2, 6421, 109, 0), (719.3, 6446.6, 740.5, 6438.7, 109, 20), (722.8, 6455.2, 739.7, 6449.7, 109, 12),  # the garden centre's
         (726.3, 6462.3, 744.8, 6456.4, 109, 55), (724.4, 6474.4, 742.8, 6468.6, 109, 95), (722.4, 6482.7, 739.7, 6476.8, 109, 0), (751.6, 6433.8, 757.2, 6432, 109, 100),
         (28.3, 6483.3, 24.5, 6501, -10, 90), (33.4, 6483.3, 30.5, 6506, -8, 85), (10, 6673.7, 35, 6680, 76, 60), (9, 6690, 27, 6695, 76, 60), (3, 6705, 20, 6710, 76, 55)]  # x, z of its ends, the way the cars stand, how many of a hundred bays are taken
BAY, HALF = 2.6, 2.7  # m: from car to car, and from the middle of two rows to one of them
ROOM = 5  # m that a barn wants free before its gate
AISLE = 6.2  # m from the middle of a lane of a car park to the cars beside it
ROOFS = ["#8d5a47", "#7a4c3f", "#57585b", "#9a6650", "#6a5548"]  # of the villas: a guess, brown and red tiles, some of concrete
TILES = ["#a4593f", "#9a5038", "#ad6547", "#8f4c38"]  # of the farms


def seen(p):
    """Whether the photo shows it."""
    x, z = ek.middle(p)
    return any(x0 <= x < x1 and z0 <= z < z1 for x0, z0, x1, z1 in PHOTO)


def luck(p, n):
    x, z = ek.middle(p)
    return int(abs(math.sin(x * 12.9898 + z * 78.233)) * 43758.5453) % n


def houses(raw):
    """(outline, class, look, height in dm) of all of them."""
    out = []
    for r in pq.read_table(raw / "buildings.parquet").to_pylist():
        p, c = biggest(ek.flat(shapely.from_wkb(r["geometry"]))), r["class"]
        x, z = ek.middle(p)
        by = lambda *places: any(math.dist(q, (x, z)) < 4 for q in places)
        if by(GARDEN):
            out += [(ek.plan(corners), "commercial", look, h) for corners, look, h in PARTS]
        if by(GARDEN, *WRONG):
            continue
        if not (AREA[0] <= x < AREA[2] and AREA[1] <= z < AREA[3]) or p.area < ek.LEAST or x < ek.AREA[2] and ek.AREA[1] <= z < ek.AREA[3]:
            continue
        work = next((w for w in WORKS if math.dist(w[:2], (x, z)) < 4), None)
        if work:
            out.append((p, "commercial", *work[2:]))
        elif VILLAS[0] <= x < VILLAS[2] and VILLAS[1] <= z < VILLAS[3]:
            home = c == "detached"
            out.append((p, "detached", "ekLow", 34) if home else (p, "garage", "ekGarage", 27) if p.area >= 20 else (p, "shed", "ekShed", 24))
        elif by(FARM_GARAGE):
            out.append((p, "garage", "ekGarage", 27))
        elif c in ("detached", "house") or by(FARMHOUSE):
            out.append((p, "detached", "ekOld", 46 if p.area > 90 else 40))
        elif z > 6600 or x > 830 and z > 6400:  # small things between the works
            out.append((p, "shed", "ekShed", 27))
        elif p.area < 50:
            out.append((p, "shed", "faShed", 24))
        else:
            out.append((p, "shed", "faBarn", 48 if p.area > 200 else 40 if p.area > 90 else 30))
    return out + [(ek.slab(*place), "commercial" if look == "faTent" else "shed", look, h) for *place, look, h in MORE]


def aisles(raw, asphalt, used):
    """Rows of bays on both sides of the lanes that the map calls so, east of the photo: as in ROWS of src/yards/far.js."""
    rows, taken = [], []
    for r in pq.read_table(raw / "segments.parquet").to_pylist():
        if r.get("subclass") != "parking_aisle":
            continue
        c = [(x, y) for x, y in ek.flat(shapely.from_wkb(r["geometry"])).coords]
        for (x0, y0), (x1, y1) in zip(c, c[1:]):
            long = math.dist((x0, y0), (x1, y1))
            if long < 14 or seen(line := LineString([(x0, y0), (x1, y1)])):
                continue
            u, v = (x1 - x0) / long, (y1 - y0) / long
            for side in (-1, 1):
                fits = lambda d: (bay := shapely.affinity.rotate(box(-2.5, -1.3, 2.5, 1.3), math.degrees(math.atan2(u, -v)))) and shapely.affinity.translate(bay, x0 + u * d - v * side * AISLE, y0 + v * d + u * side * AISLE)
                free = [k for k in range(int((long - 8) / BAY)) if asphalt.contains(q := fits(5 + k * BAY)) and not used.buffer(1).intersects(q) and not any(q.intersects(o) for o in taken)]
                while free:  # one row for each run without a gap
                    n = next((i for i in range(len(free)) if free[i] != free[0] + i), len(free))
                    if n > 2:
                        a, b = (5 + free[0] * BAY), (5 + free[n - 1] * BAY)
                        at = lambda d: (round(x0 + u * d - v * side * AISLE, 1), round(-(y0 + v * d + u * side * AISLE), 1))
                        rows.append([*at(a), *at(b), n, round(math.degrees(math.atan2(u, -v))), 45 + 10 * ((len(rows) * 7) % 5)])
                        taken += [fits(5 + k * BAY) for k in free[:n]]
                    free = free[n:]
    return rows



def gate(p, streets, others):
    """The way the gate of a barn looks, twelfths of a turn from east over north: out of the long wall that is nearer to a street or yard, but not at another house."""
    c = list(shapely.geometry.polygon.orient(p.minimum_rotated_rectangle, 1).exterior.coords)
    walls = sorted(zip(c, c[1:]), key=lambda w: -math.dist(*w))[:2]
    middle = lambda w: Point((w[0][0] + w[1][0]) / 2, (w[0][1] + w[1][1]) / 2)
    (x0, y0), (x1, y1) = min(walls, key=lambda w: (others.distance(middle(w)) < ROOM, streets.distance(middle(w))))
    return round(math.degrees(math.atan2(x0 - x1, y1 - y0)) / 30) % 12


def traced():
    """BLOCKS and LINES as rows of bays."""
    rows = []
    for x0, z0, x1, z1 in BLOCKS:
        long = math.dist((x0, z0), (x1, z1))
        u, v = (x1 - x0) / long, (z1 - z0) / long
        for side in (-1, 1):
            rows.append([*(round(c, 1) for c in (x0 - v * side * HALF, z0 + u * side * HALF, x1 - v * side * HALF, z1 + u * side * HALF)), round(long / BAY) + 1, round(math.degrees(math.atan2(-u, -v))), 80])
    return rows + [[x0, z0, x1, z1, round(math.dist((x0, z0), (x1, z1)) / BAY) + 1, turn, full] for x0, z0, x1, z1, turn, full in LINES]


# Metres above the sea where the walls of houses begin that uphill.js leaves in the slope, as their look is `dug`. By their first corner, dm. The ground there was read in the game: of the
# two of brick 2.1 m of wall show at the highest corner, as uphill.js has it, of the barn 2.9 m, as the eaves of so wide and steep a roof hang lower and lay close above the grass
FLOORS = {(8915, -54655): 24.9, (8340, -54893): 29.7, (7145, -61849): 26.7}


def main(raw="data-raw", data="public/data"):
    raw = pathlib.Path(raw)
    here = raw / "fassberg"
    ek.fetch(here, AREA, ("land_use",))
    kept, used = ek.apart(houses(here))
    tree = shapely.STRtree([k[0] for k in kept])
    works = shapely.union_all([p for p, _, c, *_ in kept if c == "commercial" and not seen(p)])
    land = shapely.union_all([g for r in pq.read_table(here / "land_use.parquet").to_pylist() if r["class"] in ("industrial", "commercial", "retail") for g in [ek.flat(shapely.from_wkb(r["geometry"]))] if g.geom_type.endswith("Polygon")]) | works.buffer(12, join_style=2)
    farms = shapely.union_all([p for p, _, c, look, _ in kept if look in ("faBarn", "faShed", "ekOld") and ek.middle(p)[1] > 6000])
    # Paths by the villas and along Frölundagatan are of asphalt, those in the woods and fields are not
    streets, walks = ek.ground(here, (*AREA[:2], AREA[2] + BEYOND, AREA[3]), YARDS + LOTS, [(0, 4980, 1000, 5380), (0, 5380, 640, 5740), (905, 5380, 1000, 6330), (560, 5665, 905, 6340)])
    lanes = streets.difference(shapely.union_all([ek.plan(y) for y in YARDS]))
    # Between the works that no photo shows all is asphalt but for the edges, and so are the yards between barn and house where a lane comes in: both a guess
    paved = works.buffer(20, join_style=2).buffer(-9, join_style=2) & land.buffer(-3) | farms.buffer(9).buffer(-7) & lanes.buffer(11)
    elsewhere = box(ek.AREA[0], -ek.AREA[3], ek.AREA[2], -ek.AREA[1])
    here_or_by = box(AREA[0], -AREA[3], AREA[2], -AREA[1]) | used.buffer(6) & box(AREA[2], -AREA[3], AREA[2] + BEYOND, -AREA[1])  # some houses stand across the eastern edge
    near = (streets | paved).difference(elsewhere)
    streets, walks = (streets | paved | LineString([(x, -z) for x, z in LANE]).buffer(2.3)).difference(elsewhere) & here_or_by, walks.difference(elsewhere)
    photo, rows, drives, slabs = Photo(raw / "west", ek.YEAR), [], [], []
    for p, r, c, look, h in kept:
        b = {"r": r.reshape(-1).tolist(), "h": h, "c": c, "g": 1, "look": look}
        roofed = look in ("ekLow", "ekOld", "faBarn", "faShed")
        if seen(p):
            px, ring, pix = ek.seen(p, h / 10, photo)
            tone = colour(px, ring)
            if tone:
                b["k"] = ek.greyer(tone) if not roofed and tone[5:] > tone[1:3] and look != "faBlue" else tone
            if roofed:
                b["words"] = words(p, px, pix)
        elif roofed:
            b["k"] = (ROOFS if look == "ekLow" else TILES)[luck(p, 5 if look == "ekLow" else 4)]
            b["words"] = "W" if p.area < 0.86 * p.minimum_rotated_rectangle.area else ""
        b["rs"] = "gabled" if roofed or look in ("faTent", "faShop") else "flat"
        said, drive, steps = ek.ways(p, r, c, look, tree, near, walks)
        if look == "faBarn":
            said = {**said, "front": gate(p, near, shapely.union_all([q for q in tree.geometries if q is not p]))}
        floor = FLOORS.get(tuple(b["r"][:2]))
        rows.append({**b, **said, **({"floor": floor} if floor else {})})
        drives += drive
        slabs += steps
    bays = traced() + aisles(here, streets.buffer(0.1), used)
    ek.write("fassberg", "The ground round Strågatan, in Fässbergs by and between the works", rows, used, streets, walks, Polygon(), drives, slabs, [],
             "/** Rows of bays, as ROWS in far.js: off the photo where there is one, else beside the lanes that the map calls those of a car park. */\nexport const FASSBERG_ROWS = [\n" + "".join(f"  {b},\n" for b in bays) + "];\n")
    print(sum(b[4] for b in bays), "bays")


if __name__ == "__main__":
    main(*sys.argv[1:])
