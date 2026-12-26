// край мира. По бокам карты — лесистый холм: травяной склон, на нём и выше — лес с полянами и река, из которой падает водопад; наверху — скалы, за ними горы (g_pano, стоит на месте, едет вместе с картой).
// Всё это печётся в куски земли (edgeBake из groundChunk) один раз: в кадре — те же плитки, что и луг, сколько бы деревьев там ни стояло.
const HZ = -2330;   // линия, где возвышенность кончается лесом, а за ней начинаются горы, v мира
let FQ = null; const fq = () => FQ ||= fallAt(), smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const hillH = u => { const a = smooth(1.45 - Math.abs(u - fq().x - 60) / 760); return 388 * a + (1 - a) * (205 + 50 * lerp2(gh, u / 420 + 7, 3)); };   // высота склона; у водопада — ровно по верху струи
const footV = u => wallV(u) + 22 * (lerp2(gh, u / 90, 9) - .5) - 190 * smooth(2.2 - Math.abs(u - fq().x - 30) / 150), topV = u => wallV(u) - hillH(u) + 14 * (lerp2(gh, u / 60, 5) - .5);
// река наверху: клетки карты на плоскости возвышенности (она выше земли на UPH), вода ниже травы на UPD
const UPH = 388, UPD = 26, UPB = [[-92, 22, 1.5], [-76, 27, 1.5], [-65, 22.8, 1.45], [-55, 27, 1.35], [-47.5, 27.7, 1.15], [-42, 28.15, 1.03], [-40.6, 28.4, 1.03]];
const upC = y => { let i = 0; while (i < UPB.length - 2 && UPB[i + 1][0] <= y) i++; const a = UPB[i], b = UPB[i + 1], t = smooth((y - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const wetUp = (u, v) => { const q = wcell(u, v + UPH), x = q[0] / MS, y = q[1] / MS; if (y > -40 || v < HZ - 60) return -9; const [c, h] = upC(y), s = (upC(y + .3)[0] - upC(y - .3)[0]) / .6; return Math.min((h - Math.abs(x - c)) / Math.hypot(1, s), -40 - y); };
const UP = { at: wetUp, w: (u, v) => wetUp(u, v - UPD), drop: () => UPD };
let PT = null; const hillTrees = () => { if (PT) return PT; PT = []; const S = 78;   // деревья: рощами, сплошной полосой у горизонта; [v, u, вид]
  for (let j = Math.floor(HZ / 40); j < 40; j++) for (let i = -96; i < 100; i++) { const u = (i + (j & 1) * .5 + .7 * (gh(i, j * 3) - .5)) * S, v = (j + .7 * (gh(j, i * 5) - .5)) * 40, t = topV(u), b = footV(u), far = v < HZ + 70; if (v < HZ || v > b + 6) continue;
    const Q = fq(), f = lerp2(gh, u / 520 + 40, v / 250 + 9) * .7 + lerp2(gh, u / 170, v / 90 + 4) * .3, sl = v > t - 40; if (!far && (f < (sl ? .3 : .47) || wetUp(u, v) > -.75 || [60, 120, 180, 240].some(d => wetUp(u, v - d) > -.2) || pathF(u, v) > .02 || pathF(u, v - 40) > .02)) continue;   // на склоне гуще, наверху — рощи с полянами
    if (Math.abs(u - Q.x - 60) < 470 && v > t - 60 || u > -2980 && u < 1980 && v > wallV(u) - 420 && !far) continue;   // у водопада и у скал места заняты
    const h = gh(i * 7, j * 11), g = lerp2(gh, u / 300 + 80, v / 160); PT.push([v, u, g > .56 ? h < .75 ? 'spruce' : 'oak' : h < .4 ? 'oak' : h < .66 ? 'birch' : h < .86 ? 'maple' : 'spruce', h]); }
  PT.sort((a, b) => a[0] - b[0]); PT.forEach((t, i) => { if (t[2] !== 'birch') return; for (let j = i + 1; j < PT.length && PT[j][0] < t[0] + 120; j++) if (Math.abs(PT[j][1] - t[1]) < 100) { t[2] = 'oak'; return; } });   // берёзы — только на опушке: из чащи торчал бы один белый ствол
  return PT; };
const edgeImg = a => { if (!a._img) { a._img = Object.assign(new Image(), { onload: () => edgeAgain(), src: a.img }); } if (a.sh && !a._sh) a._sh = Object.assign(new Image(), { onload: () => edgeAgain(), src: a.sh }); return a._img; };
let eaT = 0; const edgeAgain = () => { clearTimeout(eaT); eaT = setTimeout(() => { for (const M of [GCH, GFAR, GLOW]) for (const [k, c] of M) if (c.edge) M.delete(k); lastDraw = -1e9; drawSig = NaN; }, 60); };   // догрузилась картинка — заново печём только куски у края, не всю ферму
const edgeArt = (k, h) => { const S = { p: 'p', a: 'a', w: 'w' }[gSeas] || ''; return L.wildArt[k === 'maple' && S === 'a' ? k + 'a' + ['', 2, 3, 1, 4][h * 97 % 5 | 0] : k + S] || L.wildArt[k]; };
const edgeWarm = () => { edgeSrc(L.rockset); edgeSrc(L.fall); for (const k of ['oak', 'birch', 'spruce', 'maple']) { edgeImg(L.wildArt[k]); for (let i = 0; i < 5; i++) edgeImg(edgeArt(k, (i + .5) / 97)); } };   // картинки края — сразу, до первого подъезда
function edgeBake(g, ox, oy, res, put, all, wld) {
  const C = GCS, m = 60; let low = -1e9; for (let i = -1; i <= 5; i++) low = Math.max(low, footV(ox + i * C / 4), wallV(ox + i * C / 4)); if (oy > low + m) return; g.canvas.edge = 1;
  const win = gSeas === 'w', n = 64, im = new ImageData(n, n), D = im.data; let any = false;
  for (let i = 0; i < n; i++) { const u = ox + (i + .5) * C / n, T = topV(u), B = footV(u), lit = smooth((wallV(u + 60) - wallV(u - 60)) / 120 + .5);   // склон — та же трава, только темнее: левая сторона карты от солнца отвёрнута, правая к нему лицом
    if (T > oy + C || B + 40 < oy) continue; any = true; for (let j = 0; j < n; j++) { const v = oy + (j + .5) * C / n, t = (v - T) / (B - T); if (t < -.1 || v > B + 40) continue; const o = (j * n + i) * 4, a = (.44 - .2 * lit) * smooth((t + .1) / .3) * (1 - smooth((v - B + 10) / 50)); D[o] = win ? 70 : 18; D[o + 1] = win ? 96 : 48; D[o + 2] = win ? 140 : 44; D[o + 3] = 255 * a; } }
  if (any) { const c = offc(n); c.getContext('2d').putImageData(im, 0, 0); put(c); }
  riverBake(g, ox, oy, res, put, UP);
  if (oy < HZ) g.clearRect(ox - 1, oy - 1, C + 2, HZ - oy + 1);   // за последним лесом — горы, их рисует drawPano
  const c0 = ctx; ctx = g; try {
    for (const [v, u, k, h] of hillTrees()) { if (v < oy - 60 || v > oy + C + 330 || u < ox - 190 || u > ox + C + 160) continue; const A = L.wildArt[k], a = edgeArt(k, h); edgeImg(A); const im = edgeImg(a), z = .92 + .16 * h, w = a.w * z;
      if (A._sh && A._sh.naturalWidth) dimg(A._sh, u - A.w * z * A.ax, v - A.w * z * A.ay, A.w * z, A.w * z * A._sh.naturalHeight / A._sh.naturalWidth); if (im.naturalWidth) dimg(im, u - w * a.ax, v - w * a.ay, w, w * im.naturalHeight / im.naturalWidth); }
    const V = { x0: ox, x1: ox + C, y0: oy, y1: oy + C }, R = rockRows(fq()), row = L2 => { const S = L.rockset; if (S.el.naturalWidth) for (const [n, u, v] of L2) { const [x0, y0, x1, y1, cx, by] = S.r[n], x = u + (x0 - cx) * S.k, y = v + (y0 - by) * S.k, w = (x1 - x0) * S.k, h = (y1 - y0) * S.k; if (x < V.x1 && x + w > V.x0 && y < V.y1 && y + h > V.y0) ctx.drawImage(S.el, x0, y0, x1 - x0, y1 - y0, x, y, w, h); } };
    edgeSrc(L.rockset); edgeSrc(L.fall); row(R); drawFall(fq(), V);
  } finally { ctx = c0; }
}
const edgeSrc = S => { if (!S.el) { S.el = new Image(); S.el.onload = edgeAgain; S.el.src = S.img; } };
// скалы наверху: группы вплотную вдоль верха склона, к краям реже и ниже
let RR = null; function rockRows() { if (RR) return RR; RR = []; const p = []; for (let u = -2750, m = 0; u < 1750; m++) { const b = m & 1, s = (wallV(u + 20) - wallV(u - 20)) / 40, e = Math.min(1, (u + 2750) / 900, (1750 - u) / 900), h = gh(m, 41), dir = s > .12 ? [6, 7, 10, 8] : s < -.12 ? [9, 3] : [9, 10], ok = (e < .55 ? [5, 2, 5, 0] : b ? [0, 1, 3, 4, 2, 5, ...dir] : [1, 0, 4, 3, ...dir]).filter(n => !p.slice(e < .55 ? -1 : -4).includes(n)), n = ok[h * ok.length | 0], x = u + (gh(m, 7) - .5) * 40;
    if (gh(m, 77) < e * 1.6 + .1) { RR.push([n, x, wallV(x) + (b ? 34 : -74) + (gh(m, 19) - .5) * 24]); p.push(n); } u += 128 / Math.hypot(1, s); } return RR.sort((a, b) => a[2] - b[2]); }
// рельсы уходят в скалы: несколько групп у этого места рисуются ещё раз — уже поверх рельсов
const GATE = [-1312, -1920]; function drawGate() { const V = viewRect(0), S = L.rockset; if (Math.abs(GATE[0] - (V.x0 + V.x1) / 2) > (V.x1 - V.x0) / 2 + 700 || V.y0 > GATE[1] + 260 || !S.el || !S.el.naturalWidth) return;
  for (const [n, u, v] of rockRows()) if (Math.abs(u - GATE[0] + 120) < 330 && v > GATE[1] - 140) { const [x0, y0, x1, y1, cx, by] = S.r[n]; dimg(S.el, x0, y0, x1 - x0, y1 - y0, u + (x0 - cx) * S.k, v + (y0 - by) * S.k, (x1 - x0) * S.k, (y1 - y0) * S.k); } }
function drawFall(Q, V) { const F = L.fall, k = F.k; if (!F.el.naturalWidth || Q.x + 520 < V.x0 || Q.x - 460 > V.x1 || Q.y + 230 < V.y0 || Q.y - 640 > V.y1) return;
  dimg(F.el, Q.x - (F.at[0] - F.org[0]) * k, Q.y - (F.at[1] - F.org[1]) * k, F.el.naturalWidth * k, F.el.naturalHeight * k);
  if (LIVE.on() && GIMG.fallmask.naturalWidth) { ctx.globalCompositeOperation = 'destination-out'; dimg(GIMG.fallmask, Q.x + (F.w[0] - F.at[0]) * k, Q.y + (F.w[1] - F.at[1]) * k, F.w[2] * k, F.w[3] * k); ctx.globalCompositeOperation = 'source-over'; } }   // падающая вода живая: сквозь дырку видно water.js
function fallAt() { const F = L.fall, q = iso(F.c * MS, F.y * MS); return { x: q.x, y: q.y + dropH(F.c, F.y) }; }   // середина подножия струи на воде, пиксели мира
// горы за верхним краем: стоят на месте, главная вершина — над верхним углом карты; ниже HZ и там, где их не видно, не рисуются
const PANO = { w: 2016, k: 1.5, peak: 786, row: 842 };
function drawPano() { const im = GIMG.pano, V = viewRect(0); if (V.y0 > HZ || !im.naturalWidth) return; const k = PANO.k, w = PANO.w * k, y = HZ + 14 - PANO.row * k; if (V.y0 < y) { ctx.fillStyle = '#87c8ee'; ctx.fillRect(V.x0, V.y0, V.x1 - V.x0, y - V.y0 + 1); }
  for (let x = -600 - PANO.peak * k + Math.floor((V.x0 + 600 + PANO.peak * k) / w) * w; x < V.x1; x += w) { const a = Math.max(0, (V.x0 - x) / k), b = Math.min(PANO.w, (V.x1 - x) / k), s = Math.max(0, (V.y0 - y) / k), e = Math.min(PANO.row, (V.y1 - y) / k); if (b > a && e > s) ctx.drawImage(im, a, s, b - a, e - s, x + a * k, y + s * k, (b - a) * k + .6, (e - s) * k); } }
const topLim = u => Math.max(HZ - 760, wallV(u) - 680 - 550 * smooth((-1250 - wallV(u)) / 450) - 260 * smooth(1.6 - Math.abs(u - fq().x) / 900));   // выше экран не поднимается: по бокам — опушка и немного леса, у водопада — ещё и река, небо — только у верхнего угла
