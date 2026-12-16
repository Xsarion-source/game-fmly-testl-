// Проба 10 (16.12): поверх варианта 2 (v1 + v2) — трава стелется горизонтально:
// в клетке 5–7 длинных плоских листиков (залитые, заострённые, чуть изогнутые), лежат вдоль экрана, концы по ветру.
// Тень снизу, блик сверху — внутри формы. Обрезаются по клетке. Всё — в картинке фона.
(() => {
  const rnd = (x, y, k) => hash(x * 31 + k * 7.3, y * 17 - k * 3.1);
  const TONE = {   // тело, блик
    spring: ['rgba(70,150,50,.11)', 'rgba(235,255,190,.15)'],
    summer: ['rgba(25,90,20,.10)', 'rgba(215,255,160,.12)'],
    autumn: ['rgba(110,105,35,.11)', 'rgba(245,235,160,.14)'],
    winter: ['rgba(130,160,190,.09)', 'rgba(255,255,255,.4)'],
  };
  const leaf = (x, y, len, w, bend, dir) => {   // листик от (x,y) вдоль dir (±1), прогиб bend
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + dir * len * .5, y - w - bend, x + dir * len, y - bend * 1.6);
    ctx.quadraticCurveTo(x + dir * len * .5, y + w * .4 - bend, x, y + w * .6);
    ctx.closePath();
  };
  const grad = window.cellBevel;
  window.cellBevel = function (x, y) {
    grad(x, y);
    const sid = season().id, T = TONE[sid] || TONE.summer, P = tilePts(x, y);
    ctx.save(); poly(P); ctx.clip();
    const dir = rnd(x, y, 99) > .5 ? 1 : -1, n = 3 + Math.floor(rnd(x, y, 1) * 3);
    for (let k = 0; k < n; k++) {
      const p = iso(x + .1 + rnd(x, y, k + 3) * .8, y + .1 + rnd(y, x, k + 4) * .8);
      const len = 12 + rnd(x, y, k + 5) * 10, w = 1.1 + rnd(y, x, k + 6) * .7, bend = (rnd(x, y, k + 7) - .3) * 2.2;
      const sx = p.x - dir * len * .5;
      leaf(sx, p.y, len, w, bend, dir); ctx.fillStyle = T[0]; ctx.fill();
      ctx.save(); ctx.clip(); leaf(sx, p.y - w * .7, len * .9, w * .5, bend, dir); ctx.fillStyle = T[1]; ctx.fill(); ctx.restore();
    }
    ctx.restore();
  };
})();
