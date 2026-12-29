// первый день обучения (dist/game) настоящими нажатиями туда, куда показывает стрелка; мимо стрелки — ничего не нажимается; перезагрузка посреди шага; «Пропустить»; прежние фермы не тронуты
// node tools/blockout/tests/tutor.js [land]   — land: телефон на боку; снимки — tests/out/tut_*.png
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), D = path.resolve(__dirname, '../../../dist/game'), OUT = path.resolve(__dirname, '../../../tests/out') + '/', LND = process.argv[2] === 'land'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const html = fs.readFileSync(D + '/index.html', 'utf8').replace('const sowable =', 'window.EV = s => eval(s); const sowable =');
  const srv = http.createServer((q, r) => { const u = q.url.split(/[?#]/)[0]; if (u === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(html); } fs.readFile(path.join(D, path.normalize(u)), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': u.endsWith('.webp') ? 'image/webp' : 'text/javascript' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch(), er = [], ok = (v, m) => { console.log(v ? '✓' : '✗', m); if (!v) er.push(m); }, U = `http://127.0.0.1:${srv.address().port}/`;
  const open = async () => { const c = await b.newContext({ ...devices[LND ? 'iPhone 13 landscape' : 'iPhone 13'], hasTouch: true }), p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => er.push(String(e.stack || e).slice(0, 300))); await p.goto(U); return p; };
  const play = async p => { await p.waitForFunction(() => window.BLK && document.getElementById('start').classList.contains('ready'), null, { timeout: 45000 }); await p.waitForTimeout(500); await p.tap('.st-play'); };
  const full = async () => { const p = await open(), ev = s => p.evaluate(s => EV(s), s), seen = new Set(), run = s => ev(`(()=>{for(let i=0;i<${s * 20}&&!TG_HOLD&&!S.night&&!tgStep().when?.();i++)step(.05)})()`);
    await play(p); let last = '', t0 = Date.now(), same = 0, miss = 0, re = 0;
    while (Date.now() - t0 < 110000 && !await ev('S.tut.done')) {
      const at = await ev(`TGV ? TGV.st.id : ''`), pos = await p.evaluate(() => { const d = document.getElementById('tg'); return d && !d.classList.contains('tg-wait') ? { x: +d.dataset.x, y: +d.dataset.y, card: !!d.querySelector('.tg-go'), ok: !!d.querySelector('.tg-ok') } : null; });
      if (at !== last) { last = at; same = Date.now(); console.log('  ', at, ((Date.now() - t0) / 1000).toFixed(0) + 'с'); } if (Date.now() - same > 30000) { ok(0, 'застрял на шаге ' + at); break; }
      if (!pos || !(pos.card || pos.ok || pos.x || /^(three|evening|patience\?|grow)$/.test(at))) { await p.waitForTimeout(250); continue; }
      if (!seen.has(at)) { await p.waitForTimeout(900); await p.screenshot({ path: OUT + `tut_${LND ? 'l_' : ''}${String(seen.size).padStart(2, '0')}_${at.replace('?', 'w')}.png` }); seen.add(at);
        const clip = await p.evaluate(() => { const o = [...document.querySelectorAll('#tg .tg-bub, #tg .tg-paper, #tg .tg-pill')].map(e => e.getBoundingClientRect())[0]; return o && (o.x < 0 || o.y < 0 || o.right > innerWidth + 1 || o.bottom > innerHeight + 1); }); if (clip) ok(0, 'окно не помещается: ' + at);
        if (at === 'plant' || at === 'shop') { const was = await ev('JSON.stringify([S.tut.at,trayOpen,S.plots])'); await p.touchscreen.tap(...(at === 'plant' ? [60, 420] : [30, 300])); await p.tap('#harvestAll', { force: true }); await p.waitForTimeout(400); if (await ev('JSON.stringify([S.tut.at,trayOpen,S.plots])') !== was) miss++; }
        if (at === 'gather' && !re) { re = 1; await ev('save()'); await p.reload(); await play(p); await p.waitForTimeout(1500); ok(await ev('S.tut.at') === 'gather', 'после перезагрузки — тот же шаг'); continue; }
      }
      if (at === 'patience?' || at === 'three' || at === 'evening') { if (at !== 'patience?' && await ev('P.x!==COUNTER.x')) await ev(`S.inv.sunflower=30;visitors.filter(v=>v.state==='waiting').slice(0,1).forEach(tapVisitor)`); await run(at === 'evening' ? 8 : 3); await p.waitForTimeout(150); continue; }
      if (pos.card) await p.tap('.tg-go'); else if (pos.ok) await p.tap('.tg-ok'); else if (pos.x) { const q = await p.evaluate(() => { const d = document.getElementById('tg'); return d && d.dataset.x ? [+d.dataset.x, +d.dataset.y] : null; }); if (q) await p.touchscreen.tap(...q); }
      await p.waitForTimeout(700);
    }
    ok(await ev('S.tut.done'), 'обучение пройдено, шагов показано: ' + seen.size); ok(!miss, 'мимо стрелки не нажимается'); await p.waitForTimeout(600); await p.screenshot({ path: OUT + 'tut_end.png' });
    ok(await ev(`S.day===2&&S.up.bench===1&&S.truck.seeds===8&&S.life.served>=4`), 'день 2, скамейка, подарок: ' + await ev('JSON.stringify([S.day,S.up.bench,S.truck.seeds,S.life.served,S.coins])')); ok(await p.evaluate(() => document.getElementById('sheet').dataset.view === 'goals' && !document.getElementById('tg')), 'открылась Тетрадь, подсказок нет'); };
  const skip = async () => { const p = await open(), ev = s => p.evaluate(s => EV(s), s); await play(p); await p.waitForTimeout(2500); await p.tap('.tg-skip'); await p.waitForTimeout(200); ok(!await ev('S.tut.done'), 'пропуск переспрашивает'); await p.tap('.tg-skip'); await p.waitForTimeout(400); ok(await ev(`S.tut.done===1&&S.shop.a.includes('wheat')`) && !await p.$('#tg'), 'обучение пропущено, прилавок накрыт');
    await ev(`S.tut={newbie:1,step:3,read:['hello']};S.life.harvested=5;save()`); await p.reload(); await play(p); await p.waitForTimeout(1500); ok(await ev('S.tut.done') && !await p.$('#tg'), 'кто начал со старым обучением — играет дальше'); };
  await Promise.all(LND ? [full()] : [full(), skip()]); await b.close(); srv.close(); console.log(er); process.exit(er.length ? 1 : 0);
})().catch(e => { console.log('✗', e.message); process.exit(1); });
