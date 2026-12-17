// ВАРИАНТ 3 (16.12, выбран пользователем; бывшая проба 14). Подключать: v1.js, v2.js, v3.js.
// Густой мелкий ворс по рефу DE: ~70 узких травинок на клетку (8–14 пикс), лежат вразнобой с лёгким течением,
// у основания чуть темнее, к кончику светлее (±7%), едва заметная тень; поверх — крупные пятна света и тени.
// Травинки соседних клеток заходят друг на друга (рисуются по кусочку в каждой клетке — без швов); шахматка — в оттенке.
// Отдельных кустиков нет ни в какой сезон. Зимой травы не видно: снег с градиентом варианта 2.
// Для игры: ворс запекать в несколько готовых плиток-узоров (дорого рисовать заново при перестройке фона).
(() => {
  const rnd = (x, y, k) => hash(x * 31 + k * 7.3, y * 17 - k * 3.1);
  const prev = window.cellBevel;
  const N = 70;
  const leaves = (cx, cy) => {   // листики, «принадлежащие» клетке (cx, cy), в мировых координатах клетки
    const out = [];
    for (let k = 0; k < N; k++) {
      const u = rnd(cx, cy, k * 3 + 1), v = rnd(cy, cx, k * 3 + 2);
      const a = Math.sin((cx + u) * .5 + (cy + v) * .3) * 1.2 + (rnd(cx, cy, k + 200) - .5) * 2.6;   // течение + разброс
      out.push({ X: cx + u, Y: cy + v, a, len: 8 + rnd(cx, cy, k + 300) * 6, w: 2.4 + rnd(cy, cx, k + 400) * 1.2, f: .95 + rnd(cx, cy, k + 500) * .1, cx, cy });
    }
    return out;
  };
  const leafPath = (p, l, dy = 0) => {
    const ca = Math.cos(l.a), sa = Math.sin(l.a) * .55;   // сплющено под изометрию
    const hx = ca * l.len / 2, hy = sa * l.len / 2, nx = -Math.sin(l.a) * l.w / 2, ny = Math.cos(l.a) * l.w / 2 * .55;
    const A = { x: p.x - hx, y: p.y - hy + dy }, B = { x: p.x + hx, y: p.y + hy + dy };
    ctx.beginPath(); ctx.moveTo(A.x, A.y);
    ctx.quadraticCurveTo(p.x - hx * .3 + nx * 1.9, p.y - hy * .3 + ny * 1.9 + dy, B.x, B.y);
    ctx.quadraticCurveTo(p.x - hx * .3 - nx * 1.9, p.y - hy * .3 - ny * 1.9 + dy, A.x, A.y); ctx.closePath();
    return { A, B, nx, ny };
  };
  window.cellBevel = function (x, y) {
    if (season().id === 'winter') return prev && prev(x, y);
    const LK = look().g, P = tilePts(x, y);
    ctx.save(); poly(P); ctx.clip();
    const all = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const l of leaves(x + i, y + j)) {
      if (l.X < x - .3 || l.X > x + 1.3 || l.Y < y - .3 || l.Y > y + 1.3) continue;
      all.push(l);
    }
    all.sort((a, b) => (a.X + a.Y) - (b.X + b.Y) || a.X - b.X);
    for (const l of all) {
      const p = iso(l.X, l.Y), base = LK[(l.cx + l.cy) % 2 ? 0 : 1];
      leafPath(p, l, 1.3); ctx.fillStyle = 'rgba(15,55,10,.05)'; ctx.fill();   // тень под листиком
      const g = leafPath(p, l);
      const tg = ctx.createLinearGradient(g.A.x, g.A.y, g.B.x, g.B.y); tg.addColorStop(0, shadeHex(base, l.f * .93)); tg.addColorStop(1, shadeHex(base, l.f * 1.07));   // у основания темнее, кончик светлее
      ctx.fillStyle = tg; ctx.fill();
    }
    // крупные пятна света и тени поверх ворса (общие на несколько клеток)
    const G = 3, gx = Math.floor(x / G), gy = Math.floor(y / G);
    for (let i = gx - 1; i <= gx + 1; i++) for (let j = gy - 1; j <= gy + 1; j++) {
      const v = rnd(i, j, 1), p = iso(i * G + rnd(i, j, 2) * G, j * G + rnd(i, j, 3) * G), r = 70 + rnd(i, j, 4) * 50;
      const c = v < .4 ? '220,255,150' : v > .62 ? '10,60,10' : null; if (!c) continue;
      const a = v < .4 ? .09 : .08, gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(.35, `rgba(${c},${a * .85})`); gr.addColorStop(1, `rgba(${c},0)`);
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, .5); ctx.translate(-p.x, -p.y); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  };
  window.grassTuft = function () {};   // отдельных кустиков нет ни в какой сезон — фактуру даёт ворс
  const oldGD = groundDeco;   // кочек меньше — ворс и так даёт фактуру
  window.groundDeco = function (x, y, c, u, h) { const w = season().id === 'winter'; oldGD(x, y, c, w ? .5 : u > .5 && u < .85 ? .4 : u, h > .7 && h < .9 ? .5 : h); };   // зимой травинки из-под снега не торчат
})();
