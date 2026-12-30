// 📱 Телефон на боку: раскладка кнопок, окна панелью, свайп вбок, поворот туда-обратно (настоящие нажатия)
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
const run = async (b, w, h, lv, errs) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(), tag = w + 'x' + h; p.on('pageerror', e => errs.push(tag + ' ' + e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + `/fixtures/stages/lv${lv}.json`, 'utf8')); s.tut = { done: 1 }; s.started = true; for (const g of s.goals?.list || []) if (/^big/.test(g.kind)) g.done = true;   // иначе главная цель засчитается по ходу и поверх окна всплывёт «Новый уровень»
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1200);
  const box = id => p.evaluate(id => { const r = document.querySelector(id).getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom }; }, id);
  const inside = async (what) => { const bad = await p.evaluate(() => [...document.querySelectorAll('.arow .act, #fairBtn, #goalBtn, #truckBtn, #menuBtn, #coins, #shelf, #sunbox, #dayBtn, #restBtn, #seedTray, #prodPop, #tg .tg-bub, #tg .tg-skip')].filter(e => e.offsetParent).filter(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(e => e.id)); if (bad.length) errs.push(`${tag} ${what}: за экраном ${bad}`); };
  const tap = async id => { const q = await box(id); await p.touchscreen.tap((q.x + q.r) / 2, (q.y + q.b) / 2); await p.waitForTimeout(400); };
  const open = () => p.evaluate(() => $('overlay').classList.contains('show'));
  await p.evaluate(() => closeNight());
  if (!(await p.evaluate(() => LAND && !tablet))) errs.push(tag + ' нет раскладки на боку');
  await inside('день'); await p.screenshot({ path: OUT + `land-${tag}-main.png` });
  await tap('#plantAll'); if (!(await p.evaluate(() => trayOpen))) errs.push(tag + ' семена не открылись'); await inside('семена'); await p.screenshot({ path: OUT + `land-${tag}-seeds.png` });
  await tap('#bakeBtn'); if (await p.evaluate(() => trayOpen)) errs.push(tag + ' семена не закрылись'); if (!(await p.evaluate(() => prodPopOn))) errs.push(tag + ' цеха не открылись'); await inside('цеха'); await p.screenshot({ path: OUT + `land-${tag}-prod.png` }); await tap('#bakeBtn');
  await tap('#stallBtn'); await p.waitForTimeout(400); if (!(await open())) errs.push(tag + ' лавка не открылась'); await p.screenshot({ path: OUT + `land-${tag}-stall.png` });
  const rail = await p.evaluate(() => { const r = document.querySelector('.rail').getBoundingClientRect(), s = $('sheet').getBoundingClientRect(), t = document.querySelector('.hudrow').getBoundingClientRect(); return [s.right - r.right, s.top - t.bottom, s.width / innerWidth]; }); if (Math.abs(rail[0]) > 4 || rail[1] < 0 || rail[2] < .9) errs.push(tag + ' окно не на весь экран или рейка не справа: ' + rail);
  await tap('.sh-x'); if (await open()) errs.push(tag + ' крестик не закрыл окно');
  await tap('#stallBtn'); await p.touchscreen.tap(w * .4, 25); await p.waitForTimeout(300); if (await open()) errs.push(tag + ' тап по верхней доске не закрыл окно');
  // свайп вправо закрывает, вертикальный — нет
  const cdp = await c.newCDPSession(p), swipe = async (x, y, dx, dy) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * i / 8, y: y + dy * i / 8 }] }); await p.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500); };
  await tap('#menuBtn'); await swipe(w * .7, h * .75, 0, -140); if (!(await open())) errs.push(tag + ' окно закрылось от прокрутки'); if (!(await p.evaluate(() => $('sheet').scrollTop > 0))) errs.push(tag + ' окно не листается');
  await swipe(w * .6, h * .5, w * .2, 5); if (!(await open())) errs.push(tag + ' окно закрылось от свайпа вбок'); await p.evaluate(() => { $('sheet').scrollTop = 0; }); await swipe(w * .3, h * .4, 3, 150); if (await open()) errs.push(tag + ' свайп вниз не закрыл окно');
  // поворот: полка возвращается на место, окно остаётся
  await tap('#stallBtn'); await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(700);
  const v = await p.evaluate(() => ({ LAND, cls: document.body.classList.contains('land'), sh: $('shelf').parentElement.id, open: $('overlay').classList.contains('show'), w: $('sheet').offsetWidth }));
  if (v.LAND || v.cls || v.sh !== 'hud' || !v.open || v.w !== h || (await p.evaluate(() => !!document.querySelector('.rail, .pane, .sh-x') || !$('sheet').querySelector('.cgrid') || !document.querySelector('#sheetTitle.show'))) ) errs.push(tag + ' поворот: ' + JSON.stringify(v));
  await p.evaluate(() => closeNight()); await inside('вертикально'); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(500);
  if (!(await p.evaluate(() => LAND && $('shelf').parentElement.className === 'hudrow'))) errs.push(tag + ' обратный поворот');
  // вечер, воскресенье, обучение
  await p.evaluate(() => { while (!isRest(S.day)) S.day++; S.night = false; closeNight(); renderUI(); toast('Проверка подсказки над кнопкой'); }); await p.waitForTimeout(400); await inside('воскресенье'); await p.screenshot({ path: OUT + `land-${tag}-rest.png` });
  await p.evaluate(() => { S.night = true; closeNight(); renderUI(); }); await p.waitForTimeout(400); await inside('ночь'); await p.screenshot({ path: OUT + `land-${tag}-night.png` });
  await p.evaluate(() => { S.night = false; closeNight(); S.day++; S.t = DAY_LEN * .3; S.plots.forEach(q => q.crop = null); S.tut = { v: 2, at: 'seeds' }; S.life.harvested = 0; renderUI(); }); await p.waitForTimeout(1200); await inside('обучение'); if (!await p.$('.tg-bub')) errs.push(tag + ' нет облачка обучения'); await p.screenshot({ path: OUT + `land-${tag}-tut.png` }); await p.evaluate(() => { S.tut = { done: 1 }; tgOff(); });
  // все окна: ничего не вылезает вбок
  for (const f of ['openGoals', 'openTruck', 'openDairy', 'openFeedMill', 'openBakery', 'openPress', 'openWeave', 'openKitchen', 'openWinery', 'openResto', 'openStation', 'openWagon', 'openFloral', 'openHelpers', 'openStore', 'openLook', 'openProfile', 'openEconomy', 'openMenu', 'openSaves', 'openHelp', 'openNight', 'openSunday', 'openTrophies', 'openCalendar', 'openStall', 'openFairPack', 'openWhatsNew']) {
    const r = await p.evaluate(f => { closeNight(); try { window.eval(f + '()'); } catch (e) { return 'ошибка: ' + e.message; } decorateSheet(); const s = $('sheet'), t = $('sheetTitle').getBoundingClientRect(), i = s.querySelector('.sh-info')?.getBoundingClientRect(); return !$('overlay').classList.contains('show') ? 'не открылось' : s.scrollWidth > s.clientWidth + 1 ? 'шире панели' : i && t.right > i.left ? 'заголовок на ⓘ' : ''; }, f);
    if (r) console.log(tag, f, r); if (r && r !== 'не открылось') errs.push(`${tag} ${f}: ${r}`);
    if (['openMenu', 'openHelpers', 'openBakery', 'openNight'].includes(f)) { await p.waitForTimeout(400); await p.screenshot({ path: OUT + `land-${tag}-${f}.png` }); }
  }
  console.log(tag, 'готово'); await c.close();
};
(async () => { const b = await chromium.launch(), errs = []; await Promise.all([run(b, 844, 390, 31, errs), run(b, 667, 330, 18, errs)]); await b.close(); console.log(errs); })();
