const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:1100},deviceScaleFactor:1});let cur='';
p.on('response',async r=>{const u=decodeURIComponent(decodeURIComponent(r.url()));if(/blob\/\d+/.test(u)&&!/png/.test(u)&&/w=(1920|1200|1080|2048|3840)/.test(u)){try{const d=await r.body();if(d.length>20000){fs.writeFileSync(`${__dirname}/ref60/${cur}_${u.match(/blob\/(\d+)/)[1]}.img`,d)}}catch{}}});
for(const i of process.argv.slice(2)){cur=i;try{await p.goto('https://samlingar.goteborgsstadsmuseum.se/object/'+i,{timeout:40000});await p.waitForTimeout(5000);
console.log('##',i,(await p.innerText('main')).slice(0,900).replace(/\n+/g,' | '));
console.log([...new Set(await p.$$eval('a[href*="/object/"]',a=>a.map(x=>x.getAttribute('href')+' '+x.innerText.slice(0,80).replace(/\n/g,' '))))].filter(x=>/ \S/.test(x)).join('\n'))}catch(e){console.log(i,String(e).slice(0,200))}}
await b.close()})()
