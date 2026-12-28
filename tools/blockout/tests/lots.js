// лесок на участках «Под мельницу» и «Под сыроварню»: node lots.js [снимки] — ⭐3 и ⭐12 с расчисткой 0/1/2; дорожки, проходы, растут ли деревья
const SH = process.argv[2] === 'снимки';
require('./_srv.js')(['c0', 'c1', 'c2'], async (n, { p, ev, ok, open, click }) => {
  await open('lv7'); const c = +n[1]; await ev(`{S.up.clear=${c};S.up.mill=0;S.up.dairy=0;S.up.bakery=0;freshWorld()}`);
  const info = await ev(`(()=>{const P=[];for(let y=-4;y<16;y++)for(let x=14;x<30;x++)if(PSET.has(x+','+y))P.push(x+','+y);const N=u=>L.wild.filter(t=>t[3]?.u===u);return{P,mill:N('Под мельницу').filter(t=>!treeGone(t)).length,chs:N('Под сыроварню').filter(t=>!treeGone(t)).length,mA:N('Под мельницу').length,cA:N('Под сыроварню').length,on:L.wild.filter(t=>t[3]?.u&&!treeGone(t)&&PSET.has(Math.floor(t[1])+','+Math.floor(t[2]))).map(String),bad:L.wild.filter(t=>t[3]?.u&&!treeGone(t)&&boxes.some(b=>b.t==='b'&&(r=>t[1]*2>r[0]&&t[1]*2<r[2]&&t[2]*2>r[1]&&t[2]*2<r[3])(R(b)))).map(String),stuck:PSET.size&&[...PSET].filter(k=>{const[x,y]=k.split(',').map(Number);return x>=14&&x<30&&y>=-4&&y<16&&!findPath(HOME.x,HOME.y,x*2,y*2)})}})()`);
  if (SH) console.log(n, JSON.stringify(info));
  ok('мельничный лесок ' + info.mill, info.mill === (c >= 1 ? 0 : info.mA)); ok('лесок сыроварни ' + info.chs, info.chs === (c >= 2 ? 0 : info.cA));
  ok('дерево на дорожке ' + info.on, !info.on.length); ok('дерево в доме ' + info.bad, !info.bad.length); ok('не дойти ' + info.stuck, !info.stuck.length);
  // из любой свободной клетки участка можно выйти (сохранение могло застать фермера там, где теперь лес)
  const pit = await ev(`(()=>{const o=[];for(const n in CLEARZ){const r=BG(ZN[n]);for(let y=Math.ceil(r[1]);y<r[3];y++)for(let x=Math.ceil(r[0]);x<r[2];x++)if(!findPath(x*2,y*2,HOME.x,HOME.y))o.push(x+','+y)}return o})()`); ok('не выйти из ' + pit, !pit.length);
  // старая ферма с пекарней без второй расчистки: к двери можно подойти
  ok('к пекарне не подойти', await ev(`{S.up.bakery=1;freshWorld();const r=!!findPath(HOME.x,HOME.y,BAKE_SPOT.x,BAKE_SPOT.y);S.up.bakery=0;freshWorld();r}`));
  // настоящий тап по леску: подсказка про расчистку, пока он растёт
  for (const [z, x, y, k] of [['мельница', 43, 1, 1], ['сыроварня', 37, 25, 2]]) { await ev(`{setTasks([]);$('toast').innerText=''}`); const q = await ev(`(c=>[c.x,c.y])(iso(${x},${y}))`); await p.addStyleTag({ content: 'body>*:not(canvas):not(:has(canvas)):not(#toast){visibility:hidden!important}' }); await click(...q); const t = await ev(`$('toast').innerText`); ok(z + ' тап: ' + t, /лесок|🔒/.test(t) === c < k); }
  if (SH) { await ev(`{closeNight();camFree=true;zoom=.5;const q=iso(43,12);cam.x=q.x;cam.y=q.y;updateCam=()=>{};clampCam=()=>{};lastDraw=-1e9;drawSig=NaN}`); await p.waitForTimeout(2500); await ev('{lastDraw=-1e9;drawSig=NaN}'); await p.waitForTimeout(500); await p.screenshot({ path: `tests/out/lots_${n}.png` }); }
  return '';
});
