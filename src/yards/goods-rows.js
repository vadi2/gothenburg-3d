// Goods that really stand on the depots of Ringön, Gullbergsvass and Lindholmen, read by eye off the aerial photo of 2025, where they
// change from month to month. What is certain is where a row runs, and whether it is containers, stacks or heaps; what lies in a
// stack is assumed. Inside `ring` nothing is invented any more: a yard that lies empty there is empty on the photo, too.
// Rows: kind, 'side' (long sides together) or 'end' (one behind the other), m from middle to middle
// (what is left over stays free at the end), colour or null, then
// the line they stand on. In m, x and z. terrain-yards.js leaves out whatever would stand in a street, less than 1 m from a wall or in a tree;
// rows that lie wholly on a lane of our map are not listed.

const ORANGE = [0.21, 0.085, 0.038], YELLOW = [0.29, 0.2, 0.055], BLUE = [0.05, 0.088, 0.14], TURQUOISE = [0.06, 0.15, 0.17], PALE = [0.29, 0.28, 0.25], GREY = [0.13, 0.135, 0.14];

export const DEPOTS = [
  { // Ringön: from the building firms' yards to the strip under the ramps
    ring: [1236, -880, 1236, -1070, 1310, -1125, 1400, -1150, 1590, -1235, 1602, -1212, 1500, -1140, 1500, -1000, 1476, -880],
    rows: [
      ['container', 'side', 2.75, null, 1336, -1072, 1345, -1097],
      ['stones', 'side', 1.3, null, 1372, -1121.5, 1396, -1130],
      ['container', 'side', 2.9, null, 1344, -1040, 1358, -1056],
      ['skip', 'side', 2.6, ORANGE, 1352, -1038, 1360, -1047],
      ['pallets', 'side', 1.3, null, 1368, -1052, 1384, -1034],
      ['pallets', 'side', 1.2, null, 1376, -1064, 1391, -1080],
      ['heap', 'side', 5.5, null, 1383, -1111, 1384, -1111.5],
      ['barrier', 'end', 2.1, null, 1304, -1048, 1318, -1078],
      ['barrier', 'end', 2.1, null, 1386, -981, 1438, -947],
      ['container', 'end', 6.3, YELLOW, 1324, -1005, 1330, -1012],
      ['container', 'end', 6.3, PALE, 1312, -965, 1320, -971],
      ['container', 'side', 2.8, null, 1246, -912, 1250, -924],
      ['stones', 'side', 1.3, null, 1262, -929, 1290, -925],
      ['pallets', 'side', 1.2, null, 1446, -976, 1469, -992],
      ['pallets', 'side', 1.2, null, 1447.2, -974.2, 1470.2, -990.2],
      // The strip between the ramps
      ['stones', 'side', 1.4, null, 1402, -1138, 1428, -1143],
      ['container', 'end', 6.4, ORANGE, 1431, -1141, 1438, -1142],
      ['container', 'end', 6.4, YELLOW, 1444, -1144, 1452, -1147],
      ['stones', 'side', 1.25, null, 1426, -1127, 1470, -1138],
      ['pallets', 'side', 1.1, null, 1426, -1122, 1474, -1136],
      ['pipes', 'side', 2.4, null, 1446, -1114, 1474, -1130],
      ['container', 'side', 2.7, PALE, 1480, -1141, 1498, -1152],
      ['skip', 'side', 2.5, PALE, 1551, -1190, 1570, -1199],
      ['container', 'end', 6.6, PALE, 1566, -1209, 1590, -1223],
      // Along the bank in the east
      ['container', 'end', 6.6, TURQUOISE, 1477, -1077, 1481, -1070],
      ['skip', 'side', 2.8, BLUE, 1484, -1066, 1490, -1063],
      ['container', 'side', 3, PALE, 1495, -1043, 1494, -1036],
      ['container', 'side', 2.8, ORANGE, 1492, -1032, 1491, -1028],
    ],
  },
  { // Gullbergsvass: the long yard north of the lorry terminal
    ring: [606, -768, 700, -832, 800, -900, 838, -930, 940, -955, 1030, -925, 1085, -868, 1092, -826, 1060, -795, 1030, -755, 990, -742, 930, -790, 960, -880, 840, -890, 700, -795, 620, -748],
    rows: [
      ['container', 'end', 6.5, GREY, 618, -767, 621, -773],
      ['container', 'end', 6.6, GREY, 638, -774, 656, -785],
      ['container', 'end', 6.6, BLUE, 722, -831, 728, -834],
      ['container', 'side', 2.9, PALE, 746, -833, 759, -840.5],
      ['container', 'side', 3.2, PALE, 763, -844, 767, -846.5],
      ['container', 'end', 6.6, null, 843, -922, 888, -932],
      ['container', 'end', 6.6, null, 908, -940, 937, -948],
      ['heap', 'side', 5.8, null, 926, -917, 949, -933],
      // East of the hall
      ['container', 'end', 6.4, ORANGE, 1027, -899, 1033, -890],
      ['pallets', 'side', 1.2, null, 1012, -892, 1026, -878],
      ['container', 'side', 2.8, YELLOW, 1037, -865, 1040, -862.5],
      ['container', 'end', 6.4, YELLOW, 1041, -858, 1050, -846],
      ['container', 'side', 2.8, YELLOW, 1052, -844, 1056, -840],
      ['container', 'end', 6.3, ORANGE, 1056, -870, 1073, -842],
      ['container', 'side', 2.8, ORANGE, 1039, -885, 1044, -881],
      ['container', 'end', 6.4, GREY, 1041, -901, 1072, -870],
      ['container', 'end', 6.4, ORANGE, 1077, -863, 1081, -857],
      ['pallets', 'side', 1.2, null, 1052, -812, 1084, -828],
      ['stones', 'side', 1.3, null, 1056, -809, 1068, -815],
      ['container', 'end', 6.4, ORANGE, 1038, -802, 1039, -793],
      ['container', 'end', 6.4, PALE, 998, -782, 1004, -786],
      ['container', 'end', 6.4, PALE, 999, -756, 1016, -764],
    ],
  },
  { // Lindholmen: stone for the streets being built
    ring: [-1735, -444, -1680, -447, -1645, -455, -1605, -452, -1600, -425, -1618, -402, -1735, -400],
    rows: [
      ['pallets', 'side', 1.2, null, -1643, -447, -1630, -451],
      ['stones', 'side', 1.3, null, -1625, -449, -1622, -424],
      ['stones', 'side', 1.3, null, -1628, -436, -1626, -424],
      ['pallets', 'side', 1.2, null, -1633, -424, -1626, -422],
      ['container', 'end', 6.4, ORANGE, -1632, -419, -1629, -419.5],
    ],
  },
];
