"""Sports pitches: what is played there, what they are made of, and which way they lie -> public/data/pitches.json (T16).

Usage: python3 -I pipeline/pitches.py data-raw public/data
Needs what beyond_edge_green.py needs, and reads the same file, which reaches a little beyond the edge of the map. The landuse layer has the same outlines, but only says "pitch".

Each is [x, y, half length, half width (dm, x east and y north), angle of the long side (degrees from east to north), sport, surface],
and for one that is not a rectangle its outline as an eighth item. A ninth is its height above the ground in dm, where it lies on a yard of asphalt or, from far_pitches.py, beyond the city's streets.
"""
import json, math, pathlib, sys
from shapely import make_valid, union_all, wkb

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from beyond_edge_green import MEADOWS, NEAR, fetch
from build_city import CLIP, dm, polys, proj_geom

# What the map calls it -> what src/features/pitches.js draws. The first word of a list counts.
SPORTS = {"soccer": "football", "football": "football", "basketball": "basketball", "tennis": "tennis", "beachvolleyball": "beach", "field_hockey": "hockey",
          "multi": "multi", "floorball": "multi", "boules": "boules", "skateboard": "skate", "athletics": "athletics", "padel": "padel"}
SURFACES = {"artificial_turf": "turf", "grass": "grass", "asphalt": "asphalt", "concrete": "concrete", "paved": "asphalt", "sand": "sand",
            "gravel": "gravel", "fine_gravel": "gravel", "pebblestone": "gravel", "clay": "clay", "tartan": "tartan", "rubber": "tartan"}

# Pitches whose surface the map does not give, or gives wrong, seen on the city's aerial photos (Ortofoto 2025; 2021 for the two at 1905, 4056 and 1976, 4068).
# x east and z south of the middle, m. The rest of those above 600 m2 are lawns, but for (3715, 1183), which lies under a cover.
SEEN = {(-3367, 456): "turf", (1905, 4056): "turf", (3085, -1083): "turf", (3660, 2944): "turf", (101, 2225): "turf", (1976, 4068): "turf", (3745, 1252): "turf",
        (2832, 2665): "turf", (1066, 1845): "turf", (3746, 3007): "turf", (2474, -1546): "gravel", (-3628, -1078): "gravel", (-3043, -2494): "gravel", (3684, -1069): "asphalt",
        (1176, 4251): "gravel",  # beside the preschool in Toltorp, in 2017 and 2021
        (1694, 3506): "concrete",  # the school in Toltorp, in 2021: pale asphalt without lines
        (767, 749): "ballcourt",  # and a ball court on Heden
        (3872, 1342): "gravel", (3482, 800): "clay", (3478, 788): "clay", (3474, 775): "clay",
        (-3985, -2656): "turf", (304, -2569): "turf", (-4036, -2045): "turf",
        (-3568, 4460): "turf", (1176, 4251): "gravel",  # Ruddalen's; and south of Toltorp, in 2021
        (-941, -2576): "turf",  # on Minelundsvägen; the map says gravel
        (3525, 3219): "oldgrass", (2464, 1837): "deepturf", (2252, 400): "deepturf", (2346, 809): "deepturf", (3911, -898): "turf", (3889, -855): "turf",  # Skårsskolan's court, Böskolan's and the one by the tramway (T55); the two at the school east of the old edge of the map
        (1262, 2178): "redgravel",  # the ball court between Eklandagatan and Olofshöjd: pinkish, without lines
        (3593, 3668): "deepturf", (3580, 3725): "deepturf", (3617, 3706): "deepturf",  # darker and bluer than the others, in 2021 (T54)
        (-487, 1064): "turf",  # the ball court in the school yard in Haga: pale green, 2025 (T42)
        (-1758, 1955): "paleturf",  # the small one beside Majvallen's big one: paler and bluer, in 2025
        (-226, -989.9): "green",  # the boat-shaped bowl in Frihamnen's play park (T43)
        (-1714, 1916): "clay"}  # Majvallen's tennis court is brick-red; the map says gravel
FOOTBALL = {(2464, 1837), (2252, 400), (2346, 809), (3911, -898)}  # by the lines in the same photo, where the map says something else or nothing
GONE = [*MEADOWS, (2620, 107),  # a school stands there now
        (3899, -2417),  # a building site
        (4330, -417),  # gravel in the wood: in ADDED as it lies
        (4418, -1502), (-2812, 4434),  # a meadow and a glade, without lines or goals
        (-3625, 4474), (-3475, 4480),  # Ruddalen's, cut by the edge of the data: whole in ADDED
        (3703, -291),  # gravel in the shape of a drop, without goals: bjorkekarr_yards.py
        (-1672, 3263)]  # not a pit but the red ground by the pole vault
