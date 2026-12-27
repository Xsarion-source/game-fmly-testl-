// node tools/blockout/core.js → core.json: какие картинки бывают в кадре в каждом сезоне (p, s, a, w). Объезжает всю карту болванки и запоминает, что рисовалось.
// Запускать после новой картинки, потом ещё раз build.js: до старта грузится только то, что нужно сезону. Большая буква — видно сразу у дома, без этого ферма не откроется; маленькая — догружается, пока открыто меню. Чего в core.json нет — грузится сразу (безопасно, но дольше).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), dist = path.resolve(__dirname, '../../dist'), ART = JSON.parse(fs.readFileSync(path.join(dist, 'art.json'), 'utf8'));
(async () => {
  const f = path.join(dist, '_core.html'); fs.writeFileSync(f, fs.readFileSync(path.join(dist, 'blockout.html'), 'utf8').replace('const sowable =', 'window.T={get ok(){return gDone&&!PEND.size}};const sowable ='));
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), out = {}, near = {};
  await Promise.all(['p', 's', 'a', 'w'].map(async (s, i) => {
    const p = await b.newPage({ viewport: { width: 1150, height: 560 }, deviceScaleFactor: 1 }); p.on('pageerror', e => console.log(s, String(e).slice(0, 200)));
    await p.addInitScript(() => { window.SEEN = new Set(); const see = im => { const m = im instanceof HTMLImageElement && im.src.match(/a\/([0-9a-f]{10})\.webp/); if (m) SEEN.add(m[1]); };
      const d = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) { see(im); return d.call(this, im, ...a); };
      const t = WebGL2RenderingContext.prototype.texImage2D; WebGL2RenderingContext.prototype.texImage2D = function (...a) { see(a[a.length - 1]); return t.apply(this, a); }; });
    await p.goto('file://' + f + '#play&max&season' + (i + 1)); await p.waitForFunction(() => window.BLK && T.ok, null, { timeout: 60000 }); let late = 0; near[s] = new Set(await p.evaluate(() => [...SEEN]));
    await p.setViewportSize({ width: 560, height: 1150 }); await p.waitForTimeout(700); await p.waitForFunction(() => T.ok, null, { timeout: 20000 }); (await p.evaluate(() => [...SEEN])).forEach(n => near[s].add(n)); await p.setViewportSize({ width: 900, height: 540 }); await p.waitForTimeout(200);   // первый кадр: телефон на боку и стоя, с запасом
    for (let v = -2600; v <= 3000; v += 1700) for (let u = -4400; u <= 6000; u += 2600) { await p.evaluate(([u, v]) => { updateCam = () => {}; camFree = true; zoom = .3; cam.x = u; cam.y = v; clampCam(); lastDraw = -1e9; drawSig = NaN; }, [u, v]); await p.waitForTimeout(200); await p.waitForFunction(() => T.ok, null, { timeout: 8000 }).catch(() => late++); await p.waitForTimeout(100); }
    const all = await p.evaluate(() => [...SEEN]); out[s] = new Set(all); console.log(s, 'у дома:', near[s].size, 'на всей карте:', out[s].size, 'из', ART.length, late ? 'не дождались видов: ' + late : ''); await p.close();
  }));
  await b.close(); fs.unlinkSync(f); const R = {}; for (const [n, , , P] of ART) R[P] = ['p', 's', 'a', 'w'].filter(s => out[s].has(n)).map(s => near[s].has(n) ? s.toUpperCase() : s).join('');
  fs.writeFileSync(path.join(__dirname, 'core.json'), JSON.stringify(R, null, 0).replace(/,"/g, ',\n"')); console.log('никогда не видны:', Object.values(R).filter(v => !v).length);
})();
