// значок гостей рядом с тетрадью: «!» на жёлтом, «?» когда нет товара, с продавцом — только со знаком; тап везёт камеру к лавке
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const GAME = process.env.GAME || 'file://' + path.resolve(__dirname, '../src/index.html') + '#play', OUT = path.resolve(__dirname, 'out') + '/'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), errs = []; p.on('pageerror', e => errs.push(e.message));
  const save = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv3.json', 'utf8')); save.tut = { done: 1 }; save.started = true;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; for (const k of ['farm-save-v1', 'farm-save-v2']) localStorage.setItem(k, s); }, JSON.stringify(save)); await p.reload(); await p.waitForTimeout(process.env.GAME ? 5000 : 1200);
  await p.evaluate(() => { try { closeNight(); } catch (e) {} if (S.night) $('dayBtn').click(); S.t = 10; S.spawned = 999; S.up.helper = 1; syncHelpers(); S.shop.a = ['wheat', 'carrot']; S.inv.wheat = 50; S.inv.carrot = 0; $('toast').style.display = 'none'; });
  const set = (list, o = {}) => p.evaluate(([list, o]) => {   // list: [товар, сколько, доля терпения]
    visitors = []; S.helpers.forEach((h, i) => h.stations = o.helper && !i ? ['stall'] : []); $('bnote')?.remove(); for (const h of helpers) h.work = 1e9; P.sellT = 1e9;
    for (const [id, n, r] of list) { spawnVisitor(); const v = visitors[visitors.length - 1]; if (!v) continue; v.items = [{ id, n }]; v.max = 1000; v.pat = 1000 * r; v.state = 'waiting'; v.shop = 0; const q = QUEUE_SLOTS[visitors.length - 1]; v.slot = visitors.length - 1; v.x = q.x; v.y = q.y; v.wps = []; }
    renderHud(); const g = $('guestBtn'); return [getComputedStyle(g).display !== 'none', g.querySelector('.gn').textContent, g.querySelector('.gw').textContent, g.className]; }, [list, o]);
  const want = async (name, list, o, exp) => { const r = await set(list, o); const ok = r[0] === exp[0] && (!r[0] || (r[1] === exp[1] && r[2] === exp[2] && r[3] === exp[3])); console.log(name, JSON.stringify(r)); if (!ok) errs.push(name + ' ждали ' + JSON.stringify(exp)); await p.waitForTimeout(600); await p.screenshot({ path: OUT + 'guest_' + name + '.png' }); };
  const W = r => ['wheat', 1, r], C = r => ['carrot', 2, r];
  await want('empty', [], {}, [false]);
  const way = await p.evaluate(() => {   // идёт по дороге — значка нет, встал у лавки — появился
    visitors = []; P.sellT = 1e9; spawnVisitor(); const v = visitors[0]; v.items = [{ id: 'carrot', n: 1 }]; renderHud(); const show = () => $('guestBtn').classList.contains('show'), road = show(); let n = 0, early = false;
    while (v.state === 'coming' && n++ < 1200) { step(.05); renderHud(); if (v.state === 'coming' && show()) early = true; } renderHud(); return { road, early, came: v.state, here: show() }; });
  console.log('дорога', JSON.stringify(way)); if (way.road || way.early || way.came !== 'waiting' || !way.here) errs.push('значок не вовремя');
  await want('calm', [W(.95), W(.97), W(1)], {}, [true, '3', '', 'show']);
  await want('warn', [W(.5), W(.9)], {}, [true, '2', '!', 'show warn']);
  await want('miss', [W(.9), C(.92)], {}, [true, '2', '?', 'show']);
  await want('bad', [W(.2)], {}, [true, '1', '!', 'show bad']);
  await want('h_calm', [W(.9)], { helper: 1 }, [false]);
  await want('h_warn', [W(.55)], { helper: 1 }, [true, '1', '!', 'show warn']);
  await want('h_miss', [C(.95)], { helper: 1 }, [true, '1', '?', 'show']);
  for (const r of [.95, .61, .59, .52, .5, .27, .24, .05]) {   // цвет полоски над гостем — тот же, что на значке
    await set([W(r)]); const c = await p.evaluate(() => { const v = visitors[0], o = rr, seen = []; rr = (...a) => { seen.push(a[5]); }; try { drawBubble(v); } finally { rr = o; } const t = document.createElement('i'); t.style.background = seen[seen.length - 1]; return [t.style.background, document.querySelector('#guestBtn .gb i').style.background]; });
    if (!c[0] || c[0] !== c[1]) errs.push('цвет разный при ' + r + ': ' + c); }
  await set([W(.55)]); await p.evaluate(() => guestCam()); await p.waitForTimeout(3000); await p.screenshot({ path: OUT + 'guest_col.png' });
  // фермер за прилавком — сам продавец: значок только со знаком; отошёл — снова виден
  const stand = on => p.evaluate(on => { setTasks([]); path = []; const c = on ? COUNTER : HOME; P.x = c.x + .5; P.y = c.y + .5; }, on);
  await stand(true); await want('f_calm', [W(.9)], {}, [false]); await want('f_miss', [C(.95)], {}, [true, '1', '?', 'show']);
  await stand(false); await want('f_away', [W(.9)], {}, [true, '1', '', 'show']);
  const sold = await stand(true).then(() => set([W(.9)])).then(() => p.evaluate(() => { P.sellT = 0; let seen = 0; for (let i = 0; i < 60; i++) { step(.05); renderHud(); if ($('guestBtn').classList.contains('show')) seen++; } return [seen, visitors[0]?.state || 'ушёл']; }));
  console.log('фермер продаёт', sold); if (sold[0] || sold[1] === 'waiting') errs.push('фермер за прилавком: ' + sold); await stand(false);
  await set([W(.5), C(.9)]); await p.waitForTimeout(500);
  const where = () => p.evaluate(() => { const v = visitors[0], q = iso(v.x, v.y); return [Math.round((q.x - cam.x) * zoom + innerWidth / 2), Math.round((q.y - cam.y) * zoom + innerHeight / 2), $('overlay').classList.contains('show')]; });
  await p.evaluate(() => { const h = iso(HOME.x, HOME.y); cam.x = h.x; cam.y = h.y; clampCam(); }); const a = await where();
  const bb = await p.locator('#guestBtn').boundingBox(); await p.mouse.click(bb.x + 25, bb.y + 25); await p.waitForTimeout(3000); const z = await where();
  console.log('тап', a, '→', z, bb); if (z[0] < 20 || z[0] > 370 || z[1] < 190 || z[1] > 720 || z[2]) errs.push('камера не у лавки'); await p.screenshot({ path: OUT + 'guest_tap.png' });
  await p.evaluate(() => { S.tut = { v: 2, at: 'three', back: 'three', newbie: 1, b: S.life.served }; }); await p.waitForTimeout(1500);   // первый день: плашка бабушки и значок рядом, не друг на друге
  const tut = await p.evaluate(() => { const g = $('guestBtn'), r = g.getBoundingClientRect(), hit = [...document.querySelectorAll('.tg-pill, #goalBtn, #fairBtn, #truckBtn')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; }).map(e => e.id || e.className); return { at: [Math.round(r.left), Math.round(r.top)], pill: !!document.querySelector('.tg-pill'), vis: r.width > 0 && getComputedStyle(g).visibility === 'visible', hit }; });
  console.log('обучение', JSON.stringify(tut)); if (tut.at[0] !== Math.round(bb.x) || tut.at[1] !== Math.round(bb.y)) errs.push('значок сдвинулся в обучении'); if (!tut.pill || !tut.vis || tut.hit.length) errs.push('в обучении значка не видно'); await p.screenshot({ path: OUT + 'guest_tut.png' });
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(1200); await p.screenshot({ path: OUT + 'guest_land.png' });
  const hit = await p.evaluate(() => { const r = $('guestBtn').getBoundingClientRect(); return [...document.querySelectorAll('#goalBtn, #fairBtn, #truckBtn, .arow, .hudrow, .tg-pill')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; }).map(e => e.id || e.className); });
  if (hit.length) errs.push('накладка на боку: ' + hit); await b.close(); console.log(errs);
})();
