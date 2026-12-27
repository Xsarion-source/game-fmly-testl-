const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] ? 'file://' + process.argv[2] : GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(S)); o.coins = 1e7; o.day = 25; o.xp = 1e6; o.unlocked = CROPS.map(c => c.id);
    o.night = true; o.started = false; localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem = () => {}; });
  await p.reload(); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; window.toast = () => {};
    for (let n = 0; n < 6; n++) for (const k of Object.keys(UPGRADES)) if (!upLocked(k) && S.up[k] < UPGRADES[k].max) buyUpgrade(k);
    S.trees.forEach((t, i) => { if (!t.kind) Object.assign(t, { kind: 'apple', grow: 1, fruit: 0 }); });
    S.inv = { wheat: 200, sunflower: 200, milk: 60, egg: 60, flour: 40, tomato: 60, strawberry: 60, apple: 40, cheese: 10 };
    const st = [['field'], ['field'], ['coop', 'barn'], ['mill', 'dairy'], ['bakery', 'orchard', 'gh'], ['stall']];
    S.helpers.forEach((c, i) => { c.stations = st[i] || ['field']; c.feed = true; c.replant = true; c.seed = 'wheat'; c.ghReplant = true; c.ghSeed = 'tomato'; });
    S.helpers[0].zones = [0, 1]; S.helpers[1].zones = [2, 3];
    // посадить всё поле и теплицу, накормить кур/коров
    S.plots.forEach(pl => { pl.crop = 'wheat'; pl.prog = .9; }); S.gh.forEach(pl => { pl.crop = 'tomato'; pl.prog = .9; });
    window.__nf = [S.day, nextFairDay(S.day + 1)]; S.day = nextFairDay(S.day + 1); S.fair.crates = ['egg','milk','tomato','apple'].map(id => ({ id, n: CRATE })); syncFair();
    const L0 = JSON.parse(JSON.stringify(S.life));
    closeNight(); startDay(); beginClock();
    const pos0 = helpers.map(h => [h.x, h.y]); let moved = helpers.map(() => 0);
    let mid = { nf: window.__nf, after: S.day, fd: S.fairDay }; for (let i = 0; i < 175 * 20; i++) { if (i === 1500) mid = { ...mid, on: fairOn(), day: S.day, cal: fairCal(S.day), fd: S.fairDay, folk: fairFolk.length, box: fairFolk.length ? [Math.min(...fairFolk.map(f=>f.x)).toFixed(1), Math.max(...fairFolk.map(f=>f.x)).toFixed(1), Math.max(...fairFolk.map(f=>f.y)).toFixed(1)] : null, log: JSON.stringify(S.fair.log) }; step(0.05); helpers.forEach((h, k) => { if (Math.hypot(h.x - pos0[k][0], h.y - pos0[k][1]) > .5) moved[k] = 1; }); }
    const d = {}; for (const k in S.life) if (typeof S.life[k] === 'number') d[k] = S.life[k] - (L0[k] || 0);
    return { mid, fairToday: isFair(), log: JSON.stringify(S.fair.log), folk: fairFolk.length, folkBox: fairFolk.length ? [Math.min(...fairFolk.map(f=>f.x)).toFixed(1), Math.max(...fairFolk.map(f=>f.x)).toFixed(1), Math.max(...fairFolk.map(f=>f.y)).toFixed(1)] : null, life: d, stats: S.stats.served + ' served / ' + S.stats.missed + ' missed', helpersMoved: moved.join(''), prod: JSON.stringify(S.prod), bake: JSON.stringify(S.bake.out) };
  });
  console.log(JSON.stringify(r, null, 1)); console.log('errors', errs); await b.close();
})();
