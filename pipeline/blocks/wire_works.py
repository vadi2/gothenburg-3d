# The old wire works at Fixfabriken in Majorna, which the map draws as one flat house: the two high floors at its north-eastern end, the hall behind the chimney, the large works and the
# low room on the yard, along the roof edges of the city's base map (CC0), which also give the heights; their floors: src/buildings/districts/fixfabriken.js (docs/reference/fixfabriken.md).
BLOCKS = [
    ((-35539, -23189), 14, [
        (10.5, [-35207,-22815,-35024,-22984,-34971,-22919,-34915,-22970,-34756,-23117,-35132,-23549,-35192,-23550,-35528,-23262,-35539,-23189], {"e": 1, "g": 1}),  # the large works, 3136 m2
        (11.2, [-34915,-22970,-34705,-22737,-34677,-22759,-34612,-22814,-34677,-22885,-34605,-22944,-34756,-23117], {"e": 1, "g": 1, "n": None}),  # the hall behind the chimney, 596 m2
        (8.6, [-34677,-22759,-34588,-22652,-34523,-22707,-34612,-22814], {"e": 1, "g": 1, "n": None}),  # two high floors at the end, 119 m2
        (5.2, [-34677,-22885,-34612,-22814,-34550,-22866,-34605,-22944], {"e": 1, "g": 1, "n": None}),  # the low room on the yard, 83 m2
    ]),
]
