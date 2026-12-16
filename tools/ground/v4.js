// Версия 4 (16.12): поверх версии 1 — «облачка» дёрна: в клетке 2–4 плоских кустика из сросшихся кружков
// (тень снизу, тело чуть светлее травы, блик внутри формы), без штрихов. Шахматка прежняя. Всё — в картинке фона.
(() => {
  const rnd = (x, y, k) => hash(x * 31 + k * 7.3, y * 17 - k * 3.1);
  const TONE = {   // тело кустика, тень, блик
    spring: ['#a6de7a', 'rgba(60,130,40,.30)', 'rgba(255,255,220,.55)'],
    summer: ['#66b548', 'rgba(25,85,20,.30)', 'rgba(220,255,170,.35)'],
    autumn: ['#adbe5f', 'rgba(110,100,30,.30)', 'rgba(255,245,180,.50)'],
    winter: ['#f4f8fb', 'rgba(120,150,185,.30)', 'rgba(255,255,255,.95)'],
  };
  const clump = (cx, cy, s, T, seed) => {
    const n = 3 + Math.floor(seed * 2), parts = [];
    for (let k = 0; k < n; k++) { const t = (k / (n - 1) - .5); parts.push({ x: cx + t * 9 * s, y: cy - Math.abs(t) * -1.5 * s, r: (4.2 - Math.abs(t) * 2.4) * s }); }
    const shape = (dy = 0) => { ctx.beginPath(); for (const p of parts) { ctx.moveTo(p.x + p.r, p.y + dy); ctx.ellipse(p.x, p.y + dy, p.r, p.r * .62, 0, 0, 7); } };
    shape(1.6 * s); ctx.fillStyle = T[1]; ctx.fill();   // тень на земле
    shape(); ctx.fillStyle = T[0]; ctx.fill();
    ctx.save(); shape(); ctx.clip();   // блик — только внутри формы
    for (const p of parts) { ctx.beginPath(); ctx.ellipse(p.x - p.r * .25, p.y - p.r * .3, p.r * .55, p.r * .28, 0, 0, 7); ctx.fillStyle = T[2]; ctx.fill(); }
    ctx.restore();
  };
  window.cellBevel = function (x, y) {
    const sid = season().id, T = TONE[sid] || TONE.summer;
    const P = tilePts(x, y); ctx.save(); poly(P); ctx.clip();
    const n = Math.floor(rnd(x, y, 1) * 2.4);
    for (let k = 0; k < n; k++) {
      const p = iso(x + .2 + rnd(x, y, k + 3) * .6, y + .2 + rnd(y, x, k + 4) * .6);
      clump(p.x, p.y, .8 + rnd(x, y, k + 6) * .5, T, rnd(y, x, k + 7));
    }
    ctx.restore();
  };
  const oldGD = groundDeco;   // кочек меньше — их место заняли кустики
  window.groundDeco = function (x, y, c, u, h) { oldGD(x, y, c, u > .5 && u < .75 ? .4 : u, h > .7 && h < .9 ? .5 : h); };
})();
