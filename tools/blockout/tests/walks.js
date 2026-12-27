// фермер ходит настоящими кликами: в ворота и обратно, мимо щитов, скамеек и котла, к фасаду каждой постройки. Места берутся с карты (L.items, L.gateArt) — после новой расстановки править нечего.
// node walks.js [0|1] — половина списка (для параллельного запуска). «дошёл» — стоит не дальше 1,3 мелкой клетки от цели; «в занятых» — сколько раз оказался внутри занятой клетки
const {chromium}=require('playwright'),fs=require('fs'),part=process.argv[2],D=process.cwd()+'/dist/',H=D+'_walks'+(part||'')+'.html';
fs.writeFileSync(H,fs.readFileSync(D+'blockout.html','utf8').replace('const sowable =','window.T={L,ok:(x,y)=>walkable(x,y)};const sowable ='));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:640}}),E=[];p.on('pageerror',e=>E.push(String(e).slice(0,200)));
await p.goto('file://'+H+'#play&max');await p.waitForTimeout(3500);await p.evaluate(()=>{document.querySelectorAll('.wn,.modal').forEach(e=>e.remove());document.getElementById('overlay')?.classList.remove('show')});
let C=await p.evaluate(()=>{const o=[],L=T.L,G=L.gateArt,add=(n,a,t,must)=>o.push([n,a,t,must]);
 for(const n of ['арка фермы','арка ярмарки']){const A=G[n],g=A.stages[A.stages.length-1],[x,y]=A.at;add(n+': внутрь',[x+.5,y+4.5],[x+.5,y-4.5],1);add(n+': наружу',[x+.5,y-4.5],[x+.5,y+4.5],1);add(n+': столб',[x+g.half*2,y+3.5],[x+g.half*2,y+.2],0)}
 for(const n of ['Рекламный щит','Доска почёта']){const A=G[n],g=A.stages[A.stages.length-1],[x,y]=A.at;g.turn?add(n+': сквозь',[x+3.5,y],[x-3.5,y],1):add(n+': сквозь',[x,y+3.2],[x,y-3.2],1);g.turn?add(n+': клик в неё',[x+3.5,y],[x+.2,y],0):add(n+': клик в него',[x,y+3.2],[x,y+.2],0)}
 for(const n of ['Скамейка 1','Скамейка 2','Котёл']){const [x,y]=G[n].at;add(n+': клик',[x+.5,y+2.6],[x,y],0)}
 for(const i of L.items)if(i.t==='b'&&(L.sprites[i.n]||L.stall&&L.stall.n===i.n)){const [x0,y0,x1,y1]=i.fin,x=Math.floor((x0+x1)/2)+.5,y=[.5,1.5,2.5].map(d=>Math.ceil(y1)+d).find(v=>T.ok(Math.floor(x),Math.floor(v)))??Math.ceil(y1)+.5;let a=null;for(let r=5;r<12&&!a;r++)for(const [dx,dy] of [[0,r],[r,2],[-r,2]])if(!a&&T.ok(Math.floor(x+dx),Math.floor(y+dy)))a=[x+dx,y+dy];add(i.n+': к фасаду',a||[x,y+5],[x,y],T.ok(Math.floor(x),Math.floor(y))?1:2)}
 return o});if(part)C=C.filter((c,i)=>i%2==part);let bad=0;
for(const [n,a,t,must] of C){await p.evaluate(([a,t])=>{P.x=a[0];P.y=a[1];path.length=0;setZoom(.75);const q=iso((a[0]+t[0])/2,(a[1]+t[1])/2);cam.x=q.x;cam.y=q.y;camFree=true},[a,t]);await p.waitForTimeout(250);
 const c=await p.evaluate(t=>{const q=iso(t[0],t[1]);return[cw/2+(q.x-cam.x)*zoom,ch/2+(q.y-cam.y)*zoom]},t),hit=await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.id},c);await p.evaluate(()=>{window.BAD=0;clearInterval(window.TI);window.TI=setInterval(()=>{if(!T.ok(Math.round(P.x-.5),Math.round(P.y-.5))&&!T.ok(Math.floor(P.x),Math.floor(P.y)))BAD++},30)});
 await p.mouse.click(c[0],c[1]);await p.waitForTimeout(120);for(let i=0;i<60&&await p.evaluate(()=>path.length>0);i++)await p.waitForTimeout(80);
 const [x,y,B]=await p.evaluate(()=>[P.x,P.y,BAD]),d=Math.hypot(x-t[0],y-t[1]),ok=hit==='cv'&&!B&&(must!==1||d<1.3)&&(must!==0||await p.evaluate(()=>T.ok(Math.floor(P.x),Math.floor(P.y))));if(!ok)bad++;
 console.log(ok?'✓':'✗',n,must===2?'(перед фасадом занято)':'','из',a.map(v=>+v.toFixed(1)).join('/'),'к',t.map(v=>+v.toFixed(1)).join('/'),'→',x.toFixed(1)+'/'+y.toFixed(1),d<1.3?'дошёл':'до цели '+d.toFixed(1),B?'в занятых '+B:'',hit==='cv'?'':'клик попал в '+hit)}
console.log('не прошло:',bad,JSON.stringify(E));await b.close();fs.unlinkSync(H)})();
