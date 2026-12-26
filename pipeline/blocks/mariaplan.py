"""Mariaplan, Ärlegatan, Kabelgatan, Kusttorget and Kommendörsgatan: blocks that the map draws as one outline, cut at the fire walls and roof seams of the city's aerial photo, with
the eaves and the ground of its base map (both CC0). The form of the list is told in ../split_blocks.py."""

BLOCKS = [
    # Slottsskogsgatan 20 to 34, seven equal houses, without the open galleries three metres deep at their backs; then 38 and 40, the corner, and uphill along Ärlegatan
    ((-28338, -19947), 22, [
        (11.2, [-28279,-20088,-28401,-20171,-28490,-20039,-28368,-19956], {"e": 1}),  # Slottsskogsgatan 20: 256 m2, eaves 25.0 over the sea, ground 13.5 to 13.8, middle -2838.4,2006.3
        (11.1, [-28182,-20232,-28304,-20315,-28401,-20171,-28279,-20088], {"e": 1}),  # Slottsskogsgatan 22: 256 m2, eaves 25.0 over the sea, ground 13.5 to 13.9, middle -2829.2,2020.2
        (10.9, [-28086,-20375,-28208,-20458,-28304,-20315,-28182,-20232], {"e": 1}),  # Slottsskogsgatan 24: 256 m2, eaves 25.0 over the sea, ground 13.6 to 14.1, middle -2819.5,2034.5
        (10.9, [-27989,-20518,-28111,-20601,-28208,-20458,-28086,-20375], {"e": 1}),  # Slottsskogsgatan 26: 256 m2, eaves 25.0 over the sea, ground 14.0 to 14.1, middle -2809.8,2048.8
        (10.8, [-27892,-20661,-28014,-20744,-28111,-20601,-27989,-20518], {"e": 1}),  # Slottsskogsgatan 28: 256 m2, eaves 25.0 over the sea, ground 14.0 to 14.2, middle -2800.2,2063.1
        (10.6, [-27796,-20805,-27918,-20888,-28014,-20744,-27892,-20661], {"e": 1}),  # Slottsskogsgatan 30: 256 m2, eaves 25.0 over the sea, ground 14.0 to 14.4, middle -2790.5,2077.4
        (10.5, [-27699,-20948,-27821,-21031,-27918,-20888,-27796,-20805], {"e": 1}),  # Slottsskogsgatan 34: 256 m2, eaves 25.0 over the sea, ground 14.1 to 14.5, middle -2780.8,2091.8
        (11.6, [-27681,-20935,-27670,-20952,-27682,-20961,-27667,-20979,-27692,-20998,-27591,-21150,-27687,-21230,-27821,-21031], {"e": 1}),  # Slottsskogsgatan 38: 309 m2, eaves 26.6 over the sea, ground 14.3 to 15.0, middle -2770.6,2108.2
        (11.1, [-27591,-21150,-27439,-21380,-27537,-21452,-27687,-21230], {"e": 1}),  # Slottsskogsgatan 40: 334 m2, eaves 27.6 over the sea, ground 14.8 to 16.5, middle -2756.3,2130.1
        (10.9, [-27439,-21380,-27339,-21531,-27343,-21540,-27329,-21546,-27326,-21533,-27226,-21519,-27217,-21511,-27223,-21468,-27106,-21443,-27085,-21618,-27395,-21663,-27537,-21452], {"e": 1}),  # Slottsskogsgatan 42 and Ärlegatan 2: 656 m2, eaves 29.1 over the sea, ground 15.3 to 20.2, middle -2731.1,2152.2
        (9.1, [-27223,-21468,-27239,-21346,-27248,-21327,-27138,-21281,-27123,-21304,-27106,-21443], {"e": 1}),  # Ärlegatan 4A: 187 m2, eaves 29.8 over the sea, ground 18.7 to 21.4, middle -2717.7,2137.4
        (8.8, [-27248,-21327,-27278,-21263,-27191,-21199,-27138,-21281], {"e": 1}),  # Ärlegatan 4B: 95 m2, eaves 31.0 over the sea, ground 20.4 to 22.2, middle -2720.8,2126.3
        (8.4, [-27278,-21263,-27367,-21118,-27285,-21055,-27191,-21199], {"e": 1}),  # Ärlegatan 6: 180 m2, eaves 32.0 over the sea, ground 21.8 to 23.6, middle -2727.9,2115.9
        (9.0, [-27367,-21118,-27462,-20964,-27385,-20901,-27285,-21055], {"e": 1}),  # Ärlegatan 8: 184 m2, eaves 33.8 over the sea, ground 23.0 to 24.8, middle -2737.3,2100.9
        (11.5, [-27462,-20964,-27555,-20812,-27482,-20751,-27385,-20901], {"e": 1}),  # Ärlegatan 10: 172 m2, eaves 35.4 over the sea, ground 21.5 to 25.5, middle -2747.0,2085.8
        (13.7, [-27555,-20812,-27685,-20613,-27603,-20566,-27482,-20751], {"e": 1}),  # Ärlegatan 12: 216 m2, eaves 37.7 over the sea, ground 21.2 to 25.9, middle -2758.3,2068.9
    ]),
    # Kusttorget
    ((-28797, -14262), 10, [
        (19.0, [-28886,-14556,-28933,-14612,-29044,-14528,-28999,-14470], {"e": 1}),  # Kustgatan 2: 103 m2, eaves 30.1 over the sea, ground 9.9 to 11.1, middle -2896.5,1454.1
        (18.0, [-28509,-14569,-28504,-14603,-28638,-14810,-28751,-14739,-28674,-14594,-28803,-14458,-28886,-14556,-28999,-14470,-28840,-14265,-28797,-14262], {"e": 1}),  # Kusttorget 5 and 6, Karl Johansgatan 55: 1064 m2, eaves 30.1 over the sea, ground 10.6 to 12.1, middle -2875.2,1453.6
    ]),
    # Kommendörsgatan, Karl Johansgatan, Djurgårdsgatan: by the roof edge of the base map, the map has the houses 3.4 m too far west
    ((-22146, -9868), 8, [
        (21.0, [-22169,-10034,-22225,-9934,-22110,-9870,-22048,-9977], {"e": 1}),  # Kommendörsgatan 6: 158 m2, eaves 26.0 over the sea, ground 4.0 to 5.0, middle -2213.7,995.2
        (20.4, [-21731,-10215,-21734,-10210,-21989,-10354,-22169,-10034,-22048,-9977,-21937,-10176,-21797,-10096], {"e": 1}),  # Kommendörsgatan 8, Karl Johansgatan 11: 690 m2, eaves 26.0 over the sea, ground 4.1 to 5.6, middle -2195.0,1016.5
        (19.1, [-21599,-9793,-21577,-9831,-21570,-9827,-21548,-9862,-21557,-9866,-21509,-9947,-21501,-9943,-21475,-9985,-21483,-9990,-21451,-10043,-21455,-10060,-21494,-10081,-21490,-10089,-21532,-10112,-21536,-10105,-21731,-10215,-21797,-10096,-21633,-10003,-21718,-9855], {"e": 1}),  # Karl Johansgatan 9, Djurgårdsgatan 11: 682 m2, eaves 25.8 over the sea, ground 5.1 to 6.7, middle -2162.4,1000.4
        (19.3, [-21693,-9636,-21599,-9793,-21718,-9855,-21807,-9700], {"e": 1}),  # Djurgårdsgatan 9: 239 m2, eaves 25.9 over the sea, ground 5.3 to 6.6, middle -2170.3,974.5
    ]),
    # Stortoppsgatan 6 to 12 and the wing behind it, 2019
    ((-25179, -19170), 8, [
        (17.0, [-25138,-19294,-25705,-19478,-25745,-19355,-25582,-19301,-25179,-19170], {"e": 1}),  # the slab along the street: 776 m2, eaves 63.7 over the sea, ground 44.7 to 47.5, middle -2544.2,1932.4
        (14.3, [-25582,-19301,-25745,-19355,-25726,-19349,-25807,-19101,-25662,-19054], {"e": 1}),  # the wing: 396 m2, eaves 63.8 over the sea, ground 47.5 to 49.5, middle -2569.4,1920.5
    ]),
    # Kabelgatan 23 and 25: the house at the street, and the flat one across the yard
    ((-25189, -19092), 6, [
        (13.1, [-25304,-19127,-25384,-18859,-25423,-18727,-25306,-18695,-25189,-19092], {"e": 1}),  # at the street: 502 m2, eaves 57.8 over the sea, ground 43.3 to 44.7, middle -2530.6,1891.1
        (11.8, [-25384,-18859,-25540,-18903,-25580,-18770,-25423,-18727], {"e": 1}),  # the flat one: 225 m2, eaves 57.8 over the sea, ground 44.0 to 46.8, middle -2548.2,1881.5
    ]),
    # Kabelgatan 19 and 21, the same
    ((-25335, -18628), 6, [
        (12.5, [-25435,-18669,-25543,-18403,-25595,-18274,-25495,-18233,-25335,-18628], {"e": 1}),  # at the street: 461 m2, eaves 56.3 over the sea, ground 42.9 to 43.8, middle -2546.5,1845.1
        (11.4, [-25543,-18403,-25684,-18460,-25736,-18331,-25595,-18274], {"e": 1}),  # the flat one: 212 m2, eaves 56.3 over the sea, ground 42.9 to 45.7, middle -2563.9,1836.7
    ]),
    # Ärlegatan 40 and 42, by the roof edge of the base map: the map leaves out the southern end
    ((-26602, -20166), 12, [
        (15.5, [-26185,-20518,-26172,-20509,-26357,-20226,-26353,-20223,-26466,-20088,-26567,-20174,-26461,-20300,-26470,-20309,-26440,-20344,-26311,-20541,-26300,-20534,-26253,-20607,-26167,-20549], {"e": 1}),  # one house: 709 m2, eaves 60.4 over the sea, ground 42.8 to 46.3, middle -2636.7,2034.8
    ]),
    # Ärlegatan 5A and 5B, by the roof edge: the map takes the terrace behind them as house
    ((-27049, -20856), 6, [
        (13.8, [-27192,-20724,-27306,-20796,-27435,-20589,-27322,-20518], {"e": 1}),  # 5B: 327 m2, eaves 42.3 over the sea, ground 25.6 to 30.5, middle -2731.3,2065.7
        (11.5, [-27063,-20931,-27177,-21002,-27306,-20796,-27192,-20724], {"e": 1}),  # 5A: 328 m2, eaves 39.3 over the sea, ground 23.8 to 30.5, middle -2718.4,2086.3
    ]),
    # Gråberget's old reservoir: the map takes the whole mound of grass for a house; only the gate at the head of its stair is one
    ((-25876, -18524), 4, [
        (2.3, [-25981,-18371,-26021,-18384,-26007,-18426,-25967,-18413]),  # 18 m2, middle -2599.4,1839.9
    ]),
]
