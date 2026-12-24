"""Lunden: the map draws the sports hall by Lundenskolan and the lower school wings north and west of it as one house. The roof edges in the
city's base map part them: the hall's stand 45.7 to 46.7 m above the sea, the wings' 43.5 to 44.4 (docs/reference/lunden.md)."""
BLOCKS = [
    ((26327, -157), 10, [
        (7.8, [26327,-157,26333,-318,25785,-335,25786,-368,25757,-370,25740,111,25778,112,25764,496,25889,501,25913,-172]),  # wings, 2603,-7
        (11, [26333,-318,26345,-658,25797,-677,25786,-368,25785,-335]),  # hall, 2607,50
    ]),
]
