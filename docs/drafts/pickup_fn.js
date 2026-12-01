// грузовичок-пикап в стиле трактора: (X, Y) — центр на земле; dir: 0 — к +x, 1 — к +y, 2 — к −x, 3 — к −y; loaded — ящики в кузове
window.drawPickup = function (X, Y, t = 0, dir = 0, loaded = false) {
  if (dir === 1 || dir === 3) { const c = iso(X, Y); ctx.save(); ctx.translate(c.x, 0); ctx.scale(-1, 1); ctx.translate(-c.x, 0);
    const m = iso(Y, X); ctx.translate(c.x - m.x, c.y - m.y); pickupBody(Y, X, t, dir - 1, loaded); ctx.restore(); return; }
  pickupBody(X, Y, t, dir, loaded);
};
function pickupBody(X, Y, t, dir, loaded) {
  const CX = .98, CY = .5, s = dir === 2 ? -1 : 1;
  const W = (a, b) => [X + s * (a - CX), Y + s * (b - CY)], L = (a, b, z) => { const [x, y] = W(a, b); return lift(x, y, z); };
  const box = (a0, b0, w, d, h, cl, cr, top, z0, lw) => { const [x, y] = s > 0 ? W(a0, b0) : W(a0 + w, b0 + d); toonBox(x, y, w, d, h, cl, cr, top, z0, lw); };
  const RED = ['#e0453c', '#b0302a'], REDS = ['#c23a33', '#922620'], RT = ['#f0665c', '#e0453c'];
  const WOOD = ['#e8b864', '#c99442'], WOODS = ['#d4a352', '#b07e34'], WT = ['#f2cd84', '#e0b062'];
  const CHR = ['#e4e6ea', '#b4b8bf'], CHRS = ['#c9ccd2', '#9a9ea6'], CT = ['#f4f5f7', '#dcdee2'];
  const wheel = (wa, wb, r) => { const wd = .14, faces = [wb - wd, wb]; if (s < 0) faces.reverse();
    const disk = (b, fn) => { const q = L(wa, b, r); ctx.save(); ctx.translate(q.x, q.y); ctx.transform(1, .5, 0, 1, 0, 0); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); fn(); ctx.restore(); };
    const bs = []; for (let k = 0; k <= 5; k++) bs.push(faces[0] + (faces[1] - faces[0]) * k / 5);
    for (const b of bs) disk(b, () => { ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke(); });
    for (const b of bs) disk(b, () => { ctx.fillStyle = '#2a2622'; ctx.fill(); });
    const c = L(wa, faces[1], r); ctx.save(); ctx.translate(c.x, c.y); ctx.transform(1, .5, 0, 1, 0, 0);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#34302c'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * .58, 0, 7); ctx.fillStyle = '#c9ccd2'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * .22, 0, 7); ctx.fillStyle = '#8a8e96'; ctx.fill(); ctx.stroke();
    ctx.restore(); };
  const fender = (fa, fb, r, w) => {   // крыло: округлый козырёк над колесом (как у трактора, но ниже и шире)
    const R = r + 3, N = 14, F = k => { const a = Math.PI * (.05 + .9 * k / N); return [fa + Math.cos(a) * R / 32, r - 1 + Math.sin(a) * R * .95]; };
    const quads = []; for (let k = 0; k < N; k++) { const [a1, z1] = F(k), [a2, z2] = F(k + 1); quads.push({ a: (a1 + a2) / 2 * s, z: (z1 + z2) / 2, pts: [L(a1, fb, z1), L(a2, fb, z2), L(a2, fb - w, z2), L(a1, fb - w, z1)] }); }
    quads.sort((p, q) => p.a - q.a || p.z - q.z);
    ctx.lineJoin = 'round'; for (const q of quads) poly(q.pts, null, INK, 2.6);
    for (const q of quads) { const [p0, p1, p2] = q.pts, cr = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x); poly(q.pts, cr > 0 ? '#e85a50' : '#b8352e', cr > 0 ? '#e85a50' : '#b8352e', .7); }
    const eb = s > 0 ? fb : fb - w; ctx.beginPath(); for (let k = 0; k <= N; k++) { const [aa, zz] = F(k), p = L(aa, eb, zz); k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); } ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); };
  // кузов: дощатые борта (стойки и две доски), внутри — ящики
  const slat = (a0, b0, a1, b1, z) => { const p = L(a0, b0, z), q = L(a1, b1, z), p2 = L(a0, b0, z + 5), q2 = L(a1, b1, z + 5); poly([p, q, q2, p2], WOOD[0], INK, 1.1); seg({ x: p.x, y: p.y - 1 }, { x: q.x, y: q.y - 1 }, 'rgba(255,240,200,.5)', 1); };
  const post = (a, b) => box(a - .035, b - .035, .07, .07, 19, WOOD, WOODS, WT, 15, 1);
  const side = (a0, b0, a1, b1) => () => { slat(a0, b0, a1, b1, 19); slat(a0, b0, a1, b1, 27); const n = Math.max(1, Math.round(Math.hypot(a1 - a0, b1 - b0) / .45)); for (let k = 0; k <= n; k++) post(a0 + (a1 - a0) * k / n, b0 + (b1 - b0) * k / n); };
  const B0 = .06, B1 = .94, A0 = .08, A1 = 1.0, WR = 10;
  const P = {
    shadow: () => { const c = iso(X, Y); ctx.fillStyle = 'rgba(30,40,20,.24)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 3, 44, 16, 0, 0, 7); ctx.fill(); },
    wFarR: () => wheel(.4, B0 + .12, WR), wFarF: () => wheel(1.6, B0 + .12, WR),
    wNearR: () => wheel(.4, B1 + .03, WR), wNearF: () => wheel(1.6, B1 + .03, WR),
    fFarR: () => fender(.4, B0 + .17, WR, .2), fFarF: () => fender(1.6, B0 + .17, WR, .2),
    fNearR: () => fender(.4, B1 + .05, WR, .2), fNearF: () => fender(1.6, B1 + .05, WR, .2),
    frame: () => { box(.02, B0 + .04, 1.9, B1 - B0 - .08, 4, ['#4a4642', '#3a3632'], ['#3a3632', '#2a2622'], null, 4, 1.1); },
    bed: () => { box(A0, B0, A1 - A0, B1 - B0, 8, RED, REDS, ['#9a6a3e', '#7e5430'], 7, 1.3); if (s < 0) for (const b of [B0 + .12, B1 - .12]) { const q = L(A0, b, 11); circle(q.x, q.y, 2.6, INK); circle(q.x, q.y, 1.9, '#f08a2a'); }   // кузов: красный низ, дощатый пол сверху
      for (let k = 1; k < 5; k++) { const a = A0 + (A1 - A0) * k / 5; seg(L(a, B0 + .03, 15), L(a, B1 - .03, 15), 'rgba(60,35,15,.35)', 1); } },
    bedFar: side(A0, B0, A1, B0), bedBack: side(A0, B0, A0, B1), bedNear: side(A0, B1, A1, B1), bedFront: side(A1, B0, A1, B1),
    crates: () => { if (!loaded) return; const cr = (a, b, z) => box(a, b, .34, .34, 11, ['#d9a868', '#b8834d'], ['#b8834d', '#94653a'], ['#ecc58c', '#d9a868'], z, 1.1);
      const L2 = [[.16, .14, 15], [.56, .14, 15], [.16, .54, 15], [.56, .54, 15], [.36, .34, 26]];
      (s > 0 ? L2 : L2.slice().reverse()).forEach(([a, b, z]) => cr(a, b, z)); },
    cab: () => { box(1.0, B0 + .02, .48, B1 - B0 - .04, 29, RED, REDS, RT, 7, 1.4);
      const sb = s > 0 ? B1 - .02 : B0 + .02;   // боковое окно — на видимом боку
      poly([L(1.06, sb, 21), L(1.42, sb, 21), L(1.42, sb, 32), L(1.12, sb, 32)], '#9fd8ee', INK, 1.1); seg(L(1.11, sb, 31), L(1.22, sb, 23), 'rgba(255,255,255,.7)', 1.4);
      if (s < 0) poly([L(1.0, B0 + .16, 23), L(1.0, B1 - .16, 23), L(1.0, B1 - .16, 32), L(1.0, B0 + .16, 32)], '#9fd8ee', INK, 1.1);   // заднее окно кабины
      const d = L(1.38, sb, 17); seg({ x: d.x - 3, y: d.y }, { x: d.x + 1, y: d.y + (s > 0 ? 2 : -2) }, '#9a9ea6', 1.6); },   // ручка двери
    hood: () => { box(1.48, B0 + .12, .44, B1 - B0 - .24, 15, RED, REDS, RT, 9, 1.3);
      if (s > 0) { poly([L(1.48, B0 + .14, 34), L(1.48, B1 - .14, 34), L(1.48, B1 - .14, 25), L(1.48, B0 + .14, 25)], '#9fd8ee', INK, 1.1); seg(L(1.48, B0 + .24, 33), L(1.48, B0 + .44, 26), 'rgba(255,255,255,.7)', 1.4); }   // лобовое стекло
      if (s > 0) { poly([L(1.92, .34, 11), L(1.92, .66, 11), L(1.92, .66, 21), L(1.92, .34, 21)], CHR[0], INK, 1.2); for (const z of [13.5, 16, 18.5]) seg(L(1.92, .37, z), L(1.92, .63, z), '#8a8e96', 1);   // решётка и фары
        for (const b of [.16, .84]) { const q = L(1.86, b, 17); circle(q.x, q.y, 4, INK); circle(q.x, q.y, 3, '#fff3b0'); circle(q.x - 1, q.y - 1, 1.1, '#fff'); } } },
    mirrors: () => {},
    bumperF: () => box(1.9, B0, .09, B1 - B0, 5, CHR, CHRS, CT, 4, 1.1),
    bumperR: () => box(-.02, B0, .09, B1 - B0, 5, CHR, CHRS, CT, 4, 1.1),
  };
  const ORDER = s > 0
    ? ['shadow', 'wFarR', 'wFarF', 'frame', 'bumperR', 'fFarR', 'bed', 'bedBack', 'bedFar', 'crates', 'bedFront', 'cab', 'fFarF', 'hood', 'mirrors', 'bedNear', 'wNearR', 'fNearR', 'wNearF', 'fNearF', 'bumperF']
    : ['shadow', 'wNearF', 'wNearR', 'frame', 'bumperF', 'fNearF', 'hood', 'cab', 'fNearR', 'bed', 'bedNear', 'bedFront', 'crates', 'bedBack', 'mirrors', 'bedFar', 'wFarF', 'fFarF', 'wFarR', 'fFarR', 'bumperR'];
  for (const k of ORDER) P[k]();
}
