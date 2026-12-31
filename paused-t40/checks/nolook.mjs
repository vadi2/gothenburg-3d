import { readFileSync } from 'node:fs';
globalThis.location ??= { search: '', href: 'http://localhost/' };
const {settleHeights}=await import('./src/buildings/classify.js');const {colourRoofs}=await import('./src/buildings/roof-colours.js');const {SEEN}=await import('./src/buildings/colours.js');const {inside}=await import('./src/buildings/shapes.js');
const J=n=>JSON.parse(readFileSync(`public/data/${n}.json`,'utf8'));const {buildings:B}=J('buildings');colourRoofs(B,J('roofs'));settleHeights({stats:{}},B);
const [x0,x1,z0,z1,m]=process.argv.slice(2).map(Number);
for(const b of B){if(b.look||b.mh||b.own)continue;const o=b.r[0];let x=0,y=0,A=0;for(let i=0;i<o.length;i+=2){const j=(i+2)%o.length;x+=o[i];y+=o[i+1];A+=o[i]*o[j+1]-o[j]*o[i+1]}x/=o.length*5;y/=-o.length*5;A=Math.abs(A/200);if(x<x0||x>x1||y<z0||y>z1||A<m)continue;if(SEEN.some(({at:[p,q]})=>inside(o,p*10,q*10)))continue;console.log(x.toFixed(0),y.toFixed(0),'A',A.toFixed(0),'h',b.h/10,b.c,b.n??'')}
