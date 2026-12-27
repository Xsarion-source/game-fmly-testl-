const {chromium}=require('playwright');const fs=require('fs');
const src='/home/user/game-fmly-testl-/dist/blockout.html',h='/home/user/game-fmly-testl-/dist/_ft.html';fs.writeFileSync(h,fs.readFileSync(src,'utf8').replace('const sowable =','window.T={FC,JOBS,stageOf,iso,P:()=>P,cam,z:()=>zoom,cw:()=>cw,ch:()=>ch};const sowable ='));
(async()=>{const b=await chromium.launch();await Promise.all([['L',724,312],['P',390,700]].map(async([n,w,hh])=>{const p=await b.newPage({viewport:{width:w,height:hh},deviceScaleFactor:2});const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));
await p.goto('file://'+h+'#play');await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelectorAll('.wn,.modal').forEach(e=>e.remove());const o=document.getElementById('overlay');o&&o.classList.remove('show');const c=T.FC.find(c=>c.it.n==='Грядка 2'&&T.stageOf(c)===3);window.A=c;setZoom(.6);});
const look=(v)=>p.evaluate((v)=>{const c=window.A,q=T.iso(c.x+1,c.y+1);camFree=true;T.cam.x=q.x;T.cam.y=q.y;const r=cv.getBoundingClientRect();return [r.left+T.cw()/2,r.top+T.ch()/2]},v);
const st=()=>p.evaluate(()=>[A.crop,T.stageOf(A),T.JOBS.length,T.FC.filter(c=>!c.crop&&c.it.g!=='fl').length,T.FC.filter(c=>T.stageOf(c)===3).length]);
const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(f(await st()))return true;await p.waitForTimeout(150)}return false};
console.log(n,'старт',await st());
let c=await look();await p.mouse.click(...c);console.log(n,'сбор тапом',await until(s=>s[0]===null,15000),await st());await p.screenshot({path:`/home/user/game-fmly-testl-/tests/out/ft_${n}1.png`});
c=await look();await p.waitForTimeout(400);await p.mouse.click(...c);await p.waitForTimeout(300);await p.screenshot({path:`/home/user/game-fmly-testl-/tests/out/ft_${n}2.png`});
await p.click('#seedpick button:nth-child(1)');console.log(n,'посадка',await until(s=>s[0]!==null,8000),await st());
c=await look();await p.waitForTimeout(200);await p.mouse.click(...c);await p.waitForTimeout(250);await p.screenshot({path:`/home/user/game-fmly-testl-/tests/out/ft_${n}3.png`});
console.log(n,'созрело',await until(s=>s[1]===3,16000));
const r0=await st();await p.click('#harvestAll');await p.waitForTimeout(6000);const r1=await st();console.log(n,'Собрать',r0,'→',r1);
await p.click('#plantAll');await p.waitForTimeout(200);await p.click('#seedpick button:nth-child(2)');await p.waitForTimeout(4000);console.log(n,'Засеять',await st());
const k=await st();await p.reload();await p.waitForTimeout(2000);console.log(n,'после перезапуска пустых',(await p.evaluate(()=>T.FC.filter(c=>!c.crop&&c.it.g!=='fl').length)),'было',k[3]);console.log(n,er);await p.close()}));await b.close();fs.unlinkSync(h)})()
