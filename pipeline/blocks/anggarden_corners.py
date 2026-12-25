"""Änggården: the two rows on either side of the street by Linnéplatsen, whose western ends turn a corner. The square at the corner is cut from its outer to its inner corner, so that each arm keeps a
plain roof with one ridge, and the two meet in a hip and a valley. The northern row, one outline on the map, is also cut into homes: where a chimney stands on the ridge and the tone of its tiles
changes in the city's aerial photos of 2023 and 2025 (docs/reference/anggarden-rows.md)."""
BLOCKS = [
    # the northern row: the wing towards north-east, the house at the corner, then the homes from west to east
    ((-12088, -29759), 6, [
        (7.6, [-11932,-29541,-11840,-29607,-11932,-29735,-12088,-29759]),
        (7.6, [-11950,-29858,-12088,-29759,-11932,-29735,-11886,-29768]),
        (7.6, [-11877,-29910,-11950,-29858,-11886,-29768,-11812,-29821]),
        (7.6, [-11804,-29963,-11877,-29910,-11812,-29821,-11739,-29873]),
        (7.6, [-11730,-30015,-11804,-29963,-11739,-29873,-11666,-29926]),
        (7.6, [-11657,-30068,-11730,-30015,-11666,-29926,-11593,-29978]),
        (7.6, [-11562,-30136,-11657,-30068,-11593,-29978,-11498,-30046]),
    ]),
    # the southern row: the wing towards south-west, and the first house along the street
    ((-12251, -29990), 4, [(7.8, [-12315,-30275,-12407,-30209,-12251,-29990,-12224,-30148])]),
    ((-12072, -30119), 4, [(7.8, [-12138,-30210,-12224,-30148,-12251,-29990,-12072,-30119])]),
]
