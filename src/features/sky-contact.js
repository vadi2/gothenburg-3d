// Things take sky light away from the ground they stand on. Without that, everything in the shade seems to float.
// A soft dark patch lies under the rider, people, cars and all that is listed in ctx.posts (lamps, benches, trees,
// bollards, parked bikes ...), near the camera only. One draw call, at both quality levels.
import { Grid, Table } from '../core/spatial.js';

const REACH = 42, MAX = 700;      // m from the camera; patches at a time
const SPREAD = 0.45, WIDER = 0.35; // m: how far beyond the thing itself the ground is darker; more for each metre it is wide
const FOOT = { x: 0.015, z: 0.07 };  // m from the ankle to the middle of the sole; rider.js says where the ankle is
const DARK = { rider: 0.68, person: 0.68, vehicle: 0.88, tree: 0.6, bench: 0.65, dock: 0.65, bike: 0.55 }, OTHER = 0.5;

export default {
  name: 'contact',
  order: 95, // after people and traffic, so that the patches do not trail behind
  init(ctx) {
    const { THREE, camera } = ctx, own = new Grid(20);
    const standing = new Table(20, 7, Float32Array); // x, z, half its width and length, turn, how dark, its place in ctx.posts
    let taken = 0, work = null, still = [], added = false, wait = 0;
    const last = new THREE.Vector3(Infinity, 0, 0);
    ctx.whenBuilt(() => standing.trim());
    const patches = createPatches(ctx);

    /** Sorts one list of ctx.posts, the one at `from`, into the grid. away(x, z): is it indoors for the night? A bar of the footprint becomes a box: half width, half length, turn. */
    function* sort(from) {
      const { kind, items, parts, shade } = ctx.posts[from], dark = DARK[kind] ?? OTHER;
      if (shade) { for (const s of shade) own.insert(s, s.x, s.z, s.x, s.z); return; } // knows better: { x, z, top, w, l, turn, dark }
      let n = 0;
      for (const it of items) {
        const s = Math.sin(it.rot || 0), c = Math.cos(it.rot || 0);
        for (const [ax, az, bx, bz, r] of typeof parts === 'function' ? parts(it) : parts) {
          const mx = (ax + bx) / 2, mz = (az + bz) / 2, x = it.x + mx * c + mz * s, z = it.z - mx * s + mz * c;
          const turn = (it.rot || 0) + (ax === bx ? 0 : Math.atan2(bx - ax, bz - az));
          standing.add(x, z, r * 0.7, r * 0.7 + Math.hypot(bx - ax, bz - az) / 2, turn, dark, from);
        }
        if (++n % 200 === 0) yield;
      }
    }

    /** Height of what is under foot: people.js knows about kerbs and pavements. */
    const surface = (x, z, y, foot) => { const h = foot ? foot(ctx, x, z) : ctx.heightAt(x, z, y); return h + (ctx.floor?.above(x, z, h) ?? 0.05); };

    const CROWDS = ['people-close', 'people-near', 'people-scanned'];
    let crowds = [], seek = 0;
    ctx.onUpdate((dt) => {
      if (work || taken < ctx.posts.length) {
        ctx.spare(() => {
          work ||= sort(taken++);
          if (work.next().done) work = null;
          added = true;
          return !work && taken === ctx.posts.length;
        });
      }
      const eye = camera.position;
      patches.begin();
      if (eye.y - ctx.heightAt(eye.x, eye.z) > REACH) return patches.end(); // too small to see from the air

      // What stands still is looked up again every 3 m, or when more of the street has been built.
      if ((wait -= dt) < 0 && (added || last.distanceToSquared(eye) > 9)) {
        wait = 0.25; added = false; last.copy(eye);
        still = [];
        const close = (x, z) => (x - eye.x) ** 2 + (z - eye.z) ** 2 < (REACH + 3) ** 2;
        for (const i of standing.near(eye.x, eye.z, REACH + 3)) {
          const [x, z, w, l, turn, dark, from] = standing.data.subarray(i, i + 7);
          if (!close(x, z)) continue;
          const { away, foot } = ctx.posts[from];
          still.push({ x, z, w, l, turn, dark, away, foot });
        }
        for (const p of own.near(eye.x, eye.z, REACH + 3)) if (close(p.x, p.z)) still.push(p);
        for (const p of still) p.y = p.top ?? surface(p.x, p.z, undefined, p.foot);
      }
      const pl = ctx.player;
      if (ctx.mode === 'ride' && pl && !pl.walking) {
        patches.add(pl.position.x, surface(pl.position.x, pl.position.z, pl.position.y), pl.position.z, 0.04, 0.8, pl.heading, DARK.rider);
        const { stand: down = 0, standAt = [0.27, -0.05] } = pl.model.userData, c = Math.cos(pl.heading), n = Math.sin(pl.heading); // the left foot, when it carries the bike
        const l = standAt[0] + FOOT.x, a = standAt[1] + FOOT.z;
        const x = pl.position.x + l * c + a * n, z = pl.position.z - l * n + a * c;
        if (down > 0.05) patches.add(x, surface(x, z, pl.position.y) - 0.06, z, 0.03, 0.11, pl.heading, 0.75 * down, 0.08); // flat on the ground: it is seen from close by
      }
      for (const v of ctx.traffic?.vehicles || []) {
        if (!v.gone && Math.abs(v.x - eye.x) < REACH && Math.abs(v.z - eye.z) < REACH) patches.add(v.x, v.y + 0.02, v.z, v.type.width / 2 - 0.12, v.type.length / 2 - 0.1, v.heading, DARK.vehicle);
      }
      // They appear some time after the start. Once a second until all are found.
      if (crowds.length < CROWDS.length && (seek -= dt) < 0) { seek = 1; crowds = CROWDS.map((name) => ctx.scene.children.find((o) => o.name === name)).filter(Boolean); }
      for (const crowd of crowds) {
        const m = crowd.instanceMatrix.array;
        for (let i = 0, o = 0; i < crowd.count; i++, o += 16) {
          if (Math.abs(m[o + 12] - eye.x) > REACH || Math.abs(m[o + 14] - eye.z) > REACH) continue;
          const feet = m[o + 13] + 0.02, top = surface(m[o + 12], m[o + 14]); // guests on a barge sit far below the street beside it
          patches.add(m[o + 12], top > feet + 0.7 ? feet : Math.max(feet, top), m[o + 14], 0.13, 0.1, Math.atan2(m[o + 8], m[o + 10]), DARK.person);
        }
      }
      for (const r of ctx.cyclists?.list ?? []) if (r.shown > 0.5 && r.height !== null && Math.abs(r.x - eye.x) < REACH && Math.abs(r.z - eye.z) < REACH) patches.add(r.x, r.height + 0.02, r.z, 0.04, 0.8, r.h, DARK.rider); // features/cyclists.js
      for (const p of ctx.pramSpots || []) if (Math.abs(p.x - eye.x) < REACH && Math.abs(p.z - eye.z) < REACH) patches.add(p.x, p.y + 0.02, p.z, 0.16, 0.26, p.h, DARK.person * 0.8); // people/pram.js
      for (const p of still) if (!p.away?.(p.x, p.z)) patches.add(p.x, p.y, p.z, p.w, p.l, p.turn, p.dark);
      patches.end();
      ctx.stats.contact = patches.count();
    });
  },
};

