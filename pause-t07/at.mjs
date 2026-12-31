import {readFileSync} from 'node:fs'; const w=process.argv[2];process.chdir(w);
const b=JSON.parse(readFileSync('public/data/buildings.json')).buildings;const a=process.argv.slice(3).map(Number);
const inn=(x,y,r)=>{let c=0;for(let i=0;i<r.length;i+=2){const k=(i+2)%r.length;if((r[i+1]>y)!==(r[k+1]>y)&&x<(r[k]-r[i])*(y-r[i+1])/(r[k+1]-r[i+1])+r[i])c^=1}return c};
for(let i=0;i<a.length;i+=2){console.log('##',a[i],a[i+1]);for(const q of b)if(inn(a[i]*10,-a[i+1]*10,q.r[0]))console.log(JSON.stringify(q).slice(0,900))}
