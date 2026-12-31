import { readFileSync } from 'node:fs';
import { terrainField } from '/tmp/claude-0/s/429443551983/scratchpad/wt/r8/src/core/terrain-mesh.js';
import { inflate } from '/tmp/claude-0/s/429443551983/scratchpad/wt/r8/src/core/unpack.js';
const d='/tmp/claude-0/s/429443551983/scratchpad/wt/r8/public/data/', p=(n)=>{const b=readFileSync(d+n);return inflate(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const land=terrainField(JSON.parse(readFileSync(d+'terrain.json')),await p('terrain.bin'),await p('terrain-fine.bin'));
for(const a of process.argv.slice(2)){const [x0,z0,x1,z1,n]=a.split(',').map(Number);const o=[];for(let i=0;i<=n;i++){const t=i/n;o.push(land.heightAt(x0+(x1-x0)*t,z0+(z1-z0)*t).toFixed(1));}console.log(a,o.join(' '));}
