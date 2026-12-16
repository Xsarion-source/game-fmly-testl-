// Версия 1 (16.12): тихая клетка, кочки с градиентом и контуром, тропинки ниже травы с волнистой кромкой. Проба — подключается поверх игры в тестовом браузере
(() => {
  const A = (c, a) => { const [r, g, b] = hexRGB(c); return `rgba(${r},${g},${b},${a})`; };
  // клетка травы: мягкий градиент сверху вниз, светлая фаска по дальним краям, тень по ближним
  window.cellBevel = function (x, y, base) { return;
    const P = tilePts(x, y), win = season().id === 'winter';
    const gr = ctx.createLinearGradient(P[0].x, P[0].y, P[2].x, P[2].y);
    gr.addColorStop(0, win ? 'rgba(255,255,255,.35)' : 'rgba(255,255,220,.16)');
    gr.addColorStop(.55, 'rgba(255,255,255,0)');
    gr.addColorStop(1, win ? 'rgba(90,120,150,.10)' : 'rgba(20,60,10,.10)');
    poly(P, gr);
    const i = (p, k = .9) => ({ x: P[0].x + (p.x - P[0].x), y: p.y });
    const cx = (P[0].x + P[2].x) / 2, cy = (P[0].y + P[2].y) / 2, In = (p, d) => ({ x: p.x + (cx - p.x) * d, y: p.y + (cy - p.y) * d });
    const q = P.map(p => In(p, .045));
    ctx.lineCap = 'round';
    seg(q[3], q[0], win ? 'rgba(255,255,255,.9)' : 'rgba(235,255,190,.40)', 1.4); seg(q[0], q[1], win ? 'rgba(255,255,255,.9)' : 'rgba(235,255,190,.40)', 1.4);
    seg(q[1], q[2], win ? 'rgba(120,150,175,.28)' : 'rgba(25,75,15,.22)', 1.4); seg(q[2], q[3], win ? 'rgba(120,150,175,.28)' : 'rgba(25,75,15,.22)', 1.4);
    ctx.lineCap = 'butt';
  };
  // кочка: травинки с градиентом от тёмного корня к светлому кончику, тонкий контур поверх
  window.grassTuft = function (x, y, s, dark = '#3f8a30', light = '#8fdb68') {
    const win = season().id === 'winter'; if (win) { dark = '#7f9a80'; light = '#c4d6c4'; } else if (season().id === 'autumn' && dark === '#3f8a30') { dark = '#6f8a32'; light = '#c8d27a'; } else if (season().id === 'spring' && dark === '#3f8a30') { dark = '#4f9e38'; light = '#a6e57e'; }
    const blades = [[-3, 6, -2], [0, 8.5, 0], [3, 6, 2]];
    const path = () => { ctx.beginPath(); for (const [dx, h, lean] of blades) { ctx.moveTo(x + (dx - 1.7) * s, y); ctx.quadraticCurveTo(x + (dx + lean * .3) * s, y - h * .6 * s, x + (dx + lean) * s, y - h * s); ctx.quadraticCurveTo(x + (dx + .3) * s, y - h * .5 * s, x + (dx + 1.7) * s, y); } };
    const g = ctx.createLinearGradient(0, y, 0, y - 8.5 * s); g.addColorStop(0, dark); g.addColorStop(1, light);
    path(); ctx.fillStyle = g; ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.beginPath(); ctx.moveTo(x - .4 * s, y - 1); ctx.quadraticCurveTo(x - .2 * s, y - 5 * s, x + .1 * s, y - 7.8 * s); ctx.strokeStyle = 'rgba(255,255,230,.6)'; ctx.lineWidth = .9; ctx.stroke(); ctx.restore();
    path(); ctx.strokeStyle = win ? 'rgba(80,100,90,.5)' : shadeHex(dark, .7); ctx.lineWidth = .8; ctx.stroke();
  };
  const oldGD = groundDeco;
  window.groundDeco = function (x, y, c, u, h) {
    cellBevel(x, y);
    const sid = season().id;
    if (sid !== 'winter' && h < .14) { h = .3; }   // без бледных пятен — клетка и так «дышит» градиентом
    oldGD(x, y, c, u, h);
  };
  // тропинка: утоптанная земля в клетку, чуть ниже травы — тень под дальней кромкой, светлый край у ближней,
  // трава нависает волнистой кромкой с контуром
  const PATH = ['#e0c393', '#dbbd8c'], ROAD = ['#d9bb88', '#d4b582'];
  // волнистая кромка: трава нависает над тропинкой (зимой — сугроб)
  window.grassEdge = function (x, y, dx, dy, A0, B0, n, col, far, win) {
      const N = 4, pt = t => ({ x: A0.x + (B0.x - A0.x) * t, y: A0.y + (B0.y - A0.y) * t });
      ctx.beginPath(); ctx.moveTo(A0.x - n.x * 2, A0.y - n.y * 2); ctx.lineTo(A0.x, A0.y);
      for (let k = 0; k < N; k++) {
        const m = pt((k + .5) / N), e = pt((k + 1) / N), d = (far ? 3.2 : 2.6) + hash(x * 5 + k + dx * 3, y * 3 + dy * 7 + k) * 2.4;
        ctx.quadraticCurveTo(m.x + n.x * d * 2, m.y + n.y * d * 2, e.x, e.y);
      }
      ctx.lineTo(B0.x - n.x * 2, B0.y - n.y * 2); ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
      ctx.beginPath(); ctx.moveTo(A0.x, A0.y);
      for (let k = 0; k < N; k++) { const m = pt((k + .5) / N), e = pt((k + 1) / N), d = (far ? 3.2 : 2.6) + hash(x * 5 + k + dx * 3, y * 3 + dy * 7 + k) * 2.4; ctx.quadraticCurveTo(m.x + n.x * d * 2, m.y + n.y * d * 2, e.x, e.y); }
      ctx.strokeStyle = win ? 'rgba(120,150,175,.55)' : shadeHex(col, .62); ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.stroke();
      if (!far && hash(x + dx * 5, y + dy * 3) > .5) { const m = pt(.3 + hash(y, x + dx) * .4); grassTuft(m.x + n.x * 2, m.y + n.y * 2 + 1, .55); }
  };
  window.pathDeco = function (x, y, c, g, h) {
    const P = tilePts(x, y), base = (g === 'r' ? ROAD : PATH)[(x + y) % 2];
    poly(P, base, base);
    const gr = ctx.createLinearGradient(P[0].x, P[0].y, P[2].x, P[2].y);
    gr.addColorStop(0, 'rgba(255,245,215,.25)'); gr.addColorStop(1, 'rgba(120,80,35,.12)'); poly(P, gr);
    if (g === 'r') { seg(iso(x, y + .32), iso(x + 1, y + .32), 'rgba(150,105,60,.20)', 3.5); seg(iso(x, y + .68), iso(x + 1, y + .68), 'rgba(150,105,60,.20)', 3.5);
      seg(iso(x, y + .36), iso(x + 1, y + .36), 'rgba(255,240,205,.35)', 1); seg(iso(x, y + .72), iso(x + 1, y + .72), 'rgba(255,240,205,.35)', 1); }
    // песчинки и камешки
    for (let k = 0; k < 5; k++) { const u = hash(x * 9 + k, y * 5 - k), v = hash(y * 7 + k * 3, x * 3 + k); const p = iso(x + .1 + u * .8, y + .1 + v * .8); circle(p.x, p.y, .9, k % 2 ? 'rgba(150,110,60,.45)' : 'rgba(255,245,220,.7)'); }
    const a = hash(x * 3 + 1, y * 7 - 1);
    if (a > .72) pebble(c.x + (a - .86) * 60, c.y + (hash(y + 1, x) - .5) * 10, 1.5 + (a - .72) * 4, a > .86 ? '#e8dcc0' : '#cbb995');
    const LK = look().g, win = season().id === 'winter';
    const edges = [[0, -1, 0, 1, true], [-1, 0, 3, 0, true], [1, 0, 1, 2, false], [0, 1, 2, 3, false]];
    const isGrass = (nx, ny) => { const n = nx >= 0 && ny >= 0 && nx < W && ny < H ? gcell(nx, ny) : ground[ny]?.[nx]; return n === 'g' || n === 'o' || n === 'm'; };
    // 1) тень под дальними краями (земля ниже травы), светлая полоска у ближних
    for (const [dx, dy, i, j, far] of edges) {
      if (!isGrass(x + dx, y + dy)) continue;
      const A0 = P[i], B0 = P[j], cx = c.x, cy = c.y;
      const n = { x: (cx - (A0.x + B0.x) / 2), y: (cy - (A0.y + B0.y) / 2) }, L = Math.hypot(n.x, n.y); n.x /= L; n.y /= L;
      if (far) {
        if (window.EDGE_SHADOW === false) continue;   // новая кромка (e1) — без тени под травой
        const d = 7, sg = ctx.createLinearGradient((A0.x + B0.x) / 2, (A0.y + B0.y) / 2, (A0.x + B0.x) / 2 + n.x * d, (A0.y + B0.y) / 2 + n.y * d);
        sg.addColorStop(0, 'rgba(110,70,30,.38)'); sg.addColorStop(1, 'rgba(110,70,30,0)');
        poly([A0, B0, { x: B0.x + n.x * d, y: B0.y + n.y * d }, { x: A0.x + n.x * d, y: A0.y + n.y * d }], sg);
      } else seg({ x: A0.x + n.x * 2.5, y: A0.y + n.y * 2.5 }, { x: B0.x + n.x * 2.5, y: B0.y + n.y * 2.5 }, 'rgba(255,248,225,.55)', 1.5);
    }
    // 2) травяная кромка — отдельной функцией grassEdge, чтобы пробы могли её заменить
    for (const [dx, dy, i, j, far] of edges) {
      const nx = x + dx, ny = y + dy; if (!isGrass(nx, ny)) continue;
      const A0 = P[i], B0 = P[j], col = LK[(nx + ny) % 2 ? 0 : 1];
      const n = { x: (c.x - (A0.x + B0.x) / 2), y: (c.y - (A0.y + B0.y) / 2) }, L = Math.hypot(n.x, n.y); n.x /= L; n.y /= L;
      window.grassEdge(x, y, dx, dy, A0, B0, n, col, far, win);
    }
  };
  const oldDP = drawPaths;
  window.drawPaths = function () {   // фаска и у травы сада и пастбища
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const g = gcell(x, y); if ((g === 'o' && orchardAt(x, y) < 0) || (g === 'm' && !cows()) || (g === 'y' && !hens())) if (!culled(x, y)) cellBevel(x, y); }
    oldDP();
  };
})();
