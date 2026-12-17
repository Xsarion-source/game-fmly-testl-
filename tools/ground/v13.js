// Проба 13 (16.12): мягкая неровная кромка — вместо одинаковых волн круглые «подушечки» разного размера,
// вразнобой, накладываются друг на друга, один слой; контур только по внешнему краю, блик внутри.
// Узор идёт вдоль всей линии края (без повторов по клеткам). Острых травинок нет. Зимой — так же, снегом.
(() => {
  const H1 = (a, b) => hash(a * 1.731 + 11.3, b * 2.417 - 7.1);
  window.grassEdge = function (x, y, dx, dy, A0, B0, n, col, far, win) {
    const alongX = dy !== 0, line = (alongX ? y + (dy > 0 ? 1 : 0) : x + (dx > 0 ? 1 : 0)) * 7 + (alongX ? 0 : 3) + (dx + dy > 0 ? 1 : 0);
    const s0 = alongX ? x : y, flip = (dx === -1) || (dy === 1);
    const ex = B0.x - A0.x, ey = B0.y - A0.y, EL = Math.hypot(ex, ey), e = { x: ex / EL, y: ey / EL };
    const at = t => ({ x: A0.x + ex * t, y: A0.y + ey * t });
    const make = (L) => {   // кружки: центр чуть внутри травы, радиус 3–8, шаг по общей сетке
      const out = [], st = .02; let s = Math.floor((s0 - .3) / st) * st;
      while (s < s0 + 1.3) {
        const k = Math.round(s / st), r = q => H1(k * 7 + q * 131 + L * 977, line + q * 17);
        const rad = 2.4 + r(1) * 2.8 + (r(2) > .82 ? 1.8 : 0), t = flip ? 1 - (s - s0) : s - s0;
        if (t > -.08 && t < 1.08) out.push({ t, rad, d: (far ? 1.4 : 1) + r(3) * 2.4 });
        s += st * Math.max(3, Math.round(rad * (1.1 + r(4) * .7) / (EL * st)));
      }
      return out;
    };
    const P = tilePts(x, y), cx = (P[0].x + P[2].x) / 2, cy = (P[0].y + P[2].y) / 2;
    ctx.save();
    const circ = c => { const p = at(c.t), o = { x: p.x + n.x * c.d, y: p.y + n.y * c.d }; ctx.moveTo(o.x + c.rad, o.y); ctx.ellipse(o.x, o.y, c.rad, c.rad * .7, 0, 0, 7); };
    const line_ = win ? 'rgba(120,150,175,.55)' : shadeHex(col, .62);
    const band = () => { ctx.moveTo(A0.x - n.x * 5, A0.y - n.y * 5); ctx.lineTo(B0.x - n.x * 5, B0.y - n.y * 5); ctx.lineTo(B0.x, B0.y); ctx.lineTo(A0.x, A0.y); ctx.closePath(); };
    for (const [L, fill] of [[2, col]]) {
      const cs = make(L);
      ctx.beginPath(); cs.forEach(circ); ctx.strokeStyle = line_; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();   // обводка всех, заливка поверх — контур только снаружи
      ctx.beginPath(); cs.forEach(circ); band(); ctx.fillStyle = fill; ctx.fill();
      if (L === 2) {   // блик внутри переднего слоя
        ctx.save(); ctx.beginPath(); cs.forEach(circ); ctx.clip();
        cs.forEach(c => { const p = at(c.t), o = { x: p.x + n.x * c.d, y: p.y + n.y * c.d }; ctx.beginPath(); ctx.ellipse(o.x - c.rad * .25, o.y - c.rad * .35, c.rad * .5, c.rad * .22, 0, 0, 7); ctx.fillStyle = win ? 'rgba(255,255,255,.9)' : 'rgba(255,255,220,.22)'; ctx.fill(); });
        ctx.restore();
      }
    }
    ctx.restore();
    poly([{ x: A0.x - n.x * 5, y: A0.y - n.y * 5 }, { x: B0.x - n.x * 5, y: B0.y - n.y * 5 }, B0, A0], col);   // прячет обводку со стороны травы
  };
})();
