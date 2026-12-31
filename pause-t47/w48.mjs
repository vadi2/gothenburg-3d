import {scene,render} from '../review/t47/ren_3.mjs';const D='/tmp/claude-0/s/356840402887/scratchpad/ren3/';
const T=await scene(-840,1415,50,['linnegatan-42','linnegatan-48']);
render(T,[-857,10.4,1466],[-842,18,1444],62,D+'u1.png',1000,1000);
render(T,[-859,10.4,1455],[-841,15,1445],75,D+'u2.png',1000,1000);
render(T,[-861,10.4,1428],[-841,17,1444],70,D+'u3.png',1000,1000);
render(T,[-880,50,1455],[-836,24,1442],45,D+'u4.png',1000,1000);
render(T,[-800,45,1460],[-832,22,1440],50,D+'u5.png',1000,1000);
render(T,[-863,10.2,1441],[-847,20,1408],62,D+'u6.png',1000,1000);
for(const n of ['42','48'])console.log(n,T.filter(t=>t.m.includes(n)).length);
