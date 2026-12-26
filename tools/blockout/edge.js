// край мира по схеме пользователя (docs/map/edge_plan.webp): дальняя кромка — дуга (crestV), за ней полукругом видна даль (g_pano, едет медленнее карты). Наверху — лес, поля, луг; слева у моря земля вровень
// с фермой, туда в лес уходит дорога; рельсы уходят в каменный тоннель; справа склон (g_slope_*) и водопад в скалах, река над ним прямая. Нижний правый край закрывает тот же лес, нижний левый — море.
// Всё, кроме дали, печётся в куски земли (edgeBake из groundChunk) один раз.
let FQ = null; const fq = () => FQ ||= fallAt(), smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const TUN = -850, lvl = u => smooth((u + 3700) / 350), nearFall = u => smooth(1.6 - Math.abs(u - fq().x - 60) / 900);   // TUN — где тоннель; lvl: 0 — слева у моря, там земля вровень с фермой
const cliffH = u => lvl(u) * (280 - 112 * smooth((u + 2300) / 900) * smooth((1600 - u) / 1700) + 108 * nearFall(u));   // высота склона: к тоннелю справа сходит, у водопада чуть выше — ровно по верху струи
const footV = u => wallV(u) - 175 * smooth(2.3 - Math.abs(u - fq().x - 30) / 150);   // подножие; под водопадом поднято, чтобы не закрывать реку
const topV = u => wallV(u) - cliffH(u);
const crestV = u => Math.min(-2640 + 1190 * (1 - Math.exp(-((u / 2700) ** 2))) - 34 * Math.sin(u / 610 + 1) - 20 * Math.sin(u / 240), topV(u) - 110);   // дальняя кромка — дуга, за ней даль
// река наверху: клетки карты на плоскости возвышенности (она выше земли на UPH), вода ниже травы на UPD
const UPH = 388, UPD = 26, UPB = [[-92, 31.4, 1.25], [-60, 31.4, 1.2], [-47, 31.4, 1.08], [-42, 31.3, 1.03], [-40.6, 31.4, 1.03]];
const upC = y => { let i = 0; while (i < UPB.length - 2 && UPB[i + 1][0] <= y) i++; const a = UPB[i], b = UPB[i + 1], t = smooth((y - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const wetUp = (u, v) => { const q = wcell(u, v + UPH), x = q[0] / MS, y = q[1] / MS; if (y > -40 || v < crestV(u) - 60) return -9; const [c, h] = upC(y), s = (upC(y + .3)[0] - upC(y - .3)[0]) / .6; return Math.min((h - Math.abs(x - c)) / Math.hypot(1, s), -40 - y); };
const UP = { at: wetUp, w: (u, v) => wetUp(u, v - UPD), drop: () => UPD };
let eaT = 0; const edgeAgain = () => { clearTimeout(eaT); eaT = setTimeout(() => { for (const M of [GCH, GFAR, GLOW]) for (const [k, c] of M) if (c.edge) M.delete(k); lastDraw = -1e9; drawSig = NaN; }, 60); };   // догрузилась картинка — заново печём только куски у края, не всю ферму
const edgeSrc = S => { if (!S.el) { S.el = new Image(); S.el.onload = edgeAgain; S.el.src = S.img; } };
// нарисованный склон (cut_slope.py): столбцы полосы сдвинуты на 1 px каждые 2, foot(c) — где в ней подножие. Кладётся отрезками по 16 px с тем уклоном, какой у wallV.
// at — [с какого u, картинка, сдвиг по вертикали в начале, в конце]: у левых кусков конец ниже начала на 80 — сдвиги сводят стык. Левее -3300 склон кончается зелёным языком, дальше земля вровень
const SL = { w: 2400, h: 860, up: 530, z: 1 / 1.2, at: [[-4494, 'slope_l2', 40, -40], [-2194, 'slope_l3', 40, 0], [-630, 'slope_r2', 0, 0], [1680, 'slope_r', 0, 0], [4890, 'slope_r2', 0, 0]],
  foot: (c, n) => { const u0 = n[6] === 'l' ? -4180 : 1500, d = n[6] === 'l' ? -1 : 1; return 530 + .5 * (Math.hypot(u0 + c, 600) - Math.hypot(u0, 600)) - .5 * d * c; } };
function slopeBake(g, ox, oy) { const C = GCS; for (const [o, n, d0, d1] of SL.at) for (let u = Math.max(o, o + Math.floor((ox - o) / 16) * 16); u < Math.min(o + SL.w, ox + C); u += 16) { const al = u > -3560 ? 1 : 0; if (al <= 0) continue; const c = u - o, k = cliffH(u) / 280, D = q => d0 * (1 - smooth(q / 700)) + d1 * smooth((q - 1700) / 700), s = (wallV(u + 16) + D(c + 16) - wallV(u) - D(c)) / 16, V = wallV(u) + D(c), w = Math.min(17, SL.w - c), z = SL.z; if (V + 340 * k < oy || V - SL.up * k > oy + C + 20) continue;
    g.save(); g.globalAlpha = al; if (footV(u) < V - 60 || footV(u + 16) < V - 60) { g.beginPath(); g.rect(u, V - 900, 17, footV(u + 8) - V + 900); g.clip(); } g.transform(1, s, 0, k, u, V - SL.foot(c, n) * k); g.drawImage(GIMG[n], c * z, 0, w * z, SL.h * z, 0, 0, w, SL.h); g.restore(); } }
// лесной массив: купы крон внахлёст, дальние раньше ближних. woodIn(u, v) > 0 — лес: наверху — за полосой луга, с полянами; внизу — за краем карты
const FLD = [[2560, 380, 1, 1.35], [3260, 420, 0, 1.5], [5420, 420, 1, 1.5], [-2560, 330, 0, 1.2], [-3230, 400, 1, 1.3]];   // поля: u, отступ от верха обрыва, вид, масштаб
const woodIn = (u, v) => { const T = topV(u), n = lerp2(gh, u / 330 + 50, v / 170 + 9), q = wcell(u, v), m = Math.max(q[0] - X1, q[1] - Y1) + 15; if (v > T) return m * 14 + 130 * (n - .5);
  const L0 = lvl(u), mid = smooth((1900 - Math.abs(u)) / 900), d = T - v; if (v < crestV(u) + 8) return -1;   // у моря и над тоннелем лес сплошной и подходит вплотную, по бокам — с лугом и полянами
  let a = Math.min(d - 20 - 195 * L0 * (1 - .8 * mid) - 130 * L0 * (n - .3), 400 * (lerp2(gh, u / 760 + 20, v / 330 + 30) - .34) + 400 * (1 - L0) + 300 * mid); if (v < crestV(u) + 200) a = Math.max(a, 60);
  for (const [fu, fd] of FLD) a = Math.min(a, 90 * (Math.hypot((u - fu) / 430, (v - topV(fu) + fd) / 190) - 1)); return a; };
// WD: [v, u, кусок, масштаб]. Куски леса (cut_forest.py): 0 и 5 — целый с разными концами, 1–2 — половины, 3–4 — купы; сперва большие, потом мелкие в просветы. Точки внутри куска не дают ему лезть на воду, дорогу, склон и деревья карты;
// точки на разрезе должны быть прикрыты соседями — иначе кусок меняется на целый лес поменьше
// заросли у дороги слева: дорога ныряет между дальними (за ними прячется край уступа) и ближними (за ними — грузовик). Левее GATEU дороги не видно, там сплошной лес. Пятое число — очередь рисования, если она не по подножию; шестое — какую долю низа слева не рисовать (там стоит сосед)
const GATEU = -3700, GATE = [
  [-610, -3075, 4, 1, -610, .3], [-640, -3325, 3, .8, -600], [-930, -3260, 5, .7], [-900, -3640, 4, 1], [-1010, -3700, 0, .8],
  [-300, -3660, 4, .95], [-430, -3990, 1, .95], [-225, -4110, 0, .85], [-120, -4560, 0, 1] ];
let WD = null; const woods = () => { if (WD) return WD; WD = []; const FR = L.forest, own = L.wild.map(([, x, y]) => iso(x * MS, y * MS));
  const blk = (u, v) => { if (v < topV(u) + 40 && !(u < -4300 && v > -200)) return wetUp(u, v) > -.5 || u > GATEU && u < -3200 && pathF(u, v) > .02; const q = wcell(u, v), y = q[1]; return wet(q[0] / MS, y / MS) > -.7 || u > GATEU && pathF(u, v) > .02 || y > RAIL[1] - 3 && y < RAIL[3] + 1; };
  const near = (u, v) => WD.filter(q => Math.abs(q[1] - u) < 1300 && Math.abs(q[0] - v) < 800), inside = (q, a, b) => { const R = FR.r[q[2]], s = FR.k * q[3], h = R[3] * s / 2; return Math.abs((a - q[1]) / (R[2] * s * .5)) ** 3 + Math.abs((b - q[0] + h) / h) ** 3 < .8; };
  const fit = (u, v, n, k) => { const [, , w, h, , , P] = FR.r[n], s = FR.k * k, up = v < topV(u); if (up && v - h * s < Math.max(crestV(u), crestV(u - .3 * w * s), crestV(u + .3 * w * s)) - 300) return false;   // даль и вершину лес не закрывает
    if (woodIn(u, v) <= 0 || !up && v < wallV(u) + 60 + .3 * h * s) return false;
    for (const [x, y] of P) { const a = u + x * s, b = v + y * s; if (y > -100 && woodIn(a, b) < -60 || up && (b > topV(a) - 85 * lvl(a) + 40 * (1 - lvl(a)) || y > -40 && b < crestV(a) + 55) || blk(a, b) || own.some(q => Math.abs(q.x - a) < 80 && Math.abs(q.y - b) < 60)) return false; } return true; };
  for (let j = -13; j < 20; j++) for (let i = -8; i < 9; i++) { const h = gh(i * 7, j * 11), u = (i + (j & 1) * .5 + .3 * (gh(i, j * 3) - .5)) * 800, v = (j + .4 * (gh(j, i * 5) - .5)) * 235, k = 1.1 + .25 * gh(j, i); for (const [n, q] of [[h < .25 ? 0 : h < .55 ? 5 : h < .78 ? 1 : 2, k], [i + j & 1 ? 0 : 5, k * .8], [1, k * .8], [2, k * .8], [i + j & 1 ? 5 : 0, k * .62]]) if (fit(u, v, n, q)) { WD.push([v, u, n, q]); break; } }
  for (let r = 0; r < 3; r++) for (let i = -8; i < 8; i++) { const u = (i + (r & 1) * .5 + .4 * (gh(i, r + 40) - .5)) * 330, v = crestV(u) + 95 + 105 * r + 40 * gh(r, i * 3); for (const k of [.62, .52, .44]) if (fit(u, v, (i + r) % 3 ? 5 : 0, k)) { WD.push([v, u, (i + r) % 3 ? 5 : 0, k]); break; } }   // гряда над тоннелем и холмом: сплошная, но низкая — за ней видна даль
  for (let j = -29; j < 46; j++) for (let i = -24; i < 28; i++) { const u = (i + (j & 1) * .5 + .5 * (gh(i, j * 3) - .5)) * 280, v = (j + .5 * (gh(j, i * 5) - .5)) * 98; if (woodIn(u, v) <= 0) continue; const n = 3 + (gh(i * 7, j * 11) * 2 | 0), k = .85 + .3 * gh(j, i), P = FR.r[n][6], s = FR.k * k, N = near(u, v); let c = 0; for (const [x, y] of P) if (N.some(q => inside(q, u + x * s, v + y * s))) c++; if (c < P.length * .6) for (const [a, b] of v < topV(u) ? [[n, k], [i + j & 1 ? 0 : 5, .72], [i + j & 1 ? 5 : 0, .56]] : [[n, k]]) if (fit(u, v, a, b)) { WD.push([v, u, a, b]); break; } }
  for (let t = 0; t < 4; t++) { let ch = 0; for (const q of [...WD]) { const E = FR.r[q[2]][7], s = FR.k * q[3], N = near(q[1], q[0]).filter(w => w !== q); let c = 0; for (const [x, y] of E) if (!N.some(w => inside(w, q[1] + x * s, q[0] + y * s))) c++; if (!c) continue; ch++; const n = gh(q[1] | 0, q[0] | 0) < .4 ? 0 : 5, k = [.95, .8, .65, .5].find(k => fit(q[1], q[0], n, k)); if (k) { q[2] = n; q[3] = k; } else WD.splice(WD.indexOf(q), 1); } if (!ch) break; }
  WD.push([-1300, 6100, 5, .9], [-1340, 5590, 0, .82], [-1290, 6700, 0, 1]);   // верхняя река уходит в лес
  WD.push(...GATE);
  for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < CW; cx++) { const q = iso((cx + CX0 + .5) * MS, (cy + CY0 + .5) * MS); if (WD.some(w => inside(w, q.x, q.y))) cbl[cy * CW + cx] = 1; }   // в заросли фермер не заходит, иначе шёл бы по кронам
  const z = q => q[4] ?? q[0]; return WD.sort((a, b) => z(a) - z(b)); };
const RAIL = (it => it ? R(it) : [0, 1e9, 0, 1e9])(L.items.find(i => L.railArt && i.n === L.railArt.n));
function woodBake(g, ox, oy, W = GCS, H = GCS, only) { const F = GIMG.forest, FR = L.forest; for (const [v, u, n, k, , cut] of woods()) { const [x, y, w, h, cx, by] = FR.r[n], s = FR.k * k, X = u - cx * s, Y = v - by * s; if (Y > oy + H || Y + h * s < oy || X > ox + W || X + w * s < ox || only && !only(u, v)) continue; g.canvas.edge = 1;
  g.save(); if (cut) { g.beginPath(); g.rect(X, Y, w * s, h * s * .5); g.rect(X + cut * w * s, Y, w * s, h * s); g.clip(); } g.drawImage(F, x, y, w, h, X, Y, w * s, h * s); g.restore(); } }
function haze(g, ox, oy, W, H, st) {   // дымка: чем дальше, тем ближе к цвету дали
  const win = gSeas === 'w'; g.globalCompositeOperation = 'source-atop'; for (let u = ox; u < ox + W; u += st) { const c = crestV(u) - 260, b = Math.min(c + 900, topV(u) - 60); if (c - 400 > oy + H || b < oy) continue; const G = g.createLinearGradient(0, c, 0, c + 900); G.addColorStop(0, win ? 'rgba(200,218,234,.6)' : 'rgba(150,190,196,.5)'); G.addColorStop(1, win ? 'rgba(200,218,234,0)' : 'rgba(150,190,196,0)'); g.fillStyle = G; g.fillRect(u, c - 400, st, b - c + 400); } g.globalCompositeOperation = 'source-over'; }
// ближние заросли ещё раз, отдельной картинкой: рисуются поверх грузовика, пока он ныряет в лес или выезжает. В землю те же купы уже запечены, поэтому стыка не видно
const roadV = u => iso(0, 34).y + (u - iso(0, 34).x) / 2, GOV = { u: -4300, v: -1300, w: 960, h: 960, c: null, s: '' };
function gateOver() { const Q = GOV; if (!GIMG.forest.naturalWidth) return; if (!Q.c || Q.s !== gSeas) { Q.c ||= document.createElement('canvas'); Q.c.width = Q.w; Q.c.height = Q.h; Q.s = gSeas; const g = Q.c.getContext('2d'); g.translate(-Q.u, -Q.v); woodBake(g, Q.u, Q.v, Q.w, Q.h, (u, v) => v > roadV(u) + 60); haze(g, Q.u, Q.v, Q.w, Q.h, 1); } ctx.drawImage(Q.c, Q.u, Q.v); }
function edgeBake(g, ox, oy, res, put, all, wld) {
  const C = GCS, st = Math.max(1, .5 / res); let lo = -1e9; for (let i = -1; i <= 5; i++) lo = Math.max(lo, wallV(ox + i * C / 4)); if (oy > lo + 480) { if (oy > 0) woodBake(g, ox, oy); return; } g.canvas.edge = 1; edgeSrc(L.fall);
  const win = gSeas === 'w';
  slopeBake(g, ox, oy);
  for (const [u, d, n, k] of FLD) { const v = topV(u) - d, w = 620 * k, h = 210 * k; if (u + w < ox || u - w > ox + C || v + h < oy || v - h > oy + C) continue; g.drawImage(GIMG.fields, n % 2 * 620, 0, 620, 210, u - (n ? 193 : 151) * k, v - 70 * k, w, h); }
  riverBake(g, ox, oy, res, put, UP);
  for (let u = ox; u < ox + C; u += st) { const c = crestV(u); if (c + 70 <= oy) continue; if (c > oy) g.clearRect(u, oy - 1, st + .2, Math.min(C, c - oy) + 1); const G = g.createLinearGradient(0, c, 0, c + 70); G.addColorStop(0, '#000'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = G; g.fillRect(u, Math.max(oy, c), st + .2, 70); g.globalCompositeOperation = 'source-over'; }   // за лугом — вырез, сквозь него видна даль
  woodBake(g, ox, oy); haze(g, ox, oy, C, C, st);
  const TN = L.tunnel; edgeSrc(TN); if (TN.el.naturalWidth) { const w = TN.el.naturalWidth * TN.k, h = TN.el.naturalHeight * TN.k; if (TN.u < ox + C && TN.u + w > ox && TN.v < oy + C && TN.v + h > oy) g.drawImage(TN.el, TN.u, TN.v, w, h); }   // гора с тоннелем: одна картинка (cut_tunnel.py) поверх леса и склонов
  const c0 = ctx; ctx = g; try { const S = L.rockset; edgeSrc(S); if (S.el.naturalWidth) for (const [n, u, v] of rockRows()) { const [x0, y0, x1, y1, cx, by] = S.r[n], x = u + (x0 - cx) * S.k, y = v + (y0 - by) * S.k, w = (x1 - x0) * S.k, h = (y1 - y0) * S.k; if (x < ox + C && x + w > ox && y < oy + C && y + h > oy) ctx.drawImage(S.el, x0, y0, x1 - x0, y1 - y0, x, y, w, h); }
    drawFall(fq(), { x0: ox, x1: ox + C, y0: oy, y1: oy + C }); } finally { ctx = c0; }
}
function drawFall(Q, V) { const F = L.fall, k = F.k; if (!F.el.naturalWidth || Q.x + 520 < V.x0 || Q.x - 460 > V.x1 || Q.y + 230 < V.y0 || Q.y - 640 > V.y1) return;
  dimg(F.el, Q.x - (F.at[0] - F.org[0]) * k, Q.y - (F.at[1] - F.org[1]) * k, F.el.naturalWidth * k, F.el.naturalHeight * k);
  if (LIVE.on() && GIMG.fallmask.naturalWidth) { ctx.globalCompositeOperation = 'destination-out'; dimg(GIMG.fallmask, Q.x + (F.w[0] - F.at[0]) * k, Q.y + (F.w[1] - F.at[1]) * k, F.w[2] * k, F.w[3] * k); ctx.globalCompositeOperation = 'source-over'; } }   // падающая вода живая: сквозь дырку видно water.js
function fallAt() { const F = L.fall, q = iso(F.c * MS, F.y * MS); return { x: q.x, y: q.y + dropH(F.c, F.y) }; }   // середина подножия струи на воде, пиксели мира
// даль: отдельная картинка за кромкой, по горизонтали и вертикали почти стоит за камерой (sx, sy: 0 — приклеена к карте, 1 — к экрану)
const PANO = { w: 2016, h: 1449, k: 1.7, row: 842, sx: .78, sy: .7, x: 786 };   // row — линия горизонта; x — какая точка картинки (главная вершина) стоит за верхним углом карты
const side = u => smooth((Math.abs(u) - 900) / 2600), panoTop = u => crestV(u) - Math.min(600 + 150 * side(u), (.66 + .2 * side(u)) * ch / zoom);   // сколько дали над кромкой можно увидеть
const horiz = V => { const t = panoTop(cam.x); return t + 640 - 270 * side(cam.x) + PANO.sy * (V.y0 - t); };   // где горизонт: наверху карты он сразу за лесом, по бокам выше кромки — видны поля и деревни
function drawPano() { const im = GIMG.pano, V = viewRect(0); if (!im.naturalWidth) return; let c = -1e9; for (let i = 0; i <= 8; i++) c = Math.max(c, crestV(V.x0 + (V.x1 - V.x0) * i / 8)); c += 90; if (c < V.y0) return; const Y1 = Math.min(V.y1, c);
  const P = PANO, k = P.k, w = P.w * k, y = Math.max(horiz(V) - P.row * k, Math.min(c, V.y1) - P.h * k), X = P.sx * cam.x - P.x * k; if (V.y0 < y) { ctx.fillStyle = '#87c8ee'; ctx.fillRect(V.x0, V.y0, V.x1 - V.x0, y - V.y0 + 1); }
  ctx.save(); ctx.beginPath(); ctx.moveTo(V.x0, V.y0); for (let i = 0; i <= 40; i++) { const u = V.x0 + (V.x1 - V.x0) * i / 40; ctx.lineTo(u, crestV(u) + 80); } ctx.lineTo(V.x1, V.y0); ctx.clip();   // только над кромкой: ниже в земле прорезана вода, под неё даль не должна попасть
  for (let x = X + Math.floor((V.x0 - X) / w) * w; x < V.x1; x += w) { const a = Math.max(0, (V.x0 - x) / k), b = Math.min(P.w, (V.x1 - x) / k), s = Math.max(0, (V.y0 - y) / k), e = Math.min(P.h, (Y1 - y) / k); if (b > a && e > s) ctx.drawImage(im, a, s, b - a, e - s, x + a * k, y + s * k, (b - a) * k + .6, (e - s) * k); } ctx.restore(); }
const topLim = panoTop;   // выше экран не поднимается
// скалы-соседи водопада: [группа, u, v подножия]
let RR = null; const rockRows = () => RR ||= [[8, 4042, -25]].map(([n, u, d]) => [n, u, wallV(u) + d]).sort((a, b) => a[2] - b[2]);
