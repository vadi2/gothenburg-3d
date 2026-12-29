"""Godhems Backe (docs/reference/godhemsberget.md): the curved house and the one along the street, cut where the colour or the height of the roof changes in the city's aerial photo, with the
eaves and the ground of its base map (both CC0). The form of the list is told in ../split_blocks.py."""

BLOCKS = [
    # The curved house, from its terrace in the north up the hill
    ((-19860, -15237), 8, [
        (19.6, [-20130,-14793,-20066,-14876,-20159,-14949,-20224,-14866], {"e": 1}),  # terrace, 41.7 over the sea
        (20.0, [-20066,-14876,-19996,-14962,-20006,-14970,-20093,-15038,-20159,-14949], {"e": 1}),  # green, eaves 44.1
        (19.8, [-20006,-14970,-19989,-15008,-20083,-15054,-20093,-15038], {"e": 1}),  # yellow, with the stairs, eaves 43.8
        (20.4, [-19977,-15002,-19932,-15098,-20040,-15150,-20083,-15054,-19989,-15008], {"e": 1}),  # terrace with a greenhouse, 44.5
        (20.1, [-19932,-15098,-19881,-15197,-19894,-15204,-19991,-15251,-20040,-15150], {"e": 1}),  # white, eaves 47.1
        (19.6, [-19894,-15204,-19876,-15241,-19981,-15267,-19991,-15251], {"e": 1}),  # yellow, with the stairs, eaves 49.4
        (20.0, [-19864,-15238,-19839,-15338,-19956,-15368,-19981,-15267,-19876,-15241], {"e": 1}),  # green, eaves 49.9
        (20.0, [-19839,-15338,-19811,-15449,-19929,-15478,-19956,-15368], {"e": 1}),  # white, eaves 49.9
    ]),
    # The house along the street
    ((-19580, -15965), 4, [
        (14.3, [-19610,-15518,-19597,-15687,-19700,-15695,-19713,-15526], {"e": 1}),  # green, eaves 47.5
        (14.3, [-19597,-15687,-19576,-15961,-19679,-15969,-19700,-15695], {"e": 1}),  # white, eaves 47.3
    ]),
]
