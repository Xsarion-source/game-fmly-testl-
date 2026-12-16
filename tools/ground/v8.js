// Версия 8 (16.12): поверх версии 1 — лёгкий градиент в каждой клетке, без линий по краям.
// GRAD_MODE: 'a' — сверху светлее, к низу темнее; 'b' — свет слева; 'c' — у каждой клетки своё направление.
(() => {
  const M = window.GRAD_MODE || 'a';
  window.cellBevel = function (x, y) {
    const P = tilePts(x, y), win = season().id === 'winter';
    let A, B;
    if (M === 'a') { A = P[0]; B = P[2]; }
    else if (M === 'b') { A = P[3]; B = P[1]; }
    else { const k = Math.floor(hash(x * 11 + 3, y * 5 - 7) * 4); A = P[k]; B = P[(k + 2) % 4]; }
    const g = ctx.createLinearGradient(A.x, A.y, B.x, B.y);
    g.addColorStop(0, win ? 'rgba(255,255,255,.5)' : 'rgba(240,255,190,.13)');
    g.addColorStop(.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, win ? 'rgba(120,150,185,.12)' : 'rgba(20,70,15,.09)');
    poly(P, g);
  };
})();
