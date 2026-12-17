// Версия 3 (16.12): поверх версии 1 — «акварельная» заливка без штрихов:
// крупные пятна света и тени, общие на несколько клеток (рисуются по кусочку в каждой клетке — стыков нет),
// и 2–3 мягких мазка внутри клетки. Шахматка прежняя, тихая. Всё — в картинке фона.
(() => {
  const rnd = (x, y, k) => hash(x * 31 + k * 7.3, y * 17 - k * 3.1);
  const G = 3;   // шаг крупных пятен, в клетках
  const blob = (p, r, c, a, hard = .35) => {   // мягкое пятно-эллипс (сплюснуто под изометрию)
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(hard, `rgba(${c},${a * .85})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, .5); ctx.translate(-p.x, -p.y);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); ctx.restore();
  };
  const PAL = {
    spring: { L: '220,255,160', D: '40,120,40', l: '235,255,190', d: '70,150,60' },
    summer: { L: '200,245,120', D: '20,85,20', l: '215,250,150', d: '35,110,30' },
    autumn: { L: '245,230,130', D: '120,110,30', l: '240,225,150', d: '140,120,40' },
    winter: { L: '255,255,255', D: '120,150,185', l: '255,255,255', d: '150,175,205' },
  };
  window.cellBevel = function (x, y) {
    const P = tilePts(x, y), sid = season().id, C = PAL[sid] || PAL.summer, win = sid === 'winter';
    ctx.save(); poly(P); ctx.clip();
    // крупные пятна с соседних узлов сетки G×G
    const gx = Math.floor(x / G), gy = Math.floor(y / G);
    for (let i = gx - 1; i <= gx + 1; i++) for (let j = gy - 1; j <= gy + 1; j++) {
      const v = rnd(i, j, 1), p = iso(i * G + rnd(i, j, 2) * G, j * G + rnd(i, j, 3) * G), r = 70 + rnd(i, j, 4) * 50;
      if (v < .42) blob(p, r, C.L, win ? .45 : .17, .3);
      else if (v > .62) blob(p, r, C.D, win ? .14 : .10, .3);
    }
    // мазки внутри клетки
    for (let k = 0; k < 3; k++) {
      const p = iso(x + .2 + rnd(x, y, k) * .6, y + .2 + rnd(y, x, k + 5) * .6), r = 9 + rnd(x, y, k + 9) * 9;
      const light = rnd(x, y, k + 12) > .45;
      blob(p, r, light ? C.l : C.d, light ? (win ? .5 : .16) : (win ? .12 : .10), .55);
    }
    ctx.restore();
  };
  const oldGD = groundDeco;   // в этой версии меньше кочек — заливка сама интересная
  window.groundDeco = function (x, y, c, u, h) { oldGD(x, y, c, u > .5 && u < .7 ? .4 : u, h > .7 && h < .85 ? .5 : h); };
})();
