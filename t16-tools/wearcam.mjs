// ride.mjs <outdir> : rider-eye pictures along the nearest real street, both levels by EXTRA
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const out = process.argv[2]; const spots = JSON.parse(process.env.SPOTS);
const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
p.on('pageerror', e => console.log('ERR', e)); p.on('console', m => m.type()=='error' && console.log('ERR', m.text()));
await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = 'body > *:not(canvas):not(:has(canvas)) { display: none !important }'; document.head.append(st); })); await p.goto(`http://localhost:${process.env.PORT}/?ride&${process.env.START||"x=0&z=0"}${process.env.EXTRA||''}`);
await p.waitForFunction(() => window.__game?.ready, null, { timeout: 420000 });
for (let i = 0; i < 90 && !(await p.evaluate(() => (window.__game.ctx.posts || []).some((x) => x.kind === 'pot') && !!window.__game.ctx.trees)); i++) await p.waitForTimeout(1000); await p.waitForTimeout(40000); await p.waitForFunction(() => 'later:bench' in __game.ctx.timings, null, { timeout: 900000 }); await p.waitForTimeout(3000);
for (const s of spots) {
  const info = await p.evaluate(s => { const { ctx } = window.__game; ctx._update = (window.__up ??= ctx._update); window.__game.land(s.px ?? s.x, s.pz ?? s.z); for (let i=0;i<5;i++) ctx._update(0.05);
    ctx.mode = 'photo'; const c = ctx.camera; const set = () => { c.position.set(s.x, ctx.heightAt(s.x, s.z) + (s.h ?? 1.7), s.z); c.lookAt(s.lx, ctx.heightAt(s.lx, s.lz) + (s.ly ?? 0.7), s.lz); c.updateMatrixWorld(); };
    set(); for (let i=0;i<200;i++) ctx._update(0.1); set(); ctx._update = () => {}; return [ctx.player.x, ctx.player.z]; }, s);
  await p.waitForTimeout(6000); await p.evaluate(() => new Promise(r => { let n = 0; const f = () => ++n > 12 ? r() : requestAnimationFrame(f); f(); }));
  await p.screenshot({ path: `${out}/${s.n}.png`, timeout: 120000 }); console.log(s.n, await p.evaluate(() => { const g = __game.ctx.scene.getObjectByName('street-details'), by = {}; let tris = 0, n = 0; g.traverseVisible((m) => { if (!m.isMesh || m.isInstancedMesh) return; const k = m.material.name || m.name || 'x'; const t = (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3; by[k] = (by[k] ?? 0) + t; tris += t; n++; }); return JSON.stringify({ n, tris, by }); })); if (process.env.DBG) console.log(await p.evaluate(() => JSON.stringify(__game.ctx.scene.getObjectByName("furniture").children.filter(m=>m.isInstancedMesh&&m.geometry.attributes.position.count===102).map(m=>{const n=[];for(let i=0;i<m.count;i++){const e=m.instanceMatrix.array;if(Math.hypot(e[i*16+12]-1,e[i*16+14]-9)<9)n.push([Math.round(e[i*16+12]),+e[i*16+13].toFixed(1),e[i*16+5]])}return n.length&&[m.visible,m.count,m.boundingSphere,n]}).filter(Boolean))));
}
if (process.env.DBG2) console.log(await p.evaluate((r) => JSON.stringify(__game.ctx.posts.flatMap((l) => l.items.filter((i) => Math.hypot(i.x + 476, i.z + 58) < 6).map((i) => [l.kind, i.x, i.z, i.rot]))))); await b.close(); process.exit(0);
