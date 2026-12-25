"""Härlanda's yellow flats round a corner, docs/reference/harlanda.md: a long house and one across its end, each with a ridge and gables of its own
in the city's aerial photo of 2025. Cut along the gable of the long one, which stands free for a few metres. Then the rows by Munkebäcksgatan, cut where that photo
shows a wall across the roof or a lower link: the northern end of one row is a home of the outline next to it. How high the link of the southern row is, is a guess off its shadow. And the low wing of a shop in the south, with its height from the base map."""


def corner(high, first, free, a, b, c, d, inner, e, f):
    """first: the outline's first corner, by which split_blocks.py finds it. free: the end of the long house's gable that stands free; a: where the other house (a, b, c, d) begins.
    inner to e: the long house's back wall. The other house gets four corners: its yard side runs straight from d to a, up to 1.3 m inside the map's."""
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = free, a, inner, e
    t = ((x2 - x0) * (y3 - y2) - (y2 - y0) * (x3 - x2)) / ((x1 - x0) * (y3 - y2) - (y1 - y0) * (x3 - x2))
    end = (round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t))  # the gable's other end, on the line of the back wall
    return (first, 8, [(high, [*end, *e, *f, *free]), (high, [*b, *c, *d, *a])])


BLOCKS = [
    ((33498, 6702), 8, [(7.2, [33498, 6702, 33186, 6694, 33182, 6804, 33494, 6814]), (3.7, [33454, 6700, 33456, 6614, 33367, 6611, 33364, 6700])]),  # a shop's low wing
    corner(7.6, (31658, 11555), (31658, 11555), (31679, 11510), (31763, 11549), (31883, 11290), (31787, 11245), (31691, 11451), (31436, 11333), (31391, 11430)),
    corner(6.7, (32092, 11771), (32092, 11771), (32115, 11724), (32193, 11761), (32312, 11512), (32224, 11470), (32124, 11678), (31889, 11566), (31847, 11654)),
    corner(7.1, (31867, 11112), (31843, 11161), (31867, 11112), (31950, 11151), (32070, 10898), (31973, 10852), (31876, 11055), (31627, 10937), (31580, 11035)),
    ((34103, 8724), 4, [(6.5, [33865, 7663, 33986, 8205, 34077, 8184, 33956, 7642]), (3.2, [33986, 8205, 34000, 8265, 34091, 8245, 34077, 8184]), (6.5, [34000, 8265, 34103, 8724, 34194, 8704, 34091, 8245])]),
    ((34426, 10437), 4, [(5.2, [34319, 10435, 34318, 10495, 34425, 10497, 34426, 10437]), (6.3, [34318, 10495, 34304, 11124, 34411, 11126, 34425, 10497])]),
    ((34422, 10313), 4, [(6.8, [34322, 10322, 34320, 10392, 34424, 10390, 34422, 10313], {"c": "residential"}), (5.2, [34320, 10392, 34319, 10435, 34426, 10437, 34424, 10390])]),
]
