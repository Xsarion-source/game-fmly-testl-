// помощник с цветами и другими местами: собирает все созревшие грядки цветов, а не одну ближайшую
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(S)); o.coins = 50000; o.day = 30; o.xp = 1e6; o.started = true; o.tut = { done: 1 }; o.seenWn = '9999'; o.wnSeen = '9999';
    Object.assign(o.up, { clear: 3, store: 1, grove: 1, coop: 2, helper: 1 }); o.inv = { wheat: 50 };
    localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem = () => {}; });
  await p.reload(); await p.waitForTimeout(700);
  const r = await p.evaluate(() => {
    if (isRest()) S.day++;
    document.querySelectorAll('.wn,.modal').forEach(e => e.remove()); closeNight();
    S.night = false; S.started = true;
    const fl = FLOWERS.find(f => flSeason(f.id)).id;
    syncFl(); S.fl.forEach(x => { x.crop = fl; x.prog = 1; });
    S.helpers[0].stations = ['coop', 'flowers', 'hive']; S.helpers[0].flSeed = 'same'; syncHelpers?.();
    const hit = new Set(), o = plotAct; window.plotAct = (i, a, w, ...r) => { if (w === 'fl' && a === 'harvest') hit.add(i); return o(i, a, w, ...r); };
    for (let k = 0; k < 900; k++) { step(.1); S.coop.eggs = 3; S.fl.forEach((x, i) => { if (hit.has(i) && x.crop) x.prog = 1; }); }   // яйца копятся всё время, собранная грядка снова созревает сразу
    return [S.fl.length, hit.size];
  });
  const ok = [['собраны все грядки цветов (' + r[1] + ' из ' + r[0] + ')', r[0] > 0 && r[1] === r[0]]];
  for (const [n, v] of ok) console.log(v ? '✓' : '✗', n);
  await b.close(); console.log(JSON.stringify(errs));
  process.exit(ok.every(x => x[1]) && !errs.length ? 0 : 1);
})();
