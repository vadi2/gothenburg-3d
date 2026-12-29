"""The offices of the 1950s on the north side of Första Långgatan: three high bars with narrow lower wings round courts between them, where the map draws one
block. Bars and wings by the roofs in the city's base map (CC0). How deep the wings are is read off the aerial photo of 2025, and the heights of the hall in the east
court (10.5 m) and of the part between the west wings (7 m) are estimated from the shadows there (T47). The form is that of BLOCKS in split_blocks.py. docs/reference/langgatorna.md."""
OWN = {"g": None, "rc": None}  # measured heights; the colour of the roof is in the look
BLOCKS = [
    ((-10301, -7448), 24, [
        (23.4, [-9516,-7295,-9340,-7262,-9270,-7634,-9446,-7667], OWN),  # the high bar to the east, -939,746
        (23.4, [-9918,-7369,-9740,-7335,-9670,-7711,-9848,-7744], OWN),  # the high bar in the middle, -979,754
        (23.4, [-10318,-7447,-10144,-7415,-10074,-7785,-10248,-7819], OWN),  # the high bar to the west, -1020,762
        (14.5, [-10141,-7429,-9915,-7383,-9896,-7486,-10122,-7532], OWN),  # west court, north wing, -1002,746
        (14.5, [-10096,-7669,-9870,-7624,-9851,-7727,-10076,-7773], OWN),  # west court, south wing, -997,770
        (14.5, [-9737,-7351,-9513,-7311,-9494,-7414,-9718,-7454], OWN),  # east court, north wing, -962,738
        (14.5, [-9692,-7592,-9468,-7551,-9449,-7654,-9673,-7694], OWN),  # east court, south wing, -957,762
        (10.5, [-9695,-7458,-9498,-7423,-9479,-7522,-9676,-7557], OWN),  # the pale hall in the east court, -959,749
        (10.9, [-10423,-7484,-10315,-7464,-10299,-7549,-10407,-7569], OWN),  # by the tower, north wing, -1036,752
        (7, [-10407,-7569,-10299,-7549,-10278,-7661,-10386,-7681], OWN),  # between them, -1034,762
        (10.9, [-10377,-7730,-10268,-7710,-10251,-7803,-10360,-7823], OWN),  # by the tower, south wing, -1031,777
    ]),
]
