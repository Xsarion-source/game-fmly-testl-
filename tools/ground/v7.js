// Версия 7 (16.12): поверх версии 1 — «купол»: клетка чуть выпуклая — светлое пятно ближе к левому верху, мягко темнеет к краю.
(() => {
  window.cellBevel = function (x, y) {
    const P = tilePts(x, y), win = season().id === 'winter', c = iso(x + .42, y + .42);
    ctx.save(); poly(P); ctx.clip(); ctx.translate(c.x, c.y); ctx.scale(1, .5);
    const g = ctx.createRadialGradient(-4, -4, 0, 0, 0, 40);
    g.addColorStop(0, win ? 'rgba(255,255,255,.6)' : 'rgba(240,255,190,.16)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(1, win ? 'rgba(120,150,185,.14)' : 'rgba(20,70,15,.10)');
    ctx.fillStyle = g; ctx.fillRect(-60, -60, 120, 120); ctx.restore();
  };
})();
