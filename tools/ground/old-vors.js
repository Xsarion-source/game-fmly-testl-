// Версия 2 (16.12): поверх версии 1 — фактура внутри клетки: мягкие пятна светлой и тёмной травы,
// густой «ворс» коротких травинок, редкие листики клевера; зимой — искорки и голубые волны наста.
// Клетка по-прежнему тихая (та же шахматка), фактура обрезается по клетке. Всё — в картинке фона.
(() => {
  const rnd = (x, y, k) => hash(x * 31 + k * 7.3, y * 17 - k * 3.1);
  window.cellBevel = function (x, y) {
    const P = tilePts(x, y), sid = season().id, win = sid === 'winter';
    ctx.save(); poly(P); ctx.clip();
    const C = iso(x + .5, y + .5);
    // 1) мягкие пятна: 2 светлых и 1 тёмное (радиальный градиент, без фильтров)
    for (let k = 0; k < 3; k++) {
      const p = iso(x + .15 + rnd(x, y, k) * .7, y + .15 + rnd(y, x, k + 5) * .7), r = 12 + rnd(x, y, k + 9) * 12;
      const light = k < 2, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      const c0 = win ? (light ? 'rgba(255,255,255,.55)' : 'rgba(150,175,200,.16)')
        : light ? (sid === 'autumn' ? 'rgba(235,225,120,.20)' : 'rgba(215,255,150,.18)') : (sid === 'autumn' ? 'rgba(110,100,30,.14)' : 'rgba(20,80,20,.12)');
      g.addColorStop(0, c0); g.addColorStop(1, c0.replace(/[\d.]+\)$/, '0)'));
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, .5); ctx.translate(-p.x, -p.y);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); ctx.restore();
    }
    if (win) {   // наст: голубые волны и искорки
      for (let k = 0; k < 2; k++) { const p = iso(x + .2 + rnd(x, y, k + 20) * .6, y + .2 + rnd(y, x, k + 21) * .6);
        ctx.beginPath(); ctx.moveTo(p.x - 9, p.y); ctx.quadraticCurveTo(p.x - 3, p.y - 2.5, p.x + 2, p.y); ctx.quadraticCurveTo(p.x + 6, p.y + 2, p.x + 10, p.y - .5);
        ctx.strokeStyle = 'rgba(140,170,200,.35)'; ctx.lineWidth = 1.1; ctx.stroke(); }
      for (let k = 0; k < 6; k++) { const p = iso(x + rnd(x, y, k + 30), y + rnd(y, x, k + 31)); circle(p.x, p.y, .8, 'rgba(255,255,255,.95)'); }
      ctx.restore(); return;
    }
    // 2) «ворс»: короткие травинки двумя тонами
    const dark = sid === 'autumn' ? 'rgba(95,100,35,.40)' : sid === 'spring' ? 'rgba(60,140,45,.38)' : 'rgba(30,95,25,.40)';
    const light = sid === 'autumn' ? 'rgba(240,235,150,.28)' : 'rgba(225,255,170,.28)';
    ctx.lineCap = 'round'; ctx.lineWidth = 1;
    for (let k = 0; k < 26; k++) {
      const p = iso(x + rnd(x, y, k + 40), y + rnd(y, x, k + 41)), h = 2.2 + rnd(x, y, k + 42) * 2.4, l = (rnd(y, x, k + 43) - .5) * 2.2;
      ctx.strokeStyle = k % 5 ? dark : light; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + l, p.y - h); ctx.stroke();
    }
    // 3) клевер: редкий трилистник
    if (sid !== 'autumn' && rnd(x, y, 60) > .72) {
      const p = iso(x + .25 + rnd(x, y, 61) * .5, y + .25 + rnd(y, x, 62) * .5);
      for (const a of [-1.57, .52, 2.62]) { const q = { x: p.x + Math.cos(a) * 1.9, y: p.y + Math.sin(a) * 1.2 };
        ctx.beginPath(); ctx.ellipse(q.x, q.y, 1.9, 1.3, a, 0, 7); ctx.fillStyle = sid === 'spring' ? '#7fcf5f' : '#4f9e3a'; ctx.fill(); ctx.strokeStyle = 'rgba(30,80,25,.55)'; ctx.lineWidth = .6; ctx.stroke(); }
    }
    ctx.lineCap = 'butt'; ctx.restore();
  };
})();
