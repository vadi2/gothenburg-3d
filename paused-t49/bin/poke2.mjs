// share of cycle path samples where the lawn (landuse) or ground lies above the path's drawn surface
const root = process.env.ROOT || process.cwd();
const { cityPage } = await import(root + '/tests/lib/city-page.mjs');
const city = await cityPage({ x: -130, z: -640, t: 14 });
console.log(await city.page.evaluate(async () => { const { ctx } = window.__game, { segments } = await ctx.load('roads'), L = [], C = 8, N = 4000;
  const layer = (names) => { const m = new Map(); const ms = []; ctx.scene.traverse((o) => { if (o.isMesh && (names.includes(o.name) || names.includes(o.parent?.name)) && !o.isInstancedMesh) ms.push(o); });
    const T = []; for (const o of ms) { const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count; for (let i = 0; i + 2 < n; i += 3) { const v = [0, 1, 2].map((k) => ix ? ix.getX(i + k) : i + k), t = v.flatMap((j) => [p.getX(j) + o.matrixWorld.elements[12], p.getY(j) + o.matrixWorld.elements[13], p.getZ(j) + o.matrixWorld.elements[14]]);
      const id = T.length / 9; for (const q of t) T.push(q);
      const x0 = Math.floor(Math.min(t[0], t[3], t[6]) / C), x1 = Math.floor(Math.max(t[0], t[3], t[6]) / C), z0 = Math.floor(Math.min(t[2], t[5], t[8]) / C), z1 = Math.floor(Math.max(t[2], t[5], t[8]) / C);
      if ((x1 - x0) * (z1 - z0) > 4000) continue;
      for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const k = a * 100003 + b; if (!want.has(k)) continue; let l = m.get(k); if (!l) m.set(k, (l = [])); l.push(id); } } }
    L.push(names + ' ' + ms.length + ' meshes ' + T.length / 9);
    return (x, z) => { let top = -1e9; for (const id of m.get(Math.floor(x / C) * 100003 + Math.floor(z / C)) || []) { const i = id * 9, ax = T[i], az = T[i + 2], bx = T[i + 3], bz = T[i + 5], cx = T[i + 6], cz = T[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (!d) continue; const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u < 0 || v < 0 || u + v > 1) continue; top = Math.max(top, u * T[i + 1] + v * T[i + 4] + (1 - u - v) * T[i + 7]); } return top; }; };
  const pts = [], want = new Set(); let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const S = segments.filter((s) => (s.c === 'cycleway' || (s.c === 'path' && s.w)) && !s.br && !s.tu); 
  for (const s of S) { const p = s.p, H = (s.w || 30) / 20 - 0.3; for (let k = 0; k + 3 < p.length; k += 2) { const ax = p[k] / 10, az = -p[k + 1] / 10, bx = p[k + 2] / 10, bz = -p[k + 3] / 10, l = Math.hypot(bx - ax, bz - az); for (let d = rnd() * 0.4; d < l; d += 0.4) { const o = (rnd() * 2 - 1) * H, x = ax + (bx - ax) * d / l - (bz - az) / l * o, z = az + (bz - az) * d / l + (bx - ax) / l * o; pts.push([x, z]); want.add(Math.floor(x / C) * 100003 + Math.floor(z / C)); } } }
  const path = layer(['roads', 'paths']), lawn = layer(['landuse', 'ground', 'terrain']);
  let n = 0, bad = 0; const where = []; for (const [x, z] of pts) { const a = path(x, z), b = lawn(x, z); if (a < -1e8 || b < -1e8) continue; n++; if (b > a) { bad++; if (where.length < 4000) where.push([x | 0, z | 0]); } }
  L.push(`${n} of ${pts.length} samples, under the ground: ${bad} = ${(100 * bad / n).toFixed(3)}%`, JSON.stringify(where.slice(0, 12))); return L.join('\n'); })); await city.close();
