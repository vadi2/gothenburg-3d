"""Sports pitches beyond the city's own streets, from Hovås to Angered: adds them to public/data/pitches.json (T46).

Usage: python3 -I pipeline/far_pitches.py [DATA_DIR]   (default: public/data)
Run after pitches.py, which makes those of the city. Running it again changes nothing. Where they lie: Overture Maps (OpenStreetMap, ODbL). What each is made of and what is played there
was read off the city's aerial photo of 2025 (Ortofoto, CC0), pitch by pitch; where that photo ends, it is as the map says, and in the south of Mölndal as docs/reference/aby.md and bifrost-south.md say. Only what is in SEEN is taken from the map, which also has building sites, overgrown ones and shooting ranges. HAND adds what it lacks.
"""
import json, math, pathlib, sys

import shapely
import shapely.affinity

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import dm, polys
from far_parks import overture

BOX = (-6592, -6752, 6416, 5152)  # m, x east and y north: the land the game draws
NEAR = 1.5   # m from the middle in the list to the one on the map
WHOLE = 0.93 # of its box: a pitch that fills less of it has a shape of its own
UP = 1       # dm above the ground, which is coarser there
# Not here: those that features/far-yards.js or yards/riding-ground.js draw, the stadium of Gamlestaden and the sports ground at (-60, -4280) among them.
# What is played, and on what, as in pitches.json. x east and z south of the middle, m.
SEEN = {
    "football grass": [
        (4291, -4868), (-1055, -3757), (4478, -3600), (4511, -3669), (-4960, 5886), (-3052, -4819), (4618, -3924), (5319, -4686), (4650, -4412), (4454, -4362),
        (-4857, -2547), (4504, -4208), (4526, -4341), (4507, -4475), (4626, -4272), (4619, -4145), (4626, -4209), (4623, -4017), (4622, -4079), (4604, -3854),
        (4620, -4323), (3341, 4734), (905, -3941), (5019, -1104), (6106, -660), (2763, 6080), (-4796, 3718), (-4181, -2440), (4542, -2121),
        (-325, -4394), (1471, 5952.5)],
    "football brightturf": [
        (1398.4, 5234.6)],
    "football turf": [
        (5462, -1508), (-1032, -3597), (2224, 5666), (-1042, -3667), (-5055, 3598), (-3133, -4838), (-5016, 5830), (-5115, 4302),
        (5348, -4773), (-463, 5849), (-4203, 512), (-1603, 5091), (-1471, -4584), (4057, 4796), (-4927, 4150), (-5026, 5952),
        (-4617, -2137), (1008, -5042), (-2675, -4492), (-4606, 5686), (-4350, -3085), (-4774, -1992), (-2255, 6561), (1157, -4610), (2762, 6417),
        (-2962, 6044), (-4416, -2019), (-4396, -1125), (4312, -2033), (-2829, -2784), (-3360, 6540), (-3570, 5673), (6061, -4847), (-2405,
        -5098), (-4418, -815)],
    "football gravel": [
        (4379, 542), (4448, 542), (4805, -533), (6123, -5087), (4380, 623), (4535, 6123), (6336, -767), (531, -5069), (-6206, 4596), (-2893, -4081), (-4661, 3714), (-957, -4779), (-5223, 6301), (-6112, 5245), (-338, -4860), (-3474, 6368), (5639, -827), (780, -3341), (-5933,
        4557), (-4197, -3475), (-4565, -1146), (4805, -1095)],
    "- sand": [
        (-3567, -5109)],
    "- gravel": [
        (-5914, -4415), (-5154, 2561), (-4583, 5665)],
    "beach sand": [
        (4443, 462), (4404, 461), (4464, 5636), (-4815, -1834), (4038, 3151), (1165, -4635)],
    "boules gravel": [
        (-5625, 5392), (-2220, 6073)],
    "- asphalt": [
        (-5266, 5328), (-3616, 6447), (-5902, 6107), (-4222, -1504), (-4876, 3270), (-5513, 4601), (-3998, 6102), (-2960, 6008)],
    "tennis clay": [
        (-4998, 4369), (-1488, -3943), (4530, -3324)],
    "tennis asphalt": [
        (3968, -2429), (-6060, 3204), (-3655, -3209), (1106, -4953), (1097, -4918), (1016.3, 5472.7),
        (527, -5042), (3582, -5016), (4846, -3651)],
    "basketball asphalt": [
        (2759, 6443), (4001, -3714), (-6106, 5264), (-3911, -2856), (-392, 5859), (-4551, -1146), (-4229, -988), (6142, -1211), (-4407, -2054), (692, -4992),
        (1464, 5978)],
    "football asphalt": [
        (6342, -4119), (-5122, 6452), (-6336, 4152)],
    "multi asphalt": [
        (4123, -3766), (-6325, 4178)],
    "tennis turf": [
        (-1444, -3906), (-1461, -3899), (-1477, -3893)],
    "- turf": [
        (6193, -4617)],
    "- tartan": [
        (-4704, -691)],
    "padel turf": [
        (-1389, -4173), (-1376, -4182), (-5192, -4657), (-5260, -4694), (-5242, -4682)],
    "padel blueturf": [
        (-4426, 206), (-4416, 213)],
    "basketball tartan": [
        (-4616, -2165)],
}
# Read off the photo with their size: one that pitches.py cuts off where its map ends, and one that is on no map. [x, z, half its length, half its width, degrees, sport, surface], and dm above the ground if it lies on another one of them: that one comes first
HAND = [(-887, -2687, 53, 32.5, 89.4, "football", "grass"), (-4411.5, -3086.6, 11.8, 6.8, 83, "", "greygravel"),
        (-4487.3, -2148.4, 6.3, 3.85, 82, "football", "turf"),
        # Northern Önnered: a tennis court with its red border, one pitch of turf and one of asphalt side by side, and a field with a small pitch mown in it.
        (-5830.5, 4824.9, 16.8, 8.6, 110.88, "", "faded"), (-5830.7, 4824.5, 12.2, 5.8, 110.88, "tennis", "courtsage", 1.3),
        (-5330.4, 4802.3, 16.6, 8, 142, "football", "brightturf"), (-5319.2, 4789.2, 18, 9.2, 142, "multi", "asphalt"),
        (-6541, 4313, 58, 34, 175, "", "grass"), (-6500, 4291, 9.2, 6, 0, "football", "grass", 1.3),
        # Southern Önnered: a pitch of green turf and one of red gravel by the school, and a tennis court with its pale border.
        (-5868.2, 6082.2, 14.9, 13, 159.8, "football", "brightturf"), (-5876.5, 6106.5, 14.6, 12.6, 160, "football", "redgravel"),
        (-5095.9, 6100.8, 17.6, 9.2, 174.3, "", "mint"), (-5095.9, 6100.8, 12.2, 5.8, 174.3, "tennis", "courtsage", 1.3),
        # Åby in Mölndal: the grass inside the running track of src/yards/far/aby-grounds.js, which has its outline from the map.
        (1434.9, 6705.3, 45, 25, 170.35, "football", "grass"),
        (-4153, 479, 12, 5.6, 78.44, "tennis", "bluecourt")]  # only the court is blue: the green round it is in src/yards/biskopsgarden-schools.js
