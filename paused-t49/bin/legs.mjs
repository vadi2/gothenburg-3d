const N=process.cwd()+'/';const {readFileSync}=await import('node:fs');
const P=await import(N+'src/landmarks/liseberg-bridge-plan.js'),{roadWidth}=await import(N+'src/core/road-width.js');
for (const f of ['/tmp/claude-0/s/646766523543/scratchpad/riders/public/data/roads.json',N+'public/data/roads.json']) {
 const segs=JSON.parse(readFileSync(f)).segments;
 const lanes=segs.filter(s=>(s.t==='road'&&!P.isLisebergBridge(s))||s.c==='tram');
 const D=(x,z,p)=>{let m=1e9;for(let i=0;i+3<p.length;i+=2){const ax=p[i]/10,az=-p[i+1]/10,bx=p[i+2]/10,bz=-p[i+3]/10,dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-ax-dx*t,z-az-dz*t));}return m;};
 const free=(x,z)=>lanes.reduce((l,s)=>{const v=D(x,z,s.p)-(s.t==='rail'?1.6:roadWidth(s)/2);return v<l[0]?[v,s.n??s.c]:l;},[1e9]);
 console.log(f.split('/').at(-4),'POST',P.POST);
 for(let k=-1.6;k<=1.61;k+=.2){const x=P.POST+k,r=.28;console.log(k.toFixed(1),[-1,1].map(s=>{const a=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>free(...P.world(x+u,s*P.out(r)+v))).sort((a,b)=>a[0]-b[0])[0];return a[0].toFixed(2)+' '+a[1]}).join(' | '));}
}
