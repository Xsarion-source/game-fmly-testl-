// очередь у лавки: кто раньше подошёл, тот и первый — и на месте, и в продаже; фермер за прилавком торгует сам
require('./_srv.js')(['lv7'], async (n, { ev, ok, open, p }) => {
  await open(n);
  await ev(`{closeNight();while(isFair()||isRest())S.day++;S.night=false;S.started=true;S.t=5;S.toSpawn=0;for(const h of S.helpers)h.stations=[];S.shop.a=['wheat'];S.inv.wheat=50;window.SOLD=[];const s0=sell;sell=v=>{const w=v.state;s0(v);if(w==='waiting'&&v.state==='leaving')SOLD.push(v.nm)};
    window.put=(nm,x)=>{const h=new Set(visitors);spawnVisitor();const v=visitors.find(v=>!h.has(v));Object.assign(v,{nm,x,items:[{id:'wheat',n:1}],pat:900,max:900});retarget()};window.line=()=>visitors.filter(v=>v.state==='waiting').sort((a,b)=>a.slot-b.slot).map(v=>v.nm).join('');0}`);
  const wait = k => p.waitForFunction(k => EV(`line().length===${k}&&visitors.every(v=>!v.wps.length)`), k, { timeout: 30000 }).catch(() => ok('не встали в очередь', false));
  const at = () => ev(`visitors.filter(v=>v.state==='waiting').sort((a,b)=>a.slot-b.slot).every((v,i)=>v.slot===i&&Math.abs(v.x-QUEUE_SLOTS[i].x)<.2)`);
  await ev(`{visitors=[];P.x=-19;P.y=21;path=[];tasks=[];put('A',-38);put('B',12);0}`); await wait(2);   // A появился раньше, но идёт издалека
  const l = await ev('line()'); ok('первым стоит не тот, кто раньше подошёл: ' + l, l === 'BA'); ok('стоят не на своих местах', await at());
  await ev(`{put('C',14);0}`); await wait(3); ok('новый встал не в конец: ' + await ev('line()'), await ev('line()') === l + 'C');
  await ev('{P.x=COUNTER.x+.5;P.y=COUNTER.y+.5;path=[];tasks=[];0}');
  await p.waitForFunction(() => EV('SOLD.length===3'), null, { timeout: 8000 }).catch(() => {}); const s = await ev('SOLD.join("")'); ok('продано не по порядку: ' + s, s === 'BAC'); 
  await ev(`{visitors=[];P.x=-19;P.y=21;path=[];tasks=[];S.stats.missed=0;'ABCDEF'.split('').forEach((c,i)=>put(c,i%2?14+i:-22-i));0}`); await wait(5); await p.waitForTimeout(1500);   // шестому места нет
  const f = await ev('[line().length,S.stats.missed,new Set(visitors.filter(v=>v.state==="waiting").map(v=>v.slot)).size]'); ok('полная очередь: ' + f, f.join() === '5,1,5'); ok('в полной очереди не на местах', await at());
  return l + ' → ' + s + ', полная ' + f; });