function createPatches(ctx) {
  const { THREE } = ctx, at = new Float32Array(MAX * 4), box = new Float32Array(MAX * 4), slope = new Float32Array(MAX * 2);
  const geo = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  geo.index = quad.index;
  geo.setAttribute('position', quad.attributes.position);
  const attrs = [['at', at, 4], ['box', box, 4], ['slope', slope, 2]].map(([name, array, size]) => {
    const a = new THREE.InstancedBufferAttribute(array, size).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute(name, a);
    return a;
  });
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    name: 'contact', transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
    vertexShader: /* glsl */`
      attribute vec4 at, box; attribute vec2 slope; varying vec2 vP; varying vec2 vHalf; varying float vA, vSpread;
      void main() {
        vHalf = box.xy;
        vSpread = at.w > 0.0 ? at.w : ${SPREAD.toFixed(2)} + ${WIDER.toFixed(2)} * box.x;
        vP = position.xz * (box.xy + vSpread);
        float s = sin(box.z), c = cos(box.z);
        vec2 o = vec2(vP.x * c + vP.y * s, vP.y * c - vP.x * s);
        vec4 mv = viewMatrix * vec4(at.xyz + vec3(o.x, dot(o, slope) + 0.055, o.y), 1.0);
        float dist = length(mv.xyz);
        vA = box.w * (1.0 - smoothstep(${(REACH * 0.55).toFixed(1)}, ${REACH.toFixed(1)}, dist));
        mv.xyz *= 1.0 - min(0.2, 0.16 / dist); // a little towards the eye: in front of slabs, behind what stands on them
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying vec2 vP, vHalf; varying float vA, vSpread;
      void main() {
        float d = length(max(abs(vP) - vHalf, 0.0)) / vSpread;
        float f = max(0.0, 1.0 - d);
        gl_FragColor = vec4(0.02, 0.025, 0.04, f * f * vA);
      }`,
  }));
  mesh.name = 'contact';
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  mesh.renderOrder = -1; // before other see-through things: glass, lamplight on the ground
  ctx.scene.add(mesh);
  let n = 0;
  return {
    begin() { n = 0; },
    add(x, y, z, w, l, turn, dark, spread = 0) { // spread: 0 for the usual one
      if (n === MAX) return;
      at[4 * n] = x; at[4 * n + 1] = y; at[4 * n + 2] = z; at[4 * n + 3] = spread;
      box[4 * n] = w; box[4 * n + 1] = l; box[4 * n + 2] = turn; box[4 * n + 3] = dark;
      slope[2 * n] = ctx.heightAt(x + 0.5, z) - ctx.heightAt(x - 0.5, z);
      slope[2 * n + 1] = ctx.heightAt(x, z + 0.5) - ctx.heightAt(x, z - 0.5);
      n++;
    },
    end() {
      geo.instanceCount = n;
      mesh.visible = n > 0;
      for (const a of attrs) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = n > 0; }
    },
    count: () => n,
  };
}
