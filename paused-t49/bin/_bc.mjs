import {Grid} from '/tmp/claude-0/s/646766523543/scratchpad/r3/src/core/spatial.js';import {roadWidth} from '/tmp/claude-0/s/646766523543/scratchpad/r3/src/core/road-width.js';
const WELL_ON=0.2,TOUCH=0.5,ALONG=4;const distSqToSegment=(x,z,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1e-9,k=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l));return (x-ax-k*dx)**2+(z-az-k*dz)**2};
function bikeCrossings(segments) {
  const grid = new Grid(10), near = (x, z, r) => grid.near(x, z, r).length > 0;
  const onBikes = (x, z, more = 0) => grid.at(x, z).some(([ax, az, bx, bz, half]) => distSqToSegment(x, z, ax, az, bx, bz) < (half + more) ** 2);
  const touches = ({ xz }) => xz.every((x, i) => i % 2 || onBikes(x, xz[i + 1], TOUCH));
  const ways = new Map(), key = (x, z) => `${Math.round(x * 10)},${Math.round(z * 10)}`; // how many ways a bike can go from there
  for (const s of segments) if (s.c === 'cycleway' && !s.br && !s.tu) for (let i = 0, { p } = s, half = roadWidth(s) / 2 - WELL_ON; i < p.length; i += 2) {
    const k = `${p[i]},${-p[i + 1]}`, [ax, az, bx, bz] = [p[i] / 10, -p[i + 1] / 10, p[i + 2] / 10, -p[i + 3] / 10];
    ways.set(k, (ways.get(k) ?? 0) + (i && i + 2 < p.length ? 2 : 1));
    if (i + 3 < p.length) grid.insert([ax, az, bx, bz, half], Math.min(ax, bx) - half - TOUCH, Math.min(az, bz) - half - TOUCH, Math.max(ax, bx) + half + TOUCH, Math.max(az, bz) + half + TOUCH);
  }
  return (xz) => {
    const out = [];
    let from = 0;
    for (let i = 2; i + 3 < xz.length; i += 2) if (ways.get(key(xz[i], xz[i + 1])) > 1) { out.push(xz.slice(from, i + 2)); from = i; }
    return (from ? [...out, xz.slice(from)] : [xz]).flatMap((part) => {
      const runs = splitRuns(finer(part, near), onBikes);
      for (let i = 1; i + 1 < runs.length; i++) runs[i].on ||= touches(runs[i]); // between two that lie on it: it only swings out to the edge
      return runs.some(({ xz: run, on }, i) => on && ((i && i < runs.length - 1) || lengthOf(run) > ALONG)) ? runs : [{ xz: part, on: false }]; // a mere end on one is for cutBack()
    });
  };
}
const lengthOf = (xz) => { let m = 0; for (let i = 0; i + 3 < xz.length; i += 2) m += Math.hypot(xz[i + 2] - xz[i], xz[i + 3] - xz[i + 1]); return m; };
function finer(xz, near) {
  const out = [];
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1], len = Math.hypot(dx, dz), n = near(xz[i] + dx / 2, xz[i + 1] + dz / 2, len / 2) ? Math.ceil(len / 0.5) || 1 : 1;
    for (let k = 0; k < n; k++) out.push(xz[i] + (dx * k) / n, xz[i + 1] + (dz * k) / n);
  }
  return out.length > xz.length - 2 ? Float64Array.from([...out, xz[xz.length - 2], xz[xz.length - 1]]) : xz;
}
function splitRuns(xz, test) {
  const runs = [];
  let start = 0, on;
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const t = test((xz[i] + xz[i + 2]) / 2, (xz[i + 1] + xz[i + 3]) / 2);
    if (on !== undefined && t !== on) { runs.push({ xz: xz.slice(start, i + 2), on }); start = i; }
    on = t;
  }
  if (on !== undefined) runs.push({ xz: start ? xz.slice(start) : xz, on });
  return runs;
}

export {bikeCrossings};