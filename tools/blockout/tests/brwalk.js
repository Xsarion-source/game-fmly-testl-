const { chromium } = require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:760}}),er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file:///home/user/game-fmly-testl-/dist/blockout.html#play&max');await p.waitForTimeout(3500);await p.evaluate(()=>{document.querySelectorAll('.wn,.modal').forEach(e=>e.remove());document.getElementById('overlay')?.classList.remove('show')});
for (const [n,y,z] of [['a',-3.5,1.5],['b',17,1.3]]) {
 await p.evaluate(([y,z])=>{P.x=27.5*2;P.y=y*2;path.length=0;setZoom(z);const q=iso(31.5*2,y*2);cam.x=q.x;cam.y=q.y;camFree=true;},[y,z]);await p.waitForTimeout(400);
 const t=await p.evaluate(y=>{const q=iso(35.5*2,y*2);return[cw/2+(q.x-cam.x)*zoom,ch/2+(q.y-cam.y)*zoom]},y);console.log(t,await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return [e.tagName,e.id,e.className]},t));await p.mouse.click(...t);await p.waitForTimeout(200);console.log(await p.evaluate(()=>[path.length,document.querySelector('.toast')?.textContent]));
 let shot=0;for(let i=0;i<60;i++){await p.waitForTimeout(150);const x=await p.evaluate(()=>P.x/2);if(!shot&&x>30.9){shot=1;await p.screenshot({path:`tests/out/br_${n}.png`});}if(x>34.8)break;}
 console.log(n,await p.evaluate(()=>[P.x/2,P.y/2]),'кадр',shot);}
console.log(er);await b.close();})();
