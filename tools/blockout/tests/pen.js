// загон кур: тап по курятнику — фермер доходит и собирает яйца, ночью кормит; покупка вольера расширяет загон, куры внутри; кто оказался в загоне — выходит; сквозь забор не ходят
require('./_srv.js')(['lv7', 'lv12'], async (n, { ev, ok, open }) => {
  await open(n); const run = s => ev(`(()=>{for(let i=0;i<${s * 20};i++)step(.05)})()`), inside = `[...hensState,...chicksState].every(h=>h.x>=YARD.x0-.1&&h.x<=YARD.x1+.1&&h.y>=YARD.y0-.1&&h.y<=YARD.y1+.1)`;
  await ev('{closeNight();for(const h of helpers)h.path=[];S.helpers.forEach?.(h=>h.stations=[]);S.up.yard=0;S.coop.eggs=3;freshWorld();syncHens()}'); await run(2);
  const across = () => ev(`(()=>{const r=R(itemOf('Загон кур')),p=findPath(r[0]-3,r[1]+1,Math.floor(COOP_SPOT.x),Math.floor(COOP_SPOT.y));return !p||p.some(([a,b])=>a+.5>r[0]&&a+.5<r[2]&&b+.5>r[1]&&b+.5<r[3])})()`);
  for (const l of [0, 1, 2]) {
    if (l) { await ev(`{S.night=true;S.coins=1e6;S.xp=1e6;buyUpgrade('yard');closeNight();S.night=false}`); ok('вольер не купился ' + l, await ev('S.up.yard') === l); }
    await run(3); ok('куры за забором, ур. ' + l, await ev(inside)); ok('путь сквозь загон, ур. ' + l, !await across()); ok('к гнёздам не дойти, ур. ' + l, await ev('!!findPath(Math.floor(HOME.x),Math.floor(HOME.y),Math.floor(COOP_SPOT.x),Math.floor(COOP_SPOT.y))'));
    await ev(`{S.coop.eggs=3;const r=R(itemOf('Загон кур'));P.x=r[0]+2;P.y=r[1]+1.5;path=[];tasks.length=0;const i=S.inv.egg||0;window.E0=S.life.eggs||0;tapItem(itemOf('Курятник'))}`); await run(14);
    ok('яйца не собраны из загона, ур. ' + l, await ev('S.life.eggs>E0')); }
  return 'ур. 0–2 проверены'; });
