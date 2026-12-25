// The half-round stand in the school's yard in Björkekärr (T67): three low steps of concrete that rise from the grass, a narrow roof over the eastern half and timber benches in the
// recess of the wall round the grass. The outline and the height of its top are the city's survey, the upper steps, the roof and the benches the aerial photos of 2021 and 2025. docs/reference/vastra-torpa.md
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';

const AT = [3932, -943.5];
// World metres. The survey's outline, every other point of its curve
const FOOT = [[3921.1, -937], [3938.3, -951.5], [3941.5, -948.6], [3942.7, -947], [3943.1, -945.7], [3943.4, -944.4], [3943.3, -943.4], [3943.1, -942.1], [3942.5, -940.9], [3941.8, -939.8], [3941, -939.1], [3938.7, -937.3], [3936, -936.1], [3932.8, -935.5], [3929.9, -935.5]];
const MIDDLE = [[3923.6, -938], [3938.2, -949.9], [3940.4, -948.2], [3941.7, -946.3], [3942.1, -944.3], [3941.9, -942.3], [3941, -940.5], [3938.6, -938.7], [3936, -937.5], [3932.8, -936.9], [3929.3, -937]];
const TOP = [[3931.7, -943.1], [3937.7, -948], [3939.3, -946.8], [3940.4, -945.1], [3940.5, -943.4], [3934.8, -938.8]];
const RISE = 0.24, OVER = 0.06; // m: a step, by its shadow; the lowest above the highest ground at its edge, as surveyed
const ROOF = [[3933, -941.9], [3941.6, -945.5]], WIDE = 1.3, HIGH = 2.9; // m: its middle line; how high is worked out from its shadow
const BENCHES = [[3921.3, -942.1], [3925.6, -945.6]], SEATS = 6, LONG = 1.6; // m: in the recess of the surveyed wall round the grass, each across it
const FLOOR = paint('#8f8980', 'ochre'), EDGE = paint('#a39c91', 'ochre'), SHEET = paint('#b4ccd4', 0), POST = paint('#6f767a', 0), TIMBER = paint('#857662', 'wood');

export default {
  name: 'bjorkekarr-school-stand',
  order: 13, // after the ground, before what looks for free places
  async init(ctx) {
    const { site } = await createSites(ctx, 'bjorkekarr-school-stand', { closed: true });
    const local = (ring) => ring.map(([x, z]) => [x - AT[0], z - AT[1]]);
    site('bjorkekarr-school-stand', ...AT, 0, FOOT.flat(), (p) => {
      [FOOT, MIDDLE, TOP].forEach((ring, i) => p.prism(local(ring), i ? (i - 1) * RISE : -1.5, i * RISE, EDGE, FLOOR));
      const [a, b] = local(ROOF), long = Math.hypot(b[0] - a[0], b[1] - a[1]), turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
      const put = (w, h, d, hex, x, y, z, rot) => p.add(new THREE.BoxGeometry(w, h, d), hex, new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z));
      const on = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      put(long, 0.07, WIDE, SHEET, ...mid(on(0.5), HIGH), turn);
      put(long, 0.12, 0.08, POST, ...mid(on(0.5), HIGH - 0.09), turn);
      for (const t of [0.04, 0.35, 0.66, 0.97]) put(0.09, HIGH, 0.09, POST, ...mid(on(t), HIGH / 2 - 0.05), turn);
      const [c, d] = local(BENCHES), across = Math.atan2(d[0] - c[0], d[1] - c[1]);
      for (let i = 0; i < SEATS; i++) {
        const x = c[0] + ((d[0] - c[0]) * i) / (SEATS - 1), z = c[1] + ((d[1] - c[1]) * i) / (SEATS - 1), y = p.ground(x, z);
        put(LONG, 0.09, 0.4, TIMBER, x, y + 0.42, z, across);
        for (const s of [-0.7, 0.7]) put(0.12, 0.7, 0.34, TIMBER, x + s * Math.cos(across), y + 0.03, z - s * Math.sin(across), across);
      }
    }, (mean, max) => max + OVER);
    ctx.addCollider(Float64Array.from(FOOT.flat()), 'landmark');
    const [[ax, az], [bx, bz]] = BENCHES, long = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / long, uz = (bz - az) / long; // the benches as one: nobody rides between them; clear of the wall, which surveyed-edges.js leaves out where something solid stands
    ctx.addCollider(Float64Array.from([[-0.3, -1], [long + 0.3, -1], [long + 0.3, 1], [-0.3, 1]].flatMap(([u, v]) => [ax + ux * u - uz * v * (LONG / 2), az + uz * u + ux * v * (LONG / 2)])), 'landmark');
  },
};

const mid = ([x, z], y) => [x, y, z];
