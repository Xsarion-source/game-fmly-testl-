// Ряд всех построек в одном масштабе: node tools/lineup/lineup.js [out.png] [путь к игре]; ONLY=Кухня,Сыроварня — только эти — для сверки высот зданий
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || path.resolve(__dirname, '../../tests/out/lineup.png');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + (process.argv[3] || path.resolve(__dirname, '../../src/index.html'))); await p.waitForTimeout(600);
  const o = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../tests/fixtures/save.json'), 'utf8')); o.tut = { done: 1 }; o.started = true;
  Object.assign(o.up, { kitchen: 1, weave: 1, fold: 1, sty: 1, feedmill: 1, dairy: 1, dhouse: 0, coop: 1, barn: 1, butcher: 0, bakery: 1, press: 1, floral: 1, mill: 1, store: 1, house: 0, fridge: 0, east: 1 });
  await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(o)); await p.reload(); await p.waitForTimeout(1500);
  const data = await p.evaluate(([ONLY, PERSON, KK]) => {
    noSave = true; tick = () => {}; S.night = false;
    const K = KK || 1.6, list = [];
    const D = k => decor.find(d => d.kind === k);
    const only = ONLY ? ONLY.split(',') : null;
    const one = (name, fn, d) => { if (only && !only.includes(name)) return;
      const c = document.createElement('canvas'); c.width = 1400; c.height = 1100; const g = c.getContext('2d');
      const save = ctx; ctx = g;
      try {
        const a = d ? lift(d.x, d.y, 0) : { x: 0, y: 0 }, off = d?.g ? isoG(d.g, 0, 0) : { x: 0, y: 0 };
        ctx.setTransform(K, 0, 0, K, 700 - (a.x + off.x) * K, 700 - (a.y + off.y) * K);
        ctx.translate(off.x, off.y); fn();
      } catch (e) { list.push({ name, err: String(e) }); } finally { ctx = save; }
      // обрезаем по непрозрачным пикселям
      const im = g.getImageData(0, 0, 1400, 1100).data; let x0 = 1400, y0 = 1100, x1 = 0, y1 = 0;
      for (let y = 0; y < 1100; y++) for (let x = 0; x < 1400; x++) if (im[(y * 1400 + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 > x0) list.push({ name, c, x0, y0, x1, y1 });
    };
    const t = performance.now();
    const set = o => Object.assign(S.up, o);
    one('Кухня', () => drawKitchen(KITCHEN_B.x, KITCHEN_B.y), { x: KITCHEN_B.x, y: KITCHEN_B.y });
    set({ fridge: 1 }); one('Кухня с холодильником', () => drawKitchen(KITCHEN_B.x, KITCHEN_B.y), { x: KITCHEN_B.x, y: KITCHEN_B.y }); set({ fridge: 0 });
    one('Ткацкая', () => drawWeave(WEAVE_B.x, WEAVE_B.y), { x: WEAVE_B.x, y: WEAVE_B.y });
    one('Кормоцех', () => drawFeedMill(D('fmill'), t), D('fmill'));
    one('Сыроварня', () => drawDairy(D('dairy'), t), { x: 18, y: 9, g: D('dairy').g });
    set({ dhouse: 1 }); one('Молочный дом', () => drawDairy(D('dairy'), t), { x: 18.5, y: 9.5, g: D('dairy').g }); set({ dhouse: 0 });
    one('Курятник', () => drawCoop(), { x: 7, y: 8.5 });
    one('Коровник', () => drawBarn(), { x: 15, y: 2 });
    one('Свинарник', () => drawSty(D('styB')), D('styB'));
    one('Овчарня', () => drawFold(FOLD.x, FOLD.y, 'b'), { x: FOLD.x, y: FOLD.y });
    one('Гараж', () => drawGarage(D('garage').x, D('garage').y), D('garage'));
    one('Соки и варенье', () => drawPress(D('press'), t), D('press'));
    one('Букетная', () => drawFloral(D('floral'), t), D('floral'));
    set({ hive: 4 }); one('Пасека', () => decor.filter(d => d.kind === 'hive').sort((a, b) => a.z - b.z).forEach(d => drawHive(d, t)), { x: -12.5, y: 11.5 });
    one('Пекарня', () => drawBakery(D('bakery'), t), { x: 5, y: 3, g: D('bakery').g });
    one('Мельница', () => drawMill(D('mill'), t), D('mill'));
    one('Дом фермера', () => drawHouse(D('house'), t), D('house'));
    set({ resto: 1 }); one('Ресторан', () => drawResto(), { x: RHALL.x0, y: RHALL.y0 }); set({ resto: 0 });
    set({ station: 1 }); one('Вокзал', () => drawStation(), { x: 44, y: -13 }); set({ station: 0 });
    one('Амбар-склад', () => drawStoreBarn(D('storeBarn')), D('storeBarn'));
    // ряды по ширине до 1900 px, в каждом ряду — по нижнему краю (земле)
    const ok = list.filter(x => x.c), pad = 18, MAXW = 1900, rowH = Math.max(...ok.map(x => x.y1 - x.y0)) + 44, rows = [[]]; let w0 = pad;
    for (const it of ok) { const w = it.x1 - it.x0 + pad; if (w0 + w + (PERSON ? 40 : 0) > MAXW && rows.at(-1).length) { rows.push([]); w0 = pad; } rows.at(-1).push(it); w0 += w + (PERSON ? 40 : 0); }
    const W = Math.max(...rows.map(rw => rw.reduce((a, x) => a + x.x1 - x.x0 + pad + (PERSON ? 40 : 0), pad))), H = rowH * rows.length;
    const R = document.createElement('canvas'); R.width = W; R.height = H; const r = R.getContext('2d'); r.fillStyle = '#cfe8b4'; r.fillRect(0, 0, W, H);
    r.font = 'bold 15px sans-serif'; r.textAlign = 'center'; r.fillStyle = '#3b2416';
    rows.forEach((rw, i) => { let x = pad; const base = rowH * (i + 1) - 30; r.fillStyle = 'rgba(60,40,20,.25)'; r.fillRect(0, base, W, 1); r.fillStyle = '#3b2416';
      for (const it of rw) { const w = it.x1 - it.x0, h = it.y1 - it.y0; r.drawImage(it.c, it.x0, it.y0, w + 1, h + 1, x, base - h, w + 1, h + 1); r.fillText(it.name, x + w / 2, base + 20); x += w + pad;
        if (PERSON) { const sv = ctx; ctx = r; r.save(); r.setTransform(K, 0, 0, K, x + 6, base - 6); drawPerson({ x: 0, y: 0, moving: false, phase: 0 }, { shirt: '#5b8def', shirtDark: '#4a70c0', pants: '#3b4a6b', skin: '#f2c49b', hair: '#6b3e1f' }, true); r.restore(); ctx = sv; r.font = 'bold 15px sans-serif'; r.textAlign = 'center'; r.fillStyle = '#3b2416'; x += 40; } } });
    return { url: R.toDataURL('image/png'), errs: list.filter(x => x.err).map(x => x.name + ': ' + x.err), sz: ok.map(x => x.name + ' ' + (x.x1 - x.x0) + 'x' + (x.y1 - x.y0)) };
  }, [process.env.ONLY || "", !!process.env.PERSON, +process.env.K || 0]);
  fs.writeFileSync(out, Buffer.from(data.url.split(',')[1], 'base64'));
  console.log(out, data.errs, errs, process.env.SZ ? data.sz : ''); await b.close();
})();
