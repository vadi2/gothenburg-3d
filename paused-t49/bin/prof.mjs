import { readFileSync } from 'node:fs';
const R=process.cwd()+'/src/core/';const { terrainField } = await import(R+'terrain-mesh.js'); const { inflate } = await import(R+'unpack.js');
const [,,D0,x1,z1,x2,z2]=process.argv,D=D0+'/',pk=(n)=>{const b=readFileSync(D+n);return inflate(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const land=terrainField(JSON.parse(readFileSync(D+'terrain.json')),await pk('terrain.bin'),await pk('terrain-fine.bin'));
const L=Math.hypot(x2-x1,z2-z1),o=[];for(let d=0;d<=L;d+=.75)o.push(d.toFixed(1)+':'+land.heightAt(+x1+(x2-x1)*d/L,+z1+(z2-z1)*d/L).toFixed(2));console.log(o.join(' '));
