// run-all: 3 s
// Wear is the exception (CLAUDE.md): about a tenth of the length of the streets looks worn, hardly any of the streets people know, and always the same ones. Without a browser.
import { readLayer } from './lib/sense.mjs';
import { runLength } from '../src/core/dash-run.js';
import { wornStreets } from '../src/core/worn-streets.js';

let bad = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) bad++; };
const pick = (segments, landuse) => { const steps = wornStreets(segments, landuse); for (;;) { const { done, value } = steps.next(); if (done) return value; } };
const { segments } = readLayer('roads'), { landuse } = readLayer('landuse'), worn = pick(segments, landuse);
const DRIVEN = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street']);
/** The share of the length of those streets that looks worn. */
const share = (which) => { let all = 0, old = 0; for (const s of segments) if (s.t === 'road' && !s.tu && DRIVEN.has(s.c) && which(s)) { const l = runLength(s.p); all += l; if (worn(s)) old += l; } return old / all; };
const percent = (v) => `${(100 * v).toFixed(1)}%`;

const city = share(() => true), main = share((s) => ['primary', 'secondary'].includes(s.c));
check(city > 0.05 && city < 0.15, `about a tenth of the length of the streets looks worn: ${percent(city)}`);
check(main < 0.05, `hardly any of the main streets: ${percent(main)}`);
for (const name of ['Kungsportsavenyen', 'Rambergsvägen', 'Vasagatan', 'Linnégatan', 'Östra Hamngatan', 'Södra Vägen', 'Danska Vägen', 'Stigbergstorget']) check(share((s) => s.n === name) === 0, `${name} is well kept`);
const again = pick([...segments].reverse(), landuse);
check(segments.every((s) => worn(s) === again(s)), 'the same streets, whatever the order they come in');
process.exit(bad ? 1 : 0);
