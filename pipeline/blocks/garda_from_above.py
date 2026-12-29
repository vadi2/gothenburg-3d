"""Houses in Gårda, Marieholm and Lunden whose parts differ in height, found by looking at the roofs from above. Read off the city's aerial photo of 2025.

After garda.py: the block at Canonhuset below is one of its pieces."""

GUESS = {"g": 1, "e": None}  # nobody has measured this part

BLOCKS = [
    # Canonhuset: the open parking deck at its eastern end. Its height is a guess
    ((15619, -1451), 21, [
        (16.4, [15869,-1238,16006,-1315,16009,-1370,16333,-1550,16326,-1602,16490,-1624,16475,-1714,16590,-1732,16648,-1324,16648,-1313,16590,-1305,16584,-1330,15844,-919,15462,-1226,15512,-1281,15555,-1315,15570,-1310,15655,-1420,15619,-1451]),
        (12, [16590,-1732,16799,-1764,16856,-1399,16682,-1328,16648,-1324], {**GUESS, "c": "parking"}),
    ]),
    # The tall house with solar panels goes on 13 m further south, over what the map gives to the low one
    ((17277, 4024), 7, [
        (9.7, [17194,3731,17277,4024,17663,4005,17631,3619], {"rs": "flat"}),
        (22.1, [17277,4024,17200,4063,17281,4211,17383,4152,17671,4142,17663,4005], {"rs": "flat"}),
    ]),
    # Göteborgs Fryshus: the south half is lower. How much is a guess
    ((20866, 22759), 10, [
        (12.2, [21267,22922,21081,22499,21126,22456,21076,22394,20967,22366,20905,22401,20535,22625,20566,22695,20866,22759], {"rs": "flat"}),
        (8, [20692,22043,20312,22268,20535,22625,20905,22401], {**GUESS, "rs": "flat"}),
    ]),
    # Lundenskolan: a slim house under tiles in three steps, and a low one with a flat roof south of it. The low one's height is a guess
    ((26810, 761), 12, [
        (8.1, [25888,825,26239,972,26274,902,26319,781,26233,736,25974,625]),
        (8.1, [26274,902,26706,1060,26730,996,26755,930,26319,781]),
        (8.1, [26730,996,27076,1131,27117,1018,26765,876,26755,930]),
        (3.8, [26298,565,26253,680,26765,876,26810,761], {**GUESS, "n": None, "rs": "flat"}),
    ]),
    # Marieholm: a shed 67 m long and a lower one south of it, where the map has one of 150 m. Both heights are guesses
    ((17482, 22260), 4, [
        (6.3, [16820,22795,16193,23031,16099,22783,16735,22550], {"rs": "gabled"}),
        (4.5, [16099,22783,16450,22654,16390,22480,16035,22610], {"rs": "flat"}),
    ]),
    # By the hillside in Gårda: a narrow house, and a low terrace behind it. The terrace's height is a guess
    ((19258, 4461), 8, [
        (10.7, [19152,4782,19307,4760,19258,4461,19295,4454,19258,3964,19023,3996], {"rs": "hipped"}),
        (4, [19295,4454,19454,4427,19357,3994,19313,4000,19307,3956,19258,3964], {"rs": "flat"}),
    ]),
    # In one piece: the map calls this house a car park, it is a school
    ((18888, 11168), 12, [(7.7, [18985,11080,18625,10682,18748,10571,18589,10396,18472,10502,18456,10485,18349,10581,18367,10600,18329,10635,18830,11186,18871,11149,18888,11168], {"c": "school", "rs": "hipped"})]),
]
