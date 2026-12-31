// How far the outer side of a car reaches over the kerb where a street gets narrower
const S=process.env.S;const { cityPage } = await import(S+'/w50/tests/lib/city-page.mjs');const c=await cityPage();
const r=await c.page.evaluate(async()=>{const{ctx,land}=window.__game;land(-985,3200);for(let i=0;i<40&&!ctx.traffic.network;i++){ctx._update(.05);await new Promise(q=>setTimeout(q,50))}
 const net=ctx.traffic.network,o=[];const P={};let n=0;
 for(const l of net.lanes){if(l.highway||l.internal||l.bridge)continue;const m=l.xz.length/2>>1;
  let seg=null;for(let i=0;i+3<l.xz.length&&!seg;i+=2)seg=ctx.nearestRoad((l.xz[i]+l.xz[i+2])/2,(l.xz[i+1]+l.xz[i+3])/2,3,s=>s.way===l.seg)?.seg;
  if(!seg?.halfAt)continue;n++;let worst=0,long=0,at;
  for(const side of (l.laneGap?[-1,1]:[0]))for(let s=0;s<=l.length;s+=.5){ctx.traffic.pointOnLane(l,s,l.laneGap*side,P);for(const d of (l.reverse?[1]:[1,-1])){
   const x=P.x-P.dz*.95*d,z=P.z+P.dx*.95*d;const q=ctx.nearestRoad(x,z,9,s=>s===seg);if(!q)continue;const e=q.dist-seg.halfAt(x,z);if(e>.05){long+=.5;if(e>worst){worst=e;at=[Math.round(P.x),Math.round(P.z),+s.toFixed(1)]}}}}
  o.push([l.seg.n||l.seg.c,+worst.toFixed(2),long,at,+l.length.toFixed(1),l.half,+l.offset.toFixed(2),!!l.reverse])}
 return{n,o:o.filter(e=>e[1]).sort((a,b)=>b[1]-a[1])}});
console.log(r.n,'tapered lanes,',r.o.length,'over the kerb, over 0.2 m:',r.o.filter(e=>e[1]>.2).length);console.log(r.o.slice(0,24).map(e=>JSON.stringify(e)).join('\n'));await c.close();process.exit(0)
