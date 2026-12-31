// перезапуск при открытии (новая версия на сайте, ферма в облаке новее): меню показывается один раз, подсолнух не начинает расти заново
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const src = fs.readFileSync(path.resolve(__dirname, '../src/index.html'), 'utf8'), next = src.replace(/const BUILD = '\d[^']+'/g, "const BUILD = '2099-01-01.999'");
  const lv = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv12.json', 'utf8')), farm = JSON.stringify({ ...lv, tut: { done: 1 }, savedAt: 1000, farmId: 'tboot', store: { ...(lv.store || {}), open: 1 } }), CT = Date.now() - 60000;
  const b = await chromium.launch(), errs = [];
  const run = async (name, o) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), log = []; p.on('pageerror', e => errs.push(name + ': ' + e.message));
    await p.exposeFunction('__log', m => { log.push(m); });
    await p.route('http://farm.test/**', async r => { const u = r.request().url(), upd = /check=|v=/.test(u); if (/check=/.test(u) && o.slow) await new Promise(f => setTimeout(f, o.slow)); await r.fulfill({ contentType: 'text/html; charset=utf-8', body: o.upd && upd ? next : src }).catch(() => {}); });
    await p.addInitScript(({ farm, cloud, CT }) => {
      if (!localStorage.getItem('farm-save-v1')) localStorage.setItem('farm-save-v1', farm);
      if (cloud) { const doc = k => ({ get: async () => { await new Promise(r => setTimeout(r, 700)); const has = /save1$/.test(k), j = JSON.stringify({ ...JSON.parse(farm), savedAt: CT, coins: 777 }); return { exists: has, data: () => has ? { json: j, savedAt: CT, day: 9 } : null }; }, set: async () => {} }); window.claude = { use: async n => n === 'db' ? { doc } : { id: async () => 'u' } }; }
      const id = Math.random(); let menu = false; const f = () => { try { if (START.boot) __log({ id, p: START.p, size: new DOMMatrix(getComputedStyle(document.querySelector('.sf-stem')).transform).d }); else if (START.on && !menu && $('start').classList.contains('ready')) { menu = true; __log({ id, menu: 1, build: BUILD, coins: S.coins }); } } catch {} requestAnimationFrame(f); }; requestAnimationFrame(f);
    }, { farm, cloud: o.cloud, CT });
    const t = Date.now(); await p.goto('http://farm.test/'); await p.waitForFunction(() => { try { return $('start').classList.contains('ready'); } catch { return false; } }, null, { timeout: 40000 }); const ms = Date.now() - t; await p.waitForTimeout(o.slow ? 6000 : 3500);
    if (o.slow) { const n = new Set(log.map(l => l.id)).size; if (n !== 1) errs.push(name + ': перезапуск из открытого меню'); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); for (let i = 0; i < 150 && log.filter(l => l.menu).length < 2; i++) await p.waitForTimeout(200); }   // свернули и вернулись — вот теперь обновилась
    const ids = [...new Set(log.map(l => l.id))], menus = log.filter(l => l.menu), P = log.filter(l => l.p != null); let drop = 0, small = 0; for (let i = 1; i < P.length; i++) { drop = Math.max(drop, P[i - 1].p - P[i].p); small = Math.max(small, P[i - 1].size - P[i].size); }
    console.log(name, 'запусков', ids.length, 'меню', menus.length, 'за', ms, 'мс, откат роста', drop.toFixed(2), small.toFixed(2), JSON.stringify(menus.at(-1)));
    const ok = (v, m) => { if (!v) errs.push(name + ': ' + m); };
    ok(ids.length === o.runs, 'запусков ' + ids.length); ok(menus.length === (o.menus || 1), 'меню показано раз: ' + menus.length); ok(drop < .01 && small < .06, 'подсолнух вырос заново');
    if (o.upd) ok(/999/.test(menus.at(-1)?.build), 'версия старая'); if (o.cloud) ok(menus.at(-1)?.coins === 777, 'ферма не из облака'); await c.close();
  };
  await Promise.all([run('обычный', { runs: 1 }), run('новая версия', { runs: 2, upd: 1 }), run('облако новее', { runs: 2, cloud: 1 })]);
  await run('поздняя версия', { runs: 2, upd: 1, slow: 9500, menus: 2 });   // сеть еле жива: ответ пришёл уже в меню — игрока не выдёргиваем, обновимся, когда он вернётся в игру
  await b.close(); console.log(errs);
})();
