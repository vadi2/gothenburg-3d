import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' });
const { read, placeHouses } = await vite.ssrLoadModule('/src/features/outskirts.js');
const { inflate } = await import('./src/core/unpack.js');
const { ringBounds, pointInRing, flatToXZArray } = await import('./src/core/geo.js');
const d = read(await inflate(Uint8Array.from(readFileSync('public/data/outskirts.bin')).buffer));
const cell = { tanks: [], pitched: [], flat: [] };
const src = readFileSync('tests/far-houses.mjs','utf8').split('\n').slice(95,120).join('\n'); if (process.argv[2]) console.log(src);
const rings = []; for (const f of ['buildings','far-houses']) for (const b of JSON.parse(readFileSync(`public/data/${f}.json`)).buildings) { const r = b.r[0]; let [a,c,e,g]=[1e9,1e9,-1e9,-1e9]; for (let i=0;i<r.length;i+=2){a=Math.min(a,r[i]);e=Math.max(e,r[i]);c=Math.min(c,-r[i+1]);g=Math.max(g,-r[i+1]);} if (g/10>3900) rings.push([a/10,c/10,e/10,g/10,b]); }
const g = JSON.parse(JSON.stringify([-3973,-2538,3759,4141]));
const out=(x,z)=>Math.max(g[0]-x,x-g[2],g[1]-z,z-g[3]);
const blockedAt=(x,z)=>{for(const [a,c,e,h,b] of rings) if(x>a&&x<e&&z>c&&z<h){const r=b.r[0];let n=0;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){const xi=r[i]/10,zi=-r[i+1]/10,xj=r[j]/10,zj=-r[j+1]/10;if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)n^=1;} if(n)return{kind:'building',minx:a,maxx:e,minz:c,maxz:h};}};
await placeHouses({ blockedAt }, d, () => cell, out, () => {});
const l=[...cell.tanks.map(v=>['tank',...v]),...cell.pitched.map(v=>['p',...v]),...cell.flat.map(v=>['f',...v])].filter(v=>v[1]>=3000&&v[1]<4000&&v[2]>=4000);
writeFileSync('../../boxes.json',JSON.stringify(l));
console.log(l.length,'boxes'); const h={}; for(const v of l){const k=Math.floor(v[2]/200)*200; (h[k]??=[0,0,0]); h[k][0]++; if(v[3]*v[8]>120)h[k][1]++; if(v[3]*v[8]<45)h[k][2]++;} console.log(h);
await vite.close();
