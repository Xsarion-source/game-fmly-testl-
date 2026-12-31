// окна под пальцем (настоящие касания): листается только то, где есть что листать; потянул вниз от верха — окно закрылось. SRC=файл — проверить другую сборку
const path = require('path'), GAME = 'file://' + path.resolve(process.env.SRC || path.resolve(__dirname, '../src/index.html')) + '#play', OUT = path.resolve(__dirname, 'out') + '/';
require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'), LV = require('fs').readFileSync(path.resolve(__dirname, 'fixtures/stages/lv12.json'), 'utf8');
(async () => {
  const b = await chromium.launch(), errs = [];
  await Promise.all([[402, 874, 62, 34], [375, 667, 20, 0]].map(async ([w, h, top, bot]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(), cd = await c.newCDPSession(p);
    await cd.send('Emulation.setSafeAreaInsetsOverride', { insets: { top, bottom: bot, left: 0, right: 0 } });
    p.on('pageerror', e => errs.push(e.message)); const ok = (v, t, r) => { console.log(v ? '✓' : '✗', w + 'x' + h, t, JSON.stringify(r)); if (!v) errs.push(w + ' ' + t); };
    await p.goto(GAME); await p.waitForTimeout(500);
    await p.evaluate(t => { const o = JSON.parse(t); o.tut = { done: 1 }; o.started = true; localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem('farm-save-v2', JSON.stringify(o)); localStorage.setItem = () => {}; }, LV);
    await p.reload(); await p.waitForTimeout(1200);
    await p.addStyleTag({ content: `#overlay { top: ${top}px !important; }` });   // как на iPhone: окно ниже строки состояния, а vh считается от всего экрана
    const open = f => p.evaluate(async f => { closeNight(); await new Promise(r => setTimeout(r, 80)); (0, eval)(f); await new Promise(r => setTimeout(r, 450)); }, f);
    const drag = async (sel, dy) => { const [x, y] = await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, Math.min(r.y + r.height / 2, innerHeight - 60)]; }, sel);
      const t = (type, d) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: y + d }] });
      await t('touchStart', 0); for (let i = 1; i <= 12; i++) { await t('touchMove', dy * i / 12); await p.waitForTimeout(16); } await t('touchEnd'); await p.waitForTimeout(350);
      return p.evaluate(() => ({ open: document.getElementById('overlay').classList.contains('show'), win: Math.round(document.getElementById('sheet').scrollTop), list: Math.round(document.querySelector('#sheet .svg')?.scrollTop || 0) })); };
    let r;
    await open('openStall()'); r = await p.evaluate(() => { const s = document.getElementById('sheet'); return s.scrollHeight - s.clientHeight; }); if (h > 700) ok(r <= 0, 'лавка влезает в окно', r); const small = r > 14;
    if (!small) { r = await drag('.svh', -150); ok(r.open && !r.win, 'лавка: тянем вверх за прилавок — стоит', r); }
    r = await drag('.svg', -120); ok(r.open && !r.win && r.list > 20, 'лавка: список склада листается', r); if (h > 700) await p.screenshot({ path: OUT + 'tdrag.png' });
    r = await drag('.svg', 60); ok(r.open, 'лавка: список листается обратно, окно не закрылось', r);
    await open('openStall()'); r = await drag('.svh', 160); ok(!r.open, 'лавка: потянули вниз — закрылась', r);
    await open('openMail()'); r = await p.evaluate(() => { const s = document.getElementById('sheet'); return s.scrollHeight - s.clientHeight; }); if (h > 700) ok(r <= 0, 'почта влезает в окно', r);
    await open('openFairPack()'); r = await p.evaluate(() => { const s = document.getElementById('sheet'), q = s.querySelector('.fq'); return [!!q, s.scrollHeight - s.clientHeight]; }); if (h > 700) ok(r[0] && r[1] <= 0, 'ярмарка влезает в окно', r);
    await open('openHelpers()'); r = await drag('#sheet', -150); ok(r.open && !r.win, 'команда: листать нечего — стоит', r);
    await open('openMenu()'); r = await drag('#sheet', -200); ok(r.open && r.win > 80, 'меню листается', r);
    r = await drag('#sheet', 60); ok(r.open, 'меню листается обратно, не закрываясь', r);
    await open('openMenu()'); r = await drag('#sheet', 160); ok(!r.open, 'меню сверху вниз — закрылось', r);
  }));
  console.log('errors', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
