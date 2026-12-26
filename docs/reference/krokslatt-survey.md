# Southern Krokslätt laid over the city's survey

On 26 December 2026 every house south of z 2300 was laid over the roof outlines ("Takkonturer") of the city's base map (Baskarta, CC0), and that over the aerial photos of
2017, 2021, 2023 and 2025 (CC0). Nearly all lie within one or two metres. The others are put right by `pipeline/krokslatt_survey.py`; walls and balconies are in
`src/buildings/districts/krokslatt-survey.js`. The base map ends at about z 3339, so nothing south of that was checked.

| Place (x, z) | What was wrong | Now | Measured | A guess |
|---|---|---|---|---|
| 2030,3314; 2055,3290; 2069,3328; 2093,3299, four houses round a garden, built 2021 to 2024 | 9 to 12 m deep, some metres off, one even wall colour | 12.5 m deep, gabled, pale with fields of red brick (not 2093,3299), stacks of steel balconies | Outline, ridge, where the balconies hang | Slope of the roof, width of balconies and of the brick |
| 2079,3313, the pavilion in their garden | Off by about 1 m, too small | 3.6 m, flat | Outline, height | |
| 2020,3014; 2038,2992; 2066,2996; 2054,3032, the court north of Flöjelbergsgatan | The eastern corner stood out too far | Cut off, as it is | Outline | |
| 2089,3205; 2139,3211 | 1.5 to 4 m off | On the survey's roof | Outline | |
| 1440,2618, a high house by Fridkullagatan | One block of one height | Five parts of 16.6 to 19.6 m with a low floor round the northern end, a low link to the next house | Outlines, heights | Wall colour |
| 1475,2627, the next one | Coarse outline | Its real corners, pale yellow walls. Its roof is flat here; in the real street it rises from 55.8 m at the outer eaves to about 59.3 (docs/reference/buras.md) | Outline | |
| 1498,2897, the long angled house | No balconies | 23 white stacks, 17 to the south and 6 to the west | Where they hang | Width |
| 1360,3156 | A villa and its garage as one house | Two | Outlines, height of the garage | |
| 924,2511 | The same: a villa and its lower wing | Two, both gabled | Outlines, heights | |
| 917,2500 | A pool hall 5 m high, my own mistake | A pool: the photo of 2021 shows the hole for it, later ones a low sliding cover | Place | The cover is left out |
| 1414,2647; 1593,2810; 1487,2456; 1360,3226; 1356,3221; 913,2511 | Off by 1.5 to 5 m or the wrong size | On the survey's roof | Outline | |

The base map also has 80 garages, sheds and annexes that the map lacked. They are in `pipeline/krokslatt-survey.json`: outline and height are measured, the colours of 69 are read off the photo of 2025.

Beside 1475,2627 lies a parking deck that the game did not have, 1472,2663: 46 by 12.5 m, 3.1 m over the lowest ground beside it, eight cars along its southern edge (outline and height from the base map, cars off the photo of 2025; its sides are a guess).

Not done: the machines on the roof of 1475,2627.
