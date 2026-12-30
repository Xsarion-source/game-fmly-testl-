// Свет времени суток, огни ночью и погода на новой карте (вставляется в inject.js по метке LIGHT).
// Свет — полупрозрачный слой прямо в кадре (source-over): вода живёт под холстом в прозрачных дырках, multiply и screen с ней не работают. Слой рисуется в маленьком холсте LQ раз меньше экрана и растягивается; днём в ясную погоду его нет совсем.
// Погода — отдельные холсты поверх карты: рисуются один раз и просто едут (анимация transform, без кода в каждом кадре) — карту ради дождя не перерисовываем.
const LITE = (() => {
  const LQ = 8, c = document.createElement('canvas'), g = c.getContext('2d'), sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  // огни: точки на картинке постройки, если уменьшить её до 380 по ширине: [x, y, радиус, сила]; у построек со стадиями — список на каждую; теплицы ночью тёмные — так решил пользователь
  const W = 26, P0 = { 'Вокзал': [[43, 228], [73, 240], [158, 285], [190, 296], [271, 278], [270, 211, 18], [112, 262, 34], [152, 104, 20, .6], [190, 104, 20, .6]],
    'Дом': [[[74, 257], [160, 300], [219, 295], [289, 257], [256, 222, 18]], [[70, 243], [163, 285], [229, 290], [295, 253], [264, 212, 18], [145, 258, 40]], [[83, 185], [173, 234], [171, 285], [271, 208], [266, 158, 18], [127, 205, 30], [146, 268, 44]]],
    'Курятник': [[55, 210], [145, 252], [200, 283], [121, 232, 44]], 'Коровник': [[[69, 182], [275, 158, 42]], [[69, 182], [275, 158, 42], [300, 245, 38]]], 'Пресс (соки)': [[277, 187], [120, 200, 52, .8]], 'Букеты': [[110, 205, 44], [284, 190, 50]], 'Кухня': [[130, 175, 50]], 'Ткацкая': [[120, 185, 46], [147, 115, 32]], 'Винодельня': [[180, 180]],
    'Пекарня': [[267, 202, 58], [100, 190, 40]], 'Свинарник': [[60, 150], [181, 210], [95, 165, 32], [142, 190, 32]], 'Гараж': [[72, 170, 56], [233, 205], [297, 170]], 'Кормоцех': [[104, 150], [230, 150, 32], [238, 232]], 'Мельница': [[115, 218], [218, 205], [136, 295, 46]], 'Склад': [[72, 168], [192, 225], [130, 195, 50, .6]], 'Овчарня': [[60, 150], [170, 215], [235, 200], [306, 165], [118, 215, 40]],
    'Молочный дом': [[[72, 240], [152, 280], [110, 158], [262, 170], [262, 285, 34]], [[160, 235], [224, 250], [262, 150], [260, 208, 46]]], 'Коптильня': [[55, 198], [146, 242], [275, 215]], 'Гостевой домик': [[140, 122], [298, 215], [294, 148, 20], [165, 205, 50]] };
  const glows = () => { const o = [], add = (x, y, r, a = 1) => o.push([x, y, r, a]);
    for (const it of boxes) { const A = L.sprites[it.n], p = P0[it.n]; if (!A || !p) continue; const s = A.stages ? stgN(A.key || 'house', A.stages.length, 0) : 0, G = A.stages ? A.stages[s] : A, [x0, , x1, y1] = R(it), dw = (x1 - x0) * 32 / (G.span || A.span), dh = dw * (G.ratio || A.ratio), q = iso(x1, y1), k = dw / 380;
      for (const [x, y, r = W, a] of A.stages ? p[s] || [] : p) add(q.x - G.ax * dw + x * k, q.y - G.ay * dh + y * k, r * k, a); }
    { const it = boxes.find(b => ST && b.n === ST.n); if (it) { const [, , x1, y1] = R(it), K = ST.K, C = iso(x1, y1 - .15), s = stgN('stall', 6), X = v => C.x + (v - ST.base[0] - 62) * K, Y = v => C.y + (v - ST.base[1] + 31) * K; add(X(480), Y(700), 420 * K, .75); if (s === 6) add(X(776), Y(566), 170 * K); } }
    for (const it of gates) { const A = L.gateArt[it.n], ad = it.n === 'Рекламный щит'; if (!ad && it.n !== 'Фонарь' || ad && stgN(A.key, A.stages.length) < 4) continue; const S1 = gStage(A), [x, y] = S1.at || A.at, e = A.e ?? .45, q = iso(x + e, y + e), X = q.x - S1.a[0] * S1.s, Y = q.y + (ad ? 164 : 117) * S1.s - S1.a[1] * S1.s; add(X + 27 * S1.s, Y, ad ? 70 : 90); if (!ad) add(X + 40 * S1.s, Y + 250 * S1.s, 170, .55); }
    return o; };
  const blob = (r, gr, b) => { const q = document.createElement('canvas'), n = q.width = q.height = 64, x = q.getContext('2d'), d = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [t, a] of [[0, 1], [.25, .8], [.55, .3], [.8, .07], [1, 0]]) d.addColorStop(t, `rgba(${r},${gr},${b},${a})`); x.fillStyle = d; x.fillRect(0, 0, n, n); return q; }, HOLE = blob(0, 0, 0), WARM = blob(255, 176, 74), SUN = blob(255, 190, 84);
  // ночь и рассвет приходят плавно, за NT мс
  const NT = 1600; let nt = null, from = 0, at = -1e9; const nightK = () => { const to = S.night ? 1 : 0; if (nt === null || START.boot) { nt = from = to; at = -1e9; } if (nt !== to) { from = k0; nt = to; at = performance.now(); } return k0 = from + (nt - from) * sm(0, NT, performance.now() - at); }; let k0 = 0;
  const wx = () => S.night || MAXV ? 'sun' : weather();
  // слои света по порядку: [цвет, сила]
  const layers = () => { if (MAXV) return []; const f = S.started ? Math.min(1, S.t / DAY_LEN) : 0, n = nightK(), d = 1 - n, w = weather(), win = season().id === 'winter' ? .7 : 1, dusk = sm(.7, .98, f);
    return [[[255, 222, 160], .1 * (1 - sm(.03, .22, f)) * win * d], [[70, 104, 160], .13 * (1 - sm(0, .14, f)) * d], [[255, 184, 92], .12 * sm(.6, .84, f) * (1 - .6 * dusk) * win * d], [[24, 34, 86], .47 * dusk * d],
      [[58, 78, 112], (w === 'rain' ? .2 : w === 'snow' ? .1 : w === 'wind' && win < 1 ? .1 : 0) * d], [[16, 24, 78], .56 * n]]; };
  const mix = () => { let r = 0, gr = 0, b = 0, a = 0; for (const [[x, y, z], k] of layers()) { r = r * (1 - k) + x * k; gr = gr * (1 - k) + y * k; b = b * (1 - k) + z * k; a = a * (1 - k) + k; } return a < .008 ? null : [r / a, gr / a, b / a, a].map((v, i) => i < 3 ? Math.round(v) : +v.toFixed(2)); };
  const lampK = () => { if (MAXV) return 0; const n = nightK(), f = S.started ? Math.min(1, S.t / DAY_LEN) : 0; return Math.max(n, .9 * sm(.74, .92, f) * (1 - n)); };   // первые огни — в сумерках
  let cur = null, css = '', key = '';
  const o = { nightK, sig: () => { const m = mix(); return m ? m.join() : ''; },
    // весь слой на экран; считаем его только в полном кадре: клочок вокруг поезда или грузовика берёт готовый, иначе на границе был бы виден другой оттенок
    paint: () => { if (TOP) return; if (!PASS && !o.part) { cur = mix(); css = cur ? `rgba(${cur})` : ''; const lk = lampK(), hot = wx() === 'heat', w = Math.ceil(cv.width / LQ), h = Math.ceil(cv.height / LQ), q = [css, lk.toFixed(2), hot, w, h, lk ? [cam.x, cam.y, zoom, P.x, P.y] : ''].join(); o.on = !!cur || hot;
        if (o.on && q !== key) { key = q; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; g.fillStyle = css || 'transparent'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
          if (hot) { const r = Math.max(w, h); g.globalAlpha = .34; g.drawImage(SUN, w * .85 - r, -h * .1 - r, r * 2, r * 2); }
          if (lk > .02) { const T = camT(), m = dpr * zoom / LQ, all = glows().map(([x, y, r, a]) => [T.x / LQ + x * m, T.y / LQ + y * m, r * m * 1.5, a]).filter(([x, y, r]) => x > -r && y > -r && x < w + r && y < h + r);
            g.globalCompositeOperation = 'destination-out'; for (const [x, y, r, a] of all) { g.globalAlpha = .8 * lk * a; g.drawImage(HOLE, x - r, y - r, r * 2, r * 2); }
            g.globalCompositeOperation = 'source-over'; for (const [x, y, r, a] of all) { g.globalAlpha = .62 * lk * a; g.drawImage(WARM, x - r, y - r, r * 2, r * 2); }
            // огонёк фермера: тёплое пятно лежит на земле у ног, а сам фермер — в просвете: ни ночь, ни свет его не закрывают
            const F = iso(P.x, P.y), fx = T.x / LQ + F.x * m, fy = T.y / LQ + F.y * m, spot = (im, a, dy, rx, ry) => { g.globalAlpha = a * lk; g.drawImage(im, fx - rx * m, fy + (dy - ry) * m, rx * 2 * m, ry * 2 * m); };
            g.globalCompositeOperation = 'destination-out'; spot(HOLE, .6, 0, 190, 100); g.globalCompositeOperation = 'source-over'; spot(WARM, .3, 0, 170, 85);
            g.globalCompositeOperation = 'destination-out'; spot(HOLE, .85, -56, 62, 105); g.globalCompositeOperation = 'source-over'; } } }
      if (!o.on) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, c.width * LQ, c.height * LQ); ctx.restore(); },
    // лодка и дым живут своими холстами поверх карты — тот же оттенок по их рисунку
    css: () => css,   // чем подкрашивать: сменился — свой холст перерисовать
    tint: (x, w, h) => { if (!css) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-atop'; x.fillStyle = css; x.fillRect(0, 0, w, h); x.restore(); } };
  // ---- погода
  let box = null, wkey = '', tm = 0; const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  // слой осадков: плитка w×h повторяется, слой за dur секунд сдвигается ровно на плитку — шва и рывка нет. q — чёткость холста, n — сколько капель в плитке
  const sheet = (w, h, q, n, dur, drop, dx = w) => { const e = document.createElement('canvas'), x = e.getContext('2d'), Wd = cw + w, H = ch + h; e.width = Math.ceil(Wd * q); e.height = Math.ceil(H * q); e.style.cssText = `position:absolute;left:${-w}px;top:${-h}px;width:${Wd}px;height:${H}px;will-change:transform`;
    const s = document.createElement('canvas'), y = s.getContext('2d'); s.width = Math.round(w * q); s.height = Math.round(h * q); y.scale(s.width / w, s.height / h); for (let i = 0; i < n; i++) for (const a of [-w, 0, w]) for (const b of [-h, 0, h]) { y.save(); y.translate(rnd(i, 2) * w + a, (i + rnd(i, 1)) / n * h + b); drop(y, i); y.restore(); }
    for (let a = 0; a < e.width; a += s.width) for (let b = 0; b < e.height; b += s.height) x.drawImage(s, a, b); box.append(e); e.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${dx}px,${h}px,0)` }], { duration: dur * 1000, iterations: Infinity }); return e; };
  const rain = (L1, lw, a) => (x, i) => { const l = L1 * (.75 + rnd(i, 3) * .5); x.strokeStyle = `rgba(226,238,255,${a})`; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(.36 * l, l); x.stroke(); };
  const flake = (r0, r1, a, k = 1) => (x, i) => { x.fillStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.ellipse(0, 0, (r0 + rnd(i, 4) * r1) * k, r0 + rnd(i, 4) * r1, .6, 0, 7); x.fill(); };
  // ветер: с каждым порывом четыре листа летят по одному с промежутками (как было в прежней графике). Порывы — один на отрезок в GUST секунд, со случайным сдвигом и силой; фронт идёт по карте слева направо (front — задержка по u = x − y в крупных клетках), по нему же клонятся деревья (sway.js)
  o.GUST = 13; o.gust = i => [i * o.GUST + rnd(i % 997, 11) * 4, .8 + rnd(i % 997, 12) * .4]; o.front = u => u * .09;
  const next = () => { const t = performance.now() / 1000, d = o.front((cam.x - cw / 2 / zoom) / 32 / MS); let i = Math.floor((t - d) / o.GUST) - 1; while (o.gust(i)[0] + d < t + .05) i++; tm = setTimeout(gust, (o.gust(i)[0] + d - t) * 1000); };
  const gust = () => { clearTimeout(tm); if (!box) return; box.replaceChildren(); const C = { spring: ['#d9f08a', '#a6d85a'], summer: ['#cfe86a', '#9fd14a'], autumn: ['#f6b23a', '#e0662a'] }[season().id] || ['#d9f08a', '#a6d85a'];
    if (!document.hidden) for (let i = 0; i < 4; i++) { const e = document.createElement('canvas'), x = e.getContext('2d'); e.width = e.height = 60; e.style.cssText = 'position:absolute;left:-10px;top:-10px;width:20px;height:20px;will-change:transform;opacity:0'; x.scale(3, 3); x.translate(10, 10);
      x.beginPath(); x.moveTo(-7, 0); x.quadraticCurveTo(0, -5.5, 7, 0); x.quadraticCurveTo(0, 5.5, -7, 0); x.fillStyle = C[i % 2]; x.fill(); x.strokeStyle = 'rgba(60,40,20,.75)'; x.lineWidth = 1.2; x.stroke(); x.beginPath(); x.moveTo(-6, 0); x.lineTo(6, 0); x.lineWidth = .8; x.stroke();
      const y0 = (.15 + Math.random() * .65) * ch, K = []; for (let j = 0; j <= 32; j++) { const u = j / 32; K.push({ opacity: 1, transform: `translate3d(${(-20 + u * (cw + 40)).toFixed(1)}px,${(y0 + Math.sin(u * 6 + i) * 16 + u * 30).toFixed(1)}px,0) rotate(${(u * 8 + i).toFixed(2)}rad) scale(1,${(.55 + .45 * Math.sin(u * 12 + i)).toFixed(2)})` }); }
      box.append(e); e.animate(K, { duration: 3200, delay: i * 900 + Math.random() * 500 }); }
    next(); };
  o.sky = () => { const w = START.boot || TOP ? 'sun' : wx(), k = w + (w === 'sun' || w === 'heat' ? '' : [season().id, cw, ch].join()); if (k === wkey) return; wkey = k; clearTimeout(tm);
    if (box) { const b = box; box = null; b.style.opacity = 0; setTimeout(() => b.remove(), 1500); } if (w === 'sun' || w === 'heat') return;
    box = document.createElement('div'); box.className = 'wx'; box.dataset.w = w; box.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;transition:opacity 1.4s;opacity:0'; $('hud').before(box); { const b = box; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.opacity = 1; })); }
    if (w === 'rain') { sheet(115.2, 320, 1, 9, 1.05, rain(9, 1.1, .5)); sheet(144, 400, 1.5, 11, .88, rain(15, 1.6, .72)); }
    else if (w === 'snow') { sheet(180, 260, 1, 14, 8.5, flake(1.1, 1.1, .75), 0); sheet(230, 340, 1.5, 16, 7, flake(1.8, 1.8, .92), 0); }
    else if (season().id === 'winter') { sheet(200, 200, 1, 16, 1.9, flake(1, 1.2, .75, 1.5)); sheet(300, 270, 1.5, 24, 1.7, flake(1.5, 1.8, .92, 1.6)); }
    else next(); };
  return o;
})();