SAME = 30    # m: what else lies so near to one of those is the same pitch


def main(data="public/data"):
    path = pathlib.Path(data) / "pitches.json"
    wanted, found = {at: what.split() for what, places in SEEN.items() for at in places}, []
    for kind, g in overture("land_use", BOX):
        for p in polys(g) if kind == "pitch" else []:
            box = p.minimum_rotated_rectangle
            c, (a, b, d) = box.centroid, box.exterior.coords[:3]
            at = next((q for q in wanted if math.dist(q, (c.x, -c.y)) < NEAR), None)
            if not at:
                continue
            sport, surface = wanted.pop(at)
            if math.dist(a, b) < math.dist(b, d):
                a, b = b, d
            long = math.dist(a, b)
            shape = dm(p.exterior.coords[:-1]) if p.area < WHOLE * box.area and sport == "-" else None
            found.append([round(c.x * 10), round(c.y * 10), round(long * 5), round(box.area / long * 5), round(math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180, 2), sport.strip("-"), surface, shape, UP])
    if wanted:
        sys.exit(f"not on the map: {wanted}")
    hand = [[round(x * 10), round(-z * 10), round(l * 10), round(w * 10), turn, sport, surface, None, *(up or [UP])] for x, z, l, w, turn, sport, surface, *up in HAND]
    for p in hand:
        if not p[5] and any(q is not p and math.dist(p[:2], q[:2]) < 50 for q in hand):  # the border round a court is ground with an outline, not a second pitch
            box = shapely.affinity.rotate(shapely.box(p[0] - p[2], p[1] - p[3], p[0] + p[2], p[1] + p[3]), p[4], (p[0], p[1]))
            p[7] = [round(v) for at in box.exterior.coords[:-1] for v in at]
            p[2:5] = [round((max(p[7][k::2]) - min(p[7][k::2])) / 2) for k in (0, 1)] + [0]
    found += hand
    rest = [i for i in json.loads(path.read_text())["pitches"]
            if all(math.dist(i[:2], q[:2]) >= 20 for q in found) and all(math.dist(i[:2], q[:2]) >= SAME * 10 for q in hand)]
    lines = ",\n".join(json.dumps(i, separators=(",", ":")) for i in rest + sorted(found, key=lambda i: (i[5], -i[2], i[0])))
    path.write_text(f'{{"pitches":[\n{lines}\n]}}\n')
    print(f"{len(rest)} pitches, and {len(found)} beyond the city's streets")


if __name__ == "__main__":
    main(*sys.argv[1:])
