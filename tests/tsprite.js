// кэш построек картинками: у каждой постройки-картинки «отпечаток» рисунка (все команды холста) должен меняться только вместе с её ключом.
// Иначе картинка устареет (ключ не заметил перемены) — тест скажет, у какой постройки. Прогон по этапам игры, дням, ночи, сезонам.
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play';
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const bad = {}, seen = {};
  for (const lv of (process.env.LVS || 'lv3,lv7,lv12,lv18,lv24,lv31').split(',')) {
    const save = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/' + lv + '.json', 'utf8')); save.tut = { done: 1 }; save.started = true;
    await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(save)); await p.reload(); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => {
      closeNight(); timeScale = 0;
      const bad = {}, seen = {}, g = { addColorStop: (o, c) => H.push('s', o, c) }; let H = [];
      const rnd = v => typeof v === 'number' ? Math.round(v * 100) / 100 : typeof v === 'string' ? v : v && v.width !== undefined ? 'img' + v.width + 'x' + v.height : v === g ? 'grad' : typeof v;
      const fake = { getTransform: () => new DOMMatrix([2, 0, 0, 2, 0, 0]), getLineDash: () => [], measureText: t => mctx.measureText(t),
        createLinearGradient: (...a) => (H.push('lg', ...a.map(rnd)), g), createRadialGradient: (...a) => (H.push('rg', ...a.map(rnd)), g), createConicGradient: (...a) => (H.push('cg', ...a.map(rnd)), g),
        createPattern: () => ({ setTransform: () => {} }), isPointInPath: () => false, isPointInStroke: () => false, canvas: { width: 100, height: 100 } };
      const hp = new Proxy({}, {
        get: (t, k) => k in fake ? fake[k] : (...a) => { H.push(k, ...a.map(rnd)); },
        set: (t, k, v) => { H.push(k + '=', rnd(v)); return true; },
      });
      const orig = drawSprite;
      drawSprite = function (d, fn, key, now, o, raw) {
        if (zoomSettled(now)) {
          H = []; const m = ctx, A = ANIM; ctx = hp; ANIM = 1;
          try { fn(); } finally { ctx = m; ANIM = A; }
          const h = H.join('|'), full = key + '|' + S.night + '|' + upKey, id = d.kind;
          seen[id] = 1;
          if (d._vk === full && d._vh !== h && !bad[id]) { const A = d._vh.split('|'), B = h.split('|'); let i = 0; while (A[i] === B[i]) i++; bad[id] = { diff: A.slice(Math.max(0, i - 6), i + 3).join(' ') + ' → ' + B.slice(i, i + 3).join(' '), day: S.day, t: +(S.t / DAY_LEN).toFixed(2), night: S.night }; }
          d._vk = full; d._vh = h;
        }
        return orig.apply(this, arguments);
      };
      const T = performance.now() / 1000; let f = 0;
      const frame = () => { f += .05; draw(T + f); };
      const day = (n) => { for (let i = 0; i < n; i++) { for (let j = 0; j < 4; j++) step(.1); frame(); if (S.night) { frame(); closeNight(); startDay(); closeNight(); } } };
      frame(); frame();
      day(1100);                                 // два с половиной дня: цеха работают, гости в ресторане, поезд, ночь между днями
      S.night = true; frame(); day(5); S.night = false; frame();
      for (let k = 0; k < 6; k++) { S.day += 20; frame(); day(40); }   // сезоны и ярмарки
      // картинка не должна быть намного больше нарисованного: раздутые границы (заливка «с запасом» под clip, тень-фигура за кадром,
      // размер шрифта) — лишняя память и заливка на телефоне. Сравниваем холст с рамкой непрозрачных пикселей.
      const fat = {};
      for (const d of decor) { const c = d._sp && !d._sp.empty && d._sp.cv; if (!c || c.width * c.height < 6000) continue;
        const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (px[(y * c.width + x) * 4 + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const used = x1 < 0 ? 0 : (x1 - x0 + 13) * (y1 - y0 + 13);
        if (c.width * c.height > 2.5 * used && !fat[d.kind]) fat[d.kind] = { fat: c.width + 'x' + c.height, used: x1 < 0 ? 'пусто' : (x1 - x0 + 1) + 'x' + (y1 - y0 + 1) }; }
      for (const [k, v] of Object.entries(fat)) bad[k] = v;
      return { bad, seen };
    });
    for (const [k, v] of Object.entries(r.bad)) bad[k] ??= { lv, ...v };
    Object.assign(seen, r.seen);
  }
  console.log('спрайтов:', Object.keys(seen).length, Object.keys(seen).join(' '));
  for (const [k, v] of Object.entries(bad)) { console.log('✗', k, JSON.stringify(v)); errs.push(k); }
  await b.close(); console.log(errs);
})();
