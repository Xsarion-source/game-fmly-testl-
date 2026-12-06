// ВАРИАНТ 2 (сохранён по просьбе пользователя, он и поставлен в игру). Функция та же: drawPickup3.
// пикап «кривыми», но собранный в изометрии игры: каждая деталь — профиль (кривая), вытянутый по оси.
// Колёса, крылья, кабина — в одной проекции, поэтому смотрят в одну сторону. s = 1 — едет к нам (вправо-вниз), s = −1 — от нас.
// Координаты модели: a — вдоль машины (перед +a), b — поперёк (ближний бок +b), z — вверх; (0,0,0) — центр на земле.
window.drawPickup3 = function (c, s = 1, loaded = false) {
  const INK = '#5a3a24';
  const X = (a, b) => s * a - b, Y = (a, b, z) => (s * a + b) / 2 - z;
  const pt = (a, b, z) => [X(a, b), Y(a, b, z)];
  const mix = (h1, h2, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(h1), B = p(h2); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  // цвет грани по нормали (в мире): верх светлее, бок к нам (+b) — основной, перёд (+a) — темнее
  const shade = (C, na, nb, nz) => { const wa = Math.max(0, s * na), wb = Math.max(0, nb), wz = Math.max(0, nz), t = wa + wb + wz || 1;
    const r = [C.L, C.R, C.T].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
    return '#' + [0, 1, 2].map(i => Math.round((r[0][i] * wb + r[1][i] * wa + r[2][i] * wz) / t).toString(16).padStart(2, '0')).join(''); };
  const vis = (na, nb, nz) => s * na + nb + nz > 1e-6;
  const poly = (P, fill, stroke = INK, lw = 2.6) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); if (!stroke) { c.strokeStyle = fill; c.lineWidth = .8; c.stroke(); } }
    if (stroke) { c.lineJoin = 'round'; c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const line = (P, col = INK, lw = 2.6) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
  // профили: точки (u, v) по часовой/против — неважно, нормаль считаем от центра
  const arc = (cu, cv, r, a0, a1, n = 12) => { const o = []; for (let k = 0; k <= n; k++) { const t = a0 + (a1 - a0) * k / n; o.push([cu + Math.cos(t) * r, cv + Math.sin(t) * r]); } return o; };
  const rrect = (u0, v0, u1, v1, r, n = 4) => [...arc(u1 - r, v0 + r, r, -Math.PI / 2, 0, n), ...arc(u1 - r, v1 - r, r, 0, Math.PI / 2, n), ...arc(u0 + r, v1 - r, r, Math.PI / 2, Math.PI, n), ...arc(u0 + r, v0 + r, r, Math.PI, Math.PI * 1.5, n)];
  const bez = (p0, p1, p2, p3, n = 10) => { const o = []; for (let k = 0; k <= n; k++) { const t = k / n, m = 1 - t; o.push([0, 1].map(i => m * m * m * p0[i] + 3 * m * m * t * p1[i] + 3 * m * t * t * p2[i] + t * t * t * p3[i])); } return o; };
  // вытянуть профиль prof (u, v) вдоль оси ax от w0 до w1. ax: 'b' — профиль в (a, z); 'a' — профиль в (b, z)
  const ext = (prof, ax, w0, w1, C, opt = {}) => {
    const P3 = (u, v, w) => ax === 'b' ? [u, w, v] : [w, u, v];
    const N = prof.length, cu = prof.reduce((q, p) => q + p[0], 0) / N, cv = prof.reduce((q, p) => q + p[1], 0) / N;
    let ar = 0; for (let i = 0; i < N; i++) { const p = prof[i], q = prof[(i + 1) % N]; ar += p[0] * q[1] - q[0] * p[1]; }
    const sg = ar > 0 ? 1 : -1, strips = [];
    for (let i = 0; i < N; i++) { const p = prof[i], q = prof[(i + 1) % N]; if (opt.open && i === N - 1) break;
      const du = q[0] - p[0], dv = q[1] - p[1], L = Math.hypot(du, dv) || 1, nu = dv / L * sg, nv = -du / L * sg;   // наружная нормаль
      const n3 = ax === 'b' ? [nu, 0, nv] : [0, nu, nv]; strips.push({ p, q, n3, vis: vis(...n3), d: (s * P3((p[0] + q[0]) / 2, 0, 0)[0]) + P3((p[0] + q[0]) / 2, 0, 0)[1] + (p[1] + q[1]) / 2 }); }
    const capN = ax === 'b' ? [0, 1, 0] : [1, 0, 0], capW = vis(...capN) ? w1 : w0, capNn = ax === 'b' ? [0, capW === w1 ? 1 : -1, 0] : [capW === w1 ? 1 : -1, 0, 0];
    const Q = st => [pt(...P3(...st.p, w0)), pt(...P3(...st.q, w0)), pt(...P3(...st.q, w1)), pt(...P3(...st.p, w1))];
    strips.forEach((st, i) => st.pick = !opt.pick || opt.pick(i));
    const vs = strips.filter(st => st.vis && st.pick).sort((x, y) => x.d - y.d);
    for (const st of vs) poly(Q(st), opt.flat || shade(C, ...st.n3), null);
    // контур: дальние кромки видимых полос и края, где видимость меняется
    for (let i = 0; i < strips.length; i++) { const st = strips[i]; if (!st.vis || !st.pick) continue; const far = capW === w1 ? w0 : w1;
      line([pt(...P3(...st.p, far)), pt(...P3(...st.q, far))], INK, opt.lw || 2.4);
      const pr = strips[(i - 1 + strips.length) % strips.length], nx = strips[(i + 1) % strips.length];
      if (!pr.vis || (opt.open && i === 0)) line([pt(...P3(...st.p, w0)), pt(...P3(...st.p, w1))], INK, opt.lw || 2.4);
      if (!nx.vis || (opt.open && i === strips.length - 1)) line([pt(...P3(...st.q, w0)), pt(...P3(...st.q, w1))], INK, opt.lw || 2.4); }
    const cap = prof.map(p => pt(...P3(...p, capW)));
    if (opt.capFill !== null) poly(cap, opt.capFill || shade(C, ...capNn), INK, opt.lw || 2.6);
    return { cap: prof.map(p => P3(...p, capW)), capW };
  };
  const clipDo = (P, fn) => { c.save(); c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip(); fn(); c.restore(); };
  const RED = { L: '#e8453c', R: '#c0322b', T: '#f4675c' }, CHR = { L: '#dfe2e6', R: '#b9bdc4', T: '#f2f3f5' }, DARK = { L: '#4a4642', R: '#3a3632', T: '#5a5652' };
  const WOOD = { L: '#efc16e', R: '#cf9846', T: '#f6d38c' }, TIRE = { L: '#3a3530', R: '#2a2622', T: '#4a443e' };
  const WR = 17, WA = 48, WB0 = 23, WB1 = 35;   // колёса: радиус, ось по a, ширина шины по b

  const wheel = (a, near) => { const [b0, b1] = near ? [WB0, WB1] : [-WB1, -WB0];
    const r = ext(arc(a, WR, WR, 0, Math.PI * 2, 24).slice(0, -1), 'b', b0, b1, TIRE, { lw: 2.4 });
    const bc = r.capW, hub = (rr, col) => poly(arc(a, WR, rr, 0, Math.PI * 2, 20).map(([u, v]) => pt(u, bc, v)), col, INK, 1.8);
    if (near) { hub(WR * .58, '#c9ccd2'); hub(WR * .24, '#8a8e96'); } };
  // крыло: арка над колесом в виде капли — спереди тонкая, к заднему краю толще, задний конец скруглён. under — изнанка арки (до колеса)
  const FR_I = WR + 3, FR_E = -.3, FR_W0 = 2.5, FR_W1 = 9;   // внутренний радиус; концы выше оси; толщина спереди и сзади
  const fender = (a, near, front, under) => { const [b0, b1] = near ? [22, 37] : [-37, -22];
    const ZC = WR + (front ? 3.5 : 0), W0 = 5;   // передние крылья выше; спереди все крылья толщиной 5
    const t0 = -FR_E, tb = Math.PI + FR_E, rr = FR_W1 / FR_I, t1 = tb + rr;   // перёд, начало закругления, конец капли
    const P = (t, r) => [a + s0 * Math.cos(t) * r, ZC + Math.sin(t) * r], s0 = 1;
    const out = []; for (let k = 0; k <= 24; k++) { const t = t0 + (tb - t0) * k / 24, w = W0 + (FR_W1 - W0) * Math.pow(k / 24, 1.4); out.push(P(t, FR_I + w)); }
    { const h = FR_W1 / 2, cr = FR_I + h, ux = Math.cos(tb), uz = Math.sin(tb), tx = -uz, tz = ux;   // задний конец — ровный полукруг, без острия
      for (let k = 1; k < 12; k++) { const th = Math.PI * k / 12; out.push([a + ux * cr + (ux * Math.cos(th) + tx * Math.sin(th)) * h, ZC + uz * cr + (uz * Math.cos(th) + tz * Math.sin(th)) * h]); } }
    const inn = arc(a, ZC, FR_I, tb, t0, 24);
    const prof = [...out, ...inn], T = out.length, inArch = i => i >= T - 1 && i < prof.length - 1;
    if (under) ext(prof, 'b', b0, b1, RED, { lw: 2.4, pick: inArch, capFill: null });
    else ext(prof, 'b', b0, b1, RED, { lw: 2.4, pick: i => !inArch(i) }); };
  const box = (a0, a1, b0, b1, z0, z1, C, r = 2, lw = 2.2) => ext(rrect(a0, z0, a1, z1, r), 'b', b0, b1, C, { lw });

  const parts = [];
  const add = (k, fn) => parts.push({ k, fn });
  const dk = (a, b) => s * a + b;   // глубина: что дальше — рисуется раньше
  // колёса и крылья
  for (const a of [-WA, WA]) for (const near of [false, true]) {
    add(dk(a, near ? 30 : -30) - 1.5, () => fender(a, near, a > 0, true));
    add(dk(a, near ? 30 : -30) - 1, () => wheel(a, near));
    add(dk(a, near ? 30 : -30) + (a > 0 ? 1 : 0), () => fender(a, near, a > 0)); }
  add(-200, () => box(-72, 66, -20, 20, 12, 21, DARK, 1));   // рама
  // кузов: пол, стенки, дощатые борта
  const BA0 = -76, BA1 = -10, BB = 22, BZ0 = 24, BZ1 = 44;
  add(dk(-43, -22), () => {
    // кузов — цельный ящик: каждая видимая грань рисуется один раз, углы сходятся в одну точку
    const T = 3, IA0 = BA0 + T, IA1 = BA1 - T, IB = BB - T;   // толщина стенок и внутренние края
    const FE = s > 0 ? BA0 : BA1, FEi = s > 0 ? IA0 : IA1, NE = s > 0 ? BA1 : BA0, NEi = s > 0 ? IA1 : IA0;   // дальний и ближний торцы
    const face = (P, col) => poly(P.map(q => pt(...q)), col, INK, 1.8);
    face([[IA0, -IB, BZ0], [IA1, -IB, BZ0], [IA1, IB, BZ0], [IA0, IB, BZ0]], '#9a6a3e');   // доски пола
    for (let k = 1; k < 5; k++) { const b = -IB + 2 * IB * k / 5; line([pt(IA0, b, BZ0), pt(IA1, b, BZ0)], 'rgba(60,35,15,.4)', 1.4); }
    face([[IA0, -IB, BZ0], [IA1, -IB, BZ0], [IA1, -IB, BZ1], [IA0, -IB, BZ1]], '#d23c33');   // дальняя стенка изнутри
    face([[FEi, -IB, BZ0], [FEi, IB, BZ0], [FEi, IB, BZ1], [FEi, -IB, BZ1]], '#b8302a');   // дальний торец изнутри
    face([[BA0, -BB, BZ1], [BA1, -BB, BZ1], [BA1, -IB, BZ1], [BA0, -IB, BZ1]], RED.T);   // кромки сверху: дальняя
    face([[FE, -BB, BZ1], [FEi, -BB, BZ1], [FEi, BB, BZ1], [FE, BB, BZ1]], RED.T);   // и дальнего торца
    const nearSide = () => {   // ближняя стенка и ближний торец снаружи — после ящиков
      face([[BA0, BB, BZ0 - 4], [BA1, BB, BZ0 - 4], [BA1, BB, BZ1], [BA0, BB, BZ1]], RED.L);
      face([[NE, -BB, BZ0 - 4], [NE, BB, BZ0 - 4], [NE, BB, BZ1], [NE, -BB, BZ1]], RED.R);
      face([[BA0, IB, BZ1], [BA1, IB, BZ1], [BA1, BB, BZ1], [BA0, BB, BZ1]], RED.T);
      face([[NEi, -BB, BZ1], [NE, -BB, BZ1], [NE, BB, BZ1], [NEi, BB, BZ1]], RED.T); };
    // дощатые борта: столбики на стенках, доски прибиты к ним снаружи — по две на каждой стороне.
    // Всё, что дальше от нас (дальний бок и дальний торец), — до ящиков, ближнее — после
    const posts = []; for (const a of [BA0 + 2.5, (BA0 + BA1) / 2, BA1 - 2.5]) for (const b of [-BB + 1.5, BB - 1.5]) posts.push([a, b]);
    posts.sort((p, q) => dk(...p) - dk(...q));
    const pst = ([a, b]) => box(a - 2.5, a + 2.5, b - 2.5, b + 2.5, BZ1, BZ1 + 21, WOOD, 1, 1.8);
    const RZ = [BZ1 + 5, BZ1 + 13], PO = BB + 1, PT = 2;   // доски: высота, наружная грань столбиков, толщина доски
    const side = sg => { for (const z of RZ) box(BA0 - PT, BA1 + PT, sg > 0 ? PO : -PO - PT, sg > 0 ? PO + PT : -PO, z, z + 5, WOOD, 1, 1.8); };
    const end = back => { for (const z of RZ) box(back ? BA0 - PT : BA1, back ? BA0 : BA1 + PT, -PO, PO, z, z + 5, WOOD, 1, 1.8); };
    const farBack = s > 0;   // какой торец дальше от нас: задний (при виде спереди) или у кабины
    side(-1); end(farBack);
    posts.filter(p => p[1] < 0).forEach(pst);
    if (loaded) { const cr = (a, b, z, w = 16) => box(a, a + w, b, b + w, z, z + 15, WOOD, 1.5, 2);
      const L = [[-70, -16, BZ0], [-50, -16, BZ0], [-70, 2, BZ0], [-50, 2, BZ0], [-32, -16, BZ0], [-32, 2, BZ0], [-61, -16, BZ0 + 15], [-42, -16, BZ0 + 15], [-61, 2, BZ0 + 15], [-42, 2, BZ0 + 15], [-52, -7, BZ0 + 30]];
      L.sort((p, q) => dk(p[0], p[1]) + p[2] - dk(q[0], q[1]) - q[2]).forEach(p => cr(...p)); }
    nearSide();
    posts.filter(p => p[1] > 0).forEach(pst);
    end(!farBack); side(1);
  });
  // кабина: низ коробом, верх — скруглённый «колпак» с окнами
  add(dk(12, 0), () => {
    // кабина одним куском: низ и «колпак» в одном профиле — без лишних швов; перёд от капота сразу уходит скосом к крыше
    const cab = [...arc(-4, 26, 4, Math.PI, Math.PI * 1.5, 4), [30, 22], [30, 61], [23, 82], ...bez([23, 82], [22, 86], [20, 88], [16, 88]).slice(1),
      ...bez([-1, 88], [-5, 88], [-8, 86], [-8, 82]).slice(0, -1)];
    const r = ext(cab, 'b', -27, 27, RED, { lw: 2.4 });
    const sb = r.capW;
    // боковое окно
    const fa = z => 30 - 7 * (z - 61) / 21 - 4.5;   // передний край окна — параллельно скосу кабины
    const sw = [[-3, 65], [fa(65), 65], [fa(81), 81], ...arc(0, 78, 3, Math.PI / 2, Math.PI, 4)];
    // стекло: заливка, блик только внутри стекла, контур — поверх блика
    const glass = P => {   // блик у всех стёкол одинаковый: косая черта «/» в левой части стекла
      const xs = P.map(p => p[0]), ys = P.map(p => p[1]), cx = Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * .32, cy = ys.reduce((q, v) => q + v, 0) / ys.length;
      poly(P, '#9fd8ee', null); clipDo(P, () => line([[cx - 3.5, cy + 6], [cx + 3.5, cy - 6]], 'rgba(255,255,255,.8)', 2.4)); poly(P, null, INK, 1.8); };
    glass(sw.map(([a, z]) => pt(a, sb, z)));
    // лобовое (или заднее) стекло на скосе
    const ws = s > 0 ? (t, b) => { const z = 64.5 + 17.5 * t; return pt(30 - 7 * (z - 61) / 21 + .5, b, z); }
      : (t, b) => pt(-8.5, b, 64.5 + t * 17.5);
    const W = []; W.push(ws(0, -23.5), ws(1, -23.5), ws(1, 23.5), ws(0, 23.5));
    glass(W);
    // дверь и ручка
    line([pt(-3, sb, 61), pt(-3, sb, 25), pt(23, sb, 25), pt(25, sb, 27)], 'rgba(90,30,20,.55)', 1.6);
    line([pt(25, sb, 61), pt(25, sb, 27)], 'rgba(90,30,20,.55)', 1.6);
    poly([pt(2, sb, 54), pt(9, sb, 54), pt(9, sb, 51), pt(2, sb, 51)], CHR.L, INK, 1.4);
  });
  // капот: прямой и высокий, вровень с низом окон кабины; нос скруглён, профиль в (a, z), вытянут поперёк
  add(dk(52, 0) - 2, () => {
    const hp = [[30, 22], [74, 22], [74, 48], ...bez([74, 48], [74, 55], [70, 59], [63, 60]).slice(1), [30, 61]];
    ext(hp, 'b', -24, 24, RED, { lw: 2.4 });
    if (s > 0) {   // решётка на носу
      const gr = rrect(-15, 26, 15, 52, 5).map(([b, z]) => pt(74.4, b, z));
      poly(gr, CHR.R, INK, 2);
      for (const b of [-10, -5, 0, 5, 10]) line([pt(74.4, b, 29), pt(74.4, b, 49)], '#8a8e96', 1.6);
    }
    line([pt(31, 0, 61), pt(63, 0, 60)], 'rgba(90,30,20,.45)', 1.4);   // шов капота
    clipDo(hp.map(([a, z]) => pt(a, 24, z)), () => line([pt(34, 24, 55), pt(62, 24, 55)], 'rgba(255,255,255,.3)', 3));   // блик
  });
  // фары на крыльях, бампер
  const lamp = near => { const b = near ? 33 : -33, a = 62, Z = 45.5;   // фары сидят на крыльях, снаружи от капота — дальняя выглядывает из-за него
    ext(arc(b, Z, 6.5, 0, Math.PI * 2, 16).slice(0, -1), 'a', a - 8, a, RED, { lw: 2 });   // корпус фары — цвета кузова, сзади не блестит
    if (s > 0) poly(arc(b, Z, 5.8, 0, Math.PI * 2, 16).map(([bb, z]) => pt(a + .2, bb, z)), CHR.L, INK, 1.4);
    if (s > 0) { poly(arc(b, Z, 4.8, 0, Math.PI * 2, 16).map(([bb, z]) => pt(a + .3, bb, z)), '#fff0a8', INK, 1.4); poly(arc(b - 1.3, Z + 1.6, 1.5, 0, 7, 8).map(([bb, z]) => pt(a + .4, bb, z)), '#fff', null); } };
  add(dk(62, -33), () => lamp(false));
  add(dk(62, 33), () => lamp(true));
  add(s > 0 ? dk(76, 0) + 30 : -300, () => { const r = ext(rrect(72, 13, 79, 21, 3), 'b', -37, 37, CHR, { lw: 2.2 });
    clipDo(rrect(72, 13, 79, 21, 3).map(([a, z]) => pt(a, 37, z)), () => {}); });
  add(dk(-78, 0) + (s > 0 ? -40 : 30), () => { ext(rrect(-81, 18, -75, 25, 2.5), 'b', -30, 30, CHR, { lw: 2.2 });
    if (s < 0) for (const b of [-24, 24]) poly(rrect(b - 3, 27, b + 3, 33, 1.5).map(([bb, z]) => pt(-76.5, bb, z)), '#f08a2a', INK, 1.4); });   // задние фонари
  // боковые зеркала: кронштейн от стойки лобового стекла и круглое зеркальце, смотрит назад
  const mirror = near => { const sg = near ? 1 : -1, a = 31, b = 32 * sg, z = 62;   // на углу кабины у капота — не заслоняет окно
    line([pt(29, 27 * sg, 57), pt(a, b, z - 2)], INK, 3.4); line([pt(29, 27 * sg, 57), pt(a, b, z - 2)], CHR.R, 1.6);
    const r = ext(arc(b, z, 4, 0, Math.PI * 2, 14).slice(0, -1), 'a', a - 2, a, RED, { lw: 1.8 });
    if (s < 0) poly(arc(b, z, 2.8, 0, Math.PI * 2, 14).map(([bb, zz]) => pt(a - 2.2, bb, zz)), '#cfe8f2', INK, 1.2); };
  add(dk(31, -32), () => mirror(false));
  add(dk(31, 32), () => mirror(true));
  // подножка между крыльями
  add(dk(0, 32), () => box(-28, 28, 27, 37, 18, 22, DARK, 1, 2));   // ниже кабины и снаружи от неё — порожек под дверью
  // тень
  // тень: силуэт машины на земле (кузов + пятна под колёсами и крыльями) — одной заливкой, без обводки, ровного тона
  c.beginPath();
  const gnd = R => { R.forEach(([a, b], k) => { const [x, y] = pt(a, b, 0); k ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); };
  gnd(rrect(-84, -30, 82, 32, 10, 5));
  for (const a of [-WA, WA]) for (const sg of [-1, 1]) gnd(rrect(a - 27, sg > 0 ? 18 : -40, a + 28, sg > 0 ? 42 : -18, 9, 5));
  c.fillStyle = 'rgba(30,40,20,.3)'; c.fill();
  parts.sort((p, q) => p.k - q.k).forEach(p => p.fn());
};
