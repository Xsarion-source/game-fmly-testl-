// Запас на будущее: иконки 🍉 (целый арбуз с ломтём) 🍈 💜 🌶️ 🫐 из отменённых экспериментальных грядок (13.12). Вставлять в index.html перед `const ICON_KEYS`.
// 🧪 экспериментальные грядки (⭐33): иконки редких культур
Object.assign(ICON_DRAW, {
  '🍉': K => { const c = K.c;   // арбуз: целый полосатый, лежит на боку, впереди — ломоть с косточками
    K.E(30, 56, 26, 3.4, 'rgba(90,58,36,.16)', 0, 0);
    const o = cc => cc.ellipse(28, 34, 24, 19, -.12, 0, 7);
    K.D(o, K.G(8, 18, 48, 54, '#6cc04a', '#2f7d34'), 0);
    c.save(); K.D(o, null, 0); c.clip();
    for (let k = -3; k <= 3; k++) { const x0 = 28 + k * 8.5; c.beginPath(); c.moveTo(x0 - 3, 12);   // тёмные зубчатые полосы — вдоль арбуза, от хвостика
      for (let y = 12; y <= 56; y += 4) c.lineTo(x0 + (y / 4 % 2 ? 2.2 : -2.2) + (y - 34) * k * .05, y);
      c.strokeStyle = '#1f5a26'; c.lineWidth = 4.2; c.stroke(); }
    K.E(38, 44, 16, 9, 'rgba(10,40,10,.25)', -.1, 0); K.H(17, 25, 5, 3, .45); c.restore();
    K.D(o, null, 3); K.LL(10, 28, 5, 24, '#8a5530', 2);   // хвостик
    const w = cc => { cc.moveTo(30, 58); cc.lineTo(60, 58); cc.arc(45, 58, 15, 0, Math.PI, true); cc.closePath(); };   // ломоть — полукруг
    c.save(); c.translate(45, 58); c.rotate(-.18); c.translate(-45, -58);
    K.D(w, '#3f8f3c', 0);
    K.D(cc => { cc.moveTo(32.5, 58); cc.arc(45, 58, 12.5, Math.PI, 0); cc.closePath(); }, '#eef6c8', 0);
    K.D(cc => { cc.moveTo(34.5, 58); cc.arc(45, 58, 10.5, Math.PI, 0); cc.closePath(); }, K.G(0, 47, 0, 58, '#ff6a6a', '#e0303e'), 0);
    for (const [x, y] of [[40, 53], [45, 51], [50, 53], [42.5, 56], [47.5, 56]]) K.E(x, y, 1, 1.6, '#2b1a12', 0, 0);
    K.H(40, 50.5, 2.4, 1.2, .5);
    K.D(w, null, 2.6); c.restore(); },
  '🍈': K => { const c = K.c;   // дыня-«колхозница»: жёлтая, вытянутая, в мелкой сеточке; хвостик с усиком и листиком
    K.E(32, 58, 25, 3.2, 'rgba(90,58,36,.16)', 0, 0);
    const o = cc => cc.ellipse(32, 38, 26, 18, -.08, 0, 7);
    K.D(o, K.G(10, 22, 52, 58, '#ffe68a', '#e0a430'), 0);
    c.save(); K.D(o, null, 0); c.clip();
    c.strokeStyle = 'rgba(160,110,30,.45)'; c.lineWidth = 1.1;   // сеточка
    for (let k = -8; k <= 8; k++) { c.beginPath(); c.moveTo(32 + k * 6 - 20, 14); c.lineTo(32 + k * 6 + 20, 62); c.stroke(); c.beginPath(); c.moveTo(32 + k * 6 + 20, 14); c.lineTo(32 + k * 6 - 20, 62); c.stroke(); }
    K.E(40, 48, 18, 8, 'rgba(170,100,10,.25)', -.1, 0); K.H(20, 28, 7, 3.4, .55); c.restore();
    K.D(o, null, 3);
    K.LL(54, 30, 58, 22, '#8a6a30', 2.2);
    c.beginPath(); c.moveTo(58, 23); c.bezierCurveTo(62, 18, 56, 13, 53, 17); c.bezierCurveTo(51, 20, 55, 21, 55, 19); c.strokeStyle = '#4f9a3c'; c.lineWidth = 1.8; c.stroke();
    K.D(cc => { cc.moveTo(57, 23); cc.quadraticCurveTo(46, 8, 34, 14); cc.quadraticCurveTo(44, 24, 57, 23); cc.closePath(); }, K.G(36, 10, 56, 24, '#7fd05a', '#3f8a32'), 2.2);
    c.beginPath(); c.moveTo(56, 22.5); c.quadraticCurveTo(46, 16, 37, 15); c.strokeStyle = 'rgba(220,250,190,.6)'; c.lineWidth = 1; c.stroke(); },
  '💜': K => { const c = K.c;   // лаванда: пучок стеблей с фиолетовыми колосками, перевязан ленточкой
    K.E(32, 60, 14, 2.6, 'rgba(90,58,36,.16)', 0, 0);
    const st = [[-.46, 44], [-.23, 49], [0, 52], [.23, 49], [.46, 44]];
    for (const [a, L] of st) K.LL(32, 58, 32 + Math.sin(a) * L, 58 - Math.cos(a) * L, '#6a9a4a', 1.6);
    for (const [a, L] of st) { const tx = 32 + Math.sin(a) * L, ty = 58 - Math.cos(a) * L;   // колосок: бусинки-цветочки ярусами по верху стебля
      K.E(tx, ty - 1, 1.6, 2.2, '#b88ae8', a, 1.2);
      for (let k = 0; k < 6; k++) { const f = (k + 1) / 7, x = tx - Math.sin(a) * f * 22, y = ty + Math.cos(a) * f * 22, r = 1.7 + f * 1.1;
        for (const s of [-1, 1]) K.E(x + s * Math.cos(a) * r * 1.05, y + s * Math.sin(a) * r * 1.05, r, r * 1.25, K.G(x - r, y - r, x + r, y + r, '#d2b0f4', '#7a4ac0'), a + s * .5, 1.2); } }
    K.R(24, 44, 16, 6, 2.5, K.G(0, 44, 0, 50, '#ff9ab4', '#e0507a'), 2.2);   // ленточка с бантиком
    K.D(cc => { cc.moveTo(32, 47); cc.lineTo(22, 41); cc.lineTo(22, 53); cc.closePath(); }, '#f07a9a', 2); K.D(cc => { cc.moveTo(32, 47); cc.lineTo(42, 41); cc.lineTo(42, 53); cc.closePath(); }, '#f07a9a', 2);
    K.C(32, 47, 2.6, '#e0507a', 1.8); },
  '🌶️': K => { const c = K.c;   // два стручка чили: красный и поменьше — оранжевый, зелёные хвостики
    K.E(32, 58, 24, 3, 'rgba(90,58,36,.16)', 0, 0);
    const pod = (s, x, y, col1, col2) => { c.save(); c.translate(x, y); c.scale(s, s);
      const p = cc => { cc.moveTo(-6, -18); cc.bezierCurveTo(-14, -6, -14, 14, 4, 30); cc.bezierCurveTo(14, 38, 20, 34, 14, 30); cc.bezierCurveTo(2, 18, 6, 0, 6, -16); cc.closePath(); };
      K.D(p, K.G(-12, -18, 14, 30, col1, col2), 0);
      c.save(); K.D(p, null, 0); c.clip(); K.E(6, 6, 6, 22, 'rgba(90,0,0,.22)', -.3, 0); K.H(-6, -4, 2.2, 9, .55); c.restore();
      K.D(p, null, 3 / s);
      K.D(cc => { cc.ellipse(0, -18, 8, 4, 0, 0, 7); }, K.G(0, -22, 0, -14, '#7fd05a', '#3f8a32'), 2.4 / s);
      K.D(cc => { cc.moveTo(0, -20); cc.quadraticCurveTo(2, -28, 8, -30); }, null, 0); K.LL(0, -20, 3, -28, '#4f9a3c', 2 / s); K.L(3, -28, 8, -30, IK, 3.6 / s); K.L(3, -28, 8, -30, '#4f9a3c', 2 / s);
      c.restore(); };
    pod(.78, 44, 30, '#ffb04a', '#e0601a'); pod(1, 24, 26, '#ff5a4a', '#b8141e'); },
  '🫐': K => { const c = K.c;   // голубика: гроздь сизо-синих ягод с налётом и звёздочкой-«короной», сверху листик
    K.E(32, 59, 22, 3, 'rgba(90,58,36,.16)', 0, 0);
    K.D(cc => { cc.moveTo(30, 20); cc.quadraticCurveTo(40, 2, 58, 8); cc.quadraticCurveTo(48, 24, 30, 20); cc.closePath(); }, K.G(32, 6, 56, 22, '#7fd05a', '#3f8a32'), 2.2);
    c.beginPath(); c.moveTo(32, 19); c.quadraticCurveTo(44, 12, 55, 9); c.strokeStyle = 'rgba(220,250,190,.6)'; c.lineWidth = 1; c.stroke();
    for (const [x, y, r] of [[22, 30, 11], [44, 32, 10], [32, 46, 12], [17, 48, 9], [48, 50, 9]]) {
      K.C(x, y, r, K.G(x - r, y - r, x + r, y + r, '#7a9ae8', '#2a3f8f'), 0);
      c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); K.C(x - r * .2, y - r * .25, r * .8, 'rgba(200,215,255,.28)', 0); K.H(x - r * .45, y - r * .4, r * .22, r * .14, .6); c.restore();
      K.C(x, y, r, null, 2.6);
      K.star(x + r * .25, y - r * .35, r * .3, r * .12, 5, '#2a2550', 0); }
  },
});
