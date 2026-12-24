// Brämaregården: the blocks round Kvilletorget and down to Lundbyleden, Hallegatan on the slope and the HSB towers at Vågmästareplatsen.
// What each house is: Göteborgs stadsmuseum's conservation programme, part 1, pages 400 to 411, and part 3 "Moderna Göteborg", with its photos.
// Heights: eaves in the city's base map (docs/reference/open-geodata.md). Read off the
// aerial photo: fronts are cream to pale yellow. Which block has which of the pale colours is a guess.
import { LAMELLA, LANDSHOVDING, MODERN, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';

export const LOOKS = {
  // Closed blocks of the 1920s round a planted yard: a floor of stone, two of wood, a tiled roof with a ridge.
  lundbyCourt: { style: LANDSHOVDING, walls: ['#ddd0a8', '#d8cfb4', '#dcd8c8', '#d3bf8e', '#cdd0c0', '#e0d9c6'], roof: 'gabled', tiles: 1, pitch: 0.7 },
  // Houses that took the place of the old ones round the square in about 1980 and look a little like them.
  kvilleSquare: { style: LAMELLA, plain: 1, walls: ['#ddd7c6', '#d9ceb0'], foot: [3, '#c9c1ae'], roof: 'gabled', tiles: 1, pitch: 0.6 },
  kvilleSlab: { style: LAMELLA, walls: ['#e0dccf'], roof: 'gabled', pitch: 0.5 }, // two long plastered houses of the 1940s
  porcelain: { style: LAMELLA, plain: 1, tight: 1, walls: ['#b0905c'], brick: 1, roof: 'gabled', tiles: 1, pitch: 0.25 }, // the porcelain factory of 1898, yellow brick
  kvilleSchool: { style: LAMELLA, plain: 1, walls: ['#a07f55'], brick: 1, roof: 'hipped', pitch: 0.55, foot: [1.2, '#8f8a80'] }, // 1902, yellow-brown brick
  hillSchool: { style: LAMELLA, plain: 1, tight: 1, walls: ['#7a4a3a'], brick: 1, roof: 'gabled', tiles: 1, pitch: 0.8, foot: [1.4, '#8f8a80'] }, // 1916, red-brown brick
  // Six blocks of eleven floors, 1958: yellow-brown brick, a low hipped roof of dark sheet, balconies behind glass.
  hsbTower: { style: LAMELLA, hall: 11, walls: ['#988667'], brick: 1, roof: 'hipped', pitch: 0.3, sheet: ['#3f454b'], rail: '#8b978f', glazed: 1 },
  hsbCentre: { style: MODERN, walls: ['#8f9a93'], seed: 62, foot: [3.6, '#4c5250'], roof: 'hipped', pitch: 0.18 }, // 1958, stone pillars and glazed slabs; its roof is green
  hillVilla: { style: WOOD, walls: ['#ded9cb', '#d9cda8', '#cfd3cc'], foot: [2.6, '#8a7b6c'], roof: 'hipped' }, // two floors of wood on a high floor of stone or brick
  oldBaths: { style: LAMELLA, plain: 1, walls: ['#d8d1bf'], roof: 'hipped', pitch: 0.6, sheet: ['#7d453c'] }, // 1915, roughcast
};

// A point inside each house (metres east and north), its look, its height in metres (2: measured at the eaves, also where the map has one).
const HOUSES = [
  [-1210, 1237, 'lundbyCourt', 10.8], // Brämaregatan 16
  [-1078, 1238, 'lundbyCourt', 10.7], // Brämaregatan 10
  [-1280, 1242, 'lundbyCourt', 10.7], // Hisingsgatan 21
  [-1278, 1343, 'lundbyCourt', 10.5],
  [-1218, 1347, 'lundbyCourt', 11.7], // Kvilletorget 2
  [-1351, 1164, 'lundbyCourt', 11.1],
  [-1185, 1167, 'lundbyCourt', 9.8],
  [-1157, 1165, 'lundbyCourt', 10.7], // Väderkvarnsgatan 16
  [-971, 1119, 'lundbyCourt', 11.0],
  [-1084, 1065, 'lundbyCourt', 10.6], // Herkulesgatan 22
  [-1278, 1106, 'lundbyCourt', 10.7],
  [-1150, 1089, 'lundbyCourt', 10.7], // Herkulesgatan 11
  [-1320, 1052, 'lundbyCourt', 9.4], // Myntgatan 14
  [-1284, 1081, 'lundbyCourt', 11.0],
  [-1266, 1063, 'lundbyCourt'],
  [-1292, 1044, 'lundbyCourt', 11.0],
  [-1275, 1012, 'lundbyCourt'],
  [-1247, 1043, 'lundbyCourt'],
  [-1326, 971, 'lundbyCourt', 10.7],
  [-1217, 1079, 'lundbyCourt'],
  [-1265, 1023, 'lundbyCourt'],
  [-1189, 989, 'lundbyCourt', 11.3],
  [-1202, 932, 'lundbyCourt', 11.2],
  [-1090, 982, 'lundbyCourt', 10.3], // Herkulesgatan 26
  [-1192, 886, 'lundbyCourt', 11.1, 2], // Herkulesgatan 38
  [-1317, 1213, 'lundbyCourt', 11.0],
  [-1354, 1210, 'lundbyCourt', 9.3],
  [-1281, 934, 'kvilleSlab', 11.3],
  [-1267, 905, 'kvilleSlab', 11.3],
  [-1117, 1376, 'kvilleSquare', 12.3, 2], // Kvillegatan 20
  [-1078, 1321, 'kvilleSquare', 13.6, 2], // Brämaregatan 3
  [-1022, 1300, 'kvilleSquare', 10.8, 2], // Brämaregatan 1
  [-923, 1182, 'porcelain', 11.7, 2], // Kvillegatan 10
  [-1072, 1165, 'kvilleSchool', 12.6],
  [-1597, 1013, 'hillSchool', 11.9],
  [-1572, 1033, 'hillSchool'],
  [-1557, 1016, 'hillSchool', 13.5],
  [-1503, 1458, 'hsbTower', 32.1, 2], // Virvelvindsgatan 8
  [-1477, 1416, 'hsbTower', 32.8, 2], // Virvelvindsgatan 6
  [-1435, 1448, 'hsbTower', 33.1, 2], // Virvelvindsgatan 4
  [-1358, 1409, 'hsbTower', 30.6, 2], // Virvelvindsgatan 2
  [-1396, 1383, 'hsbTower', 29.5, 2], // Hallegatan 15
  [-1373, 1341, 'hsbTower', 29.7, 2], // Hallegatan 13
  [-1310, 1339, 'hsbCentre', 10.7],
  [-1402, 1187, 'hillVilla', 7.3], // Hallegatan 6
  [-1413, 1157, 'hillVilla', 9.9], // Hallegatan 4
  [-1373, 1127, 'hillVilla', 8.2], // Hallegatan 2
  [-1435, 1342, 'hillVilla', 8.9], // Hallegatan 20
  [-1442, 1362, 'hillVilla', 7.5], // Hallegatan 22
  [-1474, 633, 'oldBaths', 10.8], // Herkulesgatan 56
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
