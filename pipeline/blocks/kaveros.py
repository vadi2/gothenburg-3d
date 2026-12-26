"""Flöjtgatan in Kaverös: the map draws the houses that meet at a corner as one, though their eaves lie up to 9 m apart up the hill (T60).
Cut at the seams of the city's base map (CC0), eaves measured there above the ground of each part. The form is that of BLOCKS in split_blocks.py."""
BLOCKS = [
    # The two at the northern corner
    ((-27365, -49415), 10, [
        (9.9, [-27459,-49309,-27430,-49428,-26930,-49324,-26952,-49208], {"e": 1}),
        (9.4, [-27480,-49935,-27361,-49939,-27347,-49411,-27430,-49428,-27427,-49440,-27467,-49438], {"e": 1}),
    ]),
    # The two on the eastern side, and the low flat link between them
    ((-26662, -49203), 12, [
        (10.8, [-26781,-49229,-26650,-49888,-26639,-49943,-26614,-49937,-26517,-49914,-26662,-49203], {"e": 1}),
        (10.2, [-26863,-49925,-26840,-50668,-26719,-50664,-26741,-49991,-26743,-49922,-26750,-49922], {"e": 1}),
        (4.6, [-26751,-49910,-26750,-49922,-26743,-49922,-26741,-49991,-26610,-49960,-26614,-49937,-26639,-49943,-26650,-49888], {"e": 1}),
    ]),
]
