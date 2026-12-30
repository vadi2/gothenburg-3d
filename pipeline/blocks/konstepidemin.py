"""Konstepidemin's white halls: the map has one hall of 62 m; there are two in line and a third across them, up to the green-roofed house in the north (T47).
Cut by the roof edges and heights in the city's base map (CC0); the edges between the roofs, which it leaves out, are read off the aerial photo of 2025."""
HALL = {"e": 1, "g": None, "ro": "pitched"}


def dm(points):
    """Metres east and south as in the game, to decimetres east and north."""
    return [round(v * (10 if i % 2 == 0 else -10)) for i, v in enumerate(points)]


BLOCKS = [
    ((-5669, -18347), 10, [
        (4.2, dm([-566.9,1834.7, -546.6,1846.2, -552.7,1853.6, -571.6,1842.8]), HALL),  # west
        (4.2, dm([-541.4,1835.7, -531.1,1841.6, -536.4,1852, -540.4,1860.7, -541,1861.7, -553.3,1854.6, -552.7,1853.6, -546.6,1846.2]), HALL),  # across
        (4.2, dm([-536.4,1852, -523.6,1859.2, -523.1,1858.2, -516.3,1862.1, -521.7,1871.4, -540.4,1860.7]), HALL),  # east
    ]),
]
