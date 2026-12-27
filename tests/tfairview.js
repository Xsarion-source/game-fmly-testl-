// ярмарка крупно: суббота днём (FAIR=1) или будни; TAG — имя файла; LV — этап
const GAME = 'file://' + (process.env.GAMEF || require('path').resolve(__dirname, '../src/index.html')) + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(process.env.VW || 900), height: +(process.env.VH || 700) }, deviceScaleFactor: 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const save = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/' + (process.env.LV || 'lv18') + '.json', 'utf8')); save.tut = { done: 1 }; save.started = true;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); localStorage.setItem('farm-pal', 'off'); }, JSON.stringify(save)); await p.reload(); await p.waitForTimeout(1200);
  const r = await p.evaluate(([fair, sid, zm, cx, cy]) => { closeNight(); setPal('off'); S.night = false; S.t = DAY_LEN * .4; NEAR = null;
    if (fair) { S.day = nextFairDay(S.day); S.fairDay = S.day; S.up.fairstall = 2; S.up.fairbake = 1; S.up.bakery = S.up.bakery || 1; S.fair.stock = { egg: 5, milk: 5, tomato: 5, apple: 5, cheese: 3, bread: 4, honey: 3 }; }
    if (sid) { const q = ['spring', 'summer', 'autumn', 'winter'].indexOf(sid); while (season().id !== sid) S.day += 7; }
    if (fair) { S.day = nextFairDay(S.day); S.fairDay = S.day; }
    if (typeof bgTiles !== 'undefined') bgTiles.clear(); if (typeof SPR !== 'undefined' && SPR.clear) SPR.clear();
    userZoom = true; zoom = zm; const c = iso(cx, cy); cam.x = c.x; cam.y = c.y; timeScale = fair ? 1 : 0; $('toast').classList.remove('show');
    const keep = new Set(); for (let e = cv; e; e = e.parentElement) keep.add(e);
    const hide = el => { for (const c of el.children) { if (c === cv) continue; if (keep.has(c)) hide(c); else c.style.visibility = 'hidden'; } }; hide(document.body);
    return { fair: fairOn(), day: S.day, s: season().id };
  }, [!!process.env.FAIR, process.env.SEASON || '', +(process.env.ZOOM || 1), +(process.env.CX || 14), +(process.env.CY || 30)]);
  await p.waitForTimeout(+(process.env.WAIT || 2500)); if (process.env.FAIR) await p.evaluate(() => { timeScale = 0; });
  await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 'fair_' + (process.env.TAG || 'new') + '.png' });
  await b.close(); console.log(JSON.stringify(r), errs);
})();
