"""Kapellplatsen 1 and the houses north of it on Erik Dahlbergsgatan, which the map has as one. Cut where the roofs change in the city's aerial picture of 2025; the lines are the
middle of a fire wall to about a metre. Eaves off the base map. docs/reference/landala.md. The form is that of BLOCKS in split_blocks.py."""
BLOCKS = [
    ((2536, -14464), 17, [
        (9.7, [2525,-14883,2520,-15082,2351,-15159,2224,-15025,2349,-14890,2374,-14914,2320,-14975,2375,-15032,2422,-15007,2428,-14883], {"e": 1}),  # the corner with the slate towers
        (9.5, [2527,-14800,2525,-14883,2428,-14883,2430,-14846,2412,-14848,2412,-14800], {"e": 1}),
        (9.5, [2531,-14652,2527,-14800,2412,-14800,2414,-14652], {"e": 1}),
        (9.5, [2536,-14464,2531,-14652,2414,-14652,2414,-14575,2216,-14577,2200,-14571,2188,-14558,2171,-14490,2275,-14461], {"e": 1}),
    ]),
]
