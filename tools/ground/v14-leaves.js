// Проба 14 (16.12): крупная трава по рефу пользователя — землю сплошь покрывают широкие заострённые листики
// (10–16 пикс), лежат вразнобой с лёгким общим течением, у каждого свой оттенок, светлое ребро и мягкая тень под ним.
// Листики соседних клеток заходят друг на друга (рисуются по кусочку в каждой клетке — без швов).
// Шахматка — в оттенке листиков. Зимой — вариант 2 (градиент). Подключать после v1 (+ v2 для зимы).
(() => {
  const rnd = (x, y, k) => hash(x * 31 + k * 7.3, y * 17 - k * 3.1);
  const prev = window.cellBevel;
  const N = 34;
  const leaves = (cx, cy) => {   // листики, «принадлежащие» клетке (cx, cy), в мировых координатах клетки
    const out = [];
    for (let k = 0; k < N; k++) {
      const u = rnd(cx, cy, k * 3 + 1), v = rnd(cy, cx, k * 3 + 2);
      const a = Math.sin((cx + u) * .5 + (cy + v) * .3) * 1.2 + (rnd(cx, cy, k + 200) - .5) * 2.6;   // течение + разброс
      out.push({ X: cx + u, Y: cy + v, a, len: 13 + rnd(cx, cy, k + 300) * 7, w: 4.8 + rnd(cy, cx, k + 400) * 2, f: .93 + rnd(cx, cy, k + 500) * .15, cx, cy });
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
      leafPath(p, l, 1.3); ctx.fillStyle = 'rgba(15,55,10,.13)'; ctx.fill();   // тень под листиком
      const g = leafPath(p, l);
      ctx.fillStyle = shadeHex(base, l.f); ctx.fill();
      ctx.save(); ctx.clip();   // светлое ребро — только внутри листика
      const tg = ctx.createLinearGradient(g.A.x, g.A.y, g.B.x, g.B.y); tg.addColorStop(0, 'rgba(230,255,180,0)'); tg.addColorStop(1, `rgba(230,255,180,${.18 + (l.f - .93) * 1.2})`);
      ctx.fillStyle = tg; ctx.fillRect(p.x - 20, p.y - 20, 40, 40);   // кончик светлее
      ctx.beginPath(); ctx.moveTo(g.A.x, g.A.y); ctx.lineTo(g.B.x, g.B.y); ctx.strokeStyle = 'rgba(20,70,15,.12)'; ctx.lineWidth = .8; ctx.stroke();   // жилка
      ctx.restore();
    }
    ctx.restore();
  };
  const oldGD = groundDeco;   // кочек меньше — листики и так дают фактуру
  window.groundDeco = function (x, y, c, u, h) { oldGD(x, y, c, season().id !== 'winter' && u > .5 && u < .85 ? .4 : u, h > .7 && h < .9 ? .5 : h); };
})();
