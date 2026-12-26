"""The works on both sides of Tuvevägen, z -3450 to -3004: two halls with a lower part and a workshop of two wings, which the map draws as one outline each. Cut along the roofs of the city's survey, which also gives the heights. See split_blocks.py."""

LOW = {"e": 1}
BLOCKS = [
    # -1415,-3361: the shop's hall, and a lower strip along its east side
    ((-14413, 33832), 4, [
        (8.2, [-14421, 33394, -13941, 33386, -13932, 33818, -14413, 33832], LOW),
        (4.4, [-13941, 33386, -13881, 33385, -13872, 33817, -13932, 33818], LOW),
    ]),
    # -1438,-3138: the southern third is a floor lower
    ((-14280, 31632), 4, [
        (6.2, [-14473, 31633, -14474, 31297, -14281, 31296, -14280, 31632], LOW),
        (3.7, [-14474, 31297, -14475, 31134, -14282, 31133, -14281, 31296], LOW),
    ]),
    # -1564,-3122: the long wing, and the higher one across its west end
    ((-15940, 31355), 6, [
        (4.2, [-15964, 31256, -15865, 31236, -15204, 31099, -15182, 31204, -15940, 31355], LOW),
        (5.2, [-16008, 31077, -15912, 31057, -15865, 31236, -15964, 31256], LOW),
    ]),
]
