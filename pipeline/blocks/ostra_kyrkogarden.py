"""The works yard of Östra kyrkogården by Danska vägen, docs/reference/harlanda.md: four halls that each have two ridged roofs side by side in the
city's aerial photo of 2025. Cut in the valley between the two roofs."""


def halves(high, a, b, c, d):
    """A hall whose ridges run along b-c and d-a, cut half way between the two."""
    mid = lambda p, q: [round((p[0] + q[0]) / 2), round((p[1] + q[1]) / 2)]
    p, q = mid(a, b), mid(c, d)
    return (a, 4, [(high, [*p, *q, *d, *a]), (high, [*b, *c, *q, *p])])


BLOCKS = [
    halves(3.2, (22817, 8271), (22750, 8405), (22947, 8504), (23014, 8369)),
    halves(3.3, (22962, 8046), (22882, 8167), (23002, 8236), (23078, 8128)),
    halves(3.3, (23150, 7832), (23032, 7937), (23164, 8064), (23273, 7965)),
    halves(2.8, (23554, 8090), (23464, 7968), (23346, 8051), (23439, 8172)),
]
