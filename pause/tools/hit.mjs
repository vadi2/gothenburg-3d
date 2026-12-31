import { readLayer } from './w40/tests/lib/sense.mjs'; import { NACKROS_BEACH, nackrosPlay } from './w40/src/yards/nackros-play.js'; import { pointInRing } from './w40/src/core/geo.js';
const pts=(l)=>l.flatMap((v,i)=>i%2?[]:[[v/10,-l[i+1]/10]]), T=readLayer('trees').trees, all=[['lamp',readLayer('furniture').points.street_lamp],...Object.entries(T)].flatMap(([k,l])=>pts(l).map(p=>[k,...p])).filter(([,x,z])=>x>940&&x<995&&z>1270&&z<1330);
console.log(JSON.stringify(all)); const [p]=nackrosPlay({heightAt:()=>0});
for(const [k,x,z] of all){ if(pointInRing(x,z,NACKROS_BEACH.flat())) console.log('beach',k,x,z); for(const t of p.things) if(Math.hypot(t.x-x,t.z-z)<1.2) console.log(t.sort,t.x,t.z,k,x,z);}
