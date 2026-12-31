"""Two white houses whose top stands back from terraces, a floor or two of them: the long house by Sannegården's park and the tower south-east of the shipyard halls.
Heights: the city's base map, over the sea. The long house has 22.1 m and 19.3 m on its terrace, the tower 52.7 m and 48.1 m. The tower's outlines are the map's; where the long house's terrace
begins was read off the city's aerial photo of 2025 (CC0), right to about half a metre.
The main parts begin at the corner of the old outline and the long terrace at a point in the middle of its wall: src/yards/doors.js throws dice by the first corner of a house, and other
corners put a shed and a table on the lawn that the photo does not have."""

BLOCKS = [
    ((-26752, -942), 8, [  # -2709,111
        (16.2, [-26752, -942, -26677, -957, -26647, -1025, -26657, -1041, -26707, -1061, -26721, -1037, -27193, -1163, -27530, -1253, -27529, -1149]),
        (13.4, [-27193, -1163, -26721, -1037, -26707, -1061, -26703, -1078, -27531, -1287, -27530, -1253]),
    ]),
    ((-30200, -4987), 12, [  # -3020,511
        (42.5, [-30200, -4987, -30122, -5016, -30205, -5242, -30284, -5213]),
        (37.9, [-30130, -5038, -30095, -5051, -30162, -5233, -30197, -5220]),
        (37.9, [-30311, -5176, -30245, -4997, -30209, -5010, -30275, -5189]),
    ]),
]
