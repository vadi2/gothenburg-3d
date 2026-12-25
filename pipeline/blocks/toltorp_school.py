"""Toltorpsskolan in Mölndal: the map draws its old houses as one. Cut along the edges of their roofs in the aerial photos of 2017 and 2021; heights at the
eaves off the drawings of 1931 and 1978, scaled by the width of the houses (docs/reference/toltorp.md)."""
BLOCKS = [
    ((9819, -40806), 12, [
        (10, [9680, -40760, 9416, -41037, 9505, -41122, 9721, -40896, 9769, -40845], {"e": 1, "rs": "hipped"}),  # the white house of 1931
        (4.5, [9723, -40715, 9680, -40760, 9769, -40845, 9803, -40822, 9819, -40806], {"e": 1, "rs": "flat"}),  # the link
        (4.7, [9803, -40822, 9769, -40845, 9721, -40896, 9848, -41017, 9888, -40974, 9922, -40937], {"e": 1, "rs": "hipped"}),  # the old gym
        (10, [9888, -40974, 9848, -41017, 9756, -41114, 9841, -41195, 9974, -41056], {"e": 1, "rs": "hipped"}),  # the red wooden house of 1918
    ]),
]
