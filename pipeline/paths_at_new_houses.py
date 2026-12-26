"""Paths and drives of the map that run into houses which it did not know, or not so exactly, in Guldheden, Änggården and Majorna (T52, T61, T39) -> public/data/roads.json.

Usage: python3 -I pipeline/paths_at_new_houses.py [DATA_DIR]   (default: public/data)
The path to the old entrance of Naturhistoriska museet ends at its door, not in the closed court behind it, and the one in the Botanical Garden runs along the north ends of the
new glasshouses, which the map's path is older than. That it runs there is a guess: the ground was a building site in the photo of 2025. The others end
at the edge of the low roofs they cross, or go round the shed: a tunnel through a garage 2 m high came out of its roof. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

PATHS = [  # before, after: points in decimetres
    ([(-9981, -18909), (-10029, -18906), (-10135, -18882)], [(-9981, -18909), (-10024, -18906)]),
    ([(-7887, -26766), (-8011, -26737), (-8100, -26716), (-8223, -26712), (-8270, -26711), (-8291, -26726)], [(-7887, -26766), (-8000, -26728), (-8090, -26686), (-8223, -26680), (-8270, -26680)]),
    ([(-8266, -26534), (-8268, -26567), (-8273, -26657), (-8276, -26694), (-8270, -26711)], [(-8266, -26534), (-8268, -26567), (-8273, -26657), (-8270, -26680)]),  # meets it
    # The decks over the cars between the three new slabs on Syster Estrids gata. The two southern ones are level with the ground to the west: their paths end where the paving begins. The first ends below the northern one.
    ([(1584, -29020), (1619, -28979), (1654, -28960), (1695, -28964), (1740, -28983), (1769, -28987), (1813, -28976), (1987, -28846)], [(1584, -29020), (1619, -28979)]),
    ([(1791, -29274), (1812, -29252), (1839, -29233), (1860, -29228), (1885, -29228), (1908, -29233), (1929, -29246), (1947, -29260), (1967, -29270), (1984, -29270), (2028, -29238), (2078, -29184), (2103, -29212), (2216, -29125)],
     [(1791, -29274), (1812, -29252), (1839, -29233), (1852, -29230)]),
    ([(1972, -29504), (2088, -29487)], [(1972, -29504), (2055, -29492)]),
    ([(1734, -18243), (1776, -17960)], [(1734, -18243), (1736, -18230)]),  # the garage under a planted roof, Raketgatan
    ([(-10079, -30391), (-10056, -30309), (-10040, -30250), (-10000, -29845), (-9983, -29665), (-9980, -29645), (-9964, -29622), (-9901, -29563), (-9842, -29514)],
     [(-10079, -30391), (-9985, -30340), (-9977, -30240), (-10030, -30205), (-10000, -29845), (-9983, -29665), (-9980, -29645), (-9964, -29622), (-9901, -29563), (-9842, -29514)]),  # round a garage in Änggården
    ([(2340, -22974), (2323, -22976), (1715, -23021), (1647, -23019), (1616, -23005), (1478, -22938), (1372, -22908), (1245, -22887), (1152, -22876), (1061, -22854), (1008, -22841)],
     [(2340, -22974), (2323, -22976), (1715, -23021), (1647, -23019), (1616, -23005), (1478, -22938), (1372, -22908)]),  # garages at Doktor Heymans gata
    ([(457, -22571), (555, -22646), (683, -22710), (857, -22799), (965, -22838), (1008, -22841)],
     [(457, -22571), (555, -22646), (683, -22710), (857, -22799), (965, -22838), (1008, -22841), (1061, -22854)]),  # the drives west of them still meet
    ([(-1782, -23371), (-1771, -23400), (-2181, -23532), (-2508, -23644), (-2575, -23413)], [(-1782, -23371), (-1771, -23400), (-2181, -23532), (-2440, -23640), (-2515, -23685), (-2555, -23625), (-2575, -23413)]),  # round a shed
    ([(-15806, -35383), (-15656, -35468), (-15568, -35495), (-15547, -35543), (-15594, -35667)],
     [(-15806, -35383), (-15656, -35468), (-15568, -35495), (-15560, -35543), (-15615, -35590), (-15622, -35638), (-15594, -35667)]),  # round a garage above Tulebergsvägen (T61)
    ([(-13520, -29905), (-13543, -30023), (-13557, -30102), (-13560, -30129), (-13563, -30156), (-13568, -30229), (-13571, -30260), (-13574, -30288), (-13579, -30313), (-13583, -30335), (-13590, -30361), (-13602, -30396), (-13612, -30423)],
     [(-13537, -29988), (-13543, -30023), (-13557, -30102), (-13560, -30129), (-13563, -30156), (-13568, -30229), (-13571, -30260), (-13574, -30288), (-13579, -30313), (-13583, -30335), (-13590, -30361), (-13602, -30396), (-13612, -30423)]),  # a siding of the depot ends before the white hall, where no tram runs (T61)
    ([(-20442, -15279), (-20620, -15062), (-21392, -15526)], [(-20385, -15261), (-20442, -15228), (-20547, -15059), (-20591, -15048), (-21392, -15526)]),  # round the north corner of Borgen, Kolumbusgatan (T39)
    ([(-20217, -16114), (-20566, -16111), (-20612, -16108), (-20639, -16103), (-20653, -16100), (-20684, -16087), (-20714, -16067), (-20729, -16050), (-20900, -15768), (-20987, -15625), (-20595, -15378), (-20585, -15372)],
     [(-20217, -16114), (-20566, -16111), (-20605, -16100), (-20635, -16089), (-20650, -16085), (-20680, -16072), (-20712, -16056), (-20729, -16050), (-20900, -15768), (-20987, -15625), (-20595, -15378), (-20585, -15372)]),  # the lane in its yard, clear of the south wing's corner (T39)
    ([(-20639, -16103), (-20620, -16148), (-20494, -16342), (-20400, -16488), (-20263, -16505)], [(-20635, -16089), (-20620, -16148), (-20494, -16342), (-20400, -16488), (-20263, -16505)]),  # the footway that meets it there
]


def main(data):
    file = data / "roads.json"
    roads = json.loads(file.read_text(encoding="utf-8"))
    flat = lambda points: [v for q in points for v in q]
    moved = 0
    for s in roads["segments"]:
        for old, new in PATHS:
            if s["p"] == flat(old):
                s["p"] = flat(new)
                moved += 1
    if moved:
        pack.write_layer(file, roads)
    print(f"{moved} paths moved")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
