const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:1000}});
for(const id of process.argv.slice(2)){let n=0;const seen=new Set();const on=async r=>{const u=r.url();if(/wp-content\/uploads.*\.(jpe?g|png)/i.test(u)&&!seen.has(u)){seen.add(u);try{const d=await r.body();if(d.length>15000)fs.writeFileSync(`${__dirname}/arts/a${id}_${n++}.jpg`,d)}catch{}}};p.on('response',on);
await p.goto('https://goteborgkonst.se/konstkartan/?aid='+id,{timeout:60000});await p.waitForTimeout(6000);
try{await p.getByText('Läs mer',{exact:false}).first().click({timeout:3000});await p.waitForTimeout(1500)}catch{}
const urls=await p.evaluate(()=>[...document.querySelectorAll('*')].flatMap(e=>[getComputedStyle(e).backgroundImage,e.src,e.dataset?.src]).filter(u=>typeof u=='string'&&/uploads/.test(u)));
console.log('##',id,(await p.innerText('body')).replace(/\s+/g,' ').slice(15,1500).split('1 — ')[0]);
for(const u of new Set(urls))console.log('  ',u);p.off('response',on);}
await b.close()})()
