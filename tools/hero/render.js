// Лист кадров фермера: 8 сторон × (12 фаз шага + стойка). node tools/hero/render.js <папка> <стороны 0,1,…> — снимает кадры; python3 tools/hero/pack.py <папка> — собирает лист.
// Сторона i смотрит на i*45° (0 — на нас, 2 — вправо, 4 — от нас, 6 — влево). Голова в ракурсах лицом чуть довёрнута к зрителю, как на рисунке.
const { chromium } = require('playwright'), fs = require('fs'), [out, dirs] = process.argv.slice(2), D = __dirname + '/', FIG = 260, N = 12, PITCH = 16;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e).slice(0, 900))); fs.mkdirSync(out, { recursive: true });
  await p.setContent('<canvas id=c></canvas><canvas id=o></canvas>'); await p.addScriptTag({ content: fs.readFileSync(D + 'hero.js', 'utf8') + ';Object.assign(window,{Hero,pose,angles,prepare});' });
  const path = await p.evaluate(([G, FIG]) => { const SS = 3, s = FIG / 1.7 * SS, W = Math.ceil(1.06 * s / SS) * SS, H = Math.ceil(1.9 * s / SS) * SS; window.G = prepare(G); window.h = new Hero(document.getElementById('c'), W, H, s); const o = document.getElementById('o'); o.width = W / SS; o.height = H / SS; window.o = o; return G.path; }, [JSON.parse(fs.readFileSync(D + 'gait.json')), FIG]);
  for (const d of dirs.split(',').map(Number)) for (let i = 0; i <= N; i++) {
    const u = await p.evaluate(([d, i, N, PITCH]) => { const a = d > 4 ? d * 45 - 360 : d * 45, ch = Math.abs(a) < 100 ? -a * .36 : 0; h.draw(pose(angles(i < N ? 'walk' : 'idle', i < N ? i / N : 0, G), ch), a, PITCH); const x = o.getContext('2d'); x.clearRect(0, 0, o.width, o.height); x.imageSmoothingQuality = 'high'; x.drawImage(h.cv, 0, 0, o.width, o.height); return o.toDataURL(); }, [d, i, N, PITCH]);
    fs.writeFileSync(`${out}/${d}_${String(i).padStart(2, '0')}.png`, Buffer.from(u.split(',')[1], 'base64'));
  }
  fs.writeFileSync(`${out}/info.json`, JSON.stringify({ path, FIG, N, PITCH })); console.log('ok', dirs); await b.close();
})();
