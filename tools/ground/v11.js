// Проба 11 (16.12, смягчена: реже и бледнее ворс, ровнее течение): поверх варианта 1 — «густой мех» по рефу пользователя: плотный ворс из коротких залитых травинок,
// лежащих по плавному «течению» (направление меняется волнами через всё поле, без стыков на клетках),
// и крупные светлые/тёмные пятна через несколько клеток. Шахматка прежняя. Всё — в картинке фона.
// Для игры: ворс лучше запекать в 4–6 готовых плиток-узоров и копировать по клеткам (дёшево при перестройке фона).
(() => {
  const rnd = (x, y, k) => hash(x * 31 + k * 7.3, y * 17 - k * 3.1);
  const PAL = {   // [светлая травинка, тёмная травинка, крупное светлое пятно, крупное тёмное пятно]
    spring: ['rgba(225,255,170,.30)', 'rgba(50,130,40,.22)', '220,255,160', '40,120,40'],
    summer: ['rgba(190,245,120,.26)', 'rgba(15,75,15,.22)', '200,245,120', '15,70,15'],
    autumn: ['rgba(245,235,140,.28)', 'rgba(105,100,30,.22)', '245,230,130', '110,100,30'],
    winter: ['rgba(255,255,255,.55)', 'rgba(130,160,195,.16)', '255,255,255', '120,150,185'],
  };
  const flow = (X, Y) => Math.sin(X * .45 + Math.cos(Y * .3) * 1.6) * 1.4 + Math.cos(Y * .38 - X * .12) * .9;   // угол, рад
  const blob = (p, r, c, a) => {
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.35, `rgba(${c},${a * .85})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, .5); ctx.translate(-p.x, -p.y); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); ctx.restore();
  };
  const blade = (x, y, a, len, w) => {   // залитая заострённая травинка вдоль угла a (экранного, сплюснутого под изометрию)
    const dx = Math.cos(a) * len, dy = Math.sin(a) * len * .5, nx = -Math.sin(a) * w, ny = Math.cos(a) * w * .5;
    ctx.beginPath(); ctx.moveTo(x - nx, y - ny); ctx.quadraticCurveTo(x + dx * .5 - nx * .6, y + dy * .5 - ny * .6 - 1, x + dx, y + dy - .8);
    ctx.quadraticCurveTo(x + dx * .5 + nx * .6, y + dy * .5 + ny * .6, x + nx, y + ny); ctx.closePath(); ctx.fill();
  };
  window.cellBevel = function (x, y) {
    const sid = season().id, C = PAL[sid] || PAL.summer, win = sid === 'winter', P = tilePts(x, y);
    ctx.save(); poly(P); ctx.clip();
    // крупные пятна (общие на несколько клеток)
    const G = 3, gx = Math.floor(x / G), gy = Math.floor(y / G);
    for (let i = gx - 1; i <= gx + 1; i++) for (let j = gy - 1; j <= gy + 1; j++) {
      const v = rnd(i, j, 1), p = iso(i * G + rnd(i, j, 2) * G, j * G + rnd(i, j, 3) * G), r = 70 + rnd(i, j, 4) * 50;
      if (v < .4) blob(p, r, C[2], win ? .45 : .20); else if (v > .62) blob(p, r, C[3], win ? .14 : .16);
    }
    // ворс: сначала тёмные (тень), потом светлые (блеск) — по течению
    for (const [col, n, sh] of [[C[1], 14, 0], [C[0], 9, -1]]) {
      ctx.fillStyle = col;
      for (let k = 0; k < n; k++) {
        const u = -.08 + rnd(x, y, k * 2 + sh * 50 + 7) * 1.16, v = -.08 + rnd(y, x, k * 2 + sh * 50 + 8) * 1.16;
        const p = iso(x + u, y + v), a = flow(x + u, y + v) + (rnd(x, y, k + 300 + sh) - .5) * .2;
        blade(p.x, p.y + sh, a, 8 + rnd(y, x, k + 400) * 6, 1.2 + rnd(x, y, k + 500) * .6);
      }
    }
    ctx.restore();
  };
  const oldGD = groundDeco;   // кочек меньше — ворс и так густой
  window.groundDeco = function (x, y, c, u, h) { oldGD(x, y, c, u > .5 && u < .8 ? .4 : u, h > .7 && h < .9 ? .5 : h); };
})();
