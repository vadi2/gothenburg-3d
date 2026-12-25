"""Kvarteret Johanna, between Södra Hamngatan, Östra Larmgatan, Drottninggatan and Fredsgatan, and the hotel next to it. The quarter was rebuilt from 2021 on, on the map it was still five boxes of before.

The outline is that of the city's base map (CC0). Where one house ends, how deep each front is and how high the walls and roofs are, is read off the
heights of the zoning plan of 2019 (city zero is 2.5 m below the street); the aerial photo of 2025 shows the same shape. Looks: src/buildings/districts/johanna.js.
"""
BLOCKS = [
    ((2288, -1088), 4, [
        (18.3, [2080,-1131,2019,-920,2285,-843,2302,-901,2329,-995,2265,-1013,2282,-1073]),  # the corner of Fredsgatan and Drottninggatan
    ]),
    ((2288, -1088), 4, [
        (12.6, [2282,-1073,2265,-1013,2329,-995,2422,-968,2439,-1028]),  # Drottninggatan 52, the old house that stays
        (25.6, [2329,-995,2302,-901,2908,-727,2935,-821,2422,-968]),  # the upper floors behind the roof on Drottninggatan
        (14.8, [2439,-1028,2422,-968,2935,-821,2952,-881]),  # Drottninggatan 54 to 60
    ]),
    ((2018, -920), 9, [
        (16.8, [1927,-610,1944,-579,2142,-520,2180,-655,2182,-661,2073,-692,2110,-818,2218,-786,2238,-857,2019,-920]),  # Södra Hamngatan 45 of 1887, round its yard
        (21.8, [2238,-857,2218,-786,2182,-661,2180,-655,2228,-641,2285,-843]),  # east of that yard
        (30.3, [2180,-655,2142,-520,2263,-483,2280,-543,2302,-620,2228,-641]),  # Södra Hamngatan 47
    ]),
    ((2576, -703), 30, [
        (18.3, [2952,-881,2935,-821,2908,-727,3019,-695,3018,-692,3083,-673,3114,-782,3079,-844]),  # the corner of Drottninggatan and Östra Larmgatan
        (26.2, [2669,-431,2650,-368,2789,-326,2808,-391]),  # Södra Hamngatan 55
        (23, [2808,-391,2789,-326,2947,-278,2961,-321,2915,-334,2922,-358]),  # the corner of Södra Hamngatan and Östra Larmgatan
        (19.4, [2952,-461,2922,-358,2915,-334,2961,-321,2980,-316,3016,-443]),  # its lower side on Östra Larmgatan
        (19.4, [3018,-692,2952,-461,3016,-443,3083,-673]),  # Östra Larmgatan
    ]),
    ((2576, -703), 22, [
        (30.3, [2302,-901,2285,-843,2228,-641,2302,-620,2280,-543,2669,-431,2808,-391,2922,-358,2952,-461,3018,-692,3019,-695,2908,-727]),  # the middle of the block
        (22.1, [2280,-543,2263,-483,2650,-368,2669,-431]),  # Södra Hamngatan 49 to 53
    ]),
    # The hotel east of it: its eaves lie 2.8 m lower towards Drottninggatan than towards the canal, on the base map
    ((3247, -797), 9, [
        (15.9, [3175,-630,3067,-262,3941,2,3991,-173,4017,-191,4062,-352,4051,-377]),  # towards the canal
        (13.1, [3247,-797,3219,-778,3175,-630,4051,-377,4107,-561]),  # towards Drottninggatan
    ]),
]
