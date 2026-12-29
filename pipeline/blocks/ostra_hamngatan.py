"""Blocks at Västra Hamngatan, Grönsakstorget and the east side of Östra Hamngatan. The form is that of BLOCKS in split_blocks.py."""
BLOCKS = [
    # Sveahuset's block on Västra Hamngatan and the one at Grönsakstorget, docs/reference/sveahuset-dickson-auction-house.md and wall-paintings.md.
    # The city's base map has a small step in the edge of the roof where one house ends; from there the cuts go straight through the block.
    ((-3093, -2070), 7, [
        (19.4, [-2329,-2175,-2264,-2391,-2284,-2428,-2526,-2496,-2592,-2254]),  # the palace, Västra Hamngatan 3
        (19.4, [-2674,-1942,-2443,-1871,-2413,-1893,-2329,-2175,-2592,-2254], {"n": None}),  # the house north of it, built for a bank in 1887-88: not Sveahuset
        (14.6, [-2674,-1942,-2592,-2254,-2526,-2496,-2907,-2604,-2942,-2587,-3093,-2070], [-2900,-2132,-2860,-2259,-2893,-2270,-2888,-2286,-2804,-2259,-2850,-2116], {"n": None}),  # the rest of the block
    ]),
    ((-1240, -4784), 7, [
        (17.5, [-658,-4744,-591,-4881,-824,-4998,-952,-4739,-896,-4735,-822,-4888,-800,-4876,-808,-4859,-802,-4840,-783,-4831,-767,-4840,-739,-4826,-756,-4792]),  # the hotel towards the moat
        (17.5, [-992,-4658,-985,-4672,-952,-4739,-824,-4998,-1013,-5093,-1148,-4938,-1240,-4784], [-998,-4904,-1018,-4922,-1001,-4944,-919,-4903,-975,-4788,-1048,-4824,-1038,-4848]),  # its neighbour to the west
        (12.7, [-985,-4672,-753,-4552,-658,-4744,-756,-4792,-804,-4692,-896,-4735,-952,-4739]),  # the lower house to the north
    ]),
    # Along Östra Hamngatan: Arkaden's three buildings round their yard, the department store's six houses (docs/reference/kvarteret-varnamo.md), and at Kungsgatan the
    # corner house of 1910 with a small one north of it. Joints from the city's aerial photo of 2025, heights from its base map
    ((993, -871), 4, [
        (16.7, [993,-871,1587,-693,1621,-808,1672,-980,1750,-1241,1156,-1419]),  # towards Brunnsparken and Östra Hamngatan
        (16.2, [1587,-693,1852,-613,1938,-901,1797,-943,1746,-770,1621,-808]),  # the north-east corner
        (11.3, [1672,-980,1797,-943,1938,-901,2016,-1164,1750,-1241]),  # the south-east corner
    ]),
    ((1170, -1478), 4, [
        (16.7, [1304,-1978,1507,-1919,1485,-1840,1568,-1816,1472,-1465,1454,-1398,1170,-1478]),  # the main house, along Östra Hamngatan
        (13.2, [1507,-1919,1590,-1895,1568,-1816,1485,-1840]),  # its terrace on Kyrkogatan
        (13, [1454,-1398,1472,-1465,1679,-1406,1660,-1339]),  # Drottninggatan 41
        (11.6, [1660,-1339,1679,-1406,1828,-1364,1809,-1297]),  # Drottninggatan 43
        (13.6, [1809,-1297,1828,-1364,1838,-1397,1948,-1366,2064,-1333,2035,-1233]),  # the corner of Drottninggatan and Fredsgatan
        (12.2, [2064,-1333,1948,-1366,2038,-1680,1782,-1754,1804,-1833,2177,-1724]),  # the corner of Fredsgatan and Kyrkogatan
        (12.6, [1590,-1895,1804,-1833,1782,-1754,1568,-1816]),  # Kyrkogatan 50
        (18.5, [1838,-1397,1828,-1364,1679,-1406,1472,-1465,1568,-1816,1782,-1754,2038,-1680,1948,-1366]),  # the floors in the middle
    ]),
    ((1672, -2202), 6, [
        (14.6, [1445,-2406,1604,-2359,1642,-2496,1484,-2542]),  # the corner house
        (8.2, [1422,-2324,1580,-2278,1604,-2359,1445,-2406]),  # the small one
        (14, [1580,-2278,1685,-2247,1672,-2202,1816,-2161,1891,-2424,1642,-2496,1604,-2359]),  # along Kungsgatan
    ]),
]
