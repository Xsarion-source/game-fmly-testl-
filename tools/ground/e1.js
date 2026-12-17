// Кромка e1 (16.12): как волны варианта 1 — один слой, одна тонкая обводка, ровная заливка, без травинок, —
// но без повторов: волны разной ширины и высоты, с неровным шагом, а сама линия края плавно «гуляет»
// (местами трава заходит на тропинку сильнее, местами отступает). Узор считается вдоль всей линии края
// (общая координата s), поэтому соседние клетки продолжают друг друга. Подключать после v1 (и v2/v3).
(() => {
  window.EDGE_SHADOW = false;   // тень под травой у дальних краёв тропинки вылезала там, где край отступает — убрана
  const H1 = (a, b) => hash(a * 1.731 + 11.3, b * 2.417 - 7.1);
  const smooth = (s, line, f) => { const x = s * f, i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t); return H1(i, line) * (1 - u) + H1(i + 1, line) * u; };
  const bumpsOn = (line, a, b) => {   // волны на [a, b]: каждый отрезок длиной 0,5 клетки заполняется своими волнами — одинаково из любой клетки
    const out = [];
    for (let j = Math.floor(a / .5) - 1; j <= Math.floor(b / .5) + 1; j++) {
      let s = j * .5, k = 0;
      while (s < (j + 1) * .5) {
        const r = q => H1(j * 37 + k * 3 + q * 101, line + q * 13);
        const w = .05 + r(1) * .09 + (r(2) > .85 ? .07 : 0);   // полуширина в клетках: мелкие и изредка широкие
        out.push({ s: s + w, w, h: 1.4 + r(3) * 2.6 + (w > .12 ? 1 : 0) });
        s += w * 2 * (.75 + r(4) * .35); k++;
      }
    }
    return out;
  };
  window.grassEdge = function (x, y, dx, dy, A0, B0, n, col, far, win) {
    const alongX = dy !== 0, line = (alongX ? y + (dy > 0 ? 1 : 0) : x + (dx > 0 ? 1 : 0)) * 7 + (alongX ? 0 : 3) + (dx + dy > 0 ? 1 : 0);
    const s0 = alongX ? x : y, flip = (dx === -1) || (dy === 1);
    const ex = B0.x - A0.x, ey = B0.y - A0.y;
    const B = bumpsOn(line, s0 - .3, s0 + 1.3);
    // продолжается ли край по прямой у концов клетки (low — сторона меньшей координаты, high — большей);
    // если нет (поворот, уголок травы) — волна к углу сходит на нет, чтобы куски сходились без щели
    const isG = (gx, gy) => { const g = gx >= 0 && gy >= 0 && gx < W && gy < H ? gcell(gx, gy) : ground[gy]?.[gx]; return g === 'g' || g === 'o' || g === 'm'; };
    const isP = (gx, gy) => { const g = gx >= 0 && gy >= 0 && gx < W && gy < H ? gcell(gx, gy) : ground[gy]?.[gx]; return pathLike(g); };
    const cont = d => alongX ? isP(x + d, y) && isG(x + d, y + dy) : isP(x, y + d) && isG(x + dx, y + d);
    const ss = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    // углы клетки у концов ребра A/B и второе ребро в этом углу; если там тоже трава — внешний угол тропинки: скругляем
    const EDG = { '0,-1': [0, 1], '-1,0': [3, 0], '1,0': [1, 2], '0,1': [2, 3] }, AT = { 0: [[0, -1], [-1, 0]], 1: [[0, -1], [1, 0]], 2: [[1, 0], [0, 1]], 3: [[0, 1], [-1, 0]] };
    const [cA, cB] = EDG[dx + ',' + dy], other = c => AT[c].find(([a, b]) => a !== dx || b !== dy);
    const capAt = c => { const [a, b] = other(c); return isG(x + a, y + b); };
    const capA = capAt(cA), capB = capAt(cB), capLo = flip ? capB : capA, capHi = flip ? capA : capB;
    const pinLo = !cont(-1) && !capLo, pinHi = !cont(1) && !capHi;
    const pin = s => (pinLo ? ss((s - s0) / .2) : 1) * (pinHi ? ss((s0 + 1 - s) / .2) : 1);
    const cap = (s, v) => v;   // внутренний угол: волны двух сторон перекрываются, обводка общая (drawEdges)
    const off = s => {   // насколько трава нависает над тропинкой в точке s (пикс)
      let m = 0; for (const b of B) { const d = (s - b.s) / b.w; if (d > -1 && d < 1) m = Math.max(m, b.h * Math.sqrt(1 - d * d)); }
      return cap(s, ((far ? 1.2 : .8) + (smooth(s, line, 1.6) - .5) * 3.2 + m) * pin(s));   // плавный «гуляющий» край + волна; у поворота — к нулю
    };
    const M = 40, pts = [];
    for (let i = -1; i <= M + 1; i++) { const t = i / M,   // на шаг за края клетки — соседние куски перекрываются, без щелей (кроме поворотов)
      s = s0 + (flip ? 1 - t : t); if ((s < s0 - 1e-6 && (pinLo || capLo)) || (s > s0 + 1 + 1e-6 && (pinHi || capHi))) continue; const o = Math.max(pin(s) < .02 ? 0 : .3, off(s)); pts.push({ x: A0.x + ex * t + n.x * o, y: A0.y + ey * t + n.y * o }); }
    const pA = flip ? pinHi || capHi : pinLo || capLo, pB = flip ? pinLo || capLo : pinHi || capHi;   // у поворота полоса не выходит за угол
    const a0 = pA ? A0 : { x: A0.x - ex / M, y: A0.y - ey / M }, b0 = pB ? B0 : { x: B0.x + ex / M, y: B0.y + ey / M };
    const fill = () => { ctx.moveTo(a0.x - n.x * 2, a0.y - n.y * 2); ctx.lineTo(a0.x, a0.y); pts.forEach(p => ctx.lineTo(p.x, p.y)); ctx.lineTo(b0.x, b0.y); ctx.lineTo(b0.x - n.x * 2, b0.y - n.y * 2); ctx.closePath(); };
    const line_ = () => pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    const q = { fill, line_, col, ink: win ? 'rgba(120,150,175,.55)' : shadeHex(col, .62) };
    if (window.__EQ) window.__EQ.push(q); else drawEdges([q]);
  };
  // все стороны клетки вместе: сначала обводки (вдвое толще), потом заливки поверх — снаружи остаётся тонкая линия .9,
  // а там, где волны двух сторон перекрываются (внутренний угол), линии уходят под заливку — без крестиков и щелей
  function drawEdges(Q) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const q of Q) { ctx.beginPath(); q.line_(); ctx.strokeStyle = q.ink; ctx.lineWidth = 1.8; ctx.stroke(); }
    for (const q of Q) { ctx.beginPath(); q.fill(); ctx.fillStyle = q.col; ctx.fill(); }
    ctx.lineCap = 'butt';
  }
  const oldPD = pathDeco;
  window.pathDeco = function (...a) { const Q = window.__EQ = []; try { oldPD(...a); } finally { window.__EQ = null; } if (Q.length) drawEdges(Q); };
})();
