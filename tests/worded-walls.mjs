// The map's plain words for a wall ("brown", "yellow") give the brick or plaster found there, and a black office is a new house, not a stone palace. Without a browser.
import { readFileSync } from 'node:fs';
import { classify, settleHeights } from '../src/buildings/classify.js';
import { wordedWall } from '../src/buildings/colours.js';
import { inside, signedArea } from '../src/buildings/shapes.js';
import { CHURCH, LAMELLA, LANDSHOVDING, MODERN, STONE, WOOD } from '../src/buildings/styles.js';

const wrong = [], check = (what, ok) => { if (!ok) wrong.push(what); };
const BROWN = '#85552E', YELLOW = '#FFFF00';
for (const style of [STONE, LAMELLA, CHURCH]) check(`brown on style ${style} is brick`, wordedWall(BROWN, style, 12)?.brick);
for (const style of [WOOD, LANDSHOVDING, MODERN]) check(`brown on style ${style} is only toned down`, !wordedWall(BROWN, style, 12));
check('a low brown house is not brick', !wordedWall(BROWN, LAMELLA, 4));
check('yellow is plaster, or paint on boards', [STONE, WOOD].every((style) => wordedWall(YELLOW, style, 12)?.walls && !wordedWall(YELLOW, style, 12).brick));
check('any other colour is taken from the map', !wordedWall('#eae7de', STONE, 12) && !wordedWall(undefined, STONE, 12));

const { buildings } = JSON.parse(readFileSync('public/data/buildings.json', 'utf8'));
settleHeights({ stats: {} }, buildings);
for (const [name, x, z] of [['Lynk & Co', -1217, -408], ['the foot of Gröna Skrapan', 1625, 235]]) {
  const here = buildings.filter((b) => b.fc === '#000000' && inside(b.r[0], x * 10, -z * 10));
  check(`${name} is on the map`, here.length);
  for (const b of here) check(`${name} is a modern house`, classify(b, b.h / 10, Math.abs(signedArea(b.r[0])) / 100, Math.hypot(b.r[0][0], b.r[0][1]) / 10) === MODERN);
}
for (const what of wrong) console.error(`FAIL ${what}`);
if (wrong.length) process.exit(1);
console.log('ok   walls from the words of the map');
