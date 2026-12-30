import {DISTRICTS as D} from '/home/user/gothenburg-3d/src/ui/map/districts.js';
const inside=(r,x,z)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){if((r[i+1]>z)!=(r[j+1]>z)&&x<(r[j]-r[i])*(z-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c}return c};
for(const a of process.argv.slice(2)){const [x,z]=a.trim().split(',').map(Number);console.log(a,D.find(d=>inside(d[1],x,z))?.[0]??'outside')}
