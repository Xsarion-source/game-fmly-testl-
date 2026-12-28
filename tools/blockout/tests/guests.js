// покупатели картинкой: приходят разные, без старых человечков; идут лицом по ходу, ждут лицом к прилавку; садятся на лавочку через все кадры и встают; зимой — вязаные шапки, летом их нет. Снимок — tests/out/bl/guests.png, gsit.png
require('./_srv.js')(['g'], async (w, T) => {
  const wait = async (s, ms = 20000) => { for (let i = 0; i < ms / 50; i++) { if (await T.ev(s)) return true; await T.p.waitForTimeout(50); } return false; };
  await T.open('lv12'); await T.ev(`closeNight();S.night=false;S.t=40;S.up.bench=5;S.helpers.forEach(h=>h.stations=[]);window.OLD=0;{const p=person;person=(o,...a)=>{if(visitors.includes(o))OLD++;return p(o,...a)}};visitors=[];zoom=.6;camFree=true;{const c=iso(QUEUE_SLOTS[1].x,QUEUE_SLOTS[1].y);cam.x=c.x;cam.y=c.y-40}`);
  await T.ev(`S.shop.a.filter(Boolean).forEach(g=>S.inv[g]=50);for(let i=0;i<5;i++)spawnVisitor();visitors.forEach((v,i)=>{v.pat=v.max=900;v.x=QUEUE_SLOTS[0].x-9+i*1.5})`);
  T.ok('гостей нет', await T.ev(`visitors.length===5`)); await T.p.waitForTimeout(900); T.ok('одинаковые', await T.ev(`new Set(visitors.map(v=>v.g)).size===5`));
  T.ok('идут не туда лицом', await T.ev(`visitors.filter(v=>v.moving).every(v=>{const m=GST.st.get(v);return m&&m.d===m.to})`));
  T.ok('не дошли', await wait(`visitors.every(v=>v.state==='waiting')`)); await T.p.waitForTimeout(700); T.ok('не лицом к прилавку: ' + await T.ev(`visitors.map(v=>GST.st.get(v).d).join()`), await T.ev(`visitors.every(v=>GST.st.get(v).d>1&&GST.st.get(v).d<7)`)); await T.p.screenshot({ path: 'tests/out/bl/guests.png' });
  // на лавочку
  await T.ev(`window.FR=new Set();{const g=gstPose;gstPose=v=>{const p=g(v);if(p[1]===5)FR.add(p[0]);return p}};{const r=Math.random;Math.random=()=>0;leave(visitors[0],'happy');Math.random=r}visitors[0].sit=5;0`); T.ok('не пошёл к лавочке', await T.ev(`visitors[0].bench!=null`));
  await T.ev(`{const b=BENCHES[visitors[0].bench],c=iso(b.x,b.y);cam.x=c.x;cam.y=c.y}`); T.ok('не сел', await wait(`visitors[0].sitting&&gstSit(visitors[0])===1`)); await T.p.waitForTimeout(200); await T.p.screenshot({ path: 'tests/out/bl/gsit.png' });
  T.ok('не встал', await wait(`!visitors[0].sitting`)); T.ok('кадров посадки ' + await T.ev(`FR.size`), await T.ev(`FR.size>=9`)); await T.p.waitForTimeout(600); T.ok('не ушёл', await T.ev(`visitors[0]?.moving`));
  T.ok('старые человечки: ' + await T.ev(`OLD`), await T.ev(`OLD===0`));
  T.ok("зимой не по погоде", await T.ev(`{visitors=[];const d=S.day,see=n=>{S.day=n;const o=new Set();for(let i=0;i<200;i++)o.add(L.gst[gstKey({})].when);return [...o].sort().join()};const r=[];for(let i=1;i<=84;i+=7)r.push([(S.day=i,season().id),see(i)]);S.day=d;r.every(([s,o])=>s==='winter'?o===',w':o===',s')}`));
  return 'пришли, постояли, посидели';
});
