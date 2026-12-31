// медленная сеть, сборка игры: пока игра собирается перезапуститься (новая версия, ферма в облаке новее), ферма за загрузочным экраном показываться не должна
// node tools/blockout/tests/bootwait.js [папка сборки]
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const D = path.resolve(process.argv[2] || path.join(__dirname, '../../../dist/game')), html = fs.readFileSync(path.join(D, 'index.html'), 'utf8'), NEXT = html.replace(/const BUILD = '\d[^']+'/g, "const BUILD = '2099-01-01.999'");
const farm = JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(__dirname, '../../../tests/fixtures/stages/lv12.json'), 'utf8')), tut: { done: 1 }, started: true, savedAt: 1000, farmId: 'bw' }), wait = ms => new Promise(f => setTimeout(f, ms));
(async () => {
  const b = await chromium.launch(), errs = [];
  const run = async (name, o) => {   // art — сколько едут картинки, check — ответ о версии, nav — открытие новой версии, cloud — ответ облака (мс)
    const srv = http.createServer(async (q, r) => { const [u, s] = q.url.split('?'); if (u === '/') { if (/check=/.test(s)) await wait(o.check || 0); else if (q.headers.cookie) await wait(o.nav || 0);
      r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'set-cookie': 'n=1' }); return r.end(o.upd && s ? NEXT : html); }
      if (/\.webp$/.test(u) && !srv.fast) await wait(o.art || 0); fs.readFile(path.join(D, path.normalize(u)), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': u.endsWith('js') ? 'text/javascript' : 'image/webp', 'cache-control': 'max-age=9999' }); r.end(d); }); });
    await new Promise(f => srv.listen(0, f));
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), log = []; p.on('pageerror', e => errs.push(name + ': ' + e.message)); await p.exposeFunction('__log', m => { log.push({ ...m, t: Date.now() - t0 }); });
    await p.addInitScript(({ farm, ct }) => {
      if (!localStorage.getItem('farm-save-v2')) localStorage.setItem('farm-save-v2', farm);
      if (ct) { const doc = k => ({ get: async () => { await new Promise(r => setTimeout(r, ct)); const has = /save1$/.test(k); return { exists: has, data: () => has ? { json: JSON.stringify({ ...JSON.parse(farm), savedAt: 9e12, coins: 777 }), savedAt: 9e12, day: 9 } : null }; }, set: async () => {} }); window.claude = { use: async n => n === 'db' ? { doc } : { id: async () => 'u' } }; }
      let was = ''; const id = Math.random(), f = () => { const e = document.getElementById('start'), v = !e || !document.body ? '' : e.classList.contains('ready') ? 'ферма' : document.body.classList.contains('start') ? 'загрузка' : 'БЕЗ ЭКРАНА'; if (v && v !== was) __log({ id, v: was = v }); requestAnimationFrame(f); }; f();
    }, { farm, ct: o.cloud || 0 });
    const t0 = Date.now(); await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'commit' });
    const runs = () => new Set(log.map(l => l.id)).size, end = Date.now() + 28000; while (Date.now() < end && !(runs() >= o.runs && log.at(-1)?.v === 'ферма')) await wait(200); await wait(o.tail || 1500);
    console.log(name + ':', log.map(l => `${(l.t / 1000).toFixed(1)}с ${l.v}`).join(' → '));
    const seen = log.map(l => l.v).filter((v, i, a) => v !== a[i - 1]).join(); if (seen !== 'загрузка,ферма') errs.push(name + ': ' + seen); if (runs() !== o.runs) errs.push(name + ': запусков ' + runs());
    if (o.cloud) { const m = await p.evaluate(() => { try { return S.coins; } catch { return -1; } }); if (m !== 777) errs.push(name + ': ферма не из облака ' + m); }
    await c.close(); srv.close(); srv.closeAllConnections();
  };
  await Promise.all([run('обычный', { runs: 1, art: 300 }), run('новая версия, долгие картинки', { runs: 2, upd: 1, art: 700, check: 7500, nav: 2500 }), run('облако новее, долгие картинки', { runs: 2, art: 700, cloud: 1800, nav: 2500 })]);
  await b.close(); console.log(errs); process.exit(errs.length ? 1 : 0);
})();
