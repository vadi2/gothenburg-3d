// The ramps up to the parking decks of Högsbohöjd, on Riksdalersgatan and Marklandsgatan and by the hospital in Högsbotorp, in Krokslätt, on Fredrikskulle and by Doktor Forselius backe: src/features/landmarks/ draws the decks, here the ground rises at the way in, so that bikes and people get up too.
import * as hospital from './landmarks/hospital-deck.js';
import { RAILS } from './landmarks/krokslatt-deck.js';
import { OUT as FREDRIKS_OUT, WAY_IN as FREDRIKS_IN } from './landmarks/fredrikskulle-deck.js';
import { OUT as FORSELIUS_OUT, WAY_IN as FORSELIUS_IN } from './landmarks/forselius-deck.js';
import { OUT, WAY_IN } from './landmarks/marklands-deck.js';
import { LONG, RAMP } from './landmarks/riksdaler-deck.js';

// Each: the edge of the deck where the way in is, [A, B] with the deck on the right going from A to B, and how far out the ramp begins; m.
const RAMPS = [
  { a: [-3279.2, 3854.6], b: [-3273.2, 3855.7], long: 3 },
  { a: [1478.1, 2874.8], b: [1480.1, 2866.8], long: 7 },
  { a: RAMP[0], b: RAMP[1], long: LONG },
  { a: WAY_IN[0], b: WAY_IN[1], long: OUT },
  { a: hospital.WAY_IN[0], b: hospital.WAY_IN[1], long: hospital.OUT },
  { a: FREDRIKS_IN[0], b: FREDRIKS_IN[1], long: FREDRIKS_OUT },
  { a: FORSELIUS_IN[0], b: FORSELIUS_IN[1], long: FORSELIUS_OUT },
];

export default {
  name: 'deck-ramps',
  order: 10, // after landmarks-buildings, which raises the decks themselves in the first frame
  init(ctx) {
    if (!ctx.terraceAt) return;
    ctx.onUpdate(function rails() {
      if (rails.done || !ctx.parkedAt) return; // once the cars stand: the backs of the bays end at the railing, and with it there first they would stay empty
      rails.done = true;
      ctx.posts.push({ kind: 'rail', items: RAILS.map(([[x, z], [bx, bz]]) => ({ x, z, rot: 0, dx: bx - x, dz: bz - z })), shade: [], parts: ({ dx, dz }) => [[0, 0, dx, dz, 0.04]] });
    });
    ctx.onUpdate(function raise() {
      if (raise.done) return;
      raise.done = true;
      for (const { a: A, b: B, long } of RAMPS) {
        const w = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / w, dz = (B[1] - A[1]) / w;
        const x = (A[0] + B[0]) / 2 - dz * 0.2, z = (A[1] + B[1]) / 2 + dx * 0.2;
        if (!ctx.terraceAt(x, z)) continue; // the deck was not built: the data changed
        const top = ctx.heightAt(x, z);
        const xs = [A, B].flatMap(([px]) => [px, px + dz * long]), zs = [A, B].flatMap(([, pz]) => [pz, pz - dx * long]);
        ctx.raiseGround((px, pz, h) => {
          const o = (px - A[0]) * dz - (pz - A[1]) * dx, t = (px - A[0]) * dx + (pz - A[1]) * dz;
          return o < 0 || o > long || t < 0 || t > w ? h : Math.max(h, top + ((h - top) * o) / long);
        }, { minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) });
      }
    });
  },
};
