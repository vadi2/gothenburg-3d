"""The stepped house at Fridkullagatan that the map draws as one block: four parts, each with a roof of its own on the city's aerial photo of 2025.
Cut where the gable walls between them show, eaves from the city's base map (docs/reference/krokslatt-roofs.md)."""
BLOCKS = [
    ((17250, -30406), 12, [
        (9.5, [17131,-30324,17259,-30345,17250,-30406,17121,-30386], {"e": 1}),  # 1719,3037, eaves at 42.2 m above the sea
        (10, [17121,-30386,17250,-30406,17277,-30410,17260,-30521,17233,-30516,17104,-30496], {"e": 1}),  # 1719,3045, 43.8 m
        (10.4, [17104,-30496,17233,-30516,17220,-30596,17198,-30593,17099,-30574,17092,-30573], {"e": 1}),  # 1716,3055, 43.8 m in the west, 44.9 m in the east
        (10.6, [17198,-30593,17148,-30908,17050,-30893,17099,-30574], {"e": 1}),  # 1712,3074, 44.6 m
    ]),
]
