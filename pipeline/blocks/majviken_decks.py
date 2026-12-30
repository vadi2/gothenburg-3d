"""Four raised courts between the houses on the south side of Karl Johansgatan by Majviken, where the map has only a box of 3 x 3 m on a lawn: a paved deck, a hall under a planted roof, a small
court and a large one. Outlines: the city's base map (CC0), cut where the neighbouring houses begin. Heights: buildings/districts/masthugget-heights.js. docs/reference/masthugget-heights.md"""
COURT = {"c": None, "e": 1}
BLOCKS = [
    ((-26473, -13368), 4, [
        (6.3, [-26657, -13497, -26557, -13464, -26534, -13502, -26405, -13459, -26506, -13277, -26711, -13409], COURT),  # the paved deck behind the red-brick house
        (7.2, [-26330, -13232, -26483, -13318, -26425, -13421, -26328, -13367, -26307, -13405, -26251, -13373], COURT),  # the hall under grass
        (5.1, [-26483, -13317, -26330, -13231, -26366, -13167, -26519, -13251, -26503, -13275, -26505, -13277], COURT),  # behind the white house
        (9.1, [-26263, -13351, -26131, -13278, -26163, -13221, -26107, -13173, -26174, -13055, -26223, -13072, -26366, -13152, -26366, -13157, -26362, -13164, -26366, -13166], COURT),  # the large one
    ]),
]
