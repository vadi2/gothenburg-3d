"""The old power station at Smålandsgatan and Västgötagatan, that the map draws as one house: a hall, a square tower, a low round part on the corner. docs/reference/smalandsgatan.md.
The parts are read off the aerial photo of 2025 to about half a metre; the heights are the roof edges of the city's base map, but for the tower, which is a guess. The form is that of BLOCKS in split_blocks.py."""
E = {"e": 1, "g": None}  # height at the eaves
BLOCKS = [
    ((8628, -3222), 10, [
        (12.4, [8430,-2891,8625,-2889,8628,-3060,8405,-3060,8405,-2990,8430,-2990], E),  # the hall along Smålandsgatan
        (4.4, [8335,-2990,8334,-2921,8340,-2907,8370,-2891,8430,-2891,8430,-2990], E),  # the low corner
        (23.5, [8335,-2990,8405,-2990,8405,-3060,8335,-3060], E),  # the tower
        (9.6, [8335,-3060,8385,-3060,8385,-3165,8335,-3165], E),  # the entrance
        (12.8, [8385,-3060,8440,-3060,8440,-3224,8385,-3224], E),  # under the steep roof
        (5.6, [8343,-3165,8385,-3165,8385,-3224,8371,-3224,8370,-3217,8343,-3217], E),  # the annex
        (12.4, [8440,-3060,8628,-3060,8628,-3222,8440,-3224], E),  # the southern hall
    ]),
]
