// Деревья окружения «как в игре»: node tools/blockout/place_wild.js → docs/map/wild_x2.json ([вид, x, y] в клетках карты)
// docs/map/game_trees.json — деревья полностью отстроенной фермы из index.html ([x, y, вид, 1 — стоит на самой ферме]).
// Дерево сдвигается вместе с ближайшими постройками (AN: место в игре → место на нашей карте), потом ищет рядом свободное место: корни не на дорожке и не на грядке, крона не закрывает постройки.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R0 = path.join(__dirname, '..', '..');
if (JSON.parse(fs.readFileSync(R0 + '/docs/map/user_x2.json', 'utf8')).treesByHand && process.argv[2] !== 'force') { console.log('Деревья расставлены руками в редакторе карты — не трогаю. Расставить заново всё равно: node tools/blockout/place_wild.js force'); process.exit(1); }
const AN = [[4, 2.5, .25, 2.75], [4.5, 15.5, 1, 14], [11, 11.5, 5.5, 9.25], [12.5, 13.5, 6.25, 11.5], [12, 4, 7, 2], [21, 3, 14, .25], [20, 6, 14.75, 2.5], [16.5, 1, 21.4, 1], [20, 12.5, 13.1, 9.4], [31.5, 4.5, 27.25, 2.75], [31, 12, 22.5, 8.5], [49.5, 11.5, 41.5, 1.5], [44, 10, 36.5, .25], [47, 4, 38.5, 9],
  [20, -11, 13, -10.5], [17, -8, 13.75, -8], [28, -3, 27, -6.5], [32, -4, 20, -6.5], [29.5, -9, 23.75, -14.2], [11, -4, 6, -6.3], [13, -10, 6, -13], [46.5, -12, 35, -15], [-11, 8, -8.5, 9], [-5, -11, -11.6, -13], [-4, -4, -1.5, -14.5], [38, 27, 31, 21], [14.5, 30, 6, 27], [16, 10.5, 11.5, 6.5],
  ...[-30, -15, 0, 15, 30, 45, 60].flatMap(x => { const X = x < 37 ? 31 + (x - 37) * .93 : 31 + (x - 37) * 1.15; return [[x, 18, X, 16.5], [x, -15.5, X, -19.5]]; }), ...[-25, -10, 0, 10].map(y => [37, y, 31, y < 0 ? y * 1.2 : y])];
const rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
// общий сдвиг-растяжение (наименьшие квадраты) + поправка от ближайших построек
const solve = (A, b) => { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } } return b.map((v, i) => v / A[i][i]); };
const fit = c => { const A = [0, 1, 2].map(() => [0, 0, 0]), b = [0, 0, 0]; for (const a of AN) { const v = [a[0], a[1], 1]; for (let i = 0; i < 3; i++) { b[i] += v[i] * a[c]; for (let j = 0; j < 3; j++) A[i][j] += v[i] * v[j]; } } return solve(A, b); };
const FX = fit(2), FY = fit(3), aff = (x, y) => [FX[0] * x + FX[1] * y + FX[2], FY[0] * x + FY[1] * y + FY[2]];
const warp = (x, y) => { const [X, Y] = aff(x, y); let w = 0, dx = 0, dy = 0; for (const a of AN) { const q = 1 / (.3 + Math.hypot(x - a[0], y - a[1])) ** 3, p = aff(a[0], a[1]); w += q; dx += q * (a[2] - p[0]); dy += q * (a[3] - p[1]); } return [X + dx / w, Y + dy / w]; };
(async () => {
  const G = JSON.parse(fs.readFileSync(R0 + '/docs/map/game_trees.json')), T = G.map(([x, y, k, d]) => { const [X, Y] = warp(x + .5, y + .5); return [k === 'oak' && rnd(x, y) < .3 ? 'maple' : k, X, Y, d]; }).sort((a, b) => b[3] - a[3] || rnd(a[1], a[2]) - rnd(b[1], b[2]));
  const h = R0 + '/dist/_pw.html'; fs.writeFileSync(h, fs.readFileSync(R0 + '/dist/blockout.html', 'utf8').replace('const sowable =', 'window.T={iso,L,kind,gi,inG,items,R,MS,X0,Y0,X1,Y1,wcell};const sowable ='));
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + h); await p.waitForTimeout(1500);
  const r = await p.evaluate(TT => {
    const { iso, kind, gi, inG, items, R, MS, X0, Y0, X1, Y1, wcell } = window.T, k = (x, y) => inG(x, y) ? kind[gi(x, y)] : 9;
    const H = { b: 170, a: 170, d: 50 }, LIM = { b: .06, a: .06, d: .12, f: .06, p: .06, m: .06, s: .1 }, its = items.filter(i => !i.mark && 'badfpms'.includes(i.t)).map(i => ({ t: i.t, r: R(i), h: H[i.t] || 0, rail: i.n.startsWith('Рельсы') }));
    const S = []; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 17) S.push([i / 4 * 120, -185 + j / 4 * 125]);
    const ok = (X, Y) => {   // мелкие клетки
      for (let a = 0; a < 12; a++) { const u = Math.cos(a * Math.PI / 6), v = Math.sin(a * Math.PI / 6); for (const m of [0, .9]) if (k(Math.floor(X + u * m), Math.floor(Y + v * m))) return false; const q = k(Math.floor(X + u * 1.8), Math.floor(Y + v * 1.8)); if (q === 3 || q === 4 || q === 9) return false; }
      for (const i of its) { const m = i.t === 'a' ? 2 : i.rail ? 1.5 : 1.1, r = i.r; if (X > r[0] - m && X < r[2] + m && Y > r[1] - m && Y < r[3] + m) return false; }
      const c = iso(X, Y), P = S.map(([a, b]) => [c.x + a, c.y + b]); let road = 0; for (const [u, v] of P) { const [x, y] = wcell(u, v), q = k(Math.floor(x), Math.floor(y)); if (q === 1 || q === 2 || q === 5) road++; } if (road / P.length > .34) return false;
      for (const i of its) { const r = i.r; if (!(X >= r[2] || Y >= r[3])) continue; let n = 0; for (const [u, v] of P) for (let t = 0; t <= i.h; t += 24) { const [x, y] = wcell(u, v + t); if (x > r[0] && x < r[2] && y > r[1] && y < r[3]) { n++; break; } } if (n / P.length > LIM[i.t]) return false; }
      return true;
    };
    const out = [], near = (X, Y, d) => { const c = iso(X, Y), s = d ? .8 : 1; return out.some(o => { const q = iso(o[1] * MS, o[2] * MS); return ((q.x - c.x) / (185 * s)) ** 2 + ((q.y - c.y) / (105 * s)) ** 2 < 1; }); };
    const OF = []; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) OF.push([i * .4, j * .4]); OF.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    let lost = 0, thin = 0; for (const [n, x, y, d] of TT) { if (near(x * MS, y * MS, d)) { thin++; continue; } let hit = 0; for (const [a, b] of OF) { if (Math.hypot(a, b) > (d ? 3.2 : 1.7)) break; const X = (x + a) * MS, Y = (y + b) * MS; if (X < X0 + 2 || Y < Y0 + 2 || X > X1 - 2 || Y > Y1 - 2) continue; if (!near(X, Y, d) && ok(X, Y)) { out.push([n, +(x + a).toFixed(1), +(y + b).toFixed(1)]); hit = 1; break; } } if (!hit) lost++; }
    return { out, lost, thin, B: [X0, Y0, X1, Y1] };
  }, T);
  await b.close(); fs.unlinkSync(h); 
  // породы: дубов в игре две трети — разбавляем (просьба пользователя): где дубы кучкой, дуб становится той породой, которой рядом меньше всего
  const WANT = { spruce: .23, birch: .23, maple: .22 }, cnt = k => r.out.filter(o => o[0] === k).length, by = (o, k) => r.out.reduce((s, q) => { const d = Math.hypot(q[1] - o[1], q[2] - o[2]); return q !== o && q[0] === k && d < 6 ? s + 1 / (1 + d) : s; }, 0);
  for (;;) { const need = Object.keys(WANT).filter(k => cnt(k) < Math.round(WANT[k] * r.out.length)); if (!need.length) break;
    const o = r.out.filter(q => q[0] === 'oak').sort((a, b) => by(b, 'oak') - by(a, 'oak') || rnd(a[1], a[2]) - rnd(b[1], b[2]))[0]; o[0] = need.sort((a, b) => by(o, a) - by(o, b) || cnt(a) - cnt(b))[0]; }
  r.out.sort((a, b) => a[1] + a[2] - b[1] - b[2]);
  fs.writeFileSync(R0 + '/docs/map/wild_x2.json', '[\n' + r.out.map(o => JSON.stringify(o)).join(',\n') + '\n]\n'); const K = {}; for (const o of r.out) K[o[0]] = (K[o[0]] || 0) + 1; console.log('в игре', T.length, '→ на карте', r.out.length, K, 'слились с соседями', r.thin, 'не нашлось места', r.lost, 'границы', r.B);
})();
