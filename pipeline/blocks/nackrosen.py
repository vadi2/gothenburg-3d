"""The former court of appeal and the university library at Näckrosen, that the map draws as one house each: the court's higher west part, the library's older house round its glazed court and the newer one.
Cut along the roof edges of the city's base map (Baskarta, CC0); the glazed court is read off the aerial photo of 2025 to about a metre. Left out: the entrance's porch, that stands in the map by itself, a stair bay of a metre in the court's yard, and two annexes behind of about a metre. docs/reference/liseberg-inside.md. The form is that of BLOCKS in split_blocks.py."""
E = {"e": 1, "rs": None, "ro": None}  # height at the eaves
BLOCKS = [
    ((10061, -12474), 8, [
        (8.3, [10070,-12461,10331,-12643,10553,-12324,10188,-12069,10014,-12319,10123,-12387,10255,-12217,10430,-12337,10303,-12522,10126,-12401], E),  # round the yard
        (10.9, [9938,-12387,9995,-12306,10014,-12319,10123,-12387,10126,-12401,10070,-12461,10061,-12474], E),  # one storey higher
    ]),
    ((11049, -12691), 20, [
        (10.8, [11049,-12691,11086,-12775,11212,-12718,11300,-12910,11262,-12928,11171,-12970,11206,-13054,10864,-13214,10695,-12849], [10871,-12910,11028,-12838,11089,-12970,10931,-13042], E),  # the older house
        (4, [10871,-12910,10931,-13042,11089,-12970,11028,-12838], {"rs": None, "ro": "flat", "e": 1, "n": None}),  # its court under glass
        (11.4, [10864,-13214,11206,-13054,11349,-13384,11263,-13422,11008,-13536], E),  # the newer house
    ]),
]