MOVED = {(-1619, 3277): (-1615.2, 3274.3, 50.3, 31),  # Slottsskogsvallen's grass, a few metres off in the map: middle, half length and half width in m
         (-1611, 1190): (-1610.4, 1188.9, 22.8, 11.2),  # at Masthuggsterrassen: its turf in the photos of 2021 and 2025
         (3593, 3668): (3593.5, 3667, 49.8, 31),  # the map has all its turf, up to the fence; these are its lines in 2021 (T54)
         (-941, -2576): (-940.9, -2576.4, 50.5, 30)}

# Not in the map at all: x, y, half length, half width (dm), angle, sport, surface as in pitches.json, off the city's aerial photos.
ADDED = [# South of z 4480, on the asphalt of src/features/far-yards.js: no outline, and 2 dm above the ground. The two of the sports ground in the wood, and that of the school south of Högsbo hospital
         [-34783, -46068, 523, 322, 103, "football", "turf", None, 2], [-34223, -47480, 518, 330, 13.7, "football", "turf", None, 2],
         [-22330, -47620, 320, 203, 86, "football", "turf", None, 2],
         [-47014, 1037, 515, 294, 92.3, "football", "turf"],  # by the works south of Biskopsgården (T66)
         [6573, -25811, 66, 38, 127.9, "football", "darkturf"],  # by the care home on Doktor Allards gata (T59): src/yards/care-home-court.js
         [38898, 8549, 207, 89, 69.7, "football", "turf"],  # behind the school in Kålltorp
         [38839, 4870, 100, 47, 0, "multi", "turf"],  # and by the southern one
         [-36210, -44970, 343, 205, 97.1, "football", "turf"], [-34980, -45120, 520, 260, 12.7, "football", "grass"],  # Ruddalen
         [168, 24867, 146, 95, 25.1, "football", "turf"],  # by Brunnsboskolan
         [-4346, 31841, 200, 98, 105.2, "football", "redgravel"],  # in the north of Skälltorp
         # Länsmansgården (T52): the sports ground with its tennis courts, two and two, an old one by the towers, and those of the two schools and of a yard
         [-48380, 26694, 523, 323, 81, "football", "turf"], [-47999, 26184, 139, 61, 80.3, "basketball", "asphalt"], [-48567, 28475, 180, 177, 82, "tennis", "clay"], [-48619, 28121, 180, 177, 82, "tennis", "clay"],
         [-40617, 33964, 172, 88, 68, "tennis", "asphalt"], [-43056, 32226, 201, 131, 142.9, "football", "turf"], [-45671, 32331, 201, 97, 82.9, "football", "gravel"], [-46661, 27625, 98, 82, 82, "multi", "asphalt"],
         [9124, -41309, 85, 47, 46, "football", "turf"],  # the ball court of Toltorpsskolan, off the photo of 2021, so short that its goals stand inside the cage (pipeline/toltorp-yards.json, steel)
         [43272, 4195, 160, 73, 92, "", "redgravel"],  # gravel in the wood, partly overgrown (T68)
         [-5430, 7430, 100, 50, 72.5, "padel", "blueturf"], [-5285, 7385, 100, 50, 72.5, "padel", "blueturf"]]  # on the west quay of Frihamnen (T43)


def main(raw, out):
    found, unknown, area = [], {}, union_all([CLIP, NEAR])
    for r in fetch(pathlib.Path(raw), "land_use"):
        if r["class"] != "pitch":
            continue
        tags = dict(r["source_tags"] or [])
        sport, surface = SPORTS.get((tags.get("sport") or "").split(";")[0], ""), SURFACES.get(tags.get("surface"), "")
        for word, known in ((tags.get("sport"), sport), (tags.get("surface"), surface)):
            if word and not known:
                unknown[word] = unknown.get(word, 0) + 1
        for p in polys(make_valid(proj_geom(wkb.loads(r["geometry"]))).intersection(area)):
            if p.area < 20:
                continue
            box = p.minimum_rotated_rectangle
            place = next((q for q in [*SEEN, *GONE, *MOVED] if math.dist(q, (box.centroid.x, -box.centroid.y)) < 3), None)
            if not (sport or surface or place):
                continue
            c = list(box.exterior.coords)
            a, b = max(((c[0], c[1]), (c[1], c[2])), key=lambda s: math.dist(*s))
            long, short = math.dist(a, b), box.area / math.dist(a, b)
            angle = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180
            if place in GONE:
                continue
            x, z, half, side = MOVED.get(place, (box.centroid.x, -box.centroid.y, long / 2, short / 2))
            item = [round(x * 10), round(-z * 10), round(half * 10), round(side * 10), round(angle, 2), "football" if place in FOOTBALL else sport, SEEN.get(place, surface)]
            if p.area < 0.93 * box.area:
                item.append(dm(p.exterior.coords[:-1]))
            found.append(item)
    found += ADDED
    found.sort(key=lambda i: (i[5], -i[2]))
    lines = ",\n".join(json.dumps(i, separators=(",", ":")) for i in found)
    (pathlib.Path(out) / "pitches.json").write_text(f'{{"pitches":[\n{lines}\n]}}\n')
    print(len(found), "pitches; words not used:", unknown)


if __name__ == "__main__":
    main(*sys.argv[1:3])
