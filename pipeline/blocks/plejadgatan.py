"""The wooden house of three storeys above the stair at Plejadgatan, x -1985, z 161: one outline of 16.5 m in the map, in truth stepping up the hill in three parts with a low wing in the yard.
Cut where the city's base map has the steps of the roof; heights from its eaves (20.1, 22.7, 24.2 and 18.0 m above the sea) less the ground each part stands on in the game. docs/reference/lindholmen-wooden-streets.md."""

HOME = {"c": "residential", "e": 1, "g": None}

BLOCKS = [
    ((-19629, -1931), 17, [
        (10.3, [-19629,-1931,-19659,-1937,-19916,-1770,-19860,-1679,-19693,-1789,-19694,-1797,-19680,-1804,-19638,-1729,-19552,-1786], HOME),
        (10.4, [-19916,-1770,-20136,-1627,-20143,-1601,-20068,-1446,-19983,-1507,-20015,-1571,-20010,-1581,-19860,-1679], HOME),
        (9.3, [-20068,-1446,-19992,-1287,-19877,-1345,-19921,-1439,-19960,-1522,-19983,-1507], HOME),
        (2.9, [-19877,-1345,-19841,-1363,-19885,-1456,-19921,-1439], HOME),
    ]),
]
