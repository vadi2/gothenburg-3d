import {fold} from './cornwt/src/core/folded.js';
const rnd=(T,n,s,fill)=>{const a=new T(n);for(let i=0;i<n;i++)a[i]=s===4&&i%4===3?fill:(Math.random()*100);return a};
const list=n=>{const a=new Uint32Array(n);for(let i=0;i<n;i++)a[i]=(i/1.5|0)+(i%3);return a};
const N=2e5;
const mk={pos:()=>fold('position',rnd(Float32Array,N*3,3),3),idx32:()=>fold('index',list(N*3),1),idx16:()=>fold('index',Uint16Array.from(list(60000)),1),
 i16:()=>fold('normal',rnd(Int16Array,N*4,4,0),4),i8:()=>fold('n',rnd(Int8Array,N*4,4,0),4),u8:()=>fold('n',rnd(Uint8Array,N*4,4,9),4),u16:()=>fold('n',rnd(Uint16Array,N*4,4,9),4),f32:()=>fold('n',rnd(Float32Array,N*4,4,1),4)};
const show=(t)=>{for(const k in mk){const f=mk[k]();if(!f){console.log(k,'null');continue}let mb=0;const s=performance.now();for(let i=0;i<10;i++)mb+=f().byteLength/2**20;console.log(t,k,((performance.now()-s)/mb).toFixed(2),'ms/MB')}};
show('cold');show('warm');show('warm2');
