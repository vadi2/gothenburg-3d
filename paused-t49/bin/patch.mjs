import {readFileSync,writeFileSync} from 'fs';
let t=readFileSync('src/features/roads.js','utf8');
const g=(n)=>{const i=t.indexOf(n);let j=t.indexOf('\n}\n',i);return t.slice(i,j+3)};
const lo=t.match(/const lengthOf.*\n/)[0];
const src=`import {Grid} from '${process.cwd()}/src/core/spatial.js';import {roadWidth} from '${process.cwd()}/src/core/road-width.js';
const WELL_ON=0.2,TOUCH=0.5,ALONG=4;const distSqToSegment=(x,z,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1e-9,k=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l));return (x-ax-k*dx)**2+(z-az-k*dz)**2};
${g('function bikeCrossings')}${lo}${g('function finer')}${g('function splitRuns')}
export {bikeCrossings};`;
writeFileSync('/tmp/claude-0/s/646766523543/scratchpad/bin/_bc.mjs',src);
const {bikeCrossings}=await import('/tmp/claude-0/s/646766523543/scratchpad/bin/_bc.mjs');
const S=JSON.parse(readFileSync('public/data/roads.json')).segments;
const f=bikeCrossings(S);const id=+process.argv[2];
const xz=Float64Array.from(S[id].p.map((v,i)=>i%2?-v/10:v/10));
for(const r of f(xz)) console.log(r.on,r.xz.length/2,[...r.xz.slice(0,2)].map(v=>v.toFixed(1)).join(),[...r.xz.slice(-2)].map(v=>v.toFixed(1)).join());
