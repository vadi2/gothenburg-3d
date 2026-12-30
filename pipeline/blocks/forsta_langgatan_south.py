"""The office block between Första and Andra Långgatan at Järnvågsgatan's end: the map has one outline of eight floors for all of it, and its yard as a second house inside (T47).
Cut by the roof edges and heights in the city's base map (CC0); where one roof ends and the next begins is read off the aerial photo of 2025, to about a metre.
The form is that of BLOCKS in split_blocks.py. docs/reference/langgatorna.md."""
YARD = [-1118.5,847.5, -1107,845.6, -1105.9,847.1, -1102.6,846.6, -1101.9,845.6, -1102,844.8, -1090.8,842.3, -1090.1,844.7, -1074.1,841.7, -1072.1,843.7, -1068.3,862.8, -1078.5,864.9,
        -1099.7,868.7, -1100.3,866, -1104,866.6, -1103.5,869.6, -1123.4,873.6, -1122.1,880.9, -1125.4,881.6, -1128.1,866.8, -1114.9,864.3]


def dm(points):
    """Metres east and south as in the game, to decimetres east and north."""
    return [round(v * (10 if i % 2 == 0 else -10)) for i, v in enumerate(points)]


FLAT = {"e": 1, "ro": "flat"}
BLOCKS = [
    ((-11070, -8941), 40, [
        (22.4, dm([-1121.1,835.1, -1118.5,847.5, -1107,845.6, -1105.9,847.1, -1102.6,846.6, -1101.9,845.6, -1102,844.8, -1090.8,842.3, -1090.6,829.2]), FLAT),  # Första Långgatan, the pale house
        (22.4, dm([-1090.6,829.2, -1090.8,842.3, -1090.1,844.7, -1074.1,841.7, -1057.7,839, -1060.7,823.5]), FLAT),  # and the one on the corner
        (13.7, dm([-1057.7,839, -1074.1,841.7, -1072.1,843.7, -1068.3,862.8, -1065.5,862.3, -1061.2,876.3, -1124.6,885.3, -1122.6,896.3, -1106.5,893.2, -1086.5,889.4, -1085.5,890.1, -1083.1,889.7, -1082.6,888.8, -1049.2,882.4]), {"e": 1, "ro": "pitched"}),  # round the corner to Andra Långgatan
        (13.7, dm([-1065.5,862.3, -1068.3,862.8, -1078.5,864.9, -1076.9,873.1, -1102.4,877.7, -1103.5,869.6, -1123.4,873.6, -1122.1,880.9, -1125.4,881.6, -1124.6,885.3, -1061.2,876.3]), FLAT),  # behind it
        (28.7, dm([-1104,866.6, -1103.5,869.6, -1102.4,877.7, -1076.9,873.1, -1078.5,864.9, -1099.7,868.7, -1100.3,866]), FLAT),  # the narrow high house by the yard
    ]),
    ((-10785, -8649), 35, [(4.5, dm(YARD), {**FLAT, "g": 1})]),  # low roofs over the yard; how high is a guess
]
