"""Strömmensberg, 1944 to 1958: a tower of flats whose shop on the ground floor was all the map had, and a slab behind a low front with the height of
that front. The roof edges are those of the city's base map, with their heights above the sea; the tower and the slab stand 21.5 and 10.4 m over the foot of their walls,
counting the 1.9 m by which the game's ground lies below that map's."""

BLOCKS = [
    ((30332, 15358), 12, [
        (3, [30332,15358,30365,15308,30293,15256,30312,15183,30380,15168,30383,15119,30550,15128,30526,15032,30216,15119,30211,15286]),  # shop: 3038,-1520 384 m2
        (21.5, [30383,15119,30373,15299,30556,15309,30566,15129]),  # tower: 3047,-1521 331 m2
    ]),
    ((29188, 11993), 10, [
        (3, [29188,11988,29008,11795,28994,11796,28967,11662,28914,11664,28778,12018,28816,12028]),  # front: 2898,-1184 780 m2
        (10.4, [28816,12028,28828,12146,29213,12106,29201,11987]),  # slab: 2901,-1207 460 m2
    ]),
]
