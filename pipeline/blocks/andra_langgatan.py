"""The red house by the auction house on Andra Långgatan, drawn as one outline, cut by the city's aerial photo of 2025 and the roofs in its base map (CC0) (T47).
The form is that of BLOCKS in split_blocks.py. docs/reference/langgatorna.md."""
BLOCKS = [
    ((-9713, -9402), 21, [
        (14.8, [-9713,-9402,-9730,-9308,-9219,-9217,-9198,-9314,-9202,-9311], {"e": 1}),  # along the street, -946,931
        (14.8, [-9496,-9061,-9349,-9034,-9321,-9203,-9313,-9234,-9457,-9260,-9463,-9230], {"e": 1}),  # into the yard, -940,915
        (13.5, [-9534,-9219,-9483,-9210,-9474,-9262,-9525,-9271], {"e": 1}),  # stairs in the west
        (13.5, [-9310,-9179,-9258,-9169,-9249,-9222,-9301,-9231], {"e": 1}),  # stairs in the east
        (5.7, [-9730,-9308,-9738,-9252,-9768,-9112,-9650,-9092,-9622,-9239,-9533,-9229,-9525,-9271], {"e": 1, "ro": "flat"}),  # low, in the shadow of the others on the photo: the base map gives its north-east corner
    ]),
]
