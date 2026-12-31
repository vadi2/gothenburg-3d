import {createRequire} from 'node:module';import {writeFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
const R='/tmp/claude-0/s/344815309097/scratchpad/wt/';const THREE=await import(pathToFileURL(R+'node_modules/three/build/three.module.js'));
const F=await import(pathToFileURL(R+'pipeline/statues/figures.mjs'));
const [,,name,out,views,span='2.7',cy='1.22',cz='0.05']=process.argv;const t=Date.now();const made=F[name](THREE);console.log('ms',Date.now()-t,made.map(([g])=>g.index.count/3));
const W=760,H=760,vs=views.split(',').map(Number),img=Buffer.alloc(W*H*vs.length*3,40);
vs.forEach((yaw,vi)=>{const zb=new Float32Array(W*H).fill(-1e9),c=Math.cos(yaw),s=Math.sin(yaw),pt=.12,cp=Math.cos(pt),sp=Math.sin(pt),k=H/+span;
for(const [g] of made){const P=g.attributes.position.array,N=g.attributes.normal.array,I=g.index.array;
const tr=(i,A,o)=>{let x=A[3*i],y=A[3*i+1]-(o?+cy:0),z=A[3*i+2]-(o?+cz:0);const X=x*c-z*s,Z=x*s+z*c;return[X,y*cp+Z*sp,Z*cp-y*sp]};
for(let t=0;t<I.length;t+=3){const p=[0,1,2].map(j=>{const v=tr(I[t+j],P,1);return[W/2+v[0]*k,H/2-v[1]*k,v[2]]}),n=[0,1,2].map(j=>tr(I[t+j],N));
const d=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[2][0]-p[0][0])*(p[1][1]-p[0][1]);if(d>=0)continue;
for(let y=Math.max(0,Math.ceil(Math.min(p[0][1],p[1][1],p[2][1])));y<=Math.min(H-1,Math.max(p[0][1],p[1][1],p[2][1]));y++)for(let x=Math.max(0,Math.ceil(Math.min(p[0][0],p[1][0],p[2][0])));x<=Math.min(W-1,Math.max(p[0][0],p[1][0],p[2][0]));x++){
const a=((p[1][0]-x)*(p[2][1]-y)-(p[2][0]-x)*(p[1][1]-y))/d,b=((p[2][0]-x)*(p[0][1]-y)-(p[0][0]-x)*(p[2][1]-y))/d,e=1-a-b;if(a<-.001||b<-.001||e<-.001)continue;
const z=a*p[0][2]+b*p[1][2]+e*p[2][2];if(z<=zb[y*W+x])continue;zb[y*W+x]=z;const m=[0,1,2].map(q=>a*n[0][q]+b*n[1][q]+e*n[2][q]);const l=.25+.75*Math.max(0,(m[0]*.5+m[1]*.7+m[2]*.5)/Math.hypot(...m)),o=3*(y*W*vs.length+vi*W+x);img[o]=120*l;img[o+1]=200*l;img[o+2]=175*l}}}});
writeFileSync(out+'.ppm',Buffer.concat([Buffer.from(`P6\n${W*vs.length} ${H}\n255\n`),img]));
