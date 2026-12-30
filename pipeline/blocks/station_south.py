"""The blocks south of the central station, from Polhemsplatsen to Stampgatan, whose outlines hold parts of different heights, and one that had the wrong height.
Lines and heights: the roof edges in the city's base map (CC0), 3.4 m above the sea taken off for the ground. What stands on the roofs: src/buildings/districts/station-tops.js."""

# What the pieces of one building share: the roll of the dice that gives it its walls (cut_levels.py), its ground in square metres and its height as one house.
# White: an office of 4,000 m2 gets the wide windows of the last decades (src/buildings/classify.js)
WHITE = {"c": "office", "fc": "#E9EBE9", "s": 253085, "wa": 4029, "wh": 253, "rs": "flat"}
HOTEL = {"s": 230052, "wa": 2703, "wh": 221, "rs": "flat"}
COPPER = {"s": 258711, "wa": 1499, "wh": 198, "rs": "flat"}
PALE = {"s": 295422, "wa": 1545, "wh": 184, "rs": "flat"}

BLOCKS = [
    # The white block round a planted yard: the lower floors stand 3 m in front of the upper ones
    ((7171, 1810), 7, [
        (10.6, [7160,1821,7152,1840,7023,2275,7888,2581,8043,2054,7199,1804,7171,1810], [7871,2552,7981,2180,8012,2073,7214,1839,7190,1837,7174,1854,7166,1879,7053,2260], WHITE),
        (26.7, [7871,2552,7053,2260,7166,1879,7464,1969,7449,2021,7475,2030,7465,2065,7440,2054,7393,2222,7587,2292,7600,2254,7672,2277,7659,2316,7803,2370,7849,2210,7771,2185,7781,2153,7804,2157,7825,2087,7903,2111,7891,2153,7981,2180], WHITE),
        (24, [7981,2180,7891,2153,7903,2111,7825,2087,7804,2157,7781,2153,7465,2065,7475,2030,7449,2021,7464,1969,7166,1879,7174,1854,7190,1837,7214,1839,8012,2073], WHITE),
    ]),
    # The hotel, with the round corner that the map leaves out, and its low wing in the yard
    ((6709, 1297), 12, [
        (21.2, [6678,1403,7305,1588,7346,1447,7307,1435,7095,1369,7049,1355,7128,1067,6695,939,6599,1264,6647,1298,6656,1342,6691,1361], HOTEL),
        (6.6, [7307,1435,7344,1310,7130,1246,7095,1369], HOTEL),
    ]),
    # Two office blocks whose south side leans back over its last 5 to 6 m
    ((7464, 1607), 4, [
        (21.5, [8020,1771,8080,1574,7521,1410,7464,1607], COPPER),
        (14.9, [8080,1574,8093,1523,7537,1359,7521,1410], COPPER),
    ]),
    ((8472, 1928), 7, [
        (21.2, [8680,1993,8728,1969,8782,1788,8254,1631,8204,1815,8227,1860,8472,1928], PALE),
        (15.3, [8782,1788,8799,1731,8271,1574,8254,1631], PALE),
    ]),
    # By the roundabout: one house, 10.6 m to the edge of the roof, not 6. By its size an office: as flats it would get balconies. "s": the roll it had, though its first corner is another now
    ((9455, 2479), 7, [
        (10.6, [9296,2990,10091,3237,10328,3019,10251,2913,10220,2825,10193,2690,9455,2479], {"c": "office", "e": 1, "s": 335262, "rs": "flat"}),
    ]),
]
