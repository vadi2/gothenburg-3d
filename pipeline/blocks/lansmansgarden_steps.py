"""The ends of the two bent slabs with red edges in Länsmansgården come down in steps of a floor each (the first one in the north of two): one piece for each step below the top one.
Their number is counted on the city's aerial photos of 2017 to 2025, their heights are those of the roof's edge in the city's base map,
docs/reference/lansmansgarden-west.md. The form of the list is told in ../split_blocks.py."""


def steps(corner, corners, heights, a, b, c, d):
    """Cuts the piece with the corners a, b (at the slab) and c, d (at the end, c beyond b) in as many steps of the same depth as there are heights."""
    on = lambda p, q, k: [round(p[i] + (q[i] - p[i]) * k / len(heights)) for i in (0, 1)]
    return corner, corners, [(h, [*on(a, d, k + 1), *on(a, d, k), *on(b, c, k), *on(b, c, k + 1)]) for k, h in enumerate(heights)]


BLOCKS = [
    steps((-41669, 34262), 5, [17, 14.4, 12], (-41517, 34222), (-41669, 34262), (-41610, 34420), (-41464, 34374)),  # the western slab, its northern end: 3 m longer than on the map of 2025
    steps((-41085, 35483), 4, [17.2, 14.6, 11.9], (-41085, 35483), (-40941, 35462), (-40916, 35609), (-41054, 35634)),  # the eastern one, its northern end
    steps((-41195, 34456), 5, [19.7, 17], (-41327, 34520), (-41195, 34456), (-41224, 34364), (-41357, 34424)),  # and its southern
    steps((-41224, 34364), 4, [14.1, 11.2], (-41357, 34424), (-41224, 34364), (-41254, 34271), (-41387, 34335)),
]
