"""The shops with a car park on their roof at Kungssten, Majorna (-3223, 1878): read off the city's aerial photo of 2025 (CC0). The form of the list is told in ../split_blocks.py.
Heights by the city's roof outlines (CC0), 8.4 m over the sea on ground of 5.5; that of the corner house is a guess by its shadow."""

BLOCKS = [
    ((-32397, -19122), 6, [
        (2.9, [-32186,-18525,-32113,-18442,-31937,-18596,-32350,-19068,-32425,-19002,-32392,-18965,-32449,-18915,-32142,-18563], {"c": "parking", "e": 1, "ro": "flat"}),  # the deck
        (2.9, [-32526,-18914,-32186,-18525,-32142,-18563,-32449,-18915,-32392,-18965,-32425,-19002], {"e": 1}),  # the tiled roof along two of its sides
        (4.2, [-32350,-19068,-32396,-19121,-32470,-19056,-32424,-19003], {"e": 1, "ro": "flat"}),  # the corner
    ]),
]
