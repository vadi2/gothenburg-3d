# The ten row houses on Kungsladugårdsgatan that the map draws as one outline each, home by home as the three in the north-east are already: as many homes as the seams and
# chimneys on the city's aerial photo of 2025 (CC0) show, 7.4 to 7.7 m each. Wall and tile colours: src/buildings/districts/kungsladugardsgatan.js.
ROWS = [  # an outline of four corners, height in m, homes
    ([-23857,-26523,-23719,-26783,-23815,-26834,-23954,-26574], 6.5, 4), ([-23709,-26871,-23501,-27260,-23595,-27311,-23803,-26922], 6.6, 6),
    ([-23293,-27584,-23386,-27635,-23528,-27372,-23435,-27321], 6.6, 4), ([-23224,-27714,-22981,-28169,-23076,-28220,-23319,-27765], 6.6, 7),
    ([-22700,-28697,-22794,-28747,-23038,-28293,-22944,-28243], 7.0, 7), ([-22485,-29091,-22581,-29142,-22758,-28806,-22662,-28756], 6.9, 5),
    ([-22320,-29478,-22418,-29521,-22537,-29244,-22439,-29202], 6.6, 4),
    ([-22514,-27948,-22608,-27998,-22861,-27523,-22767,-27473], 6.9, 7), ([-22243,-28456,-22339,-28508,-22556,-28105,-22459,-28053], 7.0, 6),
    ([-22024,-28870,-22118,-28920,-22296,-28582,-22201,-28533], 7.0, 5),
]


def homes(ring, high, n):
    a, b, c, d = [ring[i:i + 2] for i in range(0, 8, 2)]
    if abs(a[1] - b[1]) < abs(b[1] - c[1]):  # begin with a long side
        a, b, c, d = b, c, d, a
    at = lambda p, q, k: [round(p[i] + (q[i] - p[i]) * k / n) for i in (0, 1)]
    # b first: no part may begin where the outline did
    return [(high, [*at(a, b, k + 1), *at(d, c, k + 1), *at(d, c, k), *at(a, b, k)], {"c": "house", "rc": None}) for k in range(n)]


BLOCKS = [((ring[0], ring[1]), 4, homes(ring, high, n)) for ring, high, n in ROWS]
