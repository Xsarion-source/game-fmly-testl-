// поезд и грузовик: рисунки из игры (trainCarDraw, pickupDraw), но в масштабе новой карты и по её рельсам и дорогам. Ездят по кругу, пока открыта ферма; в игре этим будут ведать дни недели и заказы.
// Поезд: тоннель → перрон (стоит) → за правый край. Грузовик: справа по большой дороге → к складу (стоит) → в лес, за ближние заросли (gateOver)
const RIDE = { ty: (RAIL[1] + RAIL[3]) / 2, tk: 2.2, tv: 7, ta: 1.8, park: [13, -7], lane: -7, road: 34, gv: 6.4, gone: [-91, 142], on: !/still/.test(location.hash) };   // tk — во сколько раз поезд крупнее, чем в игре: по колее; gone — где грузовика и поезда уже не видно
const TCARS = (() => { let a = 0; return TRAIN_CARS.map(c => { const o = { k: c.k, d: (a + c.f) / 64 * RIDE.tk, h: Math.max(c.f, c.r) / 64 * RIDE.tk }; a += c.f + c.r + TRAIN_GAP; return o; }); })(), TLEN = TRAIN_CARS.reduce((q, c) => q + c.f + c.r + TRAIN_GAP, 0) / 64 * RIDE.tk;
const PLAT = flats.find(f => L.padArt && L.padArt[f.n] && /^Перрон/.test(f.n)), TSTOP = (PLAT ? R(PLAT)[0] : 0) + .6 + TLEN;   // хвост — у левого края перрона, паровоз за ним, не на мосту
const TR = { x: TSTOP, v: 0, st: 'stop', w: 14, ph: 0, puff: 0, smoke: [] };
const truckWay = () => { const [px, py] = RIDE.park, l = RIDE.lane, r = RIDE.road; return [{ x: l, y: r }, { x: l, y: py }, { x: px, y: py, park: 16 }, { x: l, y: py }, { x: l, y: r }, { x: RIDE.gone[0], y: r }]; };
truckCar = { x: RIDE.park[0], y: RIDE.park[1], f: 'front', mir: false, loaded: true, wait: 9, ph: 0, wps: truckWay().slice(3) }; let truckRest = 0;
function trainGo(dt) {
  const T = TR; for (const p of T.smoke) { p.age += dt; p.z += dt * 40; p.x -= dt * .5; p.y -= dt * .25; } if (T.smoke.length) T.smoke = T.smoke.filter(p => p.age < 1.6);
  if (T.st === 'off') { if ((T.w -= dt) <= 0) { T.st = 'in'; T.x = TUNX - 3; T.v = RIDE.tv; } return; }
  if (T.st === 'stop') { if ((T.w -= dt) <= 0) T.st = 'out'; return; }
  if (T.st === 'in') { const d = TSTOP - T.x; T.v = Math.min(RIDE.tv, Math.sqrt(2 * RIDE.ta * Math.max(0, d))); if (d < .03) { T.x = TSTOP; T.v = 0; T.st = 'stop'; T.w = 26; return; } } else T.v = Math.min(RIDE.tv, T.v + RIDE.ta * dt);
  T.x += Math.max(.05, T.v) * dt; T.ph -= T.v * dt * 64 / RIDE.tk / 18; const hx = T.x - (TRAIN_CARS[0].f - 78) / 64 * RIDE.tk;
  if ((T.puff -= dt) <= 0 && hx > TUNX + 1) { T.puff = .18; T.smoke.push({ x: hx, y: RIDE.ty, z: 64 * RIDE.tk, age: 0, r: (4 + Math.random() * 2) * RIDE.tk }); }
  if (T.x - TLEN > RIDE.gone[1]) { T.st = 'off'; T.w = 30; T.smoke = []; }
}
function truckGo(dt) {
  const T = truckCar; if (!T) { if ((truckRest -= dt) <= 0) truckCar = { x: 150, y: RIDE.road, f: 'back', mir: false, loaded: false, wait: 0, ph: 0, wps: truckWay() }; return; }
  if (T.wait > 0) { T.moving = false; if ((T.wait -= dt) <= 0) { T.wait = 0; T.loaded = true; } return; }
  const w = T.wps[0]; if (!w) { truckCar = null; truckRest = 25; return; }
  const dx = w.x - T.x, dy = w.y - T.y, d = Math.hypot(dx, dy), v = RIDE.gv * dt; T.moving = true; T.ph += dt * 10;
  if (Math.abs(dx) > .01 || Math.abs(dy) > .01) { T.f = dx > .01 || dy > .01 ? 'front' : 'back'; T.mir = Math.abs(dy) > Math.abs(dx); }
  if (d > .01) { const ux = dx / d, uy = dy / d, rx = P.x - T.x, ry = P.y - T.y, al = rx * ux + ry * uy, lat = rx * uy - ry * ux;   // фермер на пути — отходит в сторону
    if (al > -1.4 && al < 4.4 && Math.abs(lat) < 1.5) { const m = (lat >= 0 ? 1 : -1) * Math.min(6.4 * dt, 1.5 - Math.abs(lat)), x = P.x + uy * m, y = P.y - ux * m; if (walkable(x, y)) { P.x = x; P.y = y; } } }
  if (d <= v) { T.x = w.x; T.y = w.y; T.wps.shift(); if (w.park) T.wait = w.park; } else { T.x += dx / d * v; T.y += dy / d * v; }
}
{ const s0 = step; step = dt => { s0(dt); if (RIDE.on) { trainGo(dt); truckGo(dt); } }; }
// картинки: каждый вагон и вид пикапа рисуется один раз на масштаб, у паровоза 8 положений колёс, у вагонов 4
const RIM = new Map(); let rimK = 0;
function rideImg(key, paint) {
  const k = zoom * dpr > 1.2 ? 2.2 : 1.1; if (k !== rimK) { rimK = k; RIM.clear(); } let im = RIM.get(key); if (im) return im;
  const b = measure(paint), main = ctx; im = document.createElement('canvas'); im.x = b.x0 - 1; im.y = b.y0 - 1; im.w = b.x1 - b.x0 + 2; im.h = b.y1 - b.y0 + 2; im.width = Math.ceil(im.w * k); im.height = Math.ceil(im.h * k); im.w = im.width / k; im.h = im.height / k;
  ctx = im.getContext('2d'); ctx.setTransform(k, 0, 0, k, -im.x * k, -im.y * k); try { paint(); } finally { ctx = main; } RIM.set(key, im); return im;
}
function carDraw(c, x) {
  const n = c.k === 'loco' ? 8 : 4, turn = Math.PI * 2, i = Math.round(((TR.ph % turn) + turn) % turn / turn * n) % n, q = iso(x, RIDE.ty), s = .5 * RIDE.tk;
  const im = rideImg(c.k + i, () => { ctx.save(); ctx.scale(s, s); trainCarDraw(ctx, 1, c.k, i * turn / n); ctx.restore(); }); ctx.drawImage(im, q.x + im.x, q.y + im.y, im.w, im.h);
}
function truckDraw() {
  const T = truckCar, c = iso(T.x, T.y), b = T.moving ? Math.abs(Math.sin(T.ph)) : 0, s = .5 * PSC, im = rideImg(T.f + T.loaded, () => { ctx.save(); ctx.scale(s, s); pickupDraw(ctx, T.f === 'front' ? 1 : -1, T.loaded); ctx.restore(); });
  ctx.save(); ctx.translate(c.x, c.y - b * 3); if (T.mir) ctx.scale(-1, 1); ctx.drawImage(im, im.x, im.y, im.w, im.h); ctx.restore();
}
// устье тоннеля: контур проёма в точках картинки места (мир = точка + TM); поезд в тоннеле виден только сквозь него
const TM = [-1405.5, -2112], TUNX = -66, TARCH = [[343, 425], [343, 240], [357, 195], [380, 155], [425, 118], [485, 103], [512, 111]].map(([x, y]) => [x + TM[0], y + TM[1]]);
function mouthClip() { ctx.beginPath(); TARCH.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); const a = TARCH.at(-1), b = TARCH[0]; ctx.lineTo(a[0] + 4000, a[1] + 2000); ctx.lineTo(b[0] + 4000, b[1] + 2000); ctx.closePath(); ctx.clip(); }
let DKC = null; function carDeep(c, x) {   // вагон в глубине тоннеля: сам темнеет к глубине и у дальнего края тает, кладка и рельсы вокруг не меняются
  const main = ctx, q = iso(x, RIDE.ty), k = rimK || 1.1, X = q.x - 190, Y = q.y - 210, W = 380, H = 330, w = Math.ceil(W * k), h = Math.ceil(H * k), L0 = TARCH[0][0]; DKC ??= document.createElement('canvas'); if (DKC.width !== w || DKC.height !== h) { DKC.width = w; DKC.height = h; }
  const g = DKC.getContext('2d'), fill = (op, a, b, st) => { g.globalCompositeOperation = op; const G = g.createLinearGradient(a, 0, b, 0); st.forEach(([t, s]) => G.addColorStop(t, s)); g.fillStyle = G; g.fillRect(X, Y, W, H); };
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, -X * k, -Y * k); ctx = g; try { carDraw(c, x); } finally { ctx = main; }
  fill('source-atop', L0, L0 + 185, [[0, 'rgba(18,22,28,.96)'], [.35, 'rgba(18,22,28,.74)'], [1, 'rgba(18,22,28,0)']]); fill('destination-in', L0, L0 + 46, [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
  ctx.save(); mouthClip(); ctx.drawImage(DKC, X, Y, w / k, h / k); ctx.restore();
}
// место в очереди рисования: после всего, что дальше от нас и закрывается этой машиной
function rideZ(list, r, z) { const u0 = (r[0] - r[3]) * 32 - 40, u1 = (r[2] - r[1]) * 32 + 40; for (const e of list) { const q = e.r; if (e.z > z && (q[2] <= r[0] + .3 || q[3] <= r[1] + .3) && (q[2] - q[1]) * 32 + 90 > u0 && (q[0] - q[3]) * 32 - 90 < u1) z = e.z + .001; } return z; }
function rideList(list) {
  if (TOP) return list; const add = [], y = RIDE.ty;
  if (TR.st !== 'off') { const cs = TCARS.map(c => ({ c, x: TR.x - c.d })).filter(q => q.x + q.c.h > TUNX - 9); 
    for (const { c, x } of cs) { const r = [x - c.h, y - 1.1, x + c.h, y + 1.1], in0 = x - c.h < TUNX + 6; add.push({ z: rideZ(list, r, x + y), r, f: () => (in0 ? carDeep : carDraw)(c, x) }); }
    if (PLAT) { const r = R(PLAT); if (TR.x > r[0] && TR.x - TLEN < r[2]) add.push({ z: Math.max(...add.filter(e => e.r[0] < r[2]).map(e => e.z), r[0] + r[1]) + .001, r, f: () => drawFlat(PLAT) }); }   // перрон ближе к нам, чем поезд: его край закрывает колёса
    if (TR.smoke.length) add.push({ z: 1e6, r: [TR.x, y, TR.x + .1, y + .1], f: () => { for (const p of TR.smoke) { const q = lift(p.x, p.y, p.z), k = p.age / 1.6; ctx.globalAlpha = .75 * (1 - k); circle(q.x, q.y, p.r + p.age * 9 * RIDE.tk, '#f4f4f2'); } ctx.globalAlpha = 1; } }); }
  const T = truckCar; if (T) { const l = T.mir ? .8 : 1.9, w = T.mir ? 1.9 : .8, r = [T.x - l, T.y - w, T.x + l, T.y + w], z = rideZ(list, r, T.x + T.y); add.push({ z, r, f: truckDraw }); if (iso(T.x, T.y).x < -3000) add.push({ z: z + .001, r, f: gateOver }); }
  return add.length ? [...list, ...add].sort((a, b) => a.z - b.z) : list;
}
// что занимает место на экране и сдвинулось ли с прошлого кадра: стоит карта — перерисовывается только прямоугольник вокруг поезда или грузовика, а не весь экран
const rideBox = { train: () => { if (TR.st === 'off') return null; const a = iso(Math.max(TUNX - 9, TR.x - TLEN), RIDE.ty), b = iso(TR.x, RIDE.ty), s = TR.smoke.length ? 330 : 190; return [a.x - 60, a.y - s, b.x + 70, b.y + 80, TR.x + TR.smoke.length * 1e-3 + (TR.smoke[0]?.age || 0)]; },
  truck: () => { const T = truckCar; if (!T) return null; const q = iso(T.x, T.y); return [q.x - 130, q.y - 130, q.x + 130, q.y + 90, T.x + T.y * 1.7 + (T.loaded ? .01 : 0)]; } }, rideOld = {};
const inView = b => { const V = viewRect(0); return b[2] > V.x0 && b[0] < V.x1 && b[3] > V.y0 && b[1] < V.y1; };
const rideSig = () => { let s = 0; for (const k in rideBox) { const b = rideBox[k](), o = rideOld[k]; if (b && inView(b) || o && inView(o)) s += (b ? b[4] : 1e3) * (k === 'train' ? 1 : 2.3); } return s; };
const rideSeen = () => { for (const k in rideBox) rideOld[k] = rideBox[k](); };
function ridePart(full, t) {   // кадр только вокруг того, что едет
  const vr = viewRect, m = dpr * zoom, C = camT(); for (const k in rideBox) { const b = rideBox[k](), o = rideOld[k]; if ((b && b[4]) === (o && o[4]) || !(b && inView(b) || o && inView(o))) continue;
    const q = [b, o].filter(Boolean), X0 = Math.max(0, Math.floor(C.x + Math.min(...q.map(e => e[0])) * m)), Y0 = Math.max(0, Math.floor(C.y + Math.min(...q.map(e => e[1])) * m)), X1 = Math.min(cv.width, Math.ceil(C.x + Math.max(...q.map(e => e[2])) * m)), Y1 = Math.min(cv.height, Math.ceil(C.y + Math.max(...q.map(e => e[3])) * m)); if (X1 <= X0 || Y1 <= Y0) { rideOld[k] = b; continue; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(X0, Y0, X1 - X0, Y1 - Y0); ctx.clip(); viewRect = (p = 0) => ({ x0: (X0 - C.x) / m - p, x1: (X1 - C.x) / m + p, y0: (Y0 - C.y) / m - p, y1: (Y1 - C.y) / m + p });
    try { full(t); } finally { viewRect = vr; ctx.restore(); } rideOld[k] = b; }
}
