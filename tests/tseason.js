// 🌱 сезонные культуры: не в сезон не сеют (нажатия по лотку семян), зимой в теплице — 🥒 и 🥬, помощник «то же» берёт то, что сейчас сеют
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const base = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv12.json', 'utf8'));
  const load = async (day, mod) => { const o = JSON.parse(JSON.stringify(base)); o.tut = { done: 1 }; o.started = true; o.day = day; o.night = false; o.unlocked = [...new Set([...o.unlocked, 'lettuce', 'cucumber', 'beet', 'pumpkin', 'corn'])]; if (mod) mod(o);
    await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(o)); await p.reload(); await p.waitForTimeout(1300);
    await p.evaluate(() => { $('overlay').classList.remove('show'); $('lvlUp').classList.remove('show'); }); };
  const tray = async () => { if (!(await p.evaluate(() => trayOpen))) { await p.locator('#plantAll').click(); await p.waitForTimeout(300); } };
  const seed = async id => { const btn = p.locator(`#seedTray .sd[onclick="pickSeed('${id}')"]`); await btn.scrollIntoViewIfNeeded(); await btn.click(); await p.waitForTimeout(200); return p.evaluate(() => ({ sel: S.sel, toast: $('toast').textContent })); };
  // осень (день 50): кукуруза не сезон, тыква — да
  await load(50);
  const au = await p.evaluate(() => ({ s: season().id, corn: noSow('corn'), pumpkin: noSow('pumpkin'), sun: noSow('sunflower'), wheat: noSow('wheat'), cuc: noSow('cucumber') }));
  console.log('осень', JSON.stringify(au)); if (au.s !== 'autumn' || !au.corn || au.pumpkin || !au.sun || au.wheat || au.cuc) errs.push('autumn rules');
  await tray(); const r1 = await seed('corn'); console.log('кукуруза осенью:', JSON.stringify(r1)); if (r1.sel === 'corn' || !r1.toast.includes('не сезон')) errs.push('corn pick');
  const r2 = await seed('pumpkin'); if (r2.sel !== 'pumpkin') errs.push('pumpkin pick');
  await p.screenshot({ path: OUT + 'season_tray.png' });
  // зима (день 70): в поле — снег, в теплице огурцы
  await load(70, o => { o.gh.forEach(x => { x.crop = null; x.prog = 0; }); });
  await tray(); const r3 = await seed('cucumber'); console.log('огурец зимой:', JSON.stringify(r3)); if (r3.sel !== 'cucumber') errs.push('cucumber pick');
  const free = await p.evaluate(() => S.gh.filter(x => !x.crop).length);
  await p.waitForTimeout(400); await p.locator('#plantAll').click(); if (await p.evaluate(() => trayOpen)) errs.push('лента не закрылась после «Засеять»'); for (let i = 0; i < 40; i++) await p.evaluate(() => { for (let k = 0; k < 20; k++) step(0.1); });
  const gh = await p.evaluate(() => S.gh.filter(x => x.crop === 'cucumber').length); console.log('в теплице огурцов', gh, 'из', free); if (!gh) errs.push('cucumber sow');
  await p.screenshot({ path: OUT + 'season_winter.png' });
  // весна (день 1 года 2 = 85): огурцы тепличные — сеют круглый год, помощник «то же» сажает их же
  await load(85);
  const sp = await p.evaluate(() => ({ cuc: noSow('cucumber'), gh: ghHelperSeed({ ghSeed: 'same' }, { last: 'cucumber' }), field: helperSeed({ seed: 'same' }, 'beet') }));
  console.log('весна', JSON.stringify(sp)); if (sp.cuc || sp.gh !== 'cucumber' || !sp.field || sp.field === 'beet') errs.push('spring helpers');
  await b.close(); console.log(errs);
})();
