const S=process.env.S;const { cityPage } = await import(S+'/w50/tests/lib/city-page.mjs');const c=await cityPage();
const r=await c.page.evaluate(async()=>{const{ctx,land}=window.__game;land(-985,3200);for(let i=0;i<40&&!ctx.traffic.network;i++){ctx._update(.05);await new Promise(q=>setTimeout(q,50))}
 const net=ctx.traffic.network,o=[];const nodes=new Set(net.lanes.map(l=>l.to));const w=a=>Math.atan2(Math.sin(a),Math.cos(a));
 for(const n of nodes){if(n.in.length!==2||n.out.length!==1)continue;const[a,b]=n.in,e=n.out[0];if(!n.zip)continue;const k=n.zip;
  
  o.push([Math.round(n.x),Math.round(n.z),a.seg.n||a.seg.c,b.seg.n||b.seg.c,'deg',Math.round(w(a.endDir-b.endDir)*57.3),'close',k,'len',Math.round(a.length),Math.round(b.length),Math.round(e.length),'x',n.crossing?.nodes.length??0,n.crossing?.signal?'sig':'','wide',+!!a.wide,+!!b.wide,+!!e.wide,'ring',+!!a.ring,+!!b.ring])}
 return o.sort((a,b)=>b[7]-a[7])});
console.log(r.length);console.log(r.map(e=>e.join(' ')).join('\n'));await c.close();process.exit(0)
