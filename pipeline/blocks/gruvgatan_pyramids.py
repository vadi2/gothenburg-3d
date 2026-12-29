"""The offices east of the motorway at Kaverös, (-1639, 4902): two houses under hipped green roofs with a pyramid of glass on each, and the white stairs between them, which the map draws as one flat slab (T61).
Cut where the roofs end in the city's aerial photo of 2025 (CC0). The stairs' height is a guess. The form is that of BLOCKS in split_blocks.py."""
BLOCKS = [
    ((-16749, -49022), 8, [
        (13.7, [-16749,-49022,-16687,-49326,-16378,-49264,-16410,-49105,-16439,-48960], {"e": 1, "rs": "hipped"}),  # west, -1657,4915
        (13.7, [-16022,-49027,-16084,-48715,-16401,-48778,-16367,-48945,-16337,-49090], {"e": 1, "rs": "hipped"}),  # east, -1622,4891
        (15.5, [-16439,-48960,-16410,-49105,-16337,-49090,-16367,-48945], {"e": 1, "rs": "flat"}),  # stairs, -1639,4903
    ]),
]
