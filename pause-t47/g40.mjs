import {scene,render} from '../review/t47/ren_g.mjs';const D='/tmp/claude-0/s/356840402887/scratchpad/ren3/';
const T=await scene(-850,1400,50,['linnegatan-40','linnegatan-42']);
render(T,[-869,10.2,1398],[-862,9.6,1384],45,D+'y1.png',1000,1000);
render(T,[-864,10.2,1429],[-858,9.4,1408],55,D+'y2.png',1000,1000);
render(T,[-866,10.2,1382],[-861,9.4,1378],70,D+'y3.png',1000,1000);
render(T,[-885,26,1405],[-856,9,1398],60,D+'y4.png',1000,1000);
render(T,[-861,10.3,1420],[-856.5,9.4,1412],50,D+'y5.png',1000,1000);
render(T,[-857.5,11.5,1384.5],[-864,9,1379],70,D+'y6.png',1000,1000);
for(const n of ['40','42'])console.log(n,T.filter(t=>t.m.includes(n)).length);
