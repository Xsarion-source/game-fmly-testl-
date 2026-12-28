// Деревья качаются в ветреный день — только видимые и только на открытой земле фермы и в двух клетках вокруг (сад, двор, купленные зоны).
// Пока карта и так рисуется целиком (едет камера, идут люди), дерево просто рисуется с наклоном — это ничего не стоит.
// Карта замерла — как с водой: один полный кадр с «окошками» (arm). Дойдя до дерева, запоминаем, что нарисовано позади него (back), и вырезаем в карте прямоугольник; всё, что ближе дерева, ложится поверх окошка обычным порядком.
// Дальше карту не трогаем: под ней слой lay, где 16 раз в секунду рисуются только окошки: фон и дерево с наклоном.
const SWAY = (() => {
  const lay = document.createElement('canvas'), g = lay.getContext('2d'), pool = []; let W = [], last = 0, shown = false, near = null, nk = '', live = false, still = /still/.test(location.hash);
  lay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;visibility:hidden'; cv.before(lay);
  const now = () => (o.time ?? performance.now()) / 1000, MAX = .17, WAVE = .11;
  // ветер один на всех: длинная волна слева направо, как летят листья. Дерево чуть склонено по ветру и медленно ходит около этого наклона (период ~6 с); у соседей разница едва заметна, своё у дерева — лишь капля силы и сдвига (просьба пользователя 28.12: спокойно, без суеты)
  // Раз в 10–17 с — порыв (LITE.gust — когда, с какой силой): фронт идёт слева направо, дерево резко клонится, пружинит назад и затихает
  const own = (x, y) => { const v = Math.sin(x * 12.99 + y * 78.23) * 43758.5; return v - Math.floor(v); }, kick = u => { if (u <= 0 || u > 6) return 0; if (u < .6) { u /= .6; return u * u * (3 - 2 * u); } u -= .6; return Math.exp(-.85 * u) * (.25 + .75 * Math.cos(3 * u)) + .07 * Math.exp(-1.1 * u) * Math.sin(9 * u); };
  const blow = (t, x, y) => { let k = 0; const T = t - LITE.front(x - y) - own(x, y) * .15; for (const i of [Math.floor(T / LITE.GUST) - 1, Math.floor(T / LITE.GUST)]) { const [t0, a] = LITE.gust(i); k += a * kick(T - t0); } return k; };
  const tilt = (x, y) => { const q = own(x, y), n = now(), t = n - (x - y) * WAVE - q * .35, b = blow(n, x, y); if (Math.abs(b) > .06) hot = n; return (1 - LITE.nightK()) * (.9 + q * .2) * ((.75 + .25 * Math.sin(t * .37)) * (.02 + .02 * Math.sin(t * 1.05)) + .09 * b); }; let hot = -9;
  const put = w => { const { e, a, p } = w, k = tilt(w.x, w.y), h = a.w * e.naturalHeight / e.naturalWidth; ctx.save(); ctx.transform(1, 0, -k, 1, k * p.y, 0); dimg(e, p.x - a.w * a.ax, p.y - a.w * a.ay, a.w, h); ctx.restore(); };   // наклон вокруг корней
  const show = v => { if (v !== shown) { shown = v; lay.style.visibility = v ? '' : 'hidden'; } };
  const o = { n: 0, cap: false, arm: false, time: null, tilt, hot: () => o.cap && now() - hot < .5,   // hot — в кадре порыв: слой рисуем вдвое чаще, чтобы рывок был плавным
    // x, y — в крупных клетках
    near: (x, y) => { const k = WK; if (!near || nk !== k) { nk = k; near = new Map(); near.z = L.zones.filter(z => z.n === 'Ферма' || FUTURE.some(F => F.name === z.n && zoneOpen(F))).map(z => { const r = z.fin.map(v => v / MS); if (z.n === 'Ферма') r[3] += 6; return r; }); }   // у фермы — и деревья через дорогу: они в одном кадре с двором
      const q = x + ',' + y; if (!near.has(q)) near.set(q, near.z.some(([a, b, c, d]) => x > a - 2 && x < c + 2 && y > b - 2 && y < d + 2)); return near.get(q); },
    over: b => { if (!o.cap) return false; const T = camT(), m = dpr * zoom; return W.some(({ r }) => T.x + b[2] * m > r[0] && T.x + b[0] * m < r[0] + r[2] && T.y + b[3] * m > r[1] && T.y + b[1] * m < r[1] + r[3]); },   // задевает ли место окошко
    begin: arm => { live = !still && !MAXV && !TOP && !START.boot && LITE.nightK() < 1 && weather() === 'wind' && !fairOn(); o.n = 0; o.arm = arm && live; W = []; if (!live && lay.width > 1) { lay.width = lay.height = 1; pool.length = 0; } },
    tree: (e, a, X, Y) => { const p = iso(X, Y), w = { e, a, p, x: X / MS, y: Y / MS }; if (!live || !o.near(w.x, w.y)) return false;
      const h = a.w * e.naturalHeight / e.naturalWidth, T = camT(), m = dpr * zoom, up = a.w * a.ay, s = up * MAX + 2, c = (v, M) => Math.max(0, Math.min(M, v));
      const x0 = c(Math.floor(T.x + (p.x - a.w * a.ax - s) * m), cv.width), y0 = c(Math.floor(T.y + (p.y - up) * m) - 1, cv.height), x1 = c(Math.ceil(T.x + (p.x + a.w * (1 - a.ax) + s) * m), cv.width), y1 = c(Math.ceil(T.y + (p.y - up + h) * m) + 1, cv.height); if (x1 <= x0 || y1 <= y0) return true;
      o.n++; if (!o.arm || ctx !== MAIN_CTX) { put(w); return true; }
      const i = W.length, b = pool[i] ||= document.createElement('canvas'); if (b.width < x1 - x0 || b.height < y1 - y0) { b.width = Math.max(b.width, x1 - x0); b.height = Math.max(b.height, y1 - y0); } const q = b.getContext('2d'); q.clearRect(0, 0, b.width, b.height); q.drawImage(cv, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(x0, y0, x1 - x0, y1 - y0); ctx.restore(); W.push(Object.assign(w, { b, r: [x0, y0, x1 - x0, y1 - y0] })); return true; },
    end: () => { o.cap = o.arm && W.length > 0; o.arm = false; if (!o.cap) { show(false); return; } if (lay.width !== cv.width || lay.height !== cv.height) { lay.width = cv.width; lay.height = cv.height; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lay.width, lay.height); } last = 0; o.draw(); show(true); },
    draw: () => { if (!o.cap) return; const t = performance.now(); if (t - last < (o.hot() ? 30 : 60)) return; last = t; const main = ctx; ctx = g; try { ctx.setTransform(1, 0, 0, 1, 0, 0); for (const w of W) ctx.clearRect(...w.r);
      for (const w of W) { const [x, y, a, b] = w.r; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(w.b, 0, 0, a, b, x, y, a, b); setWorld(); put(w); } } finally { ctx = main; } o.ms = performance.now() - t; o.ticks = (o.ticks || 0) + 1; } };
  return o;
})();
