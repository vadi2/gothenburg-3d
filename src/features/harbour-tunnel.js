// The two mouths of the harbour railway's tunnel at Eriksberg and Sannegården (T10): the orange and sand-coloured plates over its first metres, the slopes beside them, and the fences along the troughs.
// The troughs themselves are tunnel-mouths.js, by the heights that pipeline/harbour_tunnel.py measured. Where things lie is off the city's aerial photo of 2025 (CC0); how high the plates are, and what they are made of, is a guess.
// docs/reference/harbour-tunnel.md

const SEEN = 1500, NEAR = 350;       // m from which the plates and the fences are drawn
const ORANGE = '#bd7433', SHADED = '#a8642d', PALE = '#cda87c', EDGE = '#aca79b';
const FOOT = 0.4, THICK = 1.4, STRIP = 2; // m that slopes reach into the ground; m of a plate that are to be seen from the side, down to the beam over the mouth; m between the places where a slope asks for the ground
const WALL = 1.8, RIM = 0.3;         // m: how broad the top of the trough's walls is, and how high it lies above the ground
const POST = 1.9, POST_WIDE = 0.07, GAP = 1.5; // m: how high a fence is, how thick its posts, and what lies between two

// The plates: `top` in m above the quay, corners clockwise as seen from above, x and z in m.
export const PLATES = [
  { top: 13.4, colour: ORANGE, ring: [[-3771.9, 744.9], [-3762.1, 741.1], [-3758.3, 753.1], [-3769, 756.2]] },
  { top: 13.4, colour: PALE, ring: [[-3762.1, 741.1], [-3738.3, 731.8], [-3741.9, 747.2], [-3758.3, 753.1]] },
  { top: 8.6, colour: ORANGE, ring: [[-2922.8, 108.8], [-2915.9, 104.8], [-2908.7, 114], [-2916.7, 119.1]] },
];
// The slopes: the edge at their top, at the height of the plate, and the edge at their foot, which lies on the ground, from one end to the other.
export const SLOPES = [
  { top: 13.4, colour: SHADED, high: [[-3771.9, 744.9], [-3762.1, 741.1], [-3738.3, 731.8]], low: [[-3783.6, 749], [-3768.8, 735.8], [-3741.2, 731.2]] },
  { top: 13.4, colour: ORANGE, high: [[-3741.9, 747.2], [-3758.3, 753.1], [-3769, 756.2]], low: [[-3742.6, 748.2], [-3756.3, 758.9], [-3780.7, 760.6]] },
  { top: 8.6, colour: ORANGE, high: [[-2908.7, 114], [-2916.7, 119.1]], low: [[-2893.2, 102.7], [-2911.5, 123.4]] },
];
// The walls of the western trough where the ground itself has it, from the end of tunnel-mouths.js on: their faces close behind the walls that plot-edges.js draws from the city's survey, which begin a few metres further on.
const TROUGH = [[[-3971.5, 821.2], [-3981.8, 825.8], [-4000, 834.6], [-4011.9, 840.8], [-4031.2, 851.5]], [[-3969.6, 834.3], [-3978.6, 838.6], [-3987.8, 843.1], [-4004.2, 851.9], [-4024.3, 863.4]]];
const BED = 7.4; // m above the quay, a little below the tracks there
// Fences: x, z in m; `up` is the height of what they stand on, otherwise the ground. The brown ones are in the east.
const GREY = '#3c3f40', BROWN = '#7d5236';
export const FENCES = [
  { colour: GREY, line: [[-3741.2, 730.9], [-3768.9, 735.4], [-3783.9, 747.6], [-3800, 753], [-3840, 767.4], [-3867.7, 780.4], [-3927.7, 803.1], [-3972.7, 821.4]] },
  { colour: GREY, line: [[-3781, 761.4], [-3797.2, 767.9], [-3897.6, 805.5], [-3934.2, 819.7], [-3964.6, 832.3], [-3969.8, 834.8]] },
  { colour: GREY, up: 13.4, line: [[-3741.6, 746.8], [-3758.3, 752.8], [-3768.9, 755.9]] },
  { colour: GREY, up: 13.4, line: [[-3738.7, 732.2], [-3742, 746.8]] },
  { colour: BROWN, line: [[-2916.4, 104.2], [-2901.7, 93.4], [-2890.1, 84.6], [-2875.8, 72.2], [-2861.4, 59.9], [-2842.5, 41.5], [-2828.5, 27.1]] },
  { colour: BROWN, line: [[-2893, 103], [-2882, 94.7], [-2868.1, 82.8], [-2854, 70.8], [-2828.5, 45.7]] },
  { colour: BROWN, up: 8.6, line: [[-2915.9, 105.2], [-2922.4, 108.9], [-2916.6, 118.7], [-2909.1, 114]] },
];

