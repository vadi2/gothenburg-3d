"""Blocks cut into their houses, docs/reference/margarine-works.md. The form of the list is told in ../split_blocks.py."""

BLOCKS = [
    # The margarine works at Svangatan, cut once more (first in ../split_blocks.py): the edges of the roofs in the city's aerial photo of 2025.
    # The height of the low wing is from the shadow on its roof, that of the tower against its neighbour in a photo, the flat roof behind the two middle gables is as high as they are (a guess); the others are the city's, measured
    # the southern roof, over the whole old works
    ((21767, 14437), 4, [
        (11.7, [21476,14491,21488,14557,22186,14428,22174,14362]),  # 2183,-1446
    ]),
    # the two in the middle
    ((21488, 14557), 4, [
        (11.5, [22002,14531,21990,14465,21488,14557,21500,14624]),  # 2174,-1454
    ]),
    ((21500, 14624), 4, [
        (11.5, [22014,14597,22002,14531,21500,14624,21513,14690]),  # 2176,-1461
    ]),
    # the northern one, as far as the yard in the east, and its gable towards the yard
    ((21513, 14690), 4, [
        (11.4, [22440,14588,22428,14521,21513,14690,21525,14756,21815,14705,21828,14770,21917,14754,21905,14685]),  # 2198,-1465
    ]),
    # red sheet, the flat roof, the low wing in the yard
    ((22392, 14322), 8, [
        (10.8, [22174,14362,22211,14561,22428,14521,22392,14322]),  # 2230,-1444
        (11.5, [21990,14465,22014,14597,22211,14561,22186,14428]),  # 2210,-1451
        (6.5, [22181,14636,22202,14752,22461,14707,22440,14588]),  # 2232,-1467
    ]),
    # the block of 1987 round its yard: west, south, east, north, and the tower with the clock
    ((22995, 14211), 6, [
        (8.5, [22392,14322,22426,14508,22615,14474,22580,14287]),  # 2250,-1440
        (8.5, [22580,14287,22600,14396,22883,14344,22863,14235]),  # 2273,-1432
        (8.5, [22863,14235,22919,14540,23051,14516,22995,14211]),  # 2296,-1438
        (8.5, [22625,14533,22649,14669,22933,14619,22908,14481]),  # 2278,-1458
        (11.5, [22934,14620,23062,14597,23048,14517,22919,14540]),  # 2299,-1457
    ]),
    # Svangatan: the brick building of 1980 to 1981 ends at the step in the roof, east of it stands the yellow house
    ((22176, 14184), 8, [
        (8.4, [22176,14184,22150,14040,22186,14033,22191,14059,22259,14047,22263,14064,22282,14165]),  # 2222,-1411
        (8.4, [22282,14165,22263,14064,22353,14046,22371,14149]),  # 2232,-1411
    ]),
]
