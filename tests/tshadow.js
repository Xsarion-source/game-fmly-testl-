// мягкие тени построек без ctx.filter (Safari на iPhone его не умеет): NOFILTER=1 выключает ctx.filter, как на iPhone
const GAME = 'file://' + (process.env.GAMEF || require('path').resolve(__dirname, '../src/index.html')) + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  if (process.env.NOFILTER) await p.addInitScript(() => { for (const C of [CanvasRenderingContext2D, self.OffscreenCanvasRenderingContext2D]) if (C) Object.defineProperty(C.prototype, 'filter', { get() { return 'none'; }, set() {} }); });
  const save = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/' + (process.env.LV || 'lv7') + '.json', 'utf8')); save.tut = { done: 1 }; save.started = true;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); localStorage.setItem('farm-pal', 'off'); }, JSON.stringify(save)); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { closeNight(); setPal('off'); S.night = false; S.t = DAY_LEN * .4; NEAR = null; timeScale = 0; $('toast').classList.remove('show'); });
  await p.waitForTimeout(800); if (!(await p.evaluate(() => BLUR_C.size))) errs.push('no blur cache'); await p.screenshot({ path: OUT + 'shadow_' + (process.env.TAG || 'new') + '.png' });
  await b.close(); console.log(errs);
})();
