// стартовый экран: загрузка с подсолнухом → меню поверх фермы → «Играть»; время в меню стоит; окна не выскакивают; настоящие клики
const HTML = require('path').resolve(__dirname, '../src/index.html'), SRV = require('http').createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(require('fs').readFileSync(HTML)); });   // как с сайта: у file:// Chromium после reload иногда теряет localStorage
let GAME = ''; const OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  await new Promise(f => SRV.listen(0, f)); GAME = `http://127.0.0.1:${SRV.address().port}/`;
  const b = await chromium.launch(); const errs = [];
  const lv = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv18.json', 'utf8')); const farm = JSON.stringify({ ...lv, tut: { done: 1 }, started: true, night: false, t: 20 });
  const run = async (name, vp, save) => {
    const c = await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, deviceScaleFactor: +process.env.DSF || 1 }), p = await c.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message));
    const ok = (v, t) => { if (!v) errs.push(name + ': ' + t); };
    if (save) await p.addInitScript(s => { if (!localStorage.getItem('farm-save-v1')) localStorage.setItem('farm-save-v1', s); }, save);
    await p.addInitScript(() => { window.__g = []; const f = () => { try { if (START.boot) __g.push(+START.p.toFixed(2)); } catch {} requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await p.goto(GAME, { waitUntil: 'commit' });
    await p.waitForFunction(() => { try { return START.p > .45; } catch { return false; } }, null, { polling: 'raf', timeout: 30000 }); await p.screenshot({ path: OUT + `start_${name}_load.png` });
    await p.waitForSelector('#start.ready', { timeout: 30000 }); await p.waitForTimeout(350); await p.screenshot({ path: OUT + `start_${name}_open.png` }); await p.waitForTimeout(1050);
    const T0 = await p.evaluate(() => performance.now() - START.t0); ok(T0 > 3800, 'загрузка слишком быстрая ' + T0);
    const g = await p.evaluate(() => __g); ok(new Set(g).size > 3, 'загрузка не по шагам ' + g.join());
    await p.screenshot({ path: OUT + `start_${name}_menu.png` });
    const st = () => p.evaluate(() => ({ t: S.t, on: START.on, sheet: $('overlay').classList.contains('show'), title: $('sheetTitle').textContent }));
    const tap = async t => { const r = await p.locator(t).first().boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(600); };
    const a = await st(); ok(a.on && !a.sheet, 'в меню что-то открыто');
    if (save) {
      await p.waitForTimeout(800); ok((await st()).t === a.t, 'время в меню идёт');
      await tap('.st-b:nth-child(2)'); let q = await st(); ok(q.sheet && /Настройки/.test(q.title), 'настройки'); await p.screenshot({ path: OUT + `start_${name}_set.png` }); await p.evaluate(() => closeNight());
      await tap('.st-b:nth-child(1)'); q = await st(); ok(q.sheet && /Сохранения/.test(q.title), 'мои фермы'); await p.evaluate(() => closeNight());
      ok(await p.locator('.st-b i').count() === 1, 'нет точки у «Что нового»');
      await tap('.st-b:nth-child(3)'); q = await st(); ok(q.sheet && /Что нового/.test(q.title), 'что нового'); await p.evaluate(() => closeNight()); ok(await p.locator('.st-b i').count() === 0, 'точка осталась');
    } else ok(await p.locator('.st-b').count() === 0, 'у новичка лишние кнопки');
    const s1 = await p.evaluate(() => JSON.stringify(S)); await p.waitForTimeout(500); ok(await p.evaluate(() => JSON.stringify(S)) === s1, 'ферма в меню изменилась');
    { const r = await p.locator('.st-play').boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + 20); await p.waitForTimeout(260); await p.screenshot({ path: OUT + `start_${name}_fade.png` }); await p.waitForTimeout(340); }
    await p.waitForTimeout(1500); let q = await st(); ok(!q.on, 'не началось'); ok(name === 'night' ? /Календарь/.test(q.title) : save ? !q.sheet : await p.evaluate(() => /Добро пожаловать/.test(document.getElementById('tg')?.textContent || '')), 'после «Играть»: ' + q.title);
    await p.screenshot({ path: OUT + `start_${name}_game.png` });
    if (name === 'night') await p.evaluate(() => closeNight()); else if (save) {
      ok((await st()).t > a.t, 'день не идёт');
      await tap('#menuBtn'); await p.locator('.ms-row', { hasText: 'На стартовый экран' }).click(); await p.waitForTimeout(900); q = await st(); ok(q.on && !q.sheet, 'возврат в меню');
      await tap('.st-play'); await p.waitForTimeout(700); ok(!(await st()).on && await p.evaluate(() => getComputedStyle($('start')).display) === 'none', 'экран не ушёл');
      // вышли посреди дня и вернулись: все стоят там же, очередь на месте, часы те же
      await p.evaluate(() => { S.toSpawn = 40; S.spawned = 0; for (let i = 0; i < 120; i++) step(.1); }); const who = () => p.evaluate(() => JSON.stringify([S.day, Math.round(S.t), helpers.map(h => [h.x.toFixed(1), h.y.toFixed(1)]), visitors.map(v => [v.x.toFixed(1), v.y.toFixed(1), v.state, v.items])]));
      await p.evaluate(() => { START.on = true; save(); }); const w0 = await who(); await p.reload(); await p.waitForSelector('#start.ready', { timeout: 30000 }); await p.waitForTimeout(1000);
      ok(await who() === w0, 'после запуска все не на своих местах'); ok(await p.evaluate(() => visitors.length > 0), 'нет покупателей для проверки'); await p.screenshot({ path: OUT + `start_${name}_back.png` });
      { const r = await p.locator('.st-play').boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + 20); await p.waitForTimeout(230); await p.screenshot({ path: OUT + `start_${name}_fade.png` }); await p.waitForTimeout(1200); } ok(!(await st()).on, 'не началось после возврата');
      const id = await p.evaluate(() => S.farmId);
      await Promise.all([p.waitForEvent('load'), p.evaluate(() => { switchSlot(2); })]); await p.waitForFunction(() => { try { return !START.on; } catch { return false; } }, null, { timeout: 30000 });   // другая ферма — сразу в игру
      ok(await p.evaluate(() => SLOT) === 2 && await p.evaluate(() => readLocal(1).farmId) === id, 'ячейки');
    }
    console.log(name, 'шаги', g.length, JSON.stringify(q)); await c.close();
  };
  await Promise.all([run('new', { width: 390, height: 844 }), run('night', { width: 390, height: 844 }, JSON.stringify({ ...lv, tut: { done: 1 }, night: true })), run('old', { width: 390, height: 844 }, farm), run('land', { width: 844, height: 390 }, farm)]);
  await b.close(); SRV.close(); console.log(errs);
})();
