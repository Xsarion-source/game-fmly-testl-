// Проба 12 (16.12, вторая версия): живая кромка травы у тропинок без повторов.
// Узор строится вдоль всей линии края (общая координата s), а не заново в каждой клетке:
// густота плавно меняется (заросли ↔ низкая щетинка ↔ почти голый край), а травинки трёх видов —
// широкая одиночная, тонкая длинная, кустик веером из 3–4. Два слоя (задний темнее), контур только по внешнему краю.
// Зимой — прежний сугроб из версии 1. Подключать после v1 (и v2/v11 — по желанию).
(() => {
  const old = window.grassEdge;
  const H1 = (a, b) => hash(a * 1.731 + 11.3, b * 2.417 - 7.1);
  const noise = (s, line) => {   // плавный 1D-шум вдоль линии края, 0…1
    const f = s * 1.3, i = Math.floor(f), t = f - i, u = t * t * (3 - 2 * t);
    return H1(i, line) * (1 - u) + H1(i + 1, line) * u;
  };
  window.grassEdge = function (x, y, dx, dy, A0, B0, n, col, far, win) {
    if (win) return old(x, y, dx, dy, A0, B0, n, col, far, win);
    // линия края и где на ней лежит этот кусок: края вдоль x (dy ≠ 0) — s = x…x+1, вдоль y — s = y…y+1
    const alongX = dy !== 0, line = (alongX ? y + (dy > 0 ? 1 : 0) : x + (dx > 0 ? 1 : 0)) * 7 + (alongX ? 0 : 3) + (dx + dy > 0 ? 1 : 0);
    const s0 = alongX ? x : y;   // A0 — в начале клетки по этой оси (для рёбер [0,1] и [3,0] — у [3,0] A0 = iso(x, y+1): переворачиваем)
    const flip = (dx === -1) || (dy === 1);   // у этих рёбер A0 лежит на «дальнем» конце оси
    const ex = B0.x - A0.x, ey = B0.y - A0.y, EL = Math.hypot(ex, ey), e = { x: ex / EL, y: ey / EL };
    const at = t => ({ x: A0.x + ex * t, y: A0.y + ey * t }), S = t => s0 + (flip ? 1 - t : t);
    // травинки, шагая по общей координате s — у соседних клеток узор продолжается
    const make = (L, lenMul) => {
      const out = [], step0 = .05;
      let s = Math.floor(s0 / step0) * step0;   // старт — на общей сетке шагов
      while (s < s0 + 1.02) {
        const r = k => H1(Math.round(s * 1000) + k * 131 + L * 977, line + k * 17);
        const d = noise(s, line + L * 50), dens = Math.pow(d, 1.4);   // 0 — голый край, 1 — заросли
        const t = flip ? 1 - (s - s0) : s - s0;
        if (t > -.06 && t < 1.06 && r(1) < .6 + dens * .5) {
          const kind = r(2), base = (far ? 5 : 4.2) * lenMul * (.55 + dens * 1.2);
          if (kind < .16 && dens > .45) {   // кустик веером
            const m = 3 + (r(3) > .5 ? 1 : 0);
            for (let q = 0; q < m; q++) out.push({ t, bw: 3.8 + r(10 + q) * 2, len: base * (1.5 + r(20 + q) * 1.1), lean: (q / (m - 1) - .5) * 1.4 + (r(30) - .5) * .3, bend: (r(40 + q) - .5) * 2 });
          } else if (kind < .45) out.push({ t, bw: 3.4 + r(4) * 1.8, len: base * (1.3 + r(5) * 1.2), lean: (r(6) - .5) * .9, bend: (r(7) - .5) * 2.4 });   // тонкая длинная
          else out.push({ t, bw: 6.5 + r(8) * 5.5, len: base * (.8 + r(9) * .9), lean: (r(11) - .5) * .5, bend: (r(12) - .5) * 1.6 });   // широкая
        }
        s += step0 * (.7 + H1(Math.round(s * 1000) + L * 313, line) * .9);
        s = Math.round(s / step0 * 4) * step0 / 4;   // шаг на мелкой общей сетке
      }
      return out;
    };
    const bladePath = b => {
      const p = at(b.t), hb = b.bw / 2, back = 2.2;
      const l = { x: p.x - e.x * hb - n.x * back, y: p.y - e.y * hb - n.y * back }, r = { x: p.x + e.x * hb - n.x * back, y: p.y + e.y * hb - n.y * back };
      const tip = { x: p.x + n.x * b.len + e.x * b.lean * b.len * .6, y: p.y + n.y * b.len + e.y * b.lean * b.len * .6 };
      const mx = (p.x + tip.x) / 2 + e.x * b.bend, my = (p.y + tip.y) / 2 + e.y * b.bend;
      ctx.moveTo(l.x, l.y); ctx.quadraticCurveTo(mx - e.x * hb * .45, my - e.y * hb * .45, tip.x, tip.y);
      ctx.quadraticCurveTo(mx + e.x * hb * .45, my + e.y * hb * .45, r.x, r.y); ctx.closePath();
    };
    const draw = (blades, fill, line) => {
      if (!blades.length) return;
      ctx.beginPath(); blades.forEach(bladePath);
      ctx.strokeStyle = line; ctx.lineWidth = 1.7; ctx.lineJoin = 'round'; ctx.stroke();   // обводка всех, заливка поверх — остаётся внешний край
      ctx.fillStyle = fill; ctx.fill();
    };
    const dark = shadeHex(col, .86), lineC = shadeHex(col, .62);
    // ровная низкая кромка под травинками — край не бывает «голым» совсем
    const k0 = 1.6; ctx.beginPath(); ctx.moveTo(A0.x - n.x * 4, A0.y - n.y * 4); ctx.lineTo(B0.x - n.x * 4, B0.y - n.y * 4);
    ctx.lineTo(B0.x + n.x * k0, B0.y + n.y * k0); ctx.lineTo(A0.x + n.x * k0, A0.y + n.y * k0); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    draw(make(1, 1.1), dark, lineC);   // задний слой
    const g = ctx.createLinearGradient(A0.x + ex / 2, A0.y + ey / 2, A0.x + ex / 2 + n.x * 9, A0.y + ey / 2 + n.y * 9);
    g.addColorStop(0, col); g.addColorStop(1, shadeHex(col, 1.14));
    draw(make(2, .85), g, lineC);   // передний слой, блик к кончикам
    poly([{ x: A0.x - n.x * 4, y: A0.y - n.y * 4 }, { x: B0.x - n.x * 4, y: B0.y - n.y * 4 }, { x: B0.x + n.x * .9, y: B0.y + n.y * .9 }, { x: A0.x + n.x * .9, y: A0.y + n.y * .9 }], col);   // прячет обводку оснований
  };
})();
