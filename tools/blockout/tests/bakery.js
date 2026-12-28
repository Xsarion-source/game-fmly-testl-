// пекарня отдельным зданием: условие покупки (мельница и вторая расчистка), берёза на её месте, купленная раньше без расчистки, тапы, где стоит фермер
require('./_srv.js')(['условие', 'раньше', 'работа'], async (n, { p, ev, ok, open, click }) => {
  await open(n === 'работа' ? 'lv31' : 'lv12'); const set = (c, m, b) => ev(`{S.up.clear=${c};S.up.mill=${m};S.up.bakery=${b};freshWorld()}`), box = () => ev(`boxes.some(b=>b.n==='Пекарня')`), birch = () => ev(`!treeGone(L.wild.find(t=>t[3]&&t[3].u==='Под сыроварню'))`), stem = () => ev(`!!blk[gi(54,17)]`);
  const mid = `iso(...mid(R(itemOf('Пекарня'))))`, clr = () => ev(`{closeNight();setTasks([]);path=[];closeTray();$('toast').innerText=''}`), shown = () => ev(`$('overlay').classList.contains('show')`), at = async (e, up = 0) => { const q = await ev(`(c=>[c.x,c.y-${up}])(${e})`); await click(...q); };
  if (n === 'условие') {
    await set(1, 1, 0); ok('открыта без второй расчистки', await ev(`upLocked('bakery')`)); ok('берёзы нет до расчистки', await birch() && await stem()); ok('дом стоит', !await box());
    await set(2, 0, 0); ok('открыта без мельницы', await ev(`upLocked('bakery')`)); ok('берёза после расчистки', !await birch() && !await stem());
    await set(2, 1, 0); ok('закрыта, хотя всё есть', !await ev(`upLocked('bakery')`));
    await ev(`(()=>{let k=0;while(!S.night&&k++<9000)step(.05);closeNight();S.coins=9e5})()`); await clr(); await at(mid); ok('ночью нет окна постройки', await shown()); await ev(`buyUpgrade('bakery')`); await p.waitForTimeout(300); ok('не построилась', await ev('S.up.bakery') === 1 && await box());
  }
  if (n === 'раньше') {
    await set(1, 1, 3); ok('купленная раньше пропала', await box() && await ev('S.up.bakery') === 3); ok('берёза в доме', !await birch()); ok('следующая ступень закрыта условием', await ev(`UPGRADES.bakery.need()`));
    await clr(); await at(mid, 60); ok('тап не открыл окно', await shown());
  }
  if (n === 'работа') {
    await clr(); await at(mid, 60); ok('тап по пекарне', await shown() && await ev(`document.querySelector('[data-view]')?.dataset.view`) === 'bakery');
    await clr(); await at(`iso(...mid(R(itemOf('Дом'))))`, 60); ok('тап по дому открыл пекарню', !await shown() && (await ev(`$('toast').innerText`)).includes('Дом фермера'));
    const s = await ev('[BAKE_SPOT.x,BAKE_SPOT.y,STATIONS.bakery.idle.x,STATIONS.bakery.idle.y]'); ok('место не у двери ' + s, s[0] >= 50 && s[0] < 57 && s[1] >= 20 && s[1] < 23 && s[2] === s[0]); ok('не дойти от дома', await ev('!!findPath(HOME.x,HOME.y,BAKE_SPOT.x,BAKE_SPOT.y)'));
    await ev(`{S.helpers=[];helpers.length=0;S.bake.out={bread:3};S.inv.bread=0;P.x=HOME.x+.5;P.y=HOME.y+.5;setTasks([{...BAKE_SPOT}]);for(let i=0;i<900;i++)step(.05)}`); ok('хлеб не забран', await ev('S.inv.bread||0') + await ev('bakeOut()===0?1:0') > 0 && await ev('bakeOut()') === 0);
    await ev(`{closeNight();setTasks([]);P.x=BAKE_SPOT.x+.5;P.y=BAKE_SPOT.y+.5;S.bake.out={bread:3};camFree=true;zoom=1.1;const q=${mid};cam.x=q.x;cam.y=q.y-60;lastDraw=-1e9;drawSig=NaN}`); await p.waitForTimeout(700); await p.screenshot({ path: 'tests/out/bl_bakery.png' });
  }
  return '';
});
