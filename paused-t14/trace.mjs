// node trace.mjs rounds secs x,z ...   (W: the build) every pair that overlaps, with both vehicles' last seconds
const S=process.env.S, W=process.env.W??S+'/w50';
const { cityPage } = await import(W+'/tests/lib/city-page.mjs');
const [rounds,secs,...pl]=process.argv.slice(2);const city=await cityPage();let tot=0;
for(let n=0;n<+rounds;n++)for(const p of pl){const[x,z]=p.split(',').map(Number);
 const r=await city.page.evaluate(async({x,z,secs})=>{const{ctx,land}=window.__game;land(x,z);
  const over=(a,b)=>{let m=9;for(const o of[a,b])for(const h of[o.heading,o.heading+Math.PI/2]){const ux=Math.sin(h),uz=Math.cos(h);const R=v=>(v.type.length/2-.05)*Math.abs(Math.sin(v.heading)*ux+Math.cos(v.heading)*uz)+(v.type.width/2-.05)*Math.abs(Math.cos(v.heading)*ux-Math.sin(v.heading)*uz);m=Math.min(m,R(a)+R(b)-Math.abs((a.x-b.x)*ux+(a.z-b.z)*uz));if(m<=0)return 0}return m};
  const ids=new Map(),id=l=>{if(!l)return'-';if(!ids.has(l))ids.set(l,ids.size);return'L'+ids.get(l)};
  const st=(v,i)=>`t${(i/20).toFixed(1)} ${v.x.toFixed(1)},${v.z.toFixed(1)} h${(v.heading*57.3).toFixed(0)} ${id(v.lane)}${v.lane.internal?'i':''}${v.lane.wide?'w':''}${v.lane.highway?'H':''}${v.lane.ramp?'r':''}${v.lane.narrow?'n':''}${v.lane.reverse?'':'1'} s${v.s.toFixed(1)}/${v.lane.length.toFixed(1)} side${v.side} v${v.speed.toFixed(1)} room${v.room.toFixed(1)} free${(v.free??-1).toFixed(1)} dg${v.dodge.toFixed(2)} sl${v.slide.toFixed(2)} off${v.off.toFixed(1)} push${v.push.toFixed(0)} held${v.held.map(h=>(h.entered?"e":"w")+h.cleared.toFixed(0)+id(h.crossing)+":"+h.crossing.holders.get(v)?.path.lanes.map(id).join("-")).join("+")||0} inring${v.waits?.looks.toFixed(3)??0} me${v.looks.toFixed(3)} stuck${v.stuck.toFixed(0)} next${v.route.slice(0,3).map(id)}`;
  const hist=new Map(),born=new Map(),seen=new Set(),out=[];
  for(let i=0;i<secs*20;i++){ctx._update(.05);if(i%25===0)await new Promise(q=>setTimeout(q,0));if(i%5)continue;
   const vs=ctx.traffic.vehicles.filter(v=>v.heading!==null);
   if(i%10===0)for(const v of vs){if(!born.has(v))born.set(v,i);const h=hist.get(v)??[];h.push(st(v,i));if(h.length>8)h.shift();hist.set(v,h)}
   for(let a=0;a<vs.length;a++)for(let b=a+1;b<vs.length;b++){const v=vs[a],o=vs[b];if(Math.abs(v.x-o.x)>14||Math.abs(v.z-o.z)>14||Math.abs(v.y-o.y)>2)continue;const m=over(v,o);if(!m)continue;
    if(!born.has(v))born.set(v,i);if(!born.has(o))born.set(o,i);const k=born.get(v)+v.looks+'|'+o.looks,k2=o.looks+'|'+v.looks;if(seen.has(k2)||seen.has(v.looks+'|'+o.looks))continue;seen.add(v.looks+'|'+o.looks);
    out.push([`#### ${v.type.name} / ${o.type.name} on ${v.lane.seg?.n??v.lane.seg?.c} / ${o.lane.seg?.n??o.lane.seg?.c} depth ${m.toFixed(2)} same lane ${v.lane===o.lane} born ${(born.get(v)/20).toFixed(1)} ${(born.get(o)/20).toFixed(1)}`,st(v,i),...(hist.get(v)??[]).toReversed().slice(0,6).map(t=>'   '+t),st(o,i),...(hist.get(o)??[]).toReversed().slice(0,6).map(t=>'   '+t)].join('\n'))}}
  return out},{x,z,secs:+secs});tot+=r.length;console.log(`== round ${n} ${p}: ${r.length}`);for(const c of r)console.log(c)}
console.log('TOTAL',tot);await city.close();process.exit(0);
