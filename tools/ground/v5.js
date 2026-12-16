// Версия 5 (16.12): поверх версии 1 — «скошенный газон»: широкие мягкие полосы света вдоль поля (по x, период 2 клетки),
// непрерывные через клетки; шахматка прежняя. Всё — в картинке фона.
(() => {
  const tone = X => Math.sin(X * Math.PI / 2);   // −1…1
  window.cellBevel = function (x, y) {
    const P = tilePts(x, y), win = season().id === 'winter';
    const a = iso(x, y + .5), b = iso(x + 1, y + .5), g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    for (let k = 0; k <= 4; k++) { const t = tone(x + k / 4), al = Math.abs(t) * (t > 0 ? (win ? .45 : .16) : (win ? .12 : .11));
      g.addColorStop(k / 4, t > 0 ? `rgba(${win ? '255,255,255' : '235,255,180'},${al})` : `rgba(${win ? '120,150,185' : '20,70,15'},${al})`); }
    poly(P, g);
  };
})();