export default {
  name: 'harbour-tunnel',
  order: 21, // after the troughs (tunnel-mouths.js) and the streets
  async init(ctx) {
    if (!ctx.terrain) return;
    const { THREE: T } = ctx, ground = ctx.groundAt ?? ctx.heightAt;
    const pos = [], col = [], nor = [], tint = new T.Color();
    /** A flat piece with its corners in either order: seen from above, or, if it stands upright, from the side away from `mid`; normal: where it faces, if not by its own corners. */
    const face = (points, colour, mid, normal) => {
      const [a, b, c] = points.map((p) => new T.Vector3(...p)), n = b.sub(a).cross(c.sub(a));
      const out = mid ? n.x * (a.x - mid[0]) + n.z * (a.z - mid[1]) > 0 : n.y > 0, list = out ? points : points.slice().reverse();
      const way = normal ?? n.normalize().multiplyScalar(out ? 1 : -1);
      tint.set(colour);
      for (let i = 1; i + 1 < list.length; i++) for (const p of [list[0], list[i], list[i + 1]]) { pos.push(...p); col.push(tint.r, tint.g, tint.b); nor.push(way.x, way.y, way.z); }
    };
    const middle = (ring) => [0, 1].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / ring.length);
    for (const { top, colour, ring } of PLATES) {
      face(ring.map(([x, z]) => [x, top, z]), colour);
      ring.forEach(([x, z], i) => { const [u, w] = ring[(i + 1) % ring.length]; face([[u, top, w], [x, top, z], [x, top - THICK, z], [u, top - THICK, w]], EDGE, middle(ring)); });
      ctx.addCollider(Float64Array.from(ring.flat()), 'cutting', { y: top - THICK, top, above: true }); // the trains and whoever rides beside them are below it
    }
    for (const { top, colour, high, low } of SLOPES) {
      const feet = [], tops = [], parts = [], facing = [], spot = ([a, b], t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (let i = 0; i + 1 < low.length; i++) {
        const foot = [low[i], low[i + 1]], n = Math.ceil(Math.hypot(foot[1][0] - foot[0][0], foot[1][1] - foot[0][1]) / STRIP);
        for (let k = i ? 1 : 0; k <= n; k++) {
          const [x, z] = spot(foot, k / n), [u, w] = spot([high[i], high[i + 1]], k / n);
          feet.push([x, ground(x, z), z]); tops.push([u, top, w]); parts.push(i);
        }
      }
      for (let i = 0; i + 1 < low.length; i++) { // the ground is not quite even: with a normal for each strip the slope would look folded
        const y = low.map((p) => ground(...p)), at = (p, h) => new T.Vector3(p[0], h, p[1]), a = at(high[i], top), b = at(high[i + 1], top), c = at(low[i], y[i]), d = at(low[i + 1], y[i + 1]);
        const n = d.sub(a).cross(b.sub(c)).normalize();
        facing.push(n.y < 0 ? n.negate() : n);
      }
      const ring = [...high, ...low.slice().reverse()], mid = middle(ring);
      feet.forEach((p, i) => {
        const q = feet[i + 1];
        if (!q) return;
        face([tops[i], tops[i + 1], q, p], colour, null, facing[parts[i + 1]]);
        face([p, q, [q[0], q[1] - FOOT, q[2]], [p[0], p[1] - FOOT, p[2]]], colour, mid);
      });
      for (const [a, b] of [[tops[0], feet[0]], [feet.at(-1), tops.at(-1)]]) face([a, b, [b[0], b[1] - FOOT, b[2]], [a[0], b[1] - FOOT, a[2]]], EDGE, mid);
      ctx.addCollider(Float64Array.from(ring.flat()), 'cutting', { y: Math.min(...feet.map((p) => p[1])) - FOOT, top, above: true });
    }
    for (const [i, line] of TROUGH.entries()) for (let k = 0; k + 1 < line.length; k++) {
      const [a, b] = [line[k], line[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l * WALL, nz = -(b[0] - a[0]) / l * WALL, out = i ? 1 : -1; // outwards: north of one, south of the other
      const back = ([x, z]) => [x + nx * out, z + nz * out], up = ([x, z]) => Math.max(ground(...back([x, z])), ground(x + nx * out * 4, z + nz * out * 4)) + RIM, mid = middle([a, b, back(a), back(b)]);
      const upright = (p, q, h, j) => face([[p[0], h, p[1]], [q[0], j, q[1]], [q[0], BED, q[1]], [p[0], BED, p[1]]], EDGE, mid);
      upright(a, b, up(a), up(b)); upright(back(a), back(b), up(a), up(b));
      if (k + 2 === line.length) upright(b, back(b), up(b), up(b));
      face([[a[0], up(a), a[1]], [b[0], up(b), b[1]], [back(b)[0], up(b), back(b)[1]], [back(a)[0], up(a), back(a)[1]]], EDGE);
      ctx.addCollider(Float64Array.of(...a, ...b, ...back(b), ...back(a)), 'cutting', { y: BED, top: Math.max(up(a), up(b)), above: true });
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    geometry.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    const plates = new T.Mesh(geometry, ctx.materials.cover(new T.MeshLambertMaterial({ name: 'harbour-tunnel', vertexColors: true, shadowSide: T.BackSide }), 'concrete'));
    Object.assign(plates, { name: 'harbour-tunnel', castShadow: true, receiveShadow: true });

    const bars = fences(ctx, T, ground);
    ctx.scene.add(plates, bars);
    geometry.computeBoundingSphere();
    bars.computeBoundingSphere();
    const west = new T.Vector3(-3800, 12, 755), east = new T.Vector3(-2912, 8, 110);
    ctx.onUpdate(() => {
      const d = Math.min(ctx.camera.position.distanceTo(west), ctx.camera.position.distanceTo(east));
      plates.visible = d < SEEN; bars.visible = d < NEAR;
    });
    ctx.stats.harbourTunnel = { triangles: pos.length / 9, bars: bars.count };
  },
};

/** Posts with a rail at the top, in the middle and at the foot. */
function fences(ctx, T, ground) {
  const parts = [], up = new T.Vector3(0, 1, 0), x = new T.Vector3(1, 0, 0), at = new T.Vector3(), size = new T.Vector3(), turn = new T.Quaternion(), way = new T.Vector3();
  const put = (colour) => parts.push([new T.Matrix4().compose(at, turn, size), new T.Color(colour)]);
  for (const { colour, line, up: level } of FENCES) {
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / GAP));
      const spots = Array.from({ length: n + 1 }, (_, k) => { const t = k / n, px = a[0] + (b[0] - a[0]) * t, pz = a[1] + (b[1] - a[1]) * t; return [px, level ?? ground(px, pz), pz]; });
      spots.forEach(([px, py, pz], k) => {
        if (k || !i) { turn.setFromAxisAngle(up, -Math.atan2(b[1] - a[1], b[0] - a[0])); at.set(px, py + POST / 2 - 0.1, pz); size.set(POST_WIDE, POST + 0.2, POST_WIDE); put(colour); }
        if (!k) return;
        const [ox, oy, oz] = spots[k - 1];
        way.set(px - ox, py - oy, pz - oz); turn.setFromUnitVectors(x, way.clone().normalize());
        for (const h of [0.12, POST / 2, POST - 0.05]) { at.set((px + ox) / 2, (py + oy) / 2 + h, (pz + oz) / 2); size.set(way.length(), 0.045, 0.03); put(colour); }
      });
      const nx = (b[1] - a[1]) / l * POST_WIDE, nz = -(b[0] - a[0]) / l * POST_WIDE;
      ctx.addCollider(Float64Array.of(a[0] - nx, a[1] - nz, b[0] - nx, b[1] - nz, b[0] + nx, b[1] + nz, a[0] + nx, a[1] + nz), 'cutting', { y: Math.min(...spots.map((p) => p[1])) - 0.5, top: Math.max(...spots.map((p) => p[1])) + POST, above: true });
    }
  }
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).deleteAttribute('uv'), new T.MeshLambertMaterial({ name: 'harbour-tunnel-fence' }), parts.length);
  parts.forEach(([m, c], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, c); });
  Object.assign(mesh, { name: 'harbour-tunnel-fences', castShadow: true, receiveShadow: true });
  return mesh;
}
