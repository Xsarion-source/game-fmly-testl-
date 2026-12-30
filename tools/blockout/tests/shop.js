// одна лавка: места 3 → 8 покупаются ночью и видны в окне; у купивших вторую лавку её товар переезжает на свободные места один раз, деньги и склад целы
require('./_srv.js')(['lv31', 'lv12'], async (n, { ev, ok, open, again, p }) => {
  await open(n);
  if (n === 'lv31') { const a = await ev('[S.up.stall2,S.shop.b.length,S.mig.one,S.shop.a.filter(Boolean).length,new Set(S.shop.a.filter(Boolean)).size]'); ok('вторая лавка осталась ' + a, !a[0] && !a[1] && a[2] === 2 && a[3] === a[4]); }
  await ev('{closeNight();S.goals.list.forEach(g=>g.done=true);S.goals.prize=true;S.night=true;S.coins=20000;S.up.slots=3;S.shop.a=S.shop.a.slice(0,6);S.up.sign=5}'); const lv = await ev('[farmLevel(),upLocked("slots")]'); ok('место 7: ⭐' + lv, lv[1] === lv[0] < 12);
  ok('нарядная лавка не заканчивается на 5', !(await ev('upAvail("sign")')));
  await ev('buyUpgrade("slots")'); ok('место 7 не куплено', await ev('S.up.slots===4&&S.coins===17000'));
  const l8 = await ev('[farmLevel(),upLocked("slots")]'); ok('место 8 по уровню', l8[1] === l8[0] < 14); await ev('{S.up.slots=5;S.night=false;freshWorld();openStall()}'); await p.waitForTimeout(300);
  ok('в окне не 8 мест', await ev(`document.querySelectorAll('#sheet .cgrid')[0].querySelectorAll('.crate').length===8&&!document.querySelector('#sheet .crate.lockd')`));
  await ev(`{for(const g of Object.keys(CROP))if(!S.shop.a.slice(0,8).includes(g)&&!GOODS[g]?.sp){while(S.shop.a.length<8)S.shop.a.push(null);if(S.shop.a.slice(0,8).includes(null))tapShopGood(g)}}`); ok('8 товаров не встали', await ev('shopGoods().length>=8')); await p.screenshot({ path: `tests/out/shop_${n}.png` });
  const a = JSON.stringify(await ev('{closeNight();save();S.shop.a}')); await again('keep'); ok('после перезапуска прилавок другой', JSON.stringify(await ev('S.shop.a')) === a); return 'мест ' + await ev('shopN()'); });
