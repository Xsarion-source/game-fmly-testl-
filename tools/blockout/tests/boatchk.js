// лодка-слой: держится ли на месте при сдвиге и зуме, прячется ли за экраном, что без живой воды и зимой, сколько стоит кадр
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),E=[];
const open=async(h,vp={width:844,height:390})=>{const p=await b.newPage({viewport:vp,deviceScaleFactor:2});p.on('pageerror',e=>E.push(h+String(e).slice(0,200)));await p.goto('file://'+process.cwd()+'/dist/blockout.html#play&max'+h);await p.waitForTimeout(3200);await p.evaluate(()=>{updateCam=()=>{};camFree=true;const e=document.querySelector('#start');if(e)e.style.display='none'});return p};
const at=(p,u,v,z)=>p.evaluate(([u,v,z])=>{zoom=z;cam.x=u;cam.y=v;clampCam()},[u,v,z]);
const [p,s,w]=await Promise.all([open('&season2'),open('&season2&still'),open('&season4')]);
const pos=()=>p.evaluate(()=>{const c=cv.nextElementSibling,r=c.getBoundingClientRect(),T=new DOMMatrix(getComputedStyle(c).transform),q=[(r.left+r.width/2-cw/2)/zoom+cam.x,(r.top+r.height/2-ch/2)/zoom+cam.y];return [c.style.display||'видна',...q.map(v=>+v.toFixed(1)),r.width.toFixed(0)]});
for(const [u,v,z] of [[-760,1950,1],[-900,1900,1],[-600,1980,.6],[-760,1950,2],[600,600,1],[-760,1950,1]]){await at(p,u,v,z);await p.waitForTimeout(350);console.log(u,v,z,JSON.stringify(await pos()))}
console.log('мс на кадр лодки',await p.evaluate(()=>{const t=performance.now();for(let i=0;i<200;i++)LIVE.over(cam.x-cw/2/zoom,cam.y-ch/2/zoom,cw/zoom,ch/zoom,i/15);return((performance.now()-t)/200).toFixed(3)}));
await p.evaluate(()=>{window.N=0;const d=draw;draw=(...a)=>{N++;return d(...a)}});await p.waitForTimeout(3000);console.log('рисований карты за 3 с покоя',await p.evaluate(()=>N));
await Promise.all([[s,'still'],[w,'winter']].map(async([q,n])=>{await at(q,-760,1950,1.2);await q.waitForTimeout(3500);await q.screenshot({path:`tests/out/bc_${n}.jpg`,type:'jpeg',quality:88});console.log(n,await q.evaluate(()=>{const c=cv.nextElementSibling;return [c.tagName,c.style.display]}))}));
console.log(E);await b.close()})();
