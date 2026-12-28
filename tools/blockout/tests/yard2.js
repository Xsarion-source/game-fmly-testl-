// хозяйство (шаг 4): загон коров растёт с «Большим пастбищем», коровы внутри, сквозь забор не ходят, до коровника доходят; холодильник покупается в окне склада; дым — только пока цех работает
require('./_srv.js')(['коровы', 'холодильник', 'дым', 'крылья'], async (n, { p, ev, ok, open }) => {
  await open(n === 'коровы' ? 'lv12' : 'lv18'); const run = s => ev(`(()=>{for(let i=0;i<${s * 20};i++)step(.05)})()`), shot = f => p.screenshot({ path: 'tests/out/s4/' + f + '.png' });
  if (n === 'коровы') {
    await ev('{closeNight();for(const h of helpers)h.path=[];S.helpers.forEach?.(h=>h.stations=[]);S.up.pasture=0;S.up.barn=3;S.barn.fedDay=S.day;S.barn.fedCows=3;freshWorld();syncCows()}');
    const inside = 'cowsState.every(c=>c.x>=PASTURE.x0-.1&&c.x<=PASTURE.x1+.1&&c.y>=PASTURE.y0-.1&&c.y<=PASTURE.y1+.1)'; let w = 0;
    for (const l of [0, 1, 2, 3]) {
      if (l) { await ev(`{S.night=true;S.coins=1e6;S.xp=1e7;buyUpgrade('pasture');S.up.barn=${3 + 2 * l};syncCows();closeNight();S.night=false}`); ok('пастбище не купилось ' + l, await ev('S.up.pasture') === l); }
      const a = await ev(`(r=>(r[2]-r[0])*(r[3]-r[1]))(R(itemOf('Пастбище')))`); ok('загон не вырос ' + l, a > w); w = a;
      await run(6); ok('коровы за забором, ур. ' + l, await ev(inside)); ok('коров не ' + (3 + 2 * l), await ev('cowsState.length') === 3 + 2 * l);
      ok('вода не в загоне ' + l, await ev(`(()=>{const a=mid(R(itemOf('Корыто'))),r=R(itemOf('Пастбище'));return a[0]>r[0]&&a[0]<r[2]&&a[1]>r[1]-1&&a[1]<r[3]})()`));
      ok('путь сквозь загон ' + l, await ev(`(()=>{const r=R(itemOf('Пастбище')),q=findPath(r[0]-3,r[3]-2,r[2]+3,r[3]-2);return !!q&&!q.some(([a,b])=>a+.5>r[0]&&a+.5<r[2]&&b+.5>r[1]&&b+.5<r[3])})()`));
      await ev(`{S.barn.milk=4;P.x=itemOf('Пастбище').fin[0]-3;P.y=7;path=[];tasks.length=0;window.M0=S.life.milk||0;window.I0=S.inv.milk||0;tapItem(itemOf('Коровник'))}`); await run(14);
      ok('молоко не забрано ' + l, await ev('S.barn.milk<4')); await ev('{S.night=true}'); await run(8); ok('ночью за забором ' + l, await ev(inside)); await ev('{S.night=false}'); }
    return 'ур. 0–3 проверены'; }
  if (n === 'холодильник') {
    await ev(`{closeNight();S.night=true;S.coins=1e5;S.up.kitchen=1;S.up.fridge=0;S.up.store=0;freshWorld()}`); ok('без склада закрыт', await ev('upLocked("fridge")')); await ev('S.up.store=1'); ok('со складом и кухней открыт', !(await ev('upLocked("fridge")')));
    await ev('openStore()'); const btn = await p.$(`#sheet button[onclick*="buyUpgrade('fridge')"]`); ok('нет кнопки в складе', !!btn); if (btn) { await btn.scrollIntoViewIfNeeded(); await p.waitForTimeout(200); await shot('fridge'); const q = await (await p.$(`#sheet button[onclick*="buyUpgrade('fridge')"]`)).boundingBox(); await p.mouse.click(q.x + q.width / 2, q.y + q.height / 2); await p.waitForTimeout(300); } ok('не куплен', await ev('S.up.fridge===1&&fridgeCap()===150'));
    ok('в окне кухни остался', !(await ev(`(openKitchen(),$('sheet').innerHTML.includes("buyUpgrade('fridge')"))`))); ok('значок не у склада', await ev(`(()=>{S.night=true;const b=badges().find(b=>b.keys.includes('fridge')),q=topPt('Склад');return !b||Math.abs(b.x-q.x)<80})()`));
    await ev(`{S.up.store=0;S.up.fridge=2}`); ok('купленный раньше холодильник закрылся', await ev('upLocked("fridge")===(farmLevel()<20)&&fridgeCap()===300')); return 'ок'; }
  if (n === 'крылья') {   // мелет — крутятся поверх карты, кончилось — плавно встают и рисуются на карте; тап по мельнице работает
    await ev(`{closeNight();S.night=false;S.up.clear=2;S.up.mill=1;freshWorld();for(const h of helpers)h.path=[];S.helpers.forEach?.(h=>h.stations=[]);step=()=>{};updateCam=()=>{};camFree=true;zoom=.7;const q=SAILS.axis();cam.x=q.x+60;cam.y=q.y+90;const m=S.prod.mill;m.q=0;for(const k of 'sou')if(m[k])m[k].q=0;lastDraw=-1e9;drawSig=NaN}`);
    const st = () => ev('SAILS.state()'), till = async f => { let q; for (let i = 0; i < 60 && !f(q = await st()); i++) await p.waitForTimeout(250); return q; }, a = await till(q => !q.live && !q.v); ok('крутятся без работы', !a.live && !a.v); await shot('mill0'); await ev('{S.prod.mill.q=3}'); const b = await till(q => q.v > .3 && q.th < -.2 && q.flour); ok('не крутятся ' + JSON.stringify(b), b.live && b.v > .3 && b.th < -.2); ok('мука не сыплется', b.flour); await shot('mill1');
    await ev('{const q=SAILS.axis();cam.x=q.x+160;zoom=.45}'); await p.waitForTimeout(500); await shot('mill2'); await ev('{S.prod.mill.q=0}'); const c = await till(q => !q.live && !q.v && !q.flour); ok('не остановились', !c.live && !c.v && !c.flour); await shot('mill3'); await ev('{S.prod.mill.q=3}'); await p.waitForTimeout(900); await ev('{S.night=true}'); ok('ночью крутятся', !(await till(q => !q.live)).live); return 'ок'; }
  const smoke = () => ev(`[...document.querySelectorAll('canvas')].filter(c=>c.width===180&&c.style.display!=='none').length`), look = () => ev(`{const q=SMOKE.hole('Кухня');step=()=>{};updateCam=()=>{};camFree=true;zoom=.78;cam.x=q.x;cam.y=q.y+80;lastDraw=-1e9;drawSig=NaN}`);
  await ev(`{closeNight();S.night=false;S.up.kitchen=1;freshWorld();S.kitchen.q=[];S.kitchen.sl=[null,null]}`); await look(); await p.waitForTimeout(600); ok('дым без работы ' + await smoke(), await smoke() === 0);
  await ev(`{kitBusy();S.kitchen.sl=[{r:'omelet',t:0},null]}`); await p.waitForTimeout(900); ok('дыма нет ' + await smoke(), await smoke() >= 1); await shot('smoke'); await ev('S.night=true'); await p.waitForTimeout(900); ok('дым ночью', await smoke() === 0); return 'ок';
});
