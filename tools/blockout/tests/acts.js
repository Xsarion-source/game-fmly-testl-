// действия фермера: собирает — взмах рукой (лист take), сеет — мешочек (sow), на пикнике садится через присед (все кадры sit, лицом к нам) и, прежде чем уйти, встаёт; урожай и посев при этом настоящие
require('./_srv.js')(['boy', 'girl'], async (w, T) => {
  const wait = async (s, ms = 9000) => { for (let i = 0; i < ms / 50; i++) { if (await T.ev(s)) return true; await T.p.waitForTimeout(50); } return false; };
  await T.open('lv12' + (w === 'girl' ? '&girl' : '')); await T.ev(`closeNight();S.night=false;S.t=40;S.day-=(S.day-1)%84-2;S.helpers.forEach(h=>h.stations=[])`); await T.p.waitForTimeout(3500);
  await T.ev(`{window.SEEN={};const d=manDraw;manDraw=(im,q,n,c,row)=>{const k=Object.keys(MAN.im).find(k=>MAN.im[k]===im);(SEEN[k]??=new Set()).add(n);if(k.endsWith('sit'))SEEN.d=MAN.d;return d(im,q,n,c,row)}}`);
  const n = await T.ev(`S.plots.length`), P0 = `{P.path=[];setTasks([]);P.x=PLOT_SLOTS[0].x+1.5;P.y=PLOT_SLOTS[0].y;camFree=true;cam.x=iso(P.x,P.y).x;cam.y=iso(P.x,P.y).y}`;
  await T.ev(`S.plots.forEach(p=>{p.crop='wheat';p.prog=1});${P0};setTasks(PLOT_SLOTS.slice(0,3).map((s,i)=>({x:s.x,y:s.y,fn:()=>plotAct(i,'harvest')})))`);
  T.ok('не собрал', await wait(`S.plots.slice(0,3).every(p=>!p.crop)`)); await T.p.waitForTimeout(400); T.ok('сбор без взмаха руки: ' + await T.ev(`JSON.stringify(Object.keys(SEEN).map(k=>[k,SEEN[k].size,MAN.im[k]?.complete]))`), await T.ev(`SEEN['${w}take']&&SEEN['${w}take'].size>=3`)); T.ok('мешочек при сборе', !await T.ev(`!!SEEN['${w}sow']`));
  await T.ev(`S.coins=9999;S.sel='wheat';S.plots.forEach((p,i)=>{p.crop=i<3?null:'wheat';p.prog=i<3?0:.1});${P0};sowAll()`);
  T.ok('не посеял', await wait(`S.plots.slice(0,3).every(p=>p.crop==='wheat')`)); await T.p.waitForTimeout(500); const s = await T.ev(`[...(SEEN['${w}sow']||[])]`); T.ok('посев: нет шага с мешочком', s.some(i => i < 12)); T.ok('посев: нет броска', s.filter(i => i >= 12).length >= 3);
  await T.ev(`S.picnic=S.day;P.path=[];setTasks([]);P.x=PICNIC.x+1;P.y=PICNIC.y+1;MAN.d=MAN.to=4;cam.x=iso(P.x,P.y).x;cam.y=iso(P.x,P.y).y;setTasks([{x:PICNIC.x,y:PICNIC.y}])`);
  T.ok('не сел', await wait(`MAN.sit===1`)); await T.p.waitForTimeout(200); T.ok('сел рывком: кадров ' + await T.ev(`SEEN['${w}sit']?.size`), await T.ev(`SEEN['${w}sit']?.size>=8&&SEEN['${w}sit'].has(13)`)); T.ok('сидит не лицом к нам', await T.ev(`SEEN.d===1||SEEN.d===7`));
  await T.ev(`window.AT0=[P.x,P.y].join();setTasks([{x:PICNIC.x+2,y:PICNIC.y+2}])`); T.ok('пошёл сидя', await wait(`MAN.sit===0||[P.x,P.y].join()!==AT0`) && await T.ev(`MAN.sit===0`)); T.ok('не ушёл', await wait(`Math.floor(P.x)===PICNIC.x+2`)); return 'сбор, посев, пикник: грядок ' + n;
});
