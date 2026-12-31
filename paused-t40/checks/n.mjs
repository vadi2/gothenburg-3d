import { lookOf } from './walls.mjs';
const m=new Map();for(const c of globalThis.CALLS){const k=lookOf.get(c.list);if(!/^if/.test(k))continue;const w=c.w,key=`${k} n(${w.uy.toFixed(2)},${(-w.ux).toFixed(2)}) L${w.L.toFixed(1)} base ${w.base?.toFixed(2)} eaves ${w.eaves?.toFixed(2)} gates ${w.gates?.length}`;(m.get(key)??m.set(key,[]).get(key)).push(c.a.kind+(c.v?'':'(none)'));}
for(const [k,v] of m)console.log(k,v.join(' '));
