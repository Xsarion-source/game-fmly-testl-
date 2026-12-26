// край мира: одна непрерывная кромка. Склон постоянной высоты (g_slope_* — картинки пользователя, лежат вдоль wallV). По бокам наверху — нарисованная земля самой карты: луг, поля, лесной массив (g_forest)
// и река до самого края карты, из неё падает водопад. Даль (g_pano, едет медленнее карты) видна только за верхним углом, поверх линии леса. Нижние края карты закрывает тот же лес.
// Всё, кроме дали, печётся в куски земли (edgeBake из groundChunk) один раз.
let FQ = null; const fq = () => FQ ||= fallAt(), smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const nearFall = u => smooth(1.6 - Math.abs(u - fq().x - 60) / 900), cliffH = u => 280 + 108 * nearFall(u);   // высота одна на всём крае; у водопада чуть выше — ровно по верху струи
const footV = u => wallV(u) - 175 * smooth(2.3 - Math.abs(u - fq().x - 30) / 150);   // подножие; под водопадом поднято, чтобы не закрывать реку
const topV = u => wallV(u) - cliffH(u);
const HZ = -2610, crestV = u => Math.min(HZ - 60 * Math.sin(u / 760 + 1) - 26 * Math.sin(u / 290), topV(u) - 110);   // дальний край возвышенности: холмистая линия, за которой даль
// река наверху: клетки карты на плоскости возвышенности (она выше земли на UPH), вода ниже травы на UPD
const UPH = 388, UPD = 26, UPB = [[-92, 22, 1.5], [-76, 27, 1.5], [-65, 22.8, 1.45], [-55, 27, 1.35], [-47.5, 27.7, 1.15], [-42, 28.15, 1.03], [-40.6, 28.4, 1.03]];
const upC = y => { let i = 0; while (i < UPB.length - 2 && UPB[i + 1][0] <= y) i++; const a = UPB[i], b = UPB[i + 1], t = smooth((y - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const wetUp = (u, v) => { const q = wcell(u, v + UPH), x = q[0] / MS, y = q[1] / MS; if (y > -40 || v < crestV(u) - 60) return -9; const [c, h] = upC(y), s = (upC(y + .3)[0] - upC(y - .3)[0]) / .6; return Math.min((h - Math.abs(x - c)) / Math.hypot(1, s), -40 - y); };
const UP = { at: wetUp, w: (u, v) => wetUp(u, v - UPD), drop: () => UPD };
let eaT = 0; const edgeAgain = () => { clearTimeout(eaT); eaT = setTimeout(() => { for (const M of [GCH, GFAR, GLOW]) for (const [k, c] of M) if (c.edge) M.delete(k); lastDraw = -1e9; drawSig = NaN; }, 60); };   // догрузилась картинка — заново печём только куски у края, не всю ферму
const edgeSrc = S => { if (!S.el) { S.el = new Image(); S.el.onload = edgeAgain; S.el.src = S.img; } };
// нарисованный склон (cut_slope.py): столбцы полосы сдвинуты на 1 px каждые 2, foot(c) — где в ней подножие. Кладётся отрезками по 16 px с тем уклоном, какой у wallV.
// at — [с какого u, картинка, сдвиг по вертикали в начале, в конце]: у левых кусков конец ниже начала на 80 — сдвиги сводят стык; справа стыки за верхними скалами и за водопадом. Зелёный язык l2 стоит ровно у дороги
const SL = { w: 2400, h: 860, up: 530, z: 1 / 1.2, at: [[-6794, 'slope_l1', 0, -40], [-4494, 'slope_l2', 40, -40], [-2194, 'slope_l3', 40, 0], [-560, 'slope_r2', 0, 0], [1780, 'slope_r', 0, 0], [4700, 'slope_r2', 0, 0]],
  foot: (c, n) => { const u0 = n[6] === 'l' ? -4180 : 1500, d = n[6] === 'l' ? -1 : 1; return 530 + .5 * (Math.hypot(u0 + c, 600) - Math.hypot(u0, 600)) - .5 * d * c; } };
function slopeBake(g, ox, oy) { const C = GCS; for (const [o, n, d0, d1] of SL.at) for (let u = Math.max(o, o + Math.floor((ox - o) / 16) * 16); u < Math.min(o + SL.w, ox + C); u += 16) { const c = u - o, k = cliffH(u) / 280, D = q => d0 * (1 - smooth(q / 700)) + d1 * smooth((q - 1700) / 700), s = (wallV(u + 16) + D(c + 16) - wallV(u) - D(c)) / 16, V = wallV(u) + D(c), w = Math.min(17, SL.w - c), z = SL.z; if (V + 340 * k < oy || V - SL.up * k > oy + C + 20) continue;
    g.save(); if (footV(u) < V - 60 || footV(u + 16) < V - 60) { g.beginPath(); g.rect(u, V - 900, 17, footV(u + 8) - V + 900); g.clip(); } g.transform(1, s, 0, k, u, V - SL.foot(c, n) * k); g.drawImage(GIMG[n], c * z, 0, w * z, SL.h * z, 0, 0, w, SL.h); g.restore(); } }
// лесной массив: купы крон внахлёст, дальние раньше ближних. woodIn(u, v) > 0 — лес: наверху — за полосой луга, с полянами; внизу — за краем карты
const FLD = [[2560, 380, 1, 1.35], [3260, 420, 0, 1.5], [5420, 420, 1, 1.5], [-2500, 400, 0, 1.5], [-3260, 440, 1, 1.4], [-4350, 400, 0, 1.4]];   // поля: u, отступ от верха обрыва, вид, масштаб
const woodIn = (u, v) => { const T = topV(u), n = lerp2(gh, u / 330 + 50, v / 170 + 9), q = wcell(u, v), m = Math.max(q[0] - X1, q[1] - Y1) + 15; if (v > T) return m * 14 + 130 * (n - .5);
  const d = T - v; if (d > 1500 || v < crestV(u) + 8) return -1; let a = Math.min(d - 215 - 130 * (n - .3), 400 * (lerp2(gh, u / 760 + 20, v / 330 + 30) - .34)); if (v < crestV(u) + 200) a = Math.max(a, 60);
  for (const [fu, fd] of FLD) a = Math.min(a, 90 * (Math.hypot((u - fu) / 430, (v - topV(fu) + fd) / 190) - 1)); return a; };
let WD = null; const woods = () => { if (WD) return WD; WD = []; const own = L.wild.map(([, x, y]) => iso(x * MS, y * MS)).filter(q => woodIn(q.x, q.y + 60) > -160);   // деревья карты у опушки: лес их обходит
  const blk = (u, v) => { if (v < topV(u) + 40) return wetUp(u, v) > -.5; const q = wcell(u, v), y = q[1]; return wet(q[0] / MS, y / MS) > -.7 || pathF(u, v) > .02 || y > RAIL[1] - 3 && y < RAIL[3] + 1; };
  for (let j = -29; j < 46; j++) for (let i = -24; i < 28; i++) { const u = (i + (j & 1) * .5 + .5 * (gh(i, j * 3) - .5)) * 280, v = (j + .5 * (gh(j, i * 5) - .5)) * 98; if (woodIn(u, v) <= 0) continue; const h = gh(i * 7, j * 11), k = .95 + .35 * gh(j, i), w = 520 * k, H = 300 * k, up = v < topV(u);
    let ok = !(Math.abs(u) < 820 && up); for (let a = -.46; ok && a < .5; a += .23) for (let b = -.06; b < 1; b += .2) if (blk(u + a * w, v - b * H * (1 - .5 * Math.abs(a))) || up && v + .06 * H > topV(u + a * w) - 60 || !up && v < wallV(u) + 60) { ok = false; break; } if (ok && !own.some(q => Math.abs(q.x - u) < w * .5 + 70 && q.y < v + 70 && q.y > v - H - 40)) WD.push([v, u, h * 6 | 0, k]); }
  return WD.sort((a, b) => a[0] - b[0]); };
const RAIL = (it => it ? R(it) : [0, 1e9, 0, 1e9])(L.items.find(i => L.railArt && i.n === L.railArt.n));
function woodBake(g, ox, oy) { const C = GCS, F = GIMG.forest; for (const [v, u, n, k] of woods()) { if (v < oy - 60 || v - 370 * k > oy + C || u + 330 * k < ox || u - 330 * k > ox + C) continue; g.canvas.edge = 1;
    g.save(); g.translate(u + 34 * k, v - 34 * k); g.scale(1, .3); const G = g.createRadialGradient(0, 0, 150 * k, 0, 0, 290 * k); G.addColorStop(0, 'rgba(30,44,58,.5)'); G.addColorStop(1, 'rgba(30,44,58,0)'); g.fillStyle = G; g.fillRect(-300 * k, -300 * k, 600 * k, 600 * k); g.restore();
    g.drawImage(F, n % 3 * 560, (n / 3 | 0) * 360, 560, 360, u - 280 * k, v - 350 * k, 560 * k, 360 * k); } }
function edgeBake(g, ox, oy, res, put, all, wld) {
  const C = GCS, st = Math.max(1, .5 / res); let lo = -1e9; for (let i = -1; i <= 5; i++) lo = Math.max(lo, wallV(ox + i * C / 4)); if (oy > lo + 480) { if (oy > 0) woodBake(g, ox, oy); return; } g.canvas.edge = 1; edgeSrc(L.fall);
  const win = gSeas === 'w';
  slopeBake(g, ox, oy);
  for (const [u, d, n, k] of FLD) { const v = topV(u) - d, w = 620 * k, h = 210 * k; if (u + w < ox || u - w > ox + C || v + h < oy || v - h > oy + C) continue; g.drawImage(GIMG.fields, n % 2 * 620, 0, 620, 210, u - (n ? 193 : 151) * k, v - 70 * k, w, h); }
  riverBake(g, ox, oy, res, put, UP);
  for (let u = ox; u < ox + C; u += st) { const c = crestV(u) - 5 * gh(Math.floor(u / 7), 3); if (c > oy) g.clearRect(u, oy - 1, st + .2, Math.min(C, c - oy) + 1); }   // за лугом — вырез, сквозь него видна даль
  woodBake(g, ox, oy); g.globalCompositeOperation = 'source-atop'; for (let u = ox; u < ox + C; u += st) { const c = crestV(u) - 260, b = Math.min(c + 900, topV(u) - 60); if (c > oy + C || b < oy) continue; const G = g.createLinearGradient(0, c, 0, c + 900); G.addColorStop(0, win ? 'rgba(200,218,234,.6)' : 'rgba(150,190,196,.5)'); G.addColorStop(1, win ? 'rgba(200,218,234,0)' : 'rgba(150,190,196,0)'); g.fillStyle = G; g.fillRect(u, c - 400, st, b - c + 400); } g.globalCompositeOperation = 'source-over';   // дымка: чем дальше, тем ближе к цвету дали
  const c0 = ctx; ctx = g; try { const S = L.rockset; edgeSrc(S); if (S.el.naturalWidth) for (const [n, u, v] of rockRows()) { const [x0, y0, x1, y1, cx, by] = S.r[n], x = u + (x0 - cx) * S.k, y = v + (y0 - by) * S.k, w = (x1 - x0) * S.k, h = (y1 - y0) * S.k; if (x < ox + C && x + w > ox && y < oy + C && y + h > oy) ctx.drawImage(S.el, x0, y0, x1 - x0, y1 - y0, x, y, w, h); }
    drawFall(fq(), { x0: ox, x1: ox + C, y0: oy, y1: oy + C }); } finally { ctx = c0; }
}
function drawFall(Q, V) { const F = L.fall, k = F.k; if (!F.el.naturalWidth || Q.x + 520 < V.x0 || Q.x - 460 > V.x1 || Q.y + 230 < V.y0 || Q.y - 640 > V.y1) return;
  dimg(F.el, Q.x - (F.at[0] - F.org[0]) * k, Q.y - (F.at[1] - F.org[1]) * k, F.el.naturalWidth * k, F.el.naturalHeight * k);
  if (LIVE.on() && GIMG.fallmask.naturalWidth) { ctx.globalCompositeOperation = 'destination-out'; dimg(GIMG.fallmask, Q.x + (F.w[0] - F.at[0]) * k, Q.y + (F.w[1] - F.at[1]) * k, F.w[2] * k, F.w[3] * k); ctx.globalCompositeOperation = 'source-over'; } }   // падающая вода живая: сквозь дырку видно water.js
function fallAt() { const F = L.fall, q = iso(F.c * MS, F.y * MS); return { x: q.x, y: q.y + dropH(F.c, F.y) }; }   // середина подножия струи на воде, пиксели мира
// даль: отдельная картинка за кромкой, по горизонтали и вертикали почти стоит за камерой (sx, sy: 0 — приклеена к карте, 1 — к экрану)
const PANO = { w: 2016, h: 1449, k: 1.6, row: 842, sx: .75, sy: .45, x: 786, y: -1450 };   // row — линия горизонта; x — какая точка картинки (главная вершина) стоит за верхним углом карты; y — где горизонт, когда камера на нуле
function drawPano() { const im = GIMG.pano, V = viewRect(0); if (!im.naturalWidth) return; let c = -1e9; for (let i = 0; i <= 8; i++) c = Math.max(c, crestV(V.x0 + (V.x1 - V.x0) * i / 8)); c += 14; if (c < V.y0) return; const Y1 = Math.min(V.y1, c);
  const P = PANO, k = P.k, w = P.w * k, y = Math.max(P.y + P.sy * cam.y - P.row * k, Math.min(c, V.y1) - P.h * k), X = P.sx * cam.x - P.x * k; if (V.y0 < y) { ctx.fillStyle = '#87c8ee'; ctx.fillRect(V.x0, V.y0, V.x1 - V.x0, y - V.y0 + 1); }
  ctx.save(); ctx.beginPath(); ctx.moveTo(V.x0, V.y0); for (let i = 0; i <= 40; i++) { const u = V.x0 + (V.x1 - V.x0) * i / 40; ctx.lineTo(u, crestV(u) + 12); } ctx.lineTo(V.x1, V.y0); ctx.clip();   // только над кромкой: ниже в земле прорезана вода, под неё даль не должна попасть
  for (let x = X + Math.floor((V.x0 - X) / w) * w; x < V.x1; x += w) { const a = Math.max(0, (V.x0 - x) / k), b = Math.min(P.w, (V.x1 - x) / k), s = Math.max(0, (V.y0 - y) / k), e = Math.min(P.h, (Y1 - y) / k); if (b > a && e > s) ctx.drawImage(im, a, s, b - a, e - s, x + a * k, y + s * k, (b - a) * k + .6, (e - s) * k); } ctx.restore(); }
const topLim = u => { const w = wallV(u), a = w - 690 - 230 * smooth(1.7 - Math.abs(u - fq().x) / 700), t = smooth((-1250 - w) / 650); return a + (HZ - Math.min(560, .5 * ch / zoom) - a) * t; };   // выше экран не поднимается: по бокам видно только возвышенность (у водопада — ещё и реку), даль — только у верхнего угла
// скалы наверху: группы вплотную перед обрывом, без разрывов; к концам ниже
let RR = null; function rockRows() { if (RR) return RR; RR = []; const p = []; for (let u = -1750, m = 0; u < 1750; m++) { const b = m & 1, s = (wallV(u + 20) - wallV(u - 20)) / 40, e = Math.min(1, (u + 1750) / 500, (1750 - u) / 500), h = gh(m, 41), dir = s > .12 ? [6, 7, 10, 8] : s < -.12 ? [9, 3] : [9, 10], ok = (e < .55 ? [5, 2, 5, 0] : b ? [0, 1, 3, 4, 2, 5, ...dir] : [1, 0, 4, 3, ...dir]).filter(n => !p.slice(e < .55 ? -1 : -4).includes(n)), n = ok[h * ok.length | 0];
    RR.push([n, u + (gh(m, 7) - .5) * 40, wallV(u) + (b ? 44 : -40) + (gh(m, 19) - .5) * 20]); p.push(n); u += 128 / Math.hypot(1, s); } return RR.sort((a, b) => a[2] - b[2]); }
