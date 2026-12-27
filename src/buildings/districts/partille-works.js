// The works of western Partille between the wood and the railway, x 5290 to 5800, z -2990 to -2760, and the inn south of the motorway (T56): offices of three floors in pairs, halls, the long brick-red one round its court. Houses: pipeline/far/partille-works-houses.json. The yards: src/yards/far/partille-works.js
// No survey reaches here: outlines are OpenStreetMap's (seven were missing and are drawn), roofs and their colours are read off the city's aerial photo of 2021, heights off its shadows, and all walls are a guess. docs/reference/savenas-utby.md
import { INDUSTRY, MODERN } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const flat = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const ridged = (wall, sheet, pitch, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', sheet, pitch, span: 60, noPlant: 1, ...more });
/** Three floors of brick under a low roof of grey sheet, and what joins two of them. */
const office = { style: MODERN, walls: ['#93705c'], brick: 1, roof: 'gabled', sheet: '#66737a', pitch: 0.12, span: 60, noPlant: 1, stack: 0 };
const link = (felt) => ({ style: MODERN, walls: ['#7d8386'], roof: 'flat', felt, noPlant: 1 });

export const { LOOKS, named: HOUSES } = nameLooks('partilleWorks', [
  ...all(office, [[5522.45, -2904.1], [5495.15, -2899.4], [5464.4, -2897.1], [5436.75, -2898.2], [5402.3, -2830], [5376.25, -2824.2], [5333.8, -2813.45], [5307.7, -2807.5]]),
  ...all(link('#4c585e'), [[5450.6, -2899.4], [5479.5, -2898.4], [5509.45, -2903.2], [5390.1, -2825.4]]), [5321, -2805, link('#b3b7ba')],
  [5364.7, -2888.1, flat('#c5cacc', '#a2acb5', { cap: '#e2e4e3' })],
  [5665.8, -2895.45, flat('#a8745c', '#b5745a', { brick: 1 })],
  [5733.55, -2922.15, ridged('#8f9aa0', '#66747e', 0.05)], [5798.7, -2933.2, ridged('#a9ada8', '#7f8a86', 0.05)], [5739.35, -2856.45, flat('#c9cdce', '#c6ced2')],
  [5586.6, -2869.1, ridged('#b9bfc2', '#a9b6bf', 0.08)], [5579.95, -2845.65, ridged('#7a7f7d', '#4b5250', 0.12)], [5610.15, -2888.7, ridged('#b4b4b0', '#b3b3b8', 0.06, { blind: 1 })],
  [5609.4, -2849.6, ridged('#7f888a', '#56605f', 0.12)], [5597.5, -2844.15, flat('#7f888a', '#5f6c72')],
  [5691.35, -2706.25, flat('#cfc6b4', '#6e8a94')], [5742.85, -2701.6, { style: MODERN, walls: ['#ddd3c0'], roof: 'gabled', tiles: 1, felt: '#a8644c', pitch: 0.35, stack: 0 }],
]);

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
