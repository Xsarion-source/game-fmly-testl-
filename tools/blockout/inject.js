// «Болванка»: одно состояние игры, все здания построены; мир — блоки по docs/map/layout.js. Подмена после основного скрипта.
(() => {
const L = /*LAYOUT*/{};
FISH_ART = { ...L.fish, water: L.ground.water };   // картинки экрана рыбалки
const MAXV = !GAME && /max/.test(location.hash); if (MAXV) noSave = true;   // #max — витрина: всё построено, последние стадии, ничего не сохраняется; без неё — игра по настоящему сохранению
const UPG = k => (S.up[k] || 0), fairUp = () => MAXV || isFair();   // fairUp — палатки, цирк, колесо и сцена стоят: ярмарочный день и ночь после него; в остальные дни на площади только следы
const PEND = new Set(), Image = function () { const im = new window.Image(); PEND.add(im); for (const e of ['load', 'error']) im.addEventListener(e, () => PEND.delete(im)); return im; };   // картинки в пути: загрузочный экран ждёт, пока придут все, что в кадре
const MS = L.scale || 1;   // клетка карты крупнее прежней в MS раз: ниже всё переводим в «мелкие» клетки движка (пиксели зданий те же), а клетка карты остаётся блоком MS×MS
if (MS > 1) {
  const m = r => r.map(v => v * MS);
  L.items.forEach(i => { i.fin = m(i.fin); i.cs = MS; if (i.step) i.step *= MS; }); L.zones.forEach(z => z.fin = m(z.fin));
  L.river = m(L.river); L.road = m(L.road); L.bridges = L.bridges.map(m); L.lake = { x: L.lake.x * MS, y: L.lake.y * MS, rx: L.lake.rx * MS, ry: L.lake.ry * MS };
  if (L.cells) { const o = []; for (const k of L.cells) { const [x, y] = k.split(',').map(Number); for (let dy = 0; dy < MS; dy++) for (let dx = 0; dx < MS; dx++) o.push((x * MS + dx) + ',' + (y * MS + dy)); } L.cells = o; }
}
const items = L.items.filter(i => !(i.lv && i.lv[0] > 40) && !(i.lv && i.lv[1] != null && i.lv[1] < 40));
const R = i => i.fin;
const PSC = 1.45;   // фермер крупнее: здания в новом масштабе больше прежних
let TOP = false; const SC = 44;   // вид сверху: клетка SC×SC, камера живёт в «верхних» координатах
const topOf = (ix, iy) => ({ x: SC * (ix / 64 + iy / 32), y: SC * (iy / 32 - ix / 64) });
const isoOfTop = (x, y) => ({ x: 32 * (x - y) / SC, y: 16 * (x + y) / SC });
const cellAtScreen = (sx, sy) => { const u = (sx - cw / 2) / zoom + cam.x, v = (sy - ch / 2) / zoom + cam.y; if (TOP) return [Math.floor(u / SC), Math.floor(v / SC)]; return [Math.floor((u / (TW / 2) + v / (TH / 2)) / 2), Math.floor((v / (TH / 2) - u / (TW / 2)) / 2)]; };
const BB = L.bounds ? [L.bounds[0] * MS, L.bounds[1] * MS, (L.bounds[0] + L.bounds[2]) * MS, (L.bounds[1] + L.bounds[3]) * MS] : [-40, -30, 90, 62];
const X0 = BB[0], Y0 = BB[1], X1 = BB[2], Y1 = BB[3], GW = X1 - X0, GH = Y1 - Y0;
const blk = new Uint8Array(GW * GH), kind = new Uint8Array(GW * GH);   // kind: 0 трава 1 дорожка 2 дорога 3 река 4 озеро 5 мост
const gi = (x, y) => (y - Y0) * GW + (x - X0);
const inG = (x, y) => x >= X0 && y >= Y0 && x < X1 && y < Y1;
// русло реки: riverC(y) — [середина, половина ширины] в клетках карты; wet(x, y) — на сколько клеток точка внутри воды (меньше нуля — берег), река и озеро одной фигурой
const riverC = y => { const B = L.bend, n = B.length; y = Math.min(B[n - 1][0], Math.max(B[0][0], y)); let i = 0; while (i < n - 2 && B[i + 1][0] <= y) i++;
  const d = (i, m) => i < 1 ? (B[1][m] - B[0][m]) / (B[1][0] - B[0][0]) : i > n - 2 ? (B[n - 1][m] - B[n - 2][m]) / (B[n - 1][0] - B[n - 2][0]) : (B[i + 1][m] - B[i - 1][m]) / (B[i + 1][0] - B[i - 1][0]), h = B[i + 1][0] - B[i][0], t = (y - B[i][0]) / h, a = t * t * t, b = t * t;
  return [1, 2].map(m => (2 * a - 3 * b + 1) * B[i][m] + (a - 2 * b + t) * h * d(i, m) + (3 * b - 2 * a) * B[i + 1][m] + (a - b) * h * d(i + 1, m)); };   // гладкая кривая без изломов
// море (docs/map/edge_plan.webp — схема пользователя): весь нижний угол, дальний берег уходит за экран. SHORE — край травы: [x, y] в клетках карты, через точки идёт плавная кривая; seaD — на сколько клеток точка в море
const sm01 = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const SHORE = [[-60, 62], [-44, 53], [-36.8, 47], [-30, 40.6], [-23, 36.8], [-15.5, 35.8], [-8, 35.2], [2.5, 34.9], [11.5, 36], [18, 34.4], [23.5, 29.6], [27, 24.8], [30, 21.4], [33, 20], [36, 20.4], [40, 22.9], [45.6, 26], [51, 28.4], [58.5, 30.7], [69, 33.9], [84.6, 39.7], [104, 47.5], [150, 66]];
const SHT = (() => { const B = SHORE, n = B.length, m = B.map((_, i) => { const a = B[Math.max(0, i - 1)], b = B[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }), T = new Float32Array(1681); let i = 0;
  for (let k = 0; k < T.length; k++) { const x = -60 + k / 8; while (i < n - 2 && B[i + 1][0] <= x) i++; const h = B[i + 1][0] - B[i][0], t = (x - B[i][0]) / h, a = t * t * t, b = t * t; T[k] = (2 * a - 3 * b + 1) * B[i][1] + (a - 2 * b + t) * h * m[i] + (3 * b - 2 * a) * B[i + 1][1] + (a - b) * h * m[i + 1] + .22 * Math.sin(x / 2.1) + .12 * Math.sin(x / .9 + 2); } return T; })();
const seaD = (x, y) => { if (y < 17) return -9; const q = Math.min(1678.9, Math.max(1, (x + 60) * 8)), i = q | 0, f = q - i, c = SHT[i] + (SHT[i + 1] - SHT[i]) * f; return (y - c) / Math.hypot(1, (SHT[i + 2] - SHT[i - 1]) * 8 / 3); };
const beach = (x, y) => .34 + (.75 + 1.7 * sm01((x - 9) / 9) * sm01((80 - x) / 24) * sm01((Math.hypot(x - 32, y - 20) - 3) / 7)) * sm01((seaD(x, y) + 2.6) / 2);   // ширина песка между травой и водой: у реки узкая, у моря — пляж, вокруг бухты шире
const wet = (x, y) => { let a = -9; const E = L.bend[L.bend.length - 1][0]; if (y < E) { const [c, h] = riverC(y), s = (riverC(y + .3)[0] - riverC(y - .3)[0]) / .6; a = Math.min((h - Math.abs(x - c)) / Math.hypot(1, s), y - (L.fall ? L.fall.y - 1 : -48)); }   // начало реки — за скалами водопада
  const m = seaD(x, y), e = Math.max(0, 2.4 - Math.abs(a - m)); return Math.max(a, m) + e * e / 9.6; };
const [rx0, ry0, rx1, ry1] = L.river, [dx0, dy0, dx1, dy1] = L.road;
for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
  const k = gi(x, y);
  if (x >= dx0 && x < dx1 && y >= dy0 && y < dy1) kind[k] = 2;
  if (kind[k] !== 2 && wet((x + .5) / MS, (y + .5) / MS) > -.12) kind[k] = 3;
}
for (const b of L.bridges) for (let y = b[1]; y < b[3]; y++) for (let x = b[0]; x < b[2]; x++) kind[gi(x, y)] = 5;
// верхний край мира: подножие обрыва идёт строго вдоль сетки (уклон 1:2, как дороги, заборы и рельсы), наверху карты — плавный поворот; wallV(u) — в пикселях мира. Обрыв, водопад и даль — edge.js
const wallV = u => -2480 + .5 * Math.hypot(u, 600);
const behindWall = (x, y, m = 0) => { const p = iso(x, y); return p.y < wallV(p.x) + m; };
for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (behindWall(x + .5, y + .5, 40)) blk[gi(x, y)] = 1;
if (L.wild) L.wild = L.wild.filter(([, x, y]) => !behindWall(x * MS, y * MS, 60));
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const ROOF = ['#c8553d', '#b5483a', '#9a5a3c', '#7d6aa8', '#3f7fa8', '#b8863a'], WALL = ['#f0e0c0', '#e8d4a8', '#f4e8d0', '#e6cfa0'];
// какая стадия показана: ссылка (#gate2, #pier1…) важнее, потом сохранение, на витрине #max — последняя
const cl0 = (v, a, b) => Math.max(a, Math.min(b, v)), STG = { gate: () => archStage(), ads: () => UPG('ads'), pier: () => UPG('tackle') >= 2 ? 2 : 1, pot: () => 1, fert: () => UPG('fert'), mail: () => S.order ? 2 : 1, barn: () => UPG('butcher') ? 1 : 0, dairy: () => UPG('dhouse') ? 1 : 0, house: () => UPG('house'), stall: () => 1 + UPG('sign'), slots: () => shopRow().length };
const stgN = (key, n, from = 1) => { const m = key && location.hash.match(new RegExp(key + '(\\d)')); return m ? +m[1] : MAXV || !STG[key] ? n - 1 + from : cl0(STG[key](), from, n - 1 + from); };   // номер стадии; from — с какого числа считают
const gStage = A => A.stages[stgN(A.key, A.stages.length) - 1];
const boxes = [], flats = [], smalls = [], gates = [];
// сухой песок у моря: ходить можно (в узкой части реки берег высокий — там нельзя)
const drySand = (x, y) => y > 21 && Math.hypot((x - 32) * .8, y - 20) > 4.6 && wet(x - .09, y - .09) - beach(x, y) < -.2;
for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const k = kind[gi(x, y)]; if (k === 4 || k === 3 && !drySand((x + .5) / MS, (y + .5) / MS)) blk[gi(x, y)] = 1; }
// мостки: по настилу ходят, зайти можно только с торца, со ступеньки; onDeck — крупная клетка настила, deckUp — на сколько поднят тот, кто на нём стоит
let DECK = null; const PIERA = L.gateArt && L.gateArt['Мостки'], onDeck = (cx, cy) => !!DECK && cy === DECK[2] && cx >= DECK[0] && cx <= DECK[1];
const deckUp = (x, y) => DECK && y > DECK[2] * MS - .01 && y < (DECK[2] + 1) * MS && x > DECK[0] * MS && x < (DECK[1] + 1) * MS ? PIERA.lift * sm01((x - DECK[0] * MS) / 1.3) : 0;
if (L.wild) L.wild = L.wild.filter(([, x, y]) => wet(x, y) < -.7);   // в воде деревья не растут
for (const [, x, y, w] of L.wild || []) { if (w?.u) continue; const X = Math.floor(x * MS), Y = Math.floor(y * MS); if (inG(X, Y)) blk[gi(X, Y)] = 1; }   // ствол дерева окружения не обходят насквозь
// блоки на дорожках не стоят; вокруг пустого места — мир: ходить можно по всей сетке, кроме блоков и воды
// ходьба — по крупным клеткам карты (MS×MS мелких): клетка занята, если занята любая мелкая в ней
const CX0 = Math.floor(X0 / MS), CY0 = Math.floor(Y0 / MS), CW = Math.ceil(GW / MS), CH = Math.ceil(GH / MS), cbl = new Uint8Array(CW * CH), ckind = new Uint8Array(CW * CH);
// лавка внутри пустая: фермер входит в неё сзади и встаёт за прилавок; сквозь прилавок и бока прохода нет. BOOTH — её место в крупных клетках
const fairLast = () => [3, 6, 8][Math.min(2, UPG('fairstall'))], tentBox = () => fairUp() && L.gateArt?.['Палатка ' + fairLast()]?.stages[0].box.map(v => v / MS);   // продаём из последней (правой) секции: сбоку она открыта, продавца видно
let TENT = null; const BOOTH = (b => b && R(b).map(v => v / MS))(L.items.find(i => i.n === 'Лавка')), boothTop = () => stgN('stall', 6) < 3 ? BOOTH[3] - 1 : BOOTH[1],   // первые две стадии — один прилавок со столбами: позади него трава, там ходят
  inBooth = (x, y) => !!BOOTH && x >= BOOTH[0] && y >= boothTop() && x < BOOTH[2] && y < BOOTH[3];
// ---- мир по сохранению: что построено (on), что занято, какие дорожки уже есть
const KS = new Uint8Array(kind), BS = new Uint8Array(blk);   // то, что не меняется: дорога, вода, обрыв, лес
const PK = 'blockout-paths', edits = (() => { if (GAME) return {}; try { return JSON.parse(localStorage.getItem(PK) || '{}'); } catch { return {}; } })(), baseKind = new Uint8Array(kind);
// земля ярмарки — не по клеткам, а плавным пятном: край идёт через точки L.fairEdge (клетки карты); FE.d — на сколько клеток точка внутри
const FE = { on: false }; if (L.fairEdge) { const P = L.fairEdge, n = P.length, E = [], xs = P.map(p => p[0]), ys = P.map(p => p[1]), Q = 8; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => P[(i + k + n) % n]); for (let j = 0; j < 8; j++) { const t = j / 8; E.push([0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3))); } }
  const x0 = Math.floor(Math.min(...xs)) - 2, y0 = Math.floor(Math.min(...ys)) - 2, w = (Math.ceil(Math.max(...xs)) + 2 - x0) * Q, h = (Math.ceil(Math.max(...ys)) + 2 - y0) * Q, D = new Float32Array((w + 1) * (h + 1));
  for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const x = x0 + i / Q, y = y0 + j / Q; let m = 1e9, s = -1; for (let k = 0; k < E.length; k++) { const [a, b] = E[k ? k - 1 : E.length - 1], [c, d] = E[k], ux = c - a, uy = d - b, t = Math.min(1, Math.max(0, ((x - a) * ux + (y - b) * uy) / (ux * ux + uy * uy))); m = Math.min(m, Math.hypot(x - a - ux * t, y - b - uy * t)); if ((b > y) !== (d > y) && x < ux * (y - b) / uy + a) s = -s; } D[j * (w + 1) + i] = m * s; }
  FE.d = (x, y) => { const p = (x - x0) * Q, q = (y - y0) * Q; if (p < 0 || q < 0 || p >= w || q >= h) return -2; const i = p | 0, j = q | 0, a = p - i, b = q - j, o = j * (w + 1) + i; return (D[o] * (1 - a) + D[o + 1] * a) * (1 - b) + (D[o + w + 1] * (1 - a) + D[o + w + 2] * a) * b; }; FE.y = Math.round(L.road[3] / MS); FE.at = [-8, 26]; FE.r = [x0, FE.y - 1, x0 + w / Q, y0 + h / Q]; }
let WLIVE = [];   // деревья окружения, которые сейчас растут
/*GAME1*/
function world(all) {
  penFit(all);   // all — всё построено (по нему раз и навсегда выбираются места, где стоят люди)
  kind.set(KS); blk.set(BS); if (!all) for (const t of L.wild || []) if (t[3]?.u && !treeGone(t)) { const X = Math.floor(t[1] * MS), Y = Math.floor(t[2] * MS); if (inG(X, Y)) blk[gi(X, Y)] = 1; }   boxes.length = flats.length = smalls.length = gates.length = 0; DECK = PIERA && gStage(PIERA).deck;
  const lay = (x, y) => { if (inG(x, y)) blk[gi(x, y)] = 1; };
  FE.on = !!FE.d && (all || pathOn(FE.at[0] * MS, FE.at[1] * MS)); const fe = FE.on && FE.r.map(v => v * MS), inF = (x, y) => fe && x >= fe[0] && x < fe[2] && y >= FE.y * MS && y < fe[3];
  for (const k of L.cells) { const [x, y] = k.split(',').map(Number); if (inG(x, y) && !kind[gi(x, y)] && !inF(x, y) && (all || pathOn(x, y))) kind[gi(x, y)] = 1; }
  if (fe) for (let y = FE.r[1] * MS; y < fe[3]; y++) for (let x = fe[0]; x < fe[2]; x++) if (inG(x, y) && !kind[gi(x, y)] && FE.d((x + .5) / MS, (y + .5) / MS) > 0) kind[gi(x, y)] = 1;
  baseKind.set(kind); for (const key in edits) { const [x, y] = key.split(',').map(Number); if (inG(x, y)) kind[gi(x, y)] = edits[key]; }
  for (const it of items) { if (!all && !on(it)) continue; const [x0, y0, x1, y1] = R(it);
    if (it.t === 'b') { boxes.push(it); for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) lay(x, y); }   // дома бывают и на полуклетке
    else if (L.gateArt[it.n]) { gates.push(it);   // ворота — проход: заняты только клетки столбов; щиты и скамейки (solid) — вся длина
      const A = L.gateArt[it.n], G = A.stages[A.stages.length - 1], B = G.box; if (B) { for (let Y = Math.floor(B[1]); Y < B[3]; Y++) for (let X = Math.floor(B[0]); X < B[2]; X++) lay(X, Y); continue; }
      const [x, y] = G.turn ? [A.at[1], A.at[0]] : A.at, h = Math.max(0, G.half * 2 - .3), a = Math.floor(x - h), b = Math.floor(x + h), Y = Math.floor(y); for (let X = a; X <= b; X++) if (A.solid || X === a || X === b) lay(...(G.turn ? [Y, X] : [X, Y])); }
    else if (it.t === 'd') { smalls.push(it); for (let y = Math.floor(y0); y < Math.ceil(y1); y++) for (let x = Math.floor(x0); x < Math.ceil(x1); x++) lay(x, y); }
    else if (it.t === 'a') { smalls.push(it); const st = it.step || 2; for (let y = y0; y < y1; y += st) for (let x = x0; x < x1; x += st) lay(Math.floor(x + st / 2), Math.floor(y + st / 2)); }
    else { flats.push(it); if (it.t === 'p') for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) lay(x, y); } }   // загон огорожен — сквозь него не ходят
  if (DECK) for (let y = DECK[2] * MS; y < (DECK[2] + 1) * MS; y++) for (let x = DECK[0] * MS; x < (DECK[1] + 1) * MS; x++) blk[gi(x, y)] = 0;   // настил мостков
  for (const b of L.bridges) { const up = all || bridgeOn(b), pass = all || crossOn(b); for (let y = b[1]; y < b[3]; y++) for (let x = b[0]; x < b[2]; x++) { const w = wet((x + .5) / MS, (y + .5) / MS) > -.12; blk[gi(x, y)] = w && !pass ? 1 : 0; if (!up) kind[gi(x, y)] = w ? 3 : 0; } }   // моста ещё нет — на его месте вода и трава
  { const q = L.railArt && items.find(i => i.n === L.railArt.n); if (q) for (let y = Math.floor(R(q)[1]); y < R(q)[3]; y++) for (let x = X0; x < X1; x++) if (inG(x, y)) blk[gi(x, y)] = 1; }   // на рельсы не встать никогда
  if (!all) WLIVE = (L.wild || []).filter(t => !treeGone(t));
  for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < CW; cx++) { let b = 0, kk = 0; for (let dy = 0; dy < MS; dy++) for (let dx = 0; dx < MS; dx++) { const x = (cx + CX0) * MS + dx, y = (cy + CY0) * MS + dy; if (!inG(x, y)) { b = 1; continue; } if (blk[gi(x, y)]) b = 1; const q = kind[gi(x, y)]; if (q === 1 || q === 2 || q === 5) kk = 1; } cbl[cy * CW + cx] = b; ckind[cy * CW + cx] = kk; }
  TENT = tentBox(); if (TENT) for (let x = TENT[0]; x < TENT[2]; x++) cbl[(TENT[1] - CY0) * CW + x - CX0] = 0;
  if (BOOTH) for (let y = BOOTH[1]; y < BOOTH[3]; y++) for (let x = BOOTH[0]; x < BOOTH[2]; x++) cbl[(y - CY0) * CW + x - CX0] = 0;
}
world(true);
const inTent = (x, y) => !!TENT && x >= TENT[0] && y >= TENT[1] && x < TENT[2] && y < TENT[3];   // в палатку фермы на ярмарке входят только сзади
const boothWall = (ax, ay, bx, by) => inTent(ax, ay) !== inTent(bx, by) && (ax !== bx || Math.min(ay, by) !== TENT[1] - 1) || inBooth(ax, ay) !== inBooth(bx, by) && (ax !== bx || Math.min(ay, by) !== boothTop() - 1);
const cok = (cx, cy) => cx >= CX0 && cy >= CY0 && cx < CX0 + CW && cy < CY0 + CH && !cbl[(cy - CY0) * CW + cx - CX0];
walkable = (x, y) => cok(Math.floor(x / MS), Math.floor(y / MS));
SPEED *= MS * 0.85;   // скорость в клетках карты прежняя (клетка в MS раз крупнее → в пикселях быстрее)
findPath = (sx, sy, tx, ty) => {
  sx = Math.floor(sx / MS); sy = Math.floor(sy / MS); tx = Math.floor(tx / MS); ty = Math.floor(ty / MS);
  if (!cok(tx, ty)) return null;
  const N = CW * CH, dist = new Float64Array(N).fill(1e9), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N), id = (x, y) => (y - CY0) * CW + x - CX0;
  const heap = []; const push = e => { heap.push(e); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  const st = id(sx, sy), t = id(tx, ty); dist[st] = 0; push([0, st]);
  while (heap.length) {
    const [, c] = pop(); if (done[c]) continue; done[c] = 1; if (c === t) break;
    const cx = c % CW + CX0, cy = Math.floor(c / CW) + CY0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy;
      if (!cok(nx, ny) || (dx && dy && (!cok(cx + dx, cy) || !cok(cx, cy + dy)))) continue; if (onDeck(cx, cy) !== onDeck(nx, ny) && (dy || Math.min(cx, nx) !== DECK[0] - 1)) continue; if (boothWall(cx, cy, nx, ny)) continue; if (dx && dy && !inBooth(cx, cy) && (inBooth(nx, cy) || inBooth(cx, ny))) continue;   // углы лавки не срезают
      const n = id(nx, ny), w = (dx && dy ? 1.414 : 1) * (ckind[n] ? .8 : 1), nd = dist[c] + w;
      if (nd < dist[n]) { dist[n] = nd; prev[n] = c; push([nd, n]); }
    }
  }
  if (!done[t]) {   // стоит внутри загона (старое сохранение, загон вырос) — сперва выйти на ближайшую свободную клетку
    if (cok(sx, sy)) return null; let b = null, bd = 9; for (let y = sy - 8; y <= sy + 8; y++) for (let x = sx - 8; x <= sx + 8; x++) { const d = Math.hypot(x - sx, y - sy); if (d < bd && cok(x, y)) { bd = d; b = [x, y]; } }
    const r = b && findPath(b[0] * MS, b[1] * MS, tx * MS, ty * MS); return r && [[(b[0] + .5) * MS - .5, (b[1] + .5) * MS - .5], ...r]; }
  const out = []; for (let c = t; c !== st; c = prev[c]) { const x = c % CW + CX0, y = Math.floor(c / CW) + CY0; out.push([(x + .5) * MS - .5, (y + .5) * MS - .5]); } return out.reverse();   // центры крупных клеток (движок добавляет .5)
};
// открытая зона мира (прототип «мир открывается по зонам»): камера не уходит за неё, остальное затемнено
for (const i of items) if (L.railArt && i.n === L.railArt.n) { i.fin = [...i.fin]; i.fin[0] -= 28; i.fin[2] += 28; }   // рельсы идут дальше за край
const REG = [X0, Y0, X1, Y1];
clampCam = () => {
  if (TOP) { const hw = cw / 2 / zoom, hh = ch / 2 / zoom, minX = X0 * SC - 60, maxX = X1 * SC + 60, minY = Y0 * SC - 160, maxY = Y1 * SC + 160; cam.x = hw * 2 >= maxX - minX ? (minX + maxX) / 2 : Math.max(minX + hw, Math.min(maxX - hw, cam.x)); cam.y = hh * 2 >= maxY - minY ? (minY + maxY) / 2 : Math.max(minY + hh, Math.min(maxY - hh, cam.y)); return; }
  for (let k = 0; k < 60; k++) { const u = cam.x, v = cam.y; camLim(); if (Math.abs(cam.x - u) + Math.abs(cam.y - v) < .01) break; }
};
// справа и справа снизу нижний правый угол экрана не заходит за черту по четырём кадрам пользователя: у водопада, у вокзала, у гаража, у моря
const CAMR = [[5480, -9999], [5480, 1387], [4710, 2259], [3673, 2794]].map((p, i, a) => { if (!i) return; const o = a[i - 1], l = Math.hypot(p[0] - o[0], p[1] - o[1]), x = (p[1] - o[1]) / l, y = (o[0] - p[0]) / l; return [x, y, x * p[0] + y * p[1]]; }).slice(1);
function camLim() {
  const hw = cw / 2 / zoom, hh = ch / 2 / zoom; for (const [x, y, c] of CAMR) { const d = x * (cam.x + hw) + y * (cam.y + hh) - c; if (d > 0) { cam.x -= x * d; cam.y -= y * d; } }
  cam.x = Math.max(-4400, cam.x); const q = wcell(cam.x, cam.y), x = Math.min(X1 - 19, q[0]), y = Math.min(Y1 - 19, q[1]); if (x !== q[0] || y !== q[1]) { const p = iso(x, y); cam.x = p.x; cam.y = p.y; }   // снизу — ромб карты
  cam.y = Math.min(cam.y, 275 + .578 * (cam.x + 5800 - cw / 2 / zoom) - ch / 2 / zoom);   // слева снизу открытое море: нижний левый угол экрана не заходит за красную черту со схемы
  cam.y = Math.max(topLim(cam.x) + ch / 2 / zoom, cam.y);   // сверху — edge.js
}
// ---- следы на снегу: зимой, только на чистом снегу — не на дорожках, не в сугробах по их краю, не на грядках и в загонах. Через FT_LIFE секунд следы заметает
const FEET = [], FT_GAP = .7, FT_LIFE = 45, FT_FADE = 15, FT_MAX = 400, FT_ANG = 32, FT_K = 4, FT_IMG = [];
let ftLeft = 0, ftSide = 1;
const onSnow = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); if (!inG(X, Y) || kind[gi(X, Y)] !== 0 || flats.some(f => { const r = R(f); return x > r[0] - .15 && y > r[1] - .15 && x < r[2] + .15 && y < r[3] + .15; })) return false; const c = iso(x, y); return pathF(c.x, c.y) < .2; };
function footStep(x0, y0) {
  const dx = P.x - x0, dy = P.y - y0, d = Math.hypot(dx, dy); if (!d || d > 3 || seasKey() !== 'w') return;
  ftLeft -= d; if (ftLeft > 0) return; ftLeft = FT_GAP; ftSide = -ftSide;
  const x = P.x - dy / d * .19 * ftSide, y = P.y + dx / d * .19 * ftSide; if (!onSnow(x, y)) return;
  FEET.push({ x, y, a: (Math.round(Math.atan2(dy, dx) / (2 * Math.PI) * FT_ANG) + FT_ANG) % FT_ANG, s: ftSide, t: performance.now() }); if (FEET.length > FT_MAX) FEET.shift();
}
function footImg(a, s) {   // отпечаток ботинка, лежащий на земле: рисуется один раз на направление и ногу, дальше копируется
  const k = a * 2 + (s > 0 ? 1 : 0); if (FT_IMG[k]) return FT_IMG[k];
  const c = FT_IMG[k] = document.createElement('canvas'), g = c.getContext('2d'), q = a / FT_ANG * 2 * Math.PI, C = Math.cos(q), N = Math.sin(q); c.width = 36 * FT_K; c.height = 24 * FT_K;
  const sole = new Path2D(); sole.ellipse(.055, .008 * s, .115, .068, 0, 0, 7); const heel = new Path2D(); heel.ellipse(-.115, 0, .055, .052, 0, 0, 7);
  const at = (ox, oy) => { g.setTransform(FT_K, 0, 0, FT_K, (18 + ox) * FT_K, (12 + oy) * FT_K); g.transform(32, 16, -32, 16, 0, 0); g.transform(C * 1.5, N * 1.5, -N * 1.5, C * 1.5, 0, 0); }, both = f => { g.fillStyle = f; g.fill(sole); g.fill(heel); };
  at(1.2, .8); both('#ffffff');   // освещённый край ямки: солнце слева
  at(0, 0); both('#7b9aba');   // стенка в тени
  g.save(); g.clip((() => { const p = new Path2D(sole); p.addPath(heel); return p; })()); at(1.3, .7); both('#a3bdd6'); g.restore();   // дно
  return c;
}
function drawFeet() {
  if (seasKey() !== 'w') { FEET.length = 0; return; }
  const now = performance.now(), V = viewRect(20); while (FEET.length && now - FEET[0].t > FT_LIFE * 1000) FEET.shift();
  for (const f of FEET) { const c = iso(f.x, f.y); if (c.x < V.x0 || c.x > V.x1 || c.y < V.y0 || c.y > V.y1) continue; ctx.globalAlpha = Math.max(0, Math.min(1, (FT_LIFE - (now - f.t) / 1000) / FT_FADE)); ctx.drawImage(footImg(f.a, f.s), c.x - 18, c.y - 12, 36, 24); }
  ctx.globalAlpha = 1;
}
window.FEET_DBG = () => ({ n: FEET.length, bad: FEET.filter(f => !onSnow(f.x, f.y)).length, feet: FEET, onSnow, flats: flats.map(f => f.t + ':' + f.n) });
// ---- рисование
const mkPath = (pred) => { const p = new Path2D(); for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (pred(x, y, kind[gi(x, y)])) { const a = iso(x, y); p.moveTo(a.x, a.y); p.lineTo(a.x + TW / 2, a.y + TH / 2); p.lineTo(a.x, a.y + TH); p.lineTo(a.x - TW / 2, a.y + TH / 2); p.closePath(); } return p; };
const G = {};
const KCH = ['g', 'p', 'r', 'w', 'w', 'k'];   // kind → символ земли основной игры (для кромки тропинок)
groundAt = (x, y) => inG(x, y) ? KCH[kind[gi(x, y)]] : 'g';
const gh = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };   // hash основной игры (в болванке hash — другой)
const gPoly = (pts, fill) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = fill; ctx.lineWidth = 1; ctx.stroke(); };
const GAME_GROUND = !location.hash.includes('flat');   // рисовка земли как в основной игре; #flat — прежние плоские ромбы
function gameGround() {   // трава и тропинки — теми же функциями, что в игре (фактура ворса, песчинки, волнистая кромка)
  const V = viewRect(120), cx = (u, v) => (u / 32 + v / 16) / 2, cy = (u, v) => (v / 16 - u / 32) / 2, cs = [[V.x0, V.y0], [V.x1, V.y0], [V.x0, V.y1], [V.x1, V.y1]];
  const xa = Math.max(X0, Math.floor(Math.min(...cs.map(c => cx(c[0], c[1]))) - 1)), xb = Math.min(X1 - 1, Math.ceil(Math.max(...cs.map(c => cx(c[0], c[1]))) + 1));
  const ya = Math.max(Y0, Math.floor(Math.min(...cs.map(c => cy(c[0], c[1]))) - 1)), yb = Math.min(Y1 - 1, Math.ceil(Math.max(...cs.map(c => cy(c[0], c[1]))) + 1));
  const LK = look().g, vis = (x, y) => { const c = iso(x + .5, y + .5); return c.x >= V.x0 - 40 && c.x <= V.x1 + 40 && c.y >= V.y0 - 30 && c.y <= V.y1 + 30; }, cells = [];
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (vis(x, y)) cells.push([x, y, kind[gi(x, y)]]);
  for (const [x, y, k] of cells) if (k === 0 && !(x < 0 || y < 0)) { const col = (x + y) % 2 ? LK[0] : LK[1]; gPoly(tilePts(x, y), col); grassTex(x, y); }
  for (const [x, y, k] of cells) if (k === 0 && (x < 0 || y < 0)) { const col = (x + y) % 2 ? LK[0] : LK[1]; gPoly(tilePts(x, y), col); grassTex(x, y); }
  for (const [x, y, k] of cells) if (k === 0 && gh(x * 13 + 1, y * 7 + 3) > .9) groundDeco(x, y, iso(x + .5, y + .5), gh(x * 5 + 2, y * 3 + 1), gh(x, y));
  for (const [x, y, k] of cells) if (k === 1 || k === 2) pathDeco(x, y, iso(x + .5, y + .5), k === 2 ? 'r' : 'p', gh(x, y));
}

// ---- земля картинкой: текстура травы плиткой, земля внутри дорожек с неровным краем, по краю — рваная кромка из кустиков (лист g_tufts).
// Рисуется кусками 256×256 мира один раз и дальше только копируется в кадр (кэш сбрасывается при правке дорожек).
const GCS = 256, TXS = 512, GCH = new Map(), GFAR = new Map(), GLOW = new Map(), GIMG = {};
const GSE = { grass_p: 'p', tufts_p: 'p', spring: 'p', grass_a: 'a', tufts_a: 'a', grass_w: 'w', dirt_w: 'w' };   // нужны только в свой сезон — грузим, когда он наступит
const GFR = ['pano', 'slope_r', 'slope_r2', 'slope_l2', 'slope_l3', 'forest', 'fields'];   // край мира: у дома его не видно — придёт позже, тогда перепечём только куски у края
const gimg = k => { if (GIMG[k]) return; const far = GFR.includes(k), im = GIMG[k] = far ? new window.Image() : new Image(); im.onload = far ? () => edgeAgain() : () => { GCH.clear(); GFAR.clear(); GLOW.clear(); gLeft = null; lastDraw = -1e9; drawSig = NaN; }; im.src = L.ground[k]; };
for (const k of ['grass', 'dirt', 'tufts', 'bank', 'water', 'bed', 'pano', 'slope_r', 'slope_r2', 'slope_l2', 'slope_l3', 'forest', 'fields', 'fall', 'fallmask']) gimg(k);
const groundSeas = () => { const s = seasKey(); for (const k in GSE) if (GSE[k] === s) gimg(k); return Object.keys(GIMG).every(k => GIMG[k].naturalWidth || GFR.includes(k)) ? s : gSeas; };   // какой сезон можно печь: пока картинки нового не пришли — прежний
const wcell = (u, v) => [(u / 32 + v / 16) / 2, (v / 16 - u / 32) / 2];
const inFE = (x, y) => FE.on && y >= FE.y * MS && FE.d((x + .5) / MS, (y + .5) / MS) > 0, pathK = (x, y) => inFE(x, y) ? 0 : isPath(x, y);   // дорожка без пятна ярмарки
const isPath = (x, y) => { if (!inG(x, y)) return y >= dy0 && y < dy1 && rimD(x, y) < 30 ? 1 : 0; const k = kind[gi(x, y)]; return k === 1 || k === 2 || k === 5 ? 1 : 0; };
const lerp2 = (fn, x, y) => { const X = Math.floor(x), Y = Math.floor(y); let a = x - X, b = y - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return (fn(X, Y) * (1 - a) + fn(X + 1, Y) * a) * (1 - b) + (fn(X, Y + 1) * (1 - a) + fn(X + 1, Y + 1) * a) * b; };
const pathF = (u, v) => { const f = pathF0(u, v); return f && v < 1400 && u > -3000 && v < footV(u) - 8 ? 0 : f; };   // на обрыв и выше дорожки не заходят; слева у моря обрыва нет — дорога уходит в лес
const pathF0 = (u, v) => {   // 0 — трава, 1 — середина дорожки, .5 — край (с неровностью)
  const [cx, cy] = wcell(u, v), f0 = lerp2(pathK, cx - .5, cy - .5), fe = FE.on && cy > FE.r[1] * MS && cy < FE.r[3] * MS ? sm01(.5 + FE.d(cx / MS, cy / MS) * 1.7) : 0, f = Math.max(f0, fe); if (f <= 0 || f >= 1) return f;
  return f + (lerp2(gh, u / 60, v / 34) - .5) * .3 * Math.min(1, 4 * f * (1 - f));
};
const GTMP = {}, gtmp = (k, w) => { const c = GTMP[k + w] || (GTMP[k + w] = offc(w)), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, w); return c; };   // черновики для кусков земли — одни и те же, не плодим новые
const offc = (w) => { const c = document.createElement('canvas'); c.width = c.height = w; return c; };
function maskTex(F, n, lo, hi, w, tex, sx = 0, sy = 0, sw = 0) {   // картинка tex, вырезанная по полю F там, где оно от lo к hi
  const m = gtmp('m', n), mg = m.getContext('2d'), d = mg.createImageData(n, n);
  for (let i = 0; i < n * n; i++) d.data[i * 4 + 3] = 255 * Math.max(0, Math.min(1, (F[i] - lo) / (hi - lo)));
  mg.putImageData(d, 0, 0); const c = gtmp('t', w), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, w, w); g.globalCompositeOperation = 'source-in';
  if (typeof tex === 'string') { g.fillStyle = tex; g.fillRect(0, 0, w, w); } else if (sw) g.drawImage(tex, sx, sy, sw, sw, 0, 0, w, w); else g.drawImage(tex, 0, 0, w, w); return c;
}
const TUFT = [[2, 2, 128, 196], [202, 2, 183, 196], [402, 2, 196, 129], [602, 2, 167, 196], [802, 2, 196, 102], [1002, 2, 196, 135]];
const stamp = (g, x, y, i, w, flip) => { const [sx, sy, sw, sh] = TUFT[i], h = w * sh / sw; g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(GIMG['tufts_' + gSeas] || GIMG.tufts, sx, sy, sw, sh, -w / 2, -h * (i > 3 ? .55 : .95), w, h); g.restore(); };
const bank = (g, x, y, i, w, flip, near) => { const [sx, sy, sw, sh, dn] = L.ground.bankR[i], h = w * sh / sw; g.save(); g.translate(x, y); if (flip !== !!dn) g.scale(-1, 1); g.drawImage(GIMG.bank, sx, sy, sw, sh, -w * (near ? .44 : .56), -h * (near ? .3 : .74), w, h); g.restore(); };
// сезон карты: p — весна, '' — лето, a — осень, w — зима; ссылка #season1…4 или день игры
const seasKey = () => ['p', '', 'a', 'w'][(hashN('season', 0) || ['spring', 'summer', 'autumn', 'winter'].indexOf(season().id) + 1) - 1] || '';
let gSeas = null;
function springDeco(g, ox, oy) {   // остатки снега (первые 4 картинки) и одиночные цветы поверх травы, только на чистом газоне
  const free = (u, v) => { const [cx, cy] = wcell(u, v), X = Math.floor(cx), Y = Math.floor(cy); return inG(X, Y) && kind[gi(X, Y)] === 0 && !blk[gi(X, Y)] && pathF(u, v) < .05 && wet(cx / MS, cy / MS) < -.25; }, out = [];
  const RS = L.ground.springR, each = (Q, m, f) => { for (let gy = Math.floor((oy - m) / Q); gy <= (oy + GCS + m) / Q; gy++) for (let gx = Math.floor((ox - m) / Q); gx <= (ox + GCS + m) / Q; gx++) f((gx + .15 + .7 * gh(gx * 5 + 3, gy)) * Q, (gy + .15 + .7 * gh(gx, gy * 5 + 3)) * Q, gh(gx * 3.1 + 7, gy * 2.7 + 5), gx, gy); };
  const snow = []; each(190, 260, (u, v, h, gx, gy) => { const i = Math.floor(gh(gx * 9, gy) * 4), k = .75 + .4 * gh(gy, gx * 3), w = RS[i][4] * k; if (h <= .5 && ![[0, 0], [-.55, 0], [.55, 0], [0, -.35], [0, .35], [-.35, -.2], [.35, .2], [-.35, .2], [.35, -.2]].some(([a, b]) => !free(u + a * w, v + b * w))) snow.push([u, v, i, k, w]); });
  for (const [u, v, i, k, w] of snow) out.push([u, v + w * .15, i, k]);
  each(74, 60, (u, v, h, gx, gy) => { const d = lerp2(gh, u / 260 + 40, v / 150 + 9), q = gh(gx * 4 + 1, gy * 6), n = gh(gx + 2, gy * 7); if (h > .12 + .6 * d || !free(u, v) || snow.some(s => Math.abs(s[0] - u) < s[4] * .5 + 12 && Math.abs(s[1] - v + 6) < s[4] * .3 + 12)) return;
    out.push([u, v, 4 + 4 * Math.floor(q * 3) + (n < .3 ? 0 : n < .6 ? 1 : n < .82 ? 2 : 3), .9 + .25 * gh(gy, gx)]); });   // один, один, два, три
  out.sort((p, q) => p[1] - q[1]); for (const [u, v, i, k] of out) { const [sx, sy, sw, sh, w0, ax, ay] = RS[i], w = w0 * k, h = w * sh / sw; g.drawImage(GIMG.spring, sx, sy, sw, sh, u - w * ax, v - h * ay, w, h); }
}
// вода в кусок земли: цвета игры (WATER) — песок, у берега мелко и светло, к середине глубже; по краю — кустики травы
const hex3 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const dropH = (x, y) => { const s = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }; return y < 20 ? 60 + 32 * s((-3.5 - y) / 14) : 60 - 54 * s((Math.hypot((x - 32) * .8, y - 20) - .6) / 4); };   // на сколько вода ниже травы (пиксели мира): вдоль фермы одинаково, к большому мосту поезда глубже, у озера берег сходит на нет
// вода картинкой (g_water): у берега прозрачная — видно песчаное дно, к середине глубже и синее
let WPX = null; const waterPx = () => { const im = GIMG.water; if (!WPX && im && im.naturalWidth) { const c = offc(512), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 512, 512); WPX = x.getImageData(0, 0, 512, 512).data; } return WPX; };
const EARTH = ['#c49a66', '#a87a4a', '#8a6038', '#5c4028'].map(hex3), EARTHW = ['#d8dfe8', '#a89a90', '#80695a', '#584840'].map(hex3);
/*WATER*/
/*EDGE*/
function riverBake(g, ox, oy, res, put, up) {   // up — река наверху возвышенности (edge.js)
  const inv = (u, v) => { const [x, y] = wcell(u, v); return [x / MS, y / MS]; }, at = up ? up.at : (u, v) => wet(...inv(u, v)); let near = false; for (let j = 0; j <= 4 && !near; j++) for (let i = 0; i <= 4; i++) if (at(ox + i * 64, oy + j * 64) > -1) { near = true; break; } if (!near) return;
  const n = Math.max(64, Math.round(256 * Math.min(2, res))), q0 = 64, W = WATER({ p: 'spring', a: 'autumn', w: 'winter' }[gSeas] || 'summer'), win = gSeas === 'w', wc = W.w.map(hex3), sand = hex3(W.sand), er = win ? EARTHW : EARTH, c = offc(n), x2 = c.getContext('2d'), im = x2.createImageData(n, n), D = im.data, px = GCS / n / 64;
  const hole = LIVE.on(), hc = hole && offc(n), h2 = hole && hc.getContext('2d'), hm = hole && h2.createImageData(n, n), HD = hole && hm.data;   // живая вода: в земле дырка, вода под ней
  const SL = .34, GF = new Float32Array((q0 + 1) ** 2), WF = new Float32Array((q0 + 1) ** 2);   // поля считаем редкой сеткой: G — от края травы, W — от края воды (она ниже, поэтому сдвинута по экрану)
  for (let j = 0; j <= q0; j++) for (let i = 0; i <= q0; i++) { const u = ox + i * GCS / q0, v = oy + j * GCS / q0, [x, y] = inv(u, v), o = j * (q0 + 1) + i; GF[o] = up ? up.at(u, v) : wet(x, y); WF[o] = (up ? up.w(u, v) : wet(...inv(u, v - dropH(x, y)))) - (up ? SL : beach(x, y)); }
  if (hole && WF.every(q => q > .4)) { g.clearRect(ox, oy, GCS, GCS); return; }   // открытая вода — весь кусок сплошная дырка, считать нечего
  const bl = (F, i, j) => { const a = (i + .5) * q0 / n, b = (j + .5) * q0 / n, X = Math.floor(a), Y = Math.floor(b), p = a - X, r = b - Y, o = Y * (q0 + 1) + X; return (F[o] * (1 - p) + F[o + 1] * p) * (1 - r) + (F[o + q0 + 1] * (1 - p) + F[o + q0 + 2] * p) * r; }, cl = v => v < 0 ? 0 : v > 1 ? 1 : v, mix = (C, k) => { k = cl(k) * (C.length - 1); const i = Math.min(C.length - 2, Math.floor(k)), f = k - i; return [0, 1, 2].map(m => C[i][m] + (C[i + 1][m] - C[i][m]) * f); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let G = bl(GF, i, j); if (G < -.12) continue; const u = ox + (i + .5) * GCS / n, v = oy + (j + .5) * GCS / n, nz = lerp2(gh, u / 26, v / 15) - .5, o = (j * n + i) * 4; G += nz * .05; const w = bl(WF, i, j) + (lerp2(gh, u / 70, v / 40) - .5) * .12; let C;
    if (hole && w > .0) { const h = cl(w / .03); HD[o + 3] = 255 * h; C = sand.map(q => q * .86); }
    else if (w > .02 && !win && waterPx()) { const T = WPX, U = u - Math.floor(u / 512) * 512, V = v - Math.floor(v / 512) * 512, x0 = U | 0, y0 = V | 0, fx = U - x0, fy = V - y0, x1 = x0 + 1 & 511, y1 = y0 + 1 & 511, tp = m => (T[(y0 * 512 + x0) * 4 + m] * (1 - fx) + T[(y0 * 512 + x1) * 4 + m] * fx) * (1 - fy) + (T[(y1 * 512 + x0) * 4 + m] * (1 - fx) + T[(y1 * 512 + x1) * 4 + m] * fx) * fy;
      const dn = cl(w / 1.35 + (lerp2(gh, u / 46 + 5, v / 24) - .5) * .22), dd = dn * dn * (3 - 2 * dn), al = .26 + .7 * dd, sp = .86 + .22 * lerp2(gh, u / 17, v / 9) + .1 * nz, B = [sand[0] * sp * .74, sand[1] * sp * .93, sand[2] * sp * 1.12], tone = 1.1 - .16 * dd, fo = cl(1 - Math.abs(w - .05) / .035);
      C = [0, 1, 2].map(m => { const q = B[m] * (1 - al) + tp(m) * tone * al; return q + (255 - q) * .7 * fo; }); const sh = cl(1 - G / .2); C = C.map(q => q * (1 - .34 * sh)); }
    else if (w > .02) { C = mix(wc, Math.pow(Math.min(1, w / 1.3), .6)); if (w < .1 && !win) C = C.map(q => q + (255 - q) * .55 * (1 - Math.abs(w - .06) / .05 > 0 ? 1 : 0)); const sh = cl(1 - G / .16); C = C.map(q => q * (1 - .3 * sh)); }   // у ближнего берега вода уходит под траву — там темнее
    else if (w > -.2 + nz * .16) { const k = .9 + .1 * cl((w + .2) / .1) + nz * .05; C = sand.map(q => q * k * (w > -.03 ? .9 : 1)); }
    else { const t = cl(G / Math.max(.05, G - w - .2)), st = lerp2(gh, u / 11 + v * .012, v / 60 + 3) - .5, st2 = lerp2(gh, u / 4.5 + 9, v / 34) - .5; C = mix(er, .42 + st * .75 + st2 * .3 + .35 * Math.max(0, 1 - t / .3) - .12 * t + .25 * Math.max(0, (t - .86) / .14)); const lo = cl(1.35 - (up ? up.drop() : dropH(...inv(u, v))) / 40); if (lo > 0) { const kk = .93 + nz * .05; C = C.map((q, m) => q + (sand[m] * kk - q) * lo); } }   // земля склона: струи сверху вниз, под нависшей травой темнее
    D[o] = C[0]; D[o + 1] = C[1]; D[o + 2] = C[2]; D[o + 3] = 255 * cl(G / px + .5); }
  x2.putImageData(im, 0, 0); put(c); if (hole) { h2.putImageData(hm, 0, 0); g.globalCompositeOperation = 'destination-out'; put(hc); g.globalCompositeOperation = 'source-over'; }
  g.save(); g.lineCap = 'round'; g.lineWidth = 2; for (let y = -48; y < 18; y += .42) { const h = gh(7, Math.round(y * 9)), [c0, hw] = riverC(y), off = (h - .5) * 1.1 * hw, p = iso((c0 + off) * MS, y * MS), y2 = y + .3 + .25 * h; p.y += dropH(c0, y); if (p.x < ox - 60 || p.x > ox + GCS + 60 || p.y < oy - 60 || p.y > oy + GCS + 60 || win || WPX || hole) continue;   // струи по течению
    const q = iso((riverC(y2)[0] + off) * MS, y2 * MS); q.y += dropH(c0, y2); g.strokeStyle = h * 7 % 1 > .5 ? 'rgba(255,255,255,.55)' : 'rgba(30,90,150,.25)'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); } g.restore();
  if (win || up && res < .5) return; const ed = [], S = 5;   // трава нависает над обрывом
  for (let j = Math.floor((oy - 40) / S); j <= (oy + GCS + 40) / S; j++) for (let i = Math.floor((ox - 40) / S); i <= (ox + GCS + 40) / S; i++) { const u = (i + gh(i, j * 3)) * S, v = (j + gh(i * 3, j)) * S, d = at(u, v); if (d > -.02 || d < -.12 || pathF(u, v) > .1) continue; ed.push([u, v, gh(i * 5, j) < .75 ? 5 : 4, 15 + 9 * gh(i, j * 7), gh(j, i) > .5]); }
  ed.sort((p, q) => p[1] - q[1]); for (const e of ed) stamp(g, ...e);
}
const rimD = (x, y) => Math.max(X0 - x, x - X1, Y0 - y, y - Y1) / MS;   // на сколько клеток карты точка за краем: там трава продолжается, дорога и рельсы идут дальше
function groundChunk(ix, iy, res) {
  const w = GCS * res, cv2 = offc(w), g = cv2.getContext('2d'), ox = ix * GCS, oy = iy * GCS, all = () => g.setTransform(1, 0, 0, 1, 0, 0), wld = () => g.setTransform(res, 0, 0, res, -ox * res, -oy * res);
  g.imageSmoothingQuality = 'high'; wld();
  const tk = GIMG.grass.naturalWidth / TXS, tx = (ox - Math.floor(ox / TXS) * TXS) * tk, ty = (oy - Math.floor(oy / TXS) * TXS) * tk, DR = GIMG['dirt_' + gSeas] || GIMG.dirt, dk = DR.naturalWidth / TXS;   // своя четверть плитки 512
  const spr = gSeas === 'p', win = gSeas === 'w', GR = GIMG['grass_' + gSeas] || GIMG.grass, SP = { p: ['196,214,84', '92,158,56'], a: ['206,178,96', '112,116,44'], w: ['255,255,255', '176,202,228'] }[gSeas] || ['196,214,84', '44,104,34']; g.drawImage(GR, tx, ty, GCS * tk, GCS * tk, ox, oy, GCS, GCS);
  const S = 210;   // крупные мягкие пятна поверх плитки — чтобы не был виден повтор
  for (let gy = Math.floor((oy - S * 2) / S); gy <= (oy + GCS + S * 2) / S; gy++) for (let gx = Math.floor((ox - S * 2) / S); gx <= (ox + GCS + S * 2) / S; gx++) {
    const px = (gx + gh(gx, gy * 2)) * S, py = (gy + gh(gx * 2, gy)) * S, r = S * (.8 + .8 * gh(gx * 7, gy * 3)), col = gh(gx * 11, gy * 13) > .5 ? SP[0] : SP[1];
    g.save(); g.translate(px, py); g.scale(1, .55); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${col},.2)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
  }
  const grass0 = gtmp('g0', w); grass0.getContext('2d').drawImage(cv2, 0, 0);
  const n = 128; let any = false, F;
  { const m = 220, q = [[ox - m, oy - m], [ox + GCS + m, oy - m], [ox - m, oy + GCS + m], [ox + GCS + m, oy + GCS + m]].map(v => wcell(...v)), xs = q.map(v => v[0]), ys = q.map(v => v[1]);   // дорожек рядом нет — маску не считаем: чистая трава печётся в разы быстрее
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys) && !any; y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) if (isPath(x, y)) { any = true; break; } }
  if (any) { any = false; F = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((F[j * n + i] = pathF(ox + (i + .5) * GCS / n, oy + (j + .5) * GCS / n)) > .2) any = true; }
  if (any) {
    all(); g.drawImage(maskTex(F, n, .44, .5, w, DR, tx / tk * dk, ty / tk * dk, GCS * dk), 0, 0); wld();
    // сплошная кромка: идём по границам клеток «дорожка — трава» и ставим мелкие кустики вплотную по линии края
    const ed = [], M = win ? 64 : 50, NE = win ? 1 : 7, cs = [[ox - M, oy - M], [ox + GCS + M, oy - M], [ox - M, oy + GCS + M], [ox + GCS + M, oy + GCS + M]].map(q => wcell(...q)), xs = cs.map(q => q[0]), ys = cs.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
      if (!isPath(x, y)) continue; const c0 = iso(x + .5, y + .5); if (c0.x < ox - M - 40 || c0.x > ox + GCS + M + 40 || c0.y < oy - M - 20 || c0.y > oy + GCS + M + 20) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!isPath(x + dx, y + dy) && (!inG(x + dx, y + dy) || kind[gi(x + dx, y + dy)] === 0)) for (let k = 0; k < NE; k++) {
        const h = gh(x * 7 + k, y * 5 + dx * 3 + dy), t = win ? (h - .5) * .5 : (k + h) / NE - .5, at = s => iso(x + .5 + dx * (.5 + s) + dy * t, y + .5 + dy * (.5 + s) + dx * t);
        let lo = -1, hi = .5, q = at(lo); if (pathF(q.x, q.y) < .5) continue;
        for (let n2 = 0; n2 < 7; n2++) { const m = (lo + hi) / 2; q = at(m); if (pathF(q.x, q.y) > .5) lo = m; else hi = m; }
        if (win) { q = at(hi); const near = dx + dy > 0; ed.push([q.x, q.y, (near ? 17 : 0) + Math.floor(((dx ? y : x) * .618 + 999 + gh((dx ? x : y) * 3 + dx, 7 + dy)) % 1 * (near ? 19 : 17)), (near ? 44 : 42) + 14 * gh(x + k * 3, y), dy !== 0, near]); continue; }   // сугробы: дальний ряд стоит за краем, ближний — перед ним; вдоль другой оси — зеркально; шаг .618 по листу — соседи всегда разные
        q = at(hi + .06 + .08 * h); ed.push([q.x, q.y, gh(k, x + y * 3) < .75 ? 5 : 4, 17 + 9 * gh(x + k * 3, y), h > .5]);
      }
    }
    ed.sort((p, q) => p[1] - q[1]);
    const fr = gtmp('fr', w), f2 = fr.getContext('2d'); f2.imageSmoothingQuality = 'high'; f2.setTransform(res, 0, 0, res, -ox * res, -oy * res); for (const e of ed) (win ? bank : stamp)(f2, ...e);
    const sd = gtmp('sd', w), s2 = sd.getContext('2d'); if (win) { s2.setTransform(res, 0, 0, res, (3 - ox) * res, (2.5 - oy) * res); for (const e of ed) bank(s2, ...e); s2.setTransform(1, 0, 0, 1, 0, 0); s2.globalCompositeOperation = 'destination-in'; s2.drawImage(maskTex(F, n, .44, .5, w, '#000'), 0, 0); } else s2.drawImage(fr, 0, 0); s2.globalCompositeOperation = 'source-in'; s2.fillStyle = win ? '#4a3a34' : '#6b4420'; s2.fillRect(0, 0, w, w);   // короткая тень кромки на землю
    all(); g.globalAlpha = .4; g.drawImage(sd, win ? 0 : 1.5 * res, win ? 0 : 3 * res); g.globalAlpha = 1; g.drawImage(fr, 0, 0);
    if (!win) g.drawImage(maskTex(F.map(q => 1 - q), n, .6, .85, w, grass0), 0, 0); wld();   // внутрь газона кромка сходит на нет
  }
  riverBake(g, ox, oy, res, sd2 => { all(); g.drawImage(sd2, 0, 0, w, w); wld(); });
  const Q = 74, tf = [];
  for (let gy = Math.floor((oy - 90) / Q); gy <= (oy + GCS + 90) / Q; gy++) for (let gx = Math.floor((ox - 90) / Q); gx <= (ox + GCS + 90) / Q; gx++) {
    const h = gh(gx * 2.3 + 9, gy * 4.1 + 2), u = (gx + gh(gx * 5 + 1, gy)) * Q, v = (gy + gh(gx, gy * 5 + 1)) * Q, f = pathF(u, v), near = f > .02 && f < .4; if (f >= .4 || h < (near ? .35 : .72)) continue;
    const [cx, cy] = wcell(u, v), X = Math.floor(cx), Y = Math.floor(cy); if (!inG(X, Y) || kind[gi(X, Y)] !== 0 || blk[gi(X, Y)] || wet(cx / MS, cy / MS) > -.15) continue;
    const q = gh(gx * 8, gy * 3), i = q < .4 ? 0 : q < .68 ? 1 : q < .88 ? 2 : 3; tf.push([u, v, i, [15, 24, 34, 24][i] * (.85 + .3 * gh(gy, gx)), h * 100 % 1 > .5]);
  }
  tf.sort((p, q) => p[1] - q[1]); if (!win) for (const e of tf) stamp(g, ...e);
  if (spr) springDeco(g, ox, oy);
  edgeBake(g, ox, oy, res, c => { all(); g.drawImage(c, 0, 0, w, w); wld(); });
  return cv2;
}
// картинка в кадр без «лесенки»: телефон сжимает крупную картинку за один шаг и теряет края — берём заранее уменьшенную копию (шаг √2), ближайшую к размеру на экране
const MIPS = new WeakMap(), MT = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }).getContext('2d', { willReadFrequently: true }), MTRY = new WeakMap();   // проба копии 32×32: на 6×6 тонкие жерди терялись, копия вечно считалась пустой и карта перерисовывалась без конца
function mipOf(im, n) {   // n — полушаги: 1 → ×0,71, 2 → ×0,5, 3 → ×0,35 …
  let m = MIPS.get(im); if (!m) MIPS.set(im, m = [im]); if (m[n]) return m[n];
  const from = mipOf(im, n % 2 ? n - 1 : n - 2), W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * 2 ** (-n / 2))); c.height = Math.max(1, Math.round(H * 2 ** (-n / 2)));
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, c.width, c.height);
  MT.globalCompositeOperation = 'copy'; MT.drawImage(c, 0, 0, 32, 32); const tr = MTRY.get(im) || 0; if (tr < 20 && !MT.getImageData(0, 0, 32, 32).data.some(v => v)) { MTRY.set(im, tr + 1); setTimeout(() => { lastDraw = -1e9; drawSig = NaN; }, 300); return from; }   // браузер ещё не раскодировал картинку — копия вышла пустой: не запоминаем, рисуем исходную
  return m[n] = c;
}
function dimg(im, ...a) {
  const W = im.naturalWidth, H = im.naturalHeight; if (!W) return;
  const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length === 8 ? a : [0, 0, W, H, a[0], a[1], a[2] ?? W, a[3] ?? H], T = ctx.getTransform(), k = Math.max(Math.hypot(T.a, T.b) * dw / sw, Math.hypot(T.c, T.d) * dh / sh);
  const n = Math.min(8, Math.max(0, Math.floor(-2 * Math.log2(k) + .05))), c = mipOf(im, n), fx = c === im ? 1 : c.width / W, fy = c === im ? 1 : c.height / H;
  ctx.drawImage(c, sx * fx, sy * fy, sw * fx, sh * fy, dx, dy, dw, dh);
}
// Два слоя: основа ×1 и чёткие куски ×2 под экраном. Обжитая часть (CORE — всё, где что-то стоит, + 4 клетки) печётся заранее и не выбрасывается;
// пустые края карты (GFAR) — только около экрана, давно не виденные выбрасываются, под ними — мелкая копия ×¼ (GLOW): иначе большая карта заняла бы сотни мегабайт.
// Пока карта едет или меняется масштаб, новое не печём — показываем лучшее из готового; чёткое допекаем, когда всё остановилось.
const CORE = (() => { const o = [1e9, 1e9, -1e9, -1e9]; for (const i of L.items) { if ('rw'.includes(i.t) || i.n === 'Рельсы и поезд') continue; const q = R(i); o[0] = Math.min(o[0], q[0]); o[1] = Math.min(o[1], q[1]); o[2] = Math.max(o[2], q[2]); o[3] = Math.max(o[3], q[3]); } const m = 4 * MS; return [Math.max(X0, o[0] - m), Math.max(Y0, o[1] - m), Math.min(X1, o[2] + m), Math.min(Y1, o[3] + m)]; })();
let gSig = NaN, gStill = 0, gLeft = null, gDone = false, gNext = () => {};   // gDone — всё, что видно на экране, испечено; gNext — испечь один следующий кусок впрок
const chunkBack = (ix, iy) => (iy + 1) * GCS < Math.min(crestV(ix * GCS), crestV((ix + .5) * GCS), crestV((ix + 1) * GCS)) - 470;   // целиком за кромкой — там только даль
const chunkOn = (ix, iy, B = REG) => { if (chunkBack(ix, iy)) return false; const h = GCS / 2, [cx, cy] = wcell(ix * GCS + h, iy * GCS + h), m = (h / 32 + h / 16) / 2 + .1; return cx > B[0] - m && cx < B[2] + m && cy > B[1] - m && cy < B[3] + m; };
function bootGround() {   // загрузочный экран: печём землю под кадром порциями, самих кадров не рисуем
  const sk = groundSeas(); if (sk === null) return false; if (sk !== gSeas) { gSeas = sk; GCH.clear(); GFAR.clear(); GLOW.clear(); gLeft = null; }
  const V = viewRect(0), r = zoom * dpr >= 1.3 ? 2 : 1, t0 = performance.now();
  for (let iy = Math.floor(V.y0 / GCS); iy <= Math.floor(V.y1 / GCS); iy++) for (let ix = Math.floor(V.x0 / GCS); ix <= Math.floor(V.x1 / GCS); ix++) { const k = ix + ',' + iy + ',' + r, M = r > 1 || chunkOn(ix, iy, CORE) ? GCH : GFAR; if (chunkBack(ix, iy) || M.has(k)) continue; if (performance.now() - t0 > 40) return false; M.set(k, groundChunk(ix, iy, r)); }
  return true;
}
let PASS = '', SCN = [];   // какой проход рисуем: '' — весь кадр; 'truck' — клочок вокруг грузовика; 'back' — снимок всего, что за рельсами (ride.js). SCN — неподвижные предметы последнего полного кадра
function showGround() {   // только готовые куски: ничего не печём, не выбрасываем и не меняем в запасе
  const V = viewRect(0), z = zoom * dpr, o = .6 / z; for (let iy = Math.floor(V.y0 / GCS); iy <= Math.floor(V.y1 / GCS); iy++) for (let ix = Math.floor(V.x0 / GCS); ix <= Math.floor(V.x1 / GCS); ix++) { if (chunkBack(ix, iy)) continue; const k = ix + ',' + iy + ',', c = z >= 1.3 && GCH.get(k + 2) || GCH.get(k + 1) || (z > .3 && GFAR.get(k + 1)) || GLOW.get(k + 0); if (c) ctx.drawImage(c, ix * GCS, iy * GCS, GCS + o, GCS + o); }
}
function newGround() {
  if (PASS) return showGround();
  gDone = false;
  const sk = groundSeas(); if (sk === null) return; if (sk !== gSeas) { gSeas = sk; GCH.clear(); GFAR.clear(); GLOW.clear(); gLeft = null; }   // сменился сезон — земля печётся заново
  const V = viewRect(0), z = zoom * dpr, hi = z >= 1.3, i0 = Math.floor(V.x0 / GCS), i1 = Math.floor(V.x1 / GCS), j0 = Math.floor(V.y0 / GCS), j1 = Math.floor(V.y1 / GCS), o = .6 / z;
  const now = performance.now(), sig = cam.x * 7.13 + cam.y * 3.31 + zoom * 977; if (sig !== gSig) { gSig = sig; gStill = now; } const still = now - gStill > 140 && !pointers.size;
  const id = (ix, iy, r) => ix + ',' + iy + ',' + r, bake = (ix, iy, r) => { const c = groundChunk(ix, iy, r); GCH.set(id(ix, iy, r), c); return c; };
  let made = 0, seen = 0, wait = false; const low = (ix, iy, force) => { const k = id(ix, iy, 0); let c = GLOW.get(k); if (!c) { if (!force && performance.now() - now > 30) { wait = true; return null; } GLOW.set(k, c = groundChunk(ix, iy, .25)); } return c; };
  const base = (ix, iy) => { const k = id(ix, iy, 1); let c = GCH.get(k); if (c) return c; if (chunkOn(ix, iy, CORE)) return bake(ix, iy, 1);
    if (z <= .3) return low(ix, iy); seen++; c = GFAR.get(k); if (c) GFAR.delete(k); else if (performance.now() - now < 8) c = groundChunk(ix, iy, 1); if (c) GFAR.set(k, c); else wait = true; return c; };
  for (let iy = j0; iy <= j1; iy++) for (let ix = i0; ix <= i1; ix++) { if (chunkBack(ix, iy)) continue;
    let c = hi && GCH.get(id(ix, iy, 2)); if (c) { GCH.delete(id(ix, iy, 2)); GCH.set(id(ix, iy, 2), c); }   // свежие — в конец очереди
    if (!c && hi && still && !made) { c = bake(ix, iy, 2); made++; }
    if (!c) c = base(ix, iy);
    c ||= low(ix, iy); if (!c) { ctx.fillStyle = gSeas === 'w' ? '#dfe8ee' : '#7fa23e'; ctx.fillRect(ix * GCS, iy * GCS, GCS + o, GCS + o); continue; } ctx.drawImage(c, ix * GCS, iy * GCS, GCS + o, GCS + o); }   // край не успел допечься — пока его мелкая копия
  if (GFAR.size > seen + 48) for (const k of GFAR.keys()) { if (GFAR.size <= seen + 48) break; GFAR.delete(k); }
  if (wait) { lastDraw = -1e9; drawSig = NaN; return; }
  if (!still || made) return;
  gDone = true; gNext = () => {
  if (GCH.size === 0 || !gLeft) { gLeft = []; const p = [iso(X0, Y0), iso(X1, Y0), iso(X1, Y1), iso(X0, Y1)], xs = p.map(q => q.x), ys = p.map(q => q.y); for (let iy = Math.floor(Math.min(...ys) / GCS); iy <= Math.max(...ys) / GCS; iy++) for (let ix = Math.floor(Math.min(...xs) / GCS); ix <= Math.max(...xs) / GCS; ix++) if (chunkOn(ix, iy, CORE)) gLeft.push([ix, iy]);
    const mx = (i0 + i1) / 2, my = (j0 + j1) / 2; gLeft.sort((a, b) => Math.hypot(b[0] - mx, b[1] - my) - Math.hypot(a[0] - mx, a[1] - my)); }
  while (gLeft.length) { const [ix, iy] = gLeft.pop(); if (!GCH.has(id(ix, iy, 1))) { bake(ix, iy, 1); return true; } }
  if (hi) for (let iy = j0 - 1; iy <= j1 + 1; iy++) for (let ix = i0 - 1; ix <= i1 + 1; ix++) if (chunkOn(ix, iy) && !GCH.has(id(ix, iy, 2))) { bake(ix, iy, 2); return true; }   // соседние чёткие — заранее
  }; gNext();
  let n2 = 0; for (const k of GCH.keys()) if (k.endsWith(',2')) n2++; const cap = (i1 - i0 + 3) * (j1 - j0 + 3) + 16; if (n2 > cap) for (const k of [...GCH.keys()]) if (n2 > cap && k.endsWith(',2')) { GCH.delete(k); n2--; }
}
// уменьшенные копии всех картинок — заранее, по одной за раз, чтобы первый зум не спотыкался
const warm = [], warmUp = im => { for (let n = 1; n <= 5; n++) warm.push([im, n]); warmT ||= setTimeout(warmGo, 40); }; let warmT = 0;   // всё готово — таймер не тикает
function warmGo() { let ms = 40; if (!pointers.size && !START.boot) { const w = warm.findIndex(([im]) => im.naturalWidth); if (w >= 0) { const [[im, n]] = warm.splice(w, 1); mipOf(im, n); } else ms = 500; } warmT = warm.length ? setTimeout(warmGo, ms) : 0; }

const build = () => { const lk = look(); G.g1 = mkPath((x, y, k) => k === 0 && ((Math.floor(x / MS) + Math.floor(y / MS)) & 1) === 0); G.g2 = mkPath((x, y, k) => k === 0 && ((Math.floor(x / MS) + Math.floor(y / MS)) & 1) === 1); G.p = mkPath((x, y, k) => k === 1); G.r = mkPath((x, y, k) => k === 2); G.w = mkPath((x, y, k) => k === 3 || k === 4); G.b = mkPath((x, y, k) => k === 5); G.key = lk.g[0]; };
const poly = (pts, fill, stroke) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke(); } };
const shade = (c, k) => { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
const label = (txt, x, y) => { if (!TOP && !MAXV) return; if (TOP) { const q = topOf(x, y); ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); x = cw / 2 + (q.x - cam.x) * zoom; y = ch / 2 + (q.y - cam.y) * zoom; } ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.strokeText(txt, x, y); ctx.fillStyle = '#3a2a1a'; ctx.fillText(txt, x, y); if (TOP) ctx.restore(); };
// лавка: сзади продавец, потом картинка стадии (#stall1…6), лотки (#slots3…8) с товаром и надпись
const SELLX = ['wheat', 'carrot', 'burger', 'baconburger', 'milk', 'egg', 'borsch', 'fries'], hashN = (k, d) => +((location.hash.match(new RegExp(k + '(\\d)')) || [])[1] || d);
const ST = L.stall, STI = []; if (ST) { const mk = u => { const im = new Image(); im.onload = () => { lastDraw = -1e9; drawSig = NaN; }; im.src = u; warmUp(im); return im; }; STI.get = i => { if (!STI[i]) { STI[i] = mk(ST.stages[i].img); STI[i].shade = mk(ST.stages[i].sh); } return STI[i]; }; STI.get(stgN('stall', 6) - 1); STI.tray = mk(ST.tray); }
// где стоит продавец (точки картинки лавки) на каждой ступени: лицо — в просвете между прилавком и навесом, ноги прячет прилавок. Проверка — tests/seller.js
const STALL_MAN = [[480, 765], [425, 830], [455, 858], [450, 858], [430, 862], [430, 862]];
function drawStall(it) {
  const s0 = stgN('stall', 6), im = STI.get(s0 - 1), SELL = MAXV ? SELLX : shopRow(); if (!im || !im.naturalWidth) return;
  const [, , x1, y1] = R(it), K = ST.K, C = iso(x1, y1 - .15), O = { x: C.x - (ST.base[0] + 62) * K, y: C.y - (ST.base[1] - 31) * K }, X = v => O.x + v * K, Y = v => O.y + v * K;
  if (im.shade.naturalWidth) dimg(im.shade, O.x, O.y, 1000 * K, 1000 * K);   // тень на земле — под продавцом
  { const [px, py] = STALL_MAN[s0 - 1]; seller(X(px), Y(py)); }
  dimg(im, O.x, O.y, 1000 * K, 1000 * K);
  if (s0 === 4) { ctx.save(); ctx.beginPath(); [[330, 463], [570, 571], [570, 722], [330, 605]].forEach(([x, y]) => ctx.lineTo(X(x), Y(y))); ctx.clip(); const [px, py] = STALL_MAN[3]; seller(X(px), Y(py)); ctx.restore(); }   // задняя стенка домика — на той же картинке: шляпу дорисовываем поверх неё, в просвете под крышей
  const f = .9, A = 89.5 * f, D = 55.5 * f, n = Math.min(8, Math.max(3, hashN('slots', MAXV ? 8 : SELL.length)));
  ST.sh.forEach(([ax, ay, bx, by, cx, cy], r) => { const len = bx - ax, Z = cx - bx, m = (Z - D) / 2, g = (len - 4 * A) / 5;
    for (let i = 0; i < 4; i++) { const k = (1 - r) * 4 + i; if (k >= n) continue;   // сначала заполняется нижняя полка
      const l = g + i * (A + g), x = ax + l + m - 3 * f, y = ay + l * (by - ay) / len + m * (cy - by) / Z - 49.7 * f;
      if (STI.tray.naturalWidth) dimg(STI.tray, X(x), Y(y), 151 * f * K, 98 * f * K); if (!SELL[k] || !MAXV && !(S.inv[SELL[k]] > 0)) continue; const g0 = GOODS[SELL[k]] || CROP[SELL[k]]; const gi = GSI[SELL[k]], v = 96 * K; if (gi && gi.naturalWidth) dimg(gi, X(x + 151 * f / 2) - v / 2, Y(y + 70 * f) - v, v, v); else emoji(g0.e, X(x + 151 * f / 2), Y(y + 98 * f / 2 - 12), 80 * K); } });
  const [sx, sy, fs] = ST.sign[s0 - 1]; ctx.save(); ctx.transform(1, .47, 0, 1, X(sx), Y(sy)); ctx.font = `900 ${fs * K}px Nunito, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = s0 === 1 ? '#fff2d4' : '#a8392c'; ctx.fillText('ФЕРМА', 0, 0); ctx.restore();
}
const manAt = (x, y, L2) => { ctx.save(); ctx.translate(x, y); ctx.scale(PSC, PSC); const z = iso(0, 0); ctx.translate(-z.x, -z.y); drawPerson({ x: 0, y: 0, z: 0, phase: 0, moving: false, flip: true, work: 0 }, L2); ctx.restore(); };
// сезонная лавка: два товара сезона (#season1…4 — весна, лето, осень, зима; по умолчанию — текущий)
const SE = L.season, seImg = SE && new Image(); if (SE) { seImg.onload = () => { lastDraw = -1e9; drawSig = NaN; }; seImg.src = SE.img; warmUp(seImg); seImg.shade = new Image(); seImg.shade.onload = seImg.onload; seImg.shade.src = SE.shade; warmUp(seImg.shade); }
const GSI = {}; if (SE) for (const g in SE.goods) { const im = GSI[g] = new Image(); im.onload = seImg.onload; im.src = SE.goods[g]; warmUp(im); }
function drawSeason(it) {
  if (!seImg.naturalWidth) return; const [, , x1, y1] = R(it), K = SE.K, C = iso(x1 - .1, y1 - .35), X = v => C.x + (v - SE.base[0]) * K, Y = v => C.y + (v - SE.base[1]) * K;
  if (seImg.shade.naturalWidth) dimg(seImg.shade, X(0), Y(0), 2000 * K, 2000 * K);
  if (MAXV) manAt(X(SE.man[0]), Y(SE.man[1]), { shirt: '#5b8fc0', shirtDark: '#46739e', pants: '#6a5238', skin: '#f2c49b', hair: '#7a4a2a', hat: 'straw', overalls: true });
  dimg(seImg, X(0), Y(0), 2000 * K, 2000 * K);
  const sid = ['spring', 'summer', 'autumn', 'winter'][hashN('season', 0) - 1] || season().id, gs = Object.keys(GOODS).filter(g => GOODS[g].season === sid), [ax, ay, bx, by, cx, cy] = SE.sh;
  const q = ST.K * .84, A = 89.5 * q / K / (bx - ax), D = 55.5 * q / K / (cx - bx), w = SE.n1 - SE.n0, g = (w - 2 * A) / 3;
  gs.slice(0, 2).forEach((id, i) => { const l = SE.n0 + g + i * (A + g), m = (1 - D) / 2, x = X(ax + l * (bx - ax) + m * (cx - bx)) - 3 * q, y = Y(ay + l * (by - ay) + m * (cy - by)) - 49.7 * q;
    if (STI.tray.naturalWidth) dimg(STI.tray, x, y, 151 * q, 98 * q); const gi = GSI[id], v = 94 * ST.K; if (gi && gi.naturalWidth) dimg(gi, x + 75.5 * q - v / 2, y + 72 * q - v, v, v); });
  ctx.save(); ctx.beginPath(); SE.post.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.closePath(); ctx.clip(); dimg(seImg, X(0), Y(0), 2000 * K, 2000 * K); ctx.restore();   // правая стойка с колокольчиком — перед лотками
  { const gi = GSI[gs[0]], [sx, sy, sz] = SE.sign, v = sz * K; if (gi && gi.naturalWidth) { ctx.save(); ctx.transform(1, .47, 0, 1, X(sx), Y(sy)); dimg(gi, -v / 2, -v / 2, v, v); ctx.restore(); } }
}
function clockHands(x, y, r, k) {   // стрелки часов вокзала — по времени дня, как в игре (6:00…22:00); k — наклон стены
  const hr = 6 + S.t / DAY_LEN * 16, hand = (a, l, w) => { ctx.lineWidth = r * w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * l * r, -Math.cos(a) * l * r); ctx.stroke(); };
  ctx.save(); ctx.translate(x, y); ctx.transform(.85, .85 * k, 0, 1, 0, 0); ctx.lineCap = 'round'; ctx.strokeStyle = '#33231c';
  hand(hr % 12 / 12 * Math.PI * 2, .5, .15); hand(hr % 1 * Math.PI * 2, .78, .1); ctx.beginPath(); ctx.arc(0, 0, r * .12, 0, 7); ctx.fillStyle = '#b8862f'; ctx.fill(); ctx.restore();
}
// теплица: пол с грядками, живые растения по сохранению, сверху стекло (cut_greenhouse.py). Склейка — одна на вид, новая — когда что-то посеяли, подросло или собрали
function ghImg(A) {
  const p = S.gh.slice(A.gh * 6, A.gh * 6 + 6), n = MAXV || p.length > 3 ? 6 : 3, sig = n + p.map(q => q.crop ? q.crop + stOf(q.prog) : '-').join(); if (A.sig === sig) return A.pic;
  const bk = 'b' + n, load = (k, u) => { const im = A[k] ||= Object.assign(new Image(), { onload: redraw, src: u }); return im.complete && im.naturalWidth ? im : null; }, b = load('_' + bk, A[bk]), cr = p.map(q => q.crop && L.fields[q.crop] ? fimg(q.crop) : null); if (!b || cr.some(c => c && !(c.complete && c.naturalWidth))) return A.pic || null;
  const W = A.el.naturalWidth, H = A.el.naturalHeight, c = document.createElement('canvas'), g = c.getContext('2d'), K = .6, z = 512 * 1.6 * K; c.width = W; c.height = H; g.drawImage(b, 0, 0);
  p.map((q, i) => i).sort((i, j) => i % 3 + i / 9 - j % 3 - j / 9).forEach(i => { if (!cr[i]) return; const u = .275 + (i / 3 | 0) * .45, v = .195 + i % 3 * .305; g.drawImage(cr[i], stOf(p[i].prog) * 512, 0, 512, 512, (1173 + u * 534 - v * 880 - 230) * K - z / 2, (712 + u * 267 + v * 415 - 90) * K - 385 * 1.6 * K, z, z); });
  g.drawImage(A.el, 0, 0); A.sig = sig; return A.pic = Object.assign(c, { naturalWidth: W, naturalHeight: H, complete: true });
}
function drawBox(it) {
  if (SE && it.n === SE.n && !TOP) { drawSeason(it); return; }
  if (ST && it.n === ST.n && !TOP) { drawStall(it); return; }
  const SPR0 = L.sprites && L.sprites[it.n], HST = SPR0 && SPR0.key ? stgN(SPR0.key, SPR0.stages.length, 0) : stgN('house', 3, 0), SPR = SPR0 && SPR0.stages ? Object.assign(SPR0.stages[HST], { span: SPR0.stages[HST].span || SPR0.span, ratio: SPR0.stages[HST].ratio || SPR0.ratio }) : SPR0;   // дом: стадия из ссылки #house0/1/2 (по умолчанию 2)
  if (SPR && !TOP) { if (!SPR.el) { SPR.el = new Image(); SPR.el.src = SPR.img; warmUp(SPR.el); SPR.el.onload = () => { lastDraw = -1e9; drawSig = NaN; }; }
    if (SPR.el.complete && SPR.el.naturalWidth) { const [x0, y0, x1, y1] = R(it), len = x1 - x0, dw = len * 32 / SPR.span, dh = dw * SPR.ratio, S = iso(x1, y1);   // нижний угол основания — на углу (x1, y1)
      dimg(SPR.b6 && ghImg(SPR) || SPR.el, S.x - SPR.ax * dw, S.y - SPR.ay * dh, dw, dh); if (it.n === L.mill.n) SAILS.still(); if (SPR.clocks) for (const [cx, cy, k] of SPR.clocks) clockHands(S.x + (cx - SPR.ax) * dw, S.y + (cy - SPR.ay) * dh, SPR.clockR * dw, k); if (location.hash.includes('dbg')) { ctx.save(); ctx.strokeStyle = 'red'; ctx.lineWidth = 2; ctx.beginPath(); [iso(x0, y0), iso(x1, y0), iso(x1, y1), iso(x0, y1)].forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.stroke(); ctx.restore(); } const m = iso((x0 + x1) / 2, (y0 + y1) / 2); label(it.n, m.x, S.y - dh - 2); return; } }
  if (TOP) { const [x0, y0, x1, y1] = R(it), hs = hash(it.g || it.n); poly([iso(x0, y0), iso(x1, y0), iso(x1, y1), iso(x0, y1)], ROOF[hs % ROOF.length], '#4a2f22'); const m = iso((x0 + x1) / 2, (y0 + y1) / 2); label(it.n, m.x, m.y + 4); return; }
  const [x0, y0, x1, y1] = R(it), area = (x1 - x0) * (y1 - y0), h = it.g === 'resto' ? 56 : 40 + Math.min(area, 24) * 1.3, hs = hash(it.g || it.n);
  const roof = ROOF[hs % ROOF.length], wall = WALL[(hs >> 3) % WALL.length];
  const A = z => iso(x0, y1), B = iso(x1, y1), C = iso(x1, y0), D = iso(x0, y0), Aa = iso(x0, y1);
  const up = (p, z) => ({ x: p.x, y: p.y - z });
  poly([Aa, B, up(B, h), up(Aa, h)], shade(wall, 1), '#5a4630');          // фасад (низ y1)
  poly([B, C, up(C, h), up(B, h)], shade(wall, .82), '#5a4630');           // бок (низ x1)
  const rh = Math.min(34, h * .55), mid = iso((x0 + x1) / 2, (y0 + y1) / 2);
  const top = [up(Aa, h), up(B, h), up(C, h), up(D, h)], apex = { x: mid.x, y: mid.y - h - rh };
  poly([top[0], top[1], apex], shade(roof, 1.05), '#5a2f22'); poly([top[1], top[2], apex], shade(roof, .8), '#5a2f22');
  // дверь по фасаду
  const dm = iso((x0 + x1) / 2, y1); poly([{ x: dm.x - 7, y: dm.y + 1 }, { x: dm.x + 7, y: dm.y + 1 + 0 }, { x: dm.x + 7, y: dm.y - 20 }, { x: dm.x - 7, y: dm.y - 20 }], '#8a5a34', '#4a2f1a');
  label(it.n, mid.x, mid.y - h - rh - 6);
}
// секции забора загона кур — отдельные элементы с глубиной: ближние к зрителю рисуются поверх зданий (люки, свес крыши)
const EXT_L = .14;
const penRun = it => { const A = L.penArt && L.penArt[it.n], r = R(it); return !!(A && A.runA) && r[3] - r[1] > (A.st || L.scale || 2); };   // правый бок — цельной картинкой на две секции; загон в одну секцию глубиной — угловым узлом
function penSegs(it) {
  const [x0, y0, x1, y1] = R(it), st = (L.penArt && L.penArt[it.n] && L.penArt[it.n].st) || L.scale || 2, coop = L.items.find(i => i.n === 'Курятник'), cx1 = coop ? coop.fin[2] : x0, cor = !!(L.penArt && L.penArt[it.n] && (L.penArt[it.n].corner || L.penArt[it.n].runA)), run = penRun(it), o = [];
  for (let x = cx1; x < x1; x += st) o.push({ P0: iso(x, y0), P1: iso(x + st, y0), z: x + st + y0, np: x === cx1, r: [x, y0 - .3, x + st, y0] });   // задний: правее курятника
  for (let y = y0; y < y1; y += st) o.push({ P0: iso(x0, y), P1: iso(x0, y + st), z: y === y0 && coop ? R(coop)[2] + R(coop)[3] - .02 : x0 + y + st, np: y === y0, ext: y === y0 ? EXT_L : 0, r: [x0, y, x0 + .3, y + st] });   // левый; первая секция уходит ЗА курятник
  if (coop && !(L.penArt && L.penArt[it.n] && L.penArt[it.n].noPhantom)) o.push({ P0: iso(x0, y0 - st), P1: iso(x0, y0), z: R(coop)[2] + R(coop)[3] - .03, r: [x0, y0 - st, x0 + .3, y0] });   // продолжение забора за углом здания — целиком скрыто домом
  { const n = Math.round((x1 - x0) / st); for (let k = 0; k < (cor ? n - 1 : n); k++) { const x = x0 + k * st; o.push({ P0: iso(x, y1), P1: iso(x + st, y1), z: x + st + y1, gate: k === Math.min(n >> 1, cor ? n - 2 : n - 1), r: [x, y1, x + st, y1 + .3] }); } }   // нижний
  for (let y = y0; y < (run ? y0 : cor ? y1 - st : y1); y += st) o.push({ P0: iso(x1, y), P1: iso(x1, y + st), z: x1 + y + st, r: [x1, y, x1 + .3, y + st] });   // правый
  return o;
}
function penFence(PA, P0, P1, img, nopost, ext) {
  const I0 = img || PA.fe; if (!I0 || !I0.complete || !I0.naturalWidth) return;
  const A = PA.A, B = PA.B, sy = Math.abs((P1.x - P0.x) / (B[0] - A[0]));
  if (ext) P0 = { x: P0.x - ext * (P1.x - P0.x), y: P0.y - ext * (P1.y - P0.y) };   // секция тянется к углу здания: ширина больше, высота прежняя
  const sx = (P1.x - P0.x) / (B[0] - A[0]), t = ((P1.y - P0.y) - sy * (B[1] - A[1])) / (B[0] - A[0]);
  ctx.save(); ctx.transform(sx, t, 0, sy, P0.x - sx * A[0], P0.y - t * A[0] - sy * A[1]); { const I = img || PA.fe, cx = nopost ? Math.round(I.naturalWidth * .158) : 0; dimg(I, cx, 0, I.naturalWidth - cx, I.naturalHeight, cx, 0, I.naturalWidth - cx, I.naturalHeight); } ctx.restore();   // nopost: без левого столба — секция упирается в угол здания
}
function penCorner(PA, Pl, Pv, Pr, img, K0) {   // картинка узла по трём точкам: левый конец, угол, правый конец (аффинно)
  img = img || PA.co; if (!img || !img.complete || !img.naturalWidth) return;
  const K = K0 || PA.cK, u = [K.R[0] - K.V[0], K.R[1] - K.V[1]], v = [K.L[0] - K.V[0], K.L[1] - K.V[1]], gu = [Pr.x - Pv.x, Pr.y - Pv.y], gv = [Pl.x - Pv.x, Pl.y - Pv.y];
  const det = u[0] * v[1] - u[1] * v[0], a = (gu[0] * v[1] - gv[0] * u[1]) / det, cc = (gv[0] * u[0] - gu[0] * v[0]) / det, b = (gu[1] * v[1] - gv[1] * u[1]) / det, d = (gv[1] * u[0] - gu[1] * v[0]) / det;
  ctx.save(); ctx.transform(a, b, cc, d, Pv.x - (a * K.V[0] + cc * K.V[1]), Pv.y - (b * K.V[0] + d * K.V[1])); dimg(img, 0, 0); ctx.restore();
}
// ясли и корыто с водой: ясли полные, когда коровы сегодня накормлены (#feed0/#feed1 — показать принудительно)
const fedOf = PR => PR === L.penRing['Загон свиней'] ? pigsFedToday() > 0 : PR === L.penRing['Загон овец'] ? true : cowsFedToday() > 0;   // у каждого загона своя кормушка; овцам сено не носят — оно всегда на месте
const feeders = (PR, x0, y0) => ['feed', 'water'].filter(k => PR[k] && (!PR[k].item || L.items.some(i => i.n === PR[k].item))).map(k => { const F = PR[k], B = F.item && L.items.find(i => i.n === F.item), b = B && R(B), A = PR.now?.[k] || F.at, X = b ? (b[0] + b[2] + F.size[0]) / 2 : x0 + A[0], Y = b ? (b[1] + b[3] + F.size[1]) / 2 : y0 + A[1];
  if (!F.el) F.el = F.imgs.map(u => { const im = new Image(); im.onload = () => { lastDraw = -1e9; drawSig = NaN; }; im.src = u; warmUp(im); return im; });
  return { z: X + Y, r: [X - F.size[0], Y - F.size[1], X, Y], f: () => { const h = location.hash.match(/feed([01])/), im = F.el[F.el.length > 1 ? (h ? +h[1] : fedOf(PR) ? 1 : 0) : 0]; if (!im.naturalWidth) return; const q = iso(X, Y), H = F.w * im.naturalHeight / im.naturalWidth; dimg(im, q.x - F.w * F.ax, q.y - H * F.ay, F.w, H); } }; });
// #cows — девять коров из игры в будущем размере, чтобы проверить, хватает ли места (статичные, для примерки)
const COWS = /cows/.test(location.hash) ? [[.16, .2], [.4, .14], [.13, .5], [.36, .42], [.58, .5], [.16, .8], [.4, .76], [.6, .82], [.9, .52]] : [], COWK = 1.9;
const cowSegs = (x0, y0, x1, y1) => COWS.map(([u, v], i) => { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * v; return { z: x + y + .4, r: [x - 1, y - 1, x + 1, y + 1], f: () => { const p = iso(x, y); ctx.save(); ctx.translate(p.x, p.y); ctx.scale(COWK, COWK); ctx.translate(-p.x, -p.y); drawCow({ x, y, flip: i % 2 === 1, moving: false, phase: 0, i, id: i }, 0); ctx.restore(); } }; });
// забор загона любого размера складывается из секций той же картинки (нарисовано 3 × 2 секции): столб с доской повторяется, полсекции — доски короче. w, h — секций по фасаду и вбок. Готовая склейка хранится, на размер — одна
// PR.post — кусок чистого столба [x, y, w, h, сдвиг до столба у калитки]: на повторе закрывает обрывок засова
// PR.P — края столбов в картинке: L — правый край левого угла, m — правый край среднего слева, p — левый край третьего по фасаду, c — левый край нижнего угла, q — левый край среднего справа, r — левый край правого угла, e — столб у стены справа [левый, правый]; для загона левее здания (ext): s — где кончаются доски первой секции (до столба с петлями), k — ребро углового столба, d — до какого места целы доски у стены справа
function ringCut(PR, k, w, h) {
  const ext = PR.now?.ext || 0, src = PR['_' + k], key = k + w + ',' + h; if (!src.naturalWidth || k === 'right' && PR.P.s && w > 3 && !(PR._front.naturalWidth && PR._left.naturalWidth)) return null; PR.cut ??= {}; if (PR.cut[key]) return PR.cut[key];
  const K = PR.K, P = PR.P, A = [(K.R[0] - K.V[0]) / 3, (K.R[1] - K.V[1]) / 3], B = [(K.L[0] - K.V[0]) / 2, (K.L[1] - K.V[1]) / 2], a = w - 3, b = h - 2, iw = src.naturalWidth, ih = src.naturalHeight, ox = Math.max(0, -Math.round(b * B[0]));
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.ceil(iw + Math.max(0, a * A[0]) + ox); c.height = Math.ceil(ih + Math.max(0, a * A[1] + b * B[1]));
  const split = (own, src = PR._left) => { const t = document.createElement('canvas'), q = t.getContext('2d'), at = (u, v) => [K.V[0] + u * A[0] + v * B[0], K.V[1] + u * A[1] + v * B[1]], m = .07; t.width = iw; t.height = ih; q.drawImage(src, 0, 0); q.globalCompositeOperation = own ? 'destination-in' : 'destination-out'; q.beginPath(); [[-9, -9], [3 - m, -9], [3 - m, 2 - m], [-9, 2 - m]].forEach((e, i) => q[i ? 'lineTo' : 'moveTo'](...at(...e))); q.fill(); return t; };   // в левом слое лежит и тень переднего забора: она растёт вместе с ним
  const put = (im, x0, x1, u, v) => { x0 = Math.max(0, x0); x1 = Math.min(iw, x1); if (x1 <= x0) return; const dx = Math.round(ox + A[0] * u + B[0] * v), dy = Math.round(A[1] * u + B[1] * v); g.drawImage(im, x0, 0, x1 - x0, ih, x0 + dx, dy, x1 - x0, ih); };   // u, v — сдвиг в секциях
  const lens = n => { const o = []; for (; n > .01; n -= 1) o.push(Math.min(1, n)); return o; };
  const front = im => { if (ext) { for (let i = 0; i < ext; i++) put(im, 0, P.s, i, b); put(im, 0, P.c, ext, b); } else put(im, 0, P.c, 0, b); for (let i = 1 + ext; i <= a; i++) { put(im, P.c - A[0], P.c, i, b); if (PR.post) { const [x, y, sw, sh, dx, dy] = PR.post; g.drawImage(im, x, y, sw, sh, x + dx + Math.round(ox + A[0] * i + B[0] * b), y + dy + Math.round(A[1] * i + B[1] * b), sw, sh); } }   // фасад слева направо; ext — столько же секций добавлено слева, калитка остаётся на своём месте
    put(im, P.r, iw, a, 0); let t = 0; for (const l of lens(h - 1)) { put(im, P.q, Math.ceil(P.q - B[0] * l), a, t + l - 1); if (l < 1 && t) put(im, P.q - 27, P.q, a, t - 1 + 1e-9); t += l; } put(im, P.c, P.q, a, b); };   // правая сторона: от дальнего угла к нам
  if (k === 'front') front(src);
  else if (k === 'left') { const own = split(true); put(own, P.m, iw, 0, 0); let t = 1; for (const l of lens(h - 1)) { if (P.s && t + l < h - .01) { put(own, P.m - 19, P.m + 48, 0, t); put(own, P.m + B[0] + 47, P.m, 0, t - 1); } else put(own, P.m + B[0] * l, P.m, 0, t - 1); t += l; } put(own, 0, P.L, 0, b); front(split(false)); }
  else { const [e0, e1] = P.e, sh = (P.r - e0) / A[0]; const whole = PR.P.s && w > 3 ? [split(false), PR._front] : [];   // задний забор длиннее, чем на картинке, — целыми секциями фасада (столб, доски приходят в него спереди) со своей тенью
    for (const im of whole) for (let i = 0; i <= ext && ext; i++) put(im, i ? 0 : P.k, i < ext ? P.s : P.k, i, -1.895);
    if (ext && whole.length) put(PR._front, Math.round(P.k + 3 * A[0] - 2 * B[0]), iw, ext - 3, .105);   // последний столб, у стены: правая грань — от правого углового, на ней нет досок
      // левее здания: угловой столб уже стоит в левом слое, рисуем только его правую грань с досками
    if (whole.length) { put(src, e0 - 60, P.d, ext, 0); for (const im of whole) { put(im, Math.floor(P.d - 2 * A[0] + 2 * B[0]) - 3, P.s, ext + 2, -2); for (let i = ext + 3; i < w; i++) put(im, 0, P.s, i, -2); } }   // правее здания
    else { put(src, e0 - 60, iw, ext, 0); for (let i = 1 + ext; i <= a; i++) { put(src, e0, PR.tight ? e1 + A[0] * (1 - sh) + 1 : iw, i - 1 + sh, 0); put(src, e1, iw, i, 0); } } }   // у стены: столб на своём месте, дальше — столб на стыке и доски до следующего (в картинке эта секция чуть короче, доски ложатся внахлёст; PR.tight — встык, чтобы тень не ложилась дважды)
  PR.cut[key] = Object.assign(c, { naturalWidth: c.width, naturalHeight: c.height, complete: true }); c.K = { V: [K.V[0] + ox, K.V[1]], R: [K.V[0] + ox + A[0] * w, K.V[1] + A[1] * w], L: [K.V[0] + ox + B[0] * h, K.V[1] + B[1] * h] }; return c;   // ведёт себя как картинка (dimg, mipOf)
}
function ringSegs(it) {   // забор цельной картинкой: левая сторона уходит ЗА угол здания, правый кусок упирается в его угол, передний слой — после животных
  const PR = L.penRing[it.n], [x0, y0, x1, y1] = R(it), b = L.items.find(i => i.g === it.g && i.t === 'b'), zb = b ? R(b)[2] + R(b)[3] : x0 + y0;
  for (const k of ['left', 'right', 'front', 'floor']) if (PR[k] && !PR['_' + k]) { const im = PR['_' + k] = new Image(); im.onload = () => { lastDraw = -1e9; drawSig = NaN; }; im.src = PR[k]; }
  const g = k => () => { const im = ringCut(PR, k, (x1 - x0) / 3, (y1 - y0) / 3); if (im) penCorner(PR, iso(x0, y1), iso(x0, y0), iso(x1, y0), im, im.K); };
  return [{ z: PR.near ? zb + .01 : zb - .02, r: [x0, y0, x0 + .3, y1], f: g('left') }, { z: zb + .01, r: [x0, y0, x1, y0 + .3], f: g('right') }, { z: x1 + y1 - .5, r: [x0, y1, x1, y1 + .3], bb: [x0, y0, x1, y1 + .3], f: g('front') }, ...feeders(PR, x0, y0), ...(it.g === 'cow' ? cowSegs(x0, y0, x1, y1) : [])];
}
// поля картинкой: земля грядки (сухая/политая) на каждую клетку карты, растения — отдельно, в общем порядке с постройками
const FIMG = {}, fimg = k => { if (!FIMG[k] && L.fields[k]) { const im = FIMG[k] = new Image(); im.onload = () => { lastDraw = -1e9; drawSig = NaN; }; im.src = L.fields[k]; warmUp(im); } return FIMG[k]; };
/*GAME2*/
// следы ярмарки: в обычные дни лежат на земле там, где в ярмарку стоят шатёр, колесо, сцена и палатки (палатки фермы — только купленные)
const TRS = L.traces && Object.entries(L.traces.at).map(([n, t]) => ({ n, ...t, ...L.traces.art[t.k] }));
function fairTraces() {
  if (!TRS || fairUp()) return; const ga = ctx.globalAlpha; if (season().id === 'winter') ctx.globalAlpha = ga * .45;   // зимой земля темнее — просвечивает сквозь след
  for (const t of TRS) { const k = +(t.n.match(/\d/) || [0])[0]; if (k && !fairTent(k)) continue; const a = L.traces.art[t.k]; if (!a.el) { a.el = new Image(); a.el.onload = () => { lastDraw = -1e9; drawSig = NaN; }; a.el.src = a.img; warmUp(a.el); }
    if (a.el.naturalWidth) { const q = iso(...t.p), s = a.s * t.z; dimg(a.el, q.x - a.a[0] * s, q.y - a.a[1] * s, a.el.naturalWidth * s, a.el.naturalHeight * s); } }
  ctx.globalAlpha = ga;
}
function drawFlat(it) {
  if (it.t === 'f' && !TOP && fimg('soil').naturalWidth) { drawSoil(it); return; }
  const [x0, y0, x1, y1] = R(it), c = [iso(x0, y0), iso(x1, y0), iso(x1, y1), iso(x0, y1)];
  if (it.t === 'f') { poly(c, it.c || '#8d6b4b', '#6b4e33'); const cs = it.cs || 1; ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 1.5;
    for (let x = x0; x <= x1; x += cs) { const a = iso(x, y0), b = iso(x, y1); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    for (let y = y0; y <= y1; y += cs) { const a = iso(x0, y), b = iso(x1, y); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    if (cs > 1) for (let y = y0; y < y1; y += cs) for (let x = x0; x < x1; x += cs) { const q = iso(x + cs / 2, y + cs / 2); ctx.beginPath(); ctx.ellipse(q.x, q.y + 2, 20, 9, 0, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill(); ctx.beginPath(); ctx.arc(q.x, q.y - 12, 17, 0, 7); ctx.fillStyle = '#3f9a3a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#1f5a22'; ctx.stroke(); ctx.beginPath(); ctx.arc(q.x - 5, q.y - 17, 6, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill(); } }
  else if (it.t === 'p' && !TOP && L.penArt && L.penArt[it.n]) {   // загон кур: картинка пола + секции забора по периметру
    const PA = L.penArt[it.n]; if (!PA.fe) { PA.fe = new Image(); PA.fe.src = PA.fence; if (PA.runA) { PA.ra = new Image(); PA.ra.src = PA.runA; PA.rb = new Image(); PA.rb.src = PA.runB; PA.ra.onload = PA.rb.onload = () => { lastDraw = -1e9; drawSig = NaN; }; } PA.co = new Image(); PA.co.src = PA.corner; PA.co.onload = () => { lastDraw = -1e9; drawSig = NaN; }; PA.go = new Image(); PA.go.src = PA.gate; PA.go.onload = () => { lastDraw = -1e9; drawSig = NaN; }; PA.po = new Image(); PA.po.src = PA.post; PA.po.onload = () => { lastDraw = -1e9; drawSig = NaN; }; PA.pe = new Image(); PA.pe.src = PA.floor; PA.fe.onload = PA.pe.onload = () => { lastDraw = -1e9; drawSig = NaN; }; }
    if (PA.pe.complete && PA.pe.naturalWidth && PA.fe.complete && PA.fe.naturalWidth) {
      const [T, Rr, Lf] = [PA.T, PA.R, PA.Lf], u = [Rr[0] - T[0], Rr[1] - T[1]], v = [Lf[0] - T[0], Lf[1] - T[1]], [, , fx, fy] = it.full || R(it), g0 = iso(x0, y0), gu = [iso(fx, y0).x - g0.x, iso(fx, y0).y - g0.y], gv = [iso(x0, fy).x - g0.x, iso(x0, fy).y - g0.y];   // маленький загон — тот же пол без растяжения, обрезан по краю
      const det = u[0] * v[1] - u[1] * v[0], a = (gu[0] * v[1] - gv[0] * u[1]) / det, cc = (gv[0] * u[0] - gu[0] * v[0]) / det, b = (gu[1] * v[1] - gv[1] * u[1]) / det, d = (gv[1] * u[0] - gu[1] * v[0]) / det;
      ctx.save(); if (fx > x1 || fy > y1) { ctx.beginPath(); c.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.clip(); } ctx.transform(a, b, cc, d, g0.x - (a * T[0] + cc * T[1]), g0.y - (b * T[0] + d * T[1])); dimg(PA.pe, 0, 0); ctx.restore(); if (location.hash.includes('dbg')) { ctx.save(); ctx.strokeStyle = 'blue'; ctx.lineWidth = 2; ctx.beginPath(); c.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.stroke(); ctx.restore(); }
    }
  }
  else if (it.t === 'p' && !TOP && L.penRing && L.penRing[it.n]) { ringSegs(it); const PR = L.penRing[it.n]; penCorner(PR, iso(x0, y1), c[0], iso(x1, y0), PR._floor, PR.FK); }   // луг пастбища
  else if (it.t === 'p') { poly(c, 'rgba(210,190,120,.35)'); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.setLineDash([]); ctx.beginPath(); c.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.stroke(); }
  else if (it.t === 's' && !TOP && L.padArt && L.padArt[it.n]) { const PA = L.padArt[it.n], s = PA.imgs[seasKey()] ? seasKey() : '', E = PA.el ??= {};
    if (!E[s]) { const im = E[s] = new Image(); im.onload = () => { lastDraw = -1e9; drawSig = NaN; }; im.src = PA.imgs[s]; warmUp(im); }
    penCorner(PA, c[3], c[0], c[1], E[s], PA.K); }
  else if (it.t === 's' && !TOP && L.railArt && it.n === L.railArt.n) { const A = L.railArt, [x0, y0, x1, y1] = R(it), W = y1 - y0, T = A.T * W;   // рельсы: один кусок повторяется, рисуем только то, что в кадре
    if (!A.el) { A.el = new Image(); A.el.onload = () => { lastDraw = -1e9; drawSig = NaN; }; A.el.src = A.img; warmUp(A.el); }
    const B = A.bridge, bim = i => { if (!B.el) B.el = B.imgs.map(u => { const im = new Image(); im.onload = () => { lastDraw = -1e9; drawSig = NaN; }; im.src = u; warmUp(im); return im; }); const im = B.el[i], q = iso(B.at * MS, (y0 + y1) / 2), s = W * 32 / B.cell; if (im.naturalWidth) dimg(im, q.x - B.c[0] * s, q.y - B.c[1] * s, im.naturalWidth * s, im.naturalHeight * s); };
    bim(0); if (!gSeas) bim(2);   // мост целиком, с берегами; русло у моста прямое (L.bend)
    const V = viewRect(200); for (let x = x0; x < x1; x += T) { const p = iso(x, y0), q = iso(x + T, y0); if (q.x < V.x0 || p.x > V.x1 || q.y < V.y0 || p.y > V.y1 || q.x < TUN + 20) continue; const cut = p.x < TUN + 150; if (cut) { const a = iso(TUN / 32 + (y0 + y1) / 2, y0 - 6), b = iso(TUN / 32 + (y0 + y1) / 2, y1 + 6); ctx.save(); ctx.beginPath(); ctx.moveTo(a.x, a.y - 60); ctx.lineTo(a.x + 900, a.y - 60); ctx.lineTo(a.x + 900, b.y + 900); ctx.lineTo(b.x, b.y + 900); ctx.lineTo(b.x, b.y); ctx.lineTo(a.x, a.y); ctx.closePath(); ctx.clip(); } penCorner(null, iso(x, y1), p, iso(x + W, y0), A.el, A.K); if (cut) ctx.restore(); }   // рельсы кончаются ровно на пороге тоннеля
    bim(1); }
  else if (it.t === 's') poly(c, '#c9bfae', '#a89d88');
  else if (it.t === 'm') { const A = L.flatArt && L.flatArt[it.n]; if (!A || TOP) poly(c, '#7b5a3c', null); else { if (!A.el) { A.el = new Image(); A.el.onload = () => { lastDraw = -1e9; drawSig = NaN; }; A.el.src = A.img; warmUp(A.el); } const im = A.el; if (im.naturalWidth) { const h = A.w * im.naturalHeight / im.naturalWidth; dimg(im, (c[0].x + c[2].x) / 2 - A.w / 2, (c[0].y + c[2].y) / 2 - h / 2, A.w, h); } } }
  else if (it.t === 'd') poly(c, 'rgba(232,200,152,.55)', 'rgba(90,70,48,.6)');
  else poly(c, 'rgba(120,120,120,.3)');
}
// посадки рядами (деревья, ульи): каждое дерево — своей картинкой и на своей глубине; L.treeArt[имя] — картинка на ряд (id, якорь у корней, ширина), тень отдельным слоем на земле
// деревья окружения поодиночке: L.wild — [вид, x, y], картинки L.wildArt
// сезон — текущий в игре или ссылкой #season1…4 (весна, лето, осень, зима); соседние клёны осенью разных расцветок
const wildOf = () => { if (!L.wild || TOP) return []; const s = ['p', '', 'a', 'w'][(hashN('season', 0) || ['spring', 'summer', 'autumn', 'winter'].indexOf(season().id) + 1) - 1] || ''; let m = 0;
  return WLIVE.flatMap(([k, mx, my]) => { const X = mx * MS, Y = my * MS, v = k === 'maple' && s === 'a' ? k + 'a' + ['', 2, 3, 1, 4][m++ % 5] : k + s, a = L.wildArt[v] || L.wildArt[k], box = [X - .5, Y - .5, X + .5, Y + .5, 1];
    return a === L.wildArt[k] ? treeAt(a, X, Y, box) : [...treeAt(L.wildArt[k], X, Y, box).slice(0, 1), ...treeAt(a, X, Y, box)]; }); };
// мосты дорожек и дороги: нулевой слой — на земле, первый (передние перила) — в общей очереди с людьми
const bridgeImg = (b, i) => { const A = L.bridgeArt[b[3] - b[1] > MS ? 1 : 0]; if (!A.el) A.el = A.imgs.map(u => { const im = new Image(); im.onload = () => { lastDraw = -1e9; drawSig = NaN; }; im.src = u; warmUp(im); return im; }); const im = A.el[i], my = (b[1] + b[3]) / 2, q = iso((riverC(my / MS)[0] + .03) * MS, my), s = MS * 32 / A.cell; if (im.naturalWidth) dimg(im, q.x - A.c[0] * s, q.y - A.c[1] * s, im.naturalWidth * s, im.naturalHeight * s); };
const railsOf = () => TOP ? [] : L.bridges.filter(bridgeOn).map(b => { const A = L.bridgeArt[b[3] - b[1] > MS ? 1 : 0], y = (b[1] + b[3]) / 2 + A.w * MS; return { z: b[0] + b[2] + y, r: [b[0], y - .1, b[2], y], f: () => bridgeImg(b, 1) }; });
const treeAt = (a, X, Y, box) => [['sh', -1e6], ['img', X + Y]].filter(([k]) => a[k]).map(([k, z]) => { const e = a['_' + k] ||= Object.assign(new Image(), { onload: () => { lastDraw = -1e9; drawSig = NaN; }, src: a[k] }); if (!e.warm) { e.warm = 1; warmUp(e); }
  return { z, r: box, f: () => { if (!e.naturalWidth || k === 'img' && !a.hive && SWAY.tree(e, a, X, Y)) return; const p = iso(X, Y); dimg(e, p.x - a.w * a.ax, p.y - a.w * a.ay, a.w, a.w * e.naturalHeight / e.naturalWidth); } }; });
function gridOf(it) {
  const [x0, y0, x1, y1] = R(it), st = it.step || 2, out = [], A = L.treeArt && L.treeArt[it.n]; let r = 0;
  const HV = it.n[0] === 'У', nc = MAXV ? 5 : hivesN() / 2; if (A && A[0].sh && nc) out.push(...treeAt(A[0].sh[nc > 3 ? 3 : nc - 1], x0 + st / 2, y0 + st / 2, [x0, y0, x1, y1]));   // ульи: растут столбцами по два; тень на всю пасеку общая, своя на каждой ступени, якорь — первое место
  for (let y = y0; y + st <= y1 + .01; y += st, r++) for (let x = x0, cc = 0; x + st <= x1 + .01; x += st, cc++) {
    const X = x + st / 2, Y = y + st / 2, box = [x, y, x + st, y + st], AA = A && A[r % A.length], a = AA && (AA.mix ? AA.mix[cc % AA.mix.length] : AA[(location.hash.match(/tree(\d)/) || [])[1]] || AA[4]), col = (cc === 0 && it.col0) || (it.rows || ['#4a9a3a'])[r % (it.rows || [0]).length];
    if (HV) { if (cc >= nc) continue; }
    else if (!MAXV) { const n = treeNo(r, cc), v = S.trees[n]; if (!treeOpen(n) || !v?.kind) continue; const g = +((location.hash.match(/tree(\d)/) || [])[1] ?? treeStage(v)); const T0 = treeAt(AA[g] || AA[4], X, Y, box); T0.forEach(e => e.tap = ['tree', n]); out.push(...T0); continue; }
    if (!a) { out.push({ z: X + Y, r: box, f: () => { const p = iso(X, Y); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(p.x - 3, p.y - 20, 6, 20); ctx.beginPath(); ctx.arc(p.x, p.y - 30, 15, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.stroke(); } }); continue; }
    out.push(...treeAt(a, X, Y, box));
  }
  return out;
}
function drawSmall(it) {
  const [x0, y0, x1, y1] = R(it);
  if (TOP) { const sq = (a, b, c, d, f) => poly([iso(a, b), iso(c, b), iso(c, d), iso(a, d)], f, 'rgba(0,0,0,.4)'); if (it.t === 'a') { const st = it.step || 2, rows = it.rows || ['#4a9a3a']; for (let y = y0, r = 0; y < y1; y += st, r++) for (let x = x0, cc = 0; x < x1; x += st, cc++) sq(x + st / 2 - .4, y + st / 2 - .4, x + st / 2 + .4, y + st / 2 + .4, (cc === 0 && it.col0) ? it.col0 : rows[r % rows.length]); } else sq(x0, y0, x1, y1, '#e8c898'); return; }
  if (L.penRing && Object.values(L.penRing).some(p => p.water && p.water.item === it.n)) return;   // корыто рисуется вместе с загоном
  const PR = L.props && L.props[it.n], pr = PR && (PR.stages ? PR.stages[stgN(PR.key, PR.stages.length) - 1] : PR.win && seasKey() === 'w' ? PR.win : PR);   // предмет картинкой: ромб клетки 500×250 в картинке 682, нижний угол (341, 625); уровень — из ссылки (#fert1…5), по умолчанию последний; флажок ящика поднят, когда есть заказ
  if (pr) { if (!pr.el) { pr.el = new Image(); pr.el.onload = () => { lastDraw = -1e9; drawSig = NaN; }; pr.el.src = pr.img; warmUp(pr.el); }
    if (pr.el.naturalWidth) { const w = (x1 - x0) * 64 * 682 / 500, q = iso(x1 + (PR.off || [0, 0])[0], y1 + (PR.off || [0, 0])[1]); dimg(pr.el, q.x - w * .5, q.y - w * 625 / 682, w, w); } return; }
  const [a, b, c2, d] = [iso(x0, y1), iso(x1, y1), iso(x1, y0), iso(x0, y0)], h = 16;
  const up = (p) => ({ x: p.x, y: p.y - h });
  poly([a, b, up(b), up(a)], '#d8b080', '#5a4630'); poly([b, c2, up(c2), up(b)], '#b8906a', '#5a4630'); poly([up(a), up(b), up(c2), up(d)], '#e8c898', '#5a4630');
}
// ворота фермы, арка ярмарки, флажки: картинка по середине между столбами, надпись на доске ставим сами
// колесо обозрения: крутится, пока идёт ярмарка (оборот — WH_T с). Дальний обод → ось → кабинки на перекладинах → ближний обод → ступица → передние опоры; обод — плоский круг, повёрнутый и положенный в плоскость фасада, толщина — тёмные копии вглубь
const WH_T = 48, WH = { a: .24, t: 0 }, wheelOn = () => fairOn() && !S.night, wheelTh = () => { const n = performance.now(); if (wheelOn() && WH.t) WH.a += Math.min(200, n - WH.t) / 1000 / WH_T * Math.PI * 2; WH.t = n; return WH.a; };
const wheelDraw = (w, X, Y, s) => { w.el ||= Object.fromEntries(Object.entries(w.art).map(([k, u]) => { const i = new Image(); i.onload = () => { lastDraw = -1e9; drawSig = NaN; }; i.src = u; warmUp(i); return [k, i]; })); const E = w.el; if (Object.values(E).some(i => !i.naturalWidth)) return;
  const th = wheelTh(), c = Math.cos(th), q = Math.sin(th), K = w.kw * s, k = K / w.R, tx = w.D[0] * K, ty = w.D[1] * K, dx = tx * w.wide, dy = ty * w.wide, ax = X(w.axle[0]), ay = Y(w.axle[1]), mx = ax + w.gap[0] * s / 2, my = ay + w.gap[1] * s / 2, fx = mx - dx / 2, fy = my - dy / 2;
  const disc = (im, x, y) => { ctx.save(); ctx.transform(w.U[0] * c * k, (w.U[1] * c + w.Z * q) * k, -w.U[0] * q * k, (w.Z * c - w.U[1] * q) * k, x, y); dimg(im, -w.h, -w.h, w.h * 2, w.h * 2); ctx.restore(); }, ring = (x, y) => { for (const t of [.15, .1, .05]) disc(E.back, x + tx * t, y + ty * t); disc(E.face, x, y); };
  const rod = (x, y, l, r, a = 0, b = 1) => { ctx.lineCap = b - a < 1 ? 'butt' : 'round'; for (const [v, col] of [[l, r[0]], [l * .66, r[1]]]) { ctx.lineWidth = v * s; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(x + dx * a, y + dy * a); ctx.lineTo(x + dx * b, y + dy * b); ctx.stroke(); } };
  const hub = (x, y) => dimg(E.hub, x - w.hub[0] * K, y - w.hub[1] * K, E.hub.naturalWidth * K, E.hub.naturalHeight * K);
  ring(fx + dx, fy + dy); hub(fx + dx, fy + dy); rod(fx, fy, 27, ['#3b2413', '#a8762b']); const cs = s * w.kc, cw = E.cab.naturalWidth * cs, ch = E.cab.naturalHeight * cs, hang = ch - w.cab[1] * cs, STEEL = ['#3a4254', '#d3d8df'];
  // кабинка продета на перекладину: дальняя половина — кабинка — ближняя половина. Чужая перекладина: выше подвеса — перед кабинкой, ниже дна — за ней, сбоку — кто правее, тот ближе
  const P = Array.from({ length: 8 }, (_, i) => { const t = th + i * Math.PI / 4, u = Math.cos(t), z = -w.Z * K * Math.sin(t), x = w.U[0] * K * u, y = w.U[1] * K * u - z; return { u, z, x, y, l: mx + x - w.cab[0] * cs, t: my + y - w.cab[1] * cs }; });
  const near = (o, c) => o.z > c.z ? o.z - (o.hang || 0) > c.z || o.u > c.u : c.z - hang < o.z && o.u > c.u, T = P.flatMap((p, i) => [{ i, k: 0, p }, { i, k: 1, p }, { i, k: 2, p }]);
  const before = (a, b) => { if (a.i === b.i) return a.k < b.k; const p = a.p, q = b.p; if (a.k !== 1 && b.k !== 1) return false; if (a.k === 1 && b.k === 1) return Math.abs(p.l - q.l) < cw && Math.abs(p.t - q.t) < ch && !near({ z: p.z, u: p.u, hang }, q);
    const c = a.k === 1 ? p : q, r = a.k === 1 ? q : p, x0 = fx + r.x, y0 = fy + r.y; if (x0 > c.l + cw || x0 + dx < c.l || y0 + dy > c.t + ch || y0 < c.t) return false; return near(r, c) === (a.k === 1); };
  while (T.length) { let n = T.findIndex(b => !T.some(a => a !== b && before(a, b))); if (n < 0) n = 0; const { k, p } = T.splice(n, 1)[0]; if (k === 1) dimg(E.cab, p.l, p.t, cw, ch); else rod(fx + p.x, fy + p.y, 11, STEEL, k ? 0 : .5, k ? .5 : 1); }
  ring(fx, fy); hub(fx, fy); dimg(E.legs, ax + (w.gap[0] - w.legs[0]) * s, ay + (w.gap[1] - w.legs[1]) * s, E.legs.naturalWidth * s, E.legs.naturalHeight * s); };
const gateOf = it => { const A = L.gateArt[it.n], g = gStage(A), [x, y] = g.at || A.at, hx = g.half * 2, B = g.box; return { z: A.z ?? (B ? (B[0] + B[1] + B[2] + B[3]) / 2 : x + y + 1), r: B || (g.turn ? [x - .25, y - hx - .45, x + .25, y + hx + .45] : [x - hx - .45, y - .25, x + hx + .45, y + .25]), f: g.film ? BOAT.still : () => {
  if (!g.el) { g.el = new Image(); g.el.onload = () => { lastDraw = -1e9; drawSig = NaN; }; g.el.src = g.img; warmUp(g.el); } if (!g.el.naturalWidth) return;
  const e = A.e ?? .45, q = iso(x + e, y + e), X = v => q.x + (v - g.a[0]) * g.s, Y = v => q.y + (v - g.a[1]) * g.s; dimg(g.el, X(0), Y(0), g.el.naturalWidth * g.s, g.el.naturalHeight * g.s);
  if (g.sign && A.text) { const h = g.sign[2] * g.s; ctx.save(); ctx.transform(1, g.turn ? -.47 : .47, 0, 1, X(g.sign[0]), Y(g.sign[1])); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = A.ink; for (const [t, k, dy] of A.text) { ctx.font = `900 ${h * k}px Nunito, sans-serif`; ctx.fillText(t, 0, dy * h); } ctx.restore(); }
  if (g.arc) { ctx.fillStyle = A.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = `900 ${g.h}px Nunito, sans-serif`; for (const [t, a, b, c, d, x, y] of g.arc) { ctx.save(); ctx.translate(X(x), Y(y)); ctx.scale(g.s, g.s); ctx.transform(a, b, c, d, 0, 0); ctx.fillText(t, 0, 0); ctx.restore(); } }   // слово по дуге
  const bd = g.board && fairBoard(it.n); if (bd != null && bd !== false) { const b = g.board; if (!b.el) { b.el = new Image(); b.el.onload = () => { lastDraw = -1e9; drawSig = NaN; }; b.el.src = b.img; warmUp(b.el); }   // вывеска длинного прилавка — одна, на коньке по центру крыши: bd — сдвиг в палатках
    if (b.el.naturalWidth) { const z = g.s, u = X(g.mid[0]) - bd * 128 * g.k, v = Y(g.mid[1]) - bd * 64 * g.k; dimg(b.el, u - b.el.naturalWidth / 2 * z, v - b.el.naturalHeight / 2 * z, b.el.naturalWidth * z, b.el.naturalHeight * z); ctx.save(); ctx.transform(1, .47, 0, 1, u + b.t[0] * z, v + b.t[1] * z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = A.ink; ctx.font = `900 ${b.h * z}px Nunito, sans-serif`; ctx.fillText('ФЕРМА', 0, 0); ctx.restore(); } }
  if (g.trays) fairGoods(it.n).forEach((id, i) => { const t = g.trays[i], im = GSI[id], v = 44 * g.k; if (!t || !id) return; if (im && im.naturalWidth) dimg(im, X(t[0]) - v / 2, Y(t[1]) - v * .72, v, v); else emoji(GOODS[id].e, X(t[0]), Y(t[1]) - 6, 34 * g.k); });
  if (g.wheel) wheelDraw(g.wheel, X, Y, g.s);
  if (g.top) { const t = g.top; if (!t.el) { t.el = new Image(); t.el.onload = () => { lastDraw = -1e9; drawSig = NaN; }; t.el.src = t.img; warmUp(t.el); } if (t.el.naturalWidth) for (const [a, b] of g.over) dimg(t.el, X(a), Y(b), t.el.naturalWidth * g.s, t.el.naturalHeight * g.s); } } }; };   // товар в ящиках палаток ярмарки
// лодка качается: свой маленький холст поверх карты, двигается вместе с водой (15 раз в секунду) — карту ради неё не перерисовываем. Без живой воды стоит на карте как все
const BOAT = !TOP && L.gateArt && L.gateArt['Лодка'] && (() => {
  const A = L.gateArt['Лодка'], g = A.stages[0], M = 10, c = document.createElement('canvas'), x = c.getContext('2d'), [im, fi] = [g.img, g.film].map(u => { const i = new Image(); i.onload = () => { lastDraw = -1e9; drawSig = NaN; }; i.src = u; return i; }), q = iso(...A.at || g.at), u0 = q.x - (g.a[0] + M) * g.s, v0 = q.y - (g.a[1] + M) * g.s;
  let shown = false, pos = ''; const show = v => { if (v !== shown) { shown = v; c.style.display = v ? '' : 'none'; } };
  c.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;display:none'; cv.after(c);
  const paint = t => { if (!im.naturalWidth || !fi.naturalWidth) return false; const w = im.naturalWidth, h = im.naturalHeight; if (c.width !== w + M * 2) { c.width = w + M * 2; c.height = h + M * 2; }
    const cx = M + w * .46, cy = M + h * .62, s = Math.sin; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    x.translate(cx + 1.6 * s(t * .62), cy + 2.4 * s(t * 1.33) + .9 * s(t * .81 + 1)); x.rotate((1.05 * s(t * 1.02 + .8) + .4 * s(t * 1.71)) * Math.PI / 180); x.drawImage(im, M - cx, M - cy); x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = .6; x.globalCompositeOperation = 'source-atop'; x.drawImage(fi, M, M); x.globalAlpha = .85; x.globalCompositeOperation = 'destination-out'; x.drawImage(fi, M, M); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (LIVE.on()) LITE.tint(x, c.width, c.height); return true; };
  LIVE.over = (x0, y0, dx, dy, t) => { const W = (im.naturalWidth + M * 2) * g.s, H = (im.naturalHeight + M * 2) * g.s; if (dx === undefined || u0 > x0 + dx || v0 > y0 + dy || u0 + W < x0 || v0 + H < y0 || !paint(t)) { show(false); return; }
    const k = cw / dx, p = `translate(${((u0 - x0) * k).toFixed(2)}px,${((v0 - y0) * k).toFixed(2)}px) scale(${(g.s * k).toFixed(5)})`; if (p !== pos) c.style.transform = pos = p; show(true); };
  return { still: () => { if (!LIVE.on() && paint(0)) ctx.drawImage(c, u0, v0, c.width * g.s, c.height * g.s); } };
})();
// дым из труб, пока цех работает: у каждой трубы свой маленький холст поверх карты (как у лодки), карту ради него не перерисовываем; 12 раз в секунду, только на экране
const SMOKE = !TOP && L.smoke && (() => {
  const W = 120, H = 170, Q = 1.5, N = 5, on = { 'Кухня': () => kitBusy(), 'Ткацкая': () => weaveBusy(), 'Пресс (соки)': () => pressBusy(), 'Молочный дом': () => S.up.dairy > 0 && prodQ('dairy') > 0, 'Пекарня': () => S.up.bakery > 0 && bakeBusy() };
  const puff = document.createElement('canvas'); puff.width = puff.height = 96; { const g = puff.getContext('2d'), b = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, S3 = [[36, 54, 22], [58, 58, 20], [50, 36, 22], [66, 42, 15]];   // клуб: холодная тень снизу справа, светлый верх
    for (const [x, y, r] of S3) b(x + 3, y + 4, r, '#b9c3cc'); for (const [x, y, r] of S3) b(x, y, r, '#e9eef1'); for (const [x, y, r] of S3) b(x - 4, y - 5, r * .62, '#fbfdfd'); }
  const T = Object.keys(L.smoke).map(n => ({ n, it: L.items.find(i => i.n === n), k: 0 })).filter(o => o.it), still = /still/.test(location.hash); let last = 0;
  const hole = o => { const A = L.sprites[o.n], st = A.stages ? stgN(A.key || 'house', A.stages.length, 0) : 0, G = A.stages ? A.stages[st] : A, p = Array.isArray(L.smoke[o.n][0]) || L.smoke[o.n][0] === null ? L.smoke[o.n][st] : L.smoke[o.n]; if (!p) return null; const [x0, , x1, y1] = R(o.it), dw = (x1 - x0) * 32 / (G.span || A.span), dh = dw * (G.ratio || A.ratio), q = iso(x1, y1); return { x: q.x + (p[0] - G.ax) * dw, y: q.y + (p[1] - G.ay) * dh }; };
  const hide = o => { if (o.shown) { o.shown = false; o.c.style.display = 'none'; } };
  return { hole: n => hole(T.find(o => o.n === n)), draw: () => {
    const now = performance.now(), paint = now - last > 80, V = viewRect(0); if (paint) last = now;
    for (const o of T) { const go = !S.night && !START.boot && boxes.includes(o.it) && (/smoke/.test(location.hash) || on[o.n]()), p = go && hole(o); if (!p || p.x + W / 2 < V.x0 || p.x - W / 2 > V.x1 || p.y + 10 < V.y0 || p.y - H > V.y1) { hide(o); continue; }
      if (!o.c) { o.c = document.createElement('canvas'); o.c.width = W * Q; o.c.height = H * Q; o.c.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;display:none'; cv.after(o.c); o.g = o.c.getContext('2d'); }
      if (paint || !o.shown) { const g = o.g, t = still ? 3 : now / 1000; g.setTransform(Q, 0, 0, Q, 0, 0); g.clearRect(0, 0, W, H);
        for (let i = 0; i < N; i++) { const f = (t / 4.6 + i / N) % 1, r = 9 + 25 * Math.sqrt(f), x = W * .4 + 34 * f * f + Math.sin(f * 7 + i * 2.1) * 4 * f, y = H - 10 - (H - 50) * f; g.globalAlpha = Math.min(1, f * 7) * Math.pow(1 - f, .9) * .85; g.save(); g.translate(x, y); g.rotate(i * 1.3 + f * .5); g.drawImage(puff, -r, -r, r * 2, r * 2); g.restore(); } g.globalAlpha = 1; LITE.tint(g, o.c.width, o.c.height); }
      const s = `translate(${((p.x - W * .4 - cam.x) * zoom + cw / 2).toFixed(2)}px,${((p.y - H + 10 - cam.y) * zoom + ch / 2).toFixed(2)}px) scale(${(zoom / Q).toFixed(5)})`; if (s !== o.s) o.c.style.transform = o.s = s; if (!o.shown) { o.shown = true; o.c.style.display = ''; } } } };
})();
// крылья мельницы: пока мелет — крутятся своим холстом поверх карты; поворачивает его сам браузер (animate), игра в это время дремлет — телефон не греется, стоит или ночь — нарисованы на карте вместе с башней
const SAILS = !TOP && L.mill && (() => {
  const A = L.mill, it = L.items.find(i => i.n === A.n), SP = L.sprites[A.n], el = {}; for (const k in A.art) { el[k] = new Image(); el[k].onload = () => { lastDraw = -1e9; drawSig = NaN; }; el[k].src = A.art[k]; warmUp(el[k]); }
  let th = 0, v = 0, t0 = 0, live = false; const c = {}, still = /still/.test(location.hash), ready = () => el.sails.naturalWidth && el.back.naturalWidth && el.front.naturalWidth, HB = A.hub, cell = () => { const i = Math.round(-th / (Math.PI * 2) * HB.n) % HB.n, j = i < 0 ? i + HB.n : i; return [j % HB.col * HB.w, (j / HB.col | 0) * HB.h, HB.w, HB.h]; };   // ступица крутится вместе с крыльями, вал стоит: ближайшее из готовых положений
  const turning = () => !S.night && !START.boot && !still && boxes.includes(it) && prodQ('mill') > 0;
  const mat = () => { const C = Math.cos(th), D = Math.sin(th), f = (x, y) => { const X = x / A.a, Y = y - A.s * x, U = C * X - D * Y, W = D * X + C * Y; return [U * A.a, W + A.s * U * A.a]; }; return [...f(1, 0), ...f(0, 1)]; };   // поворот в плоскости фронтона
  const axis = () => { const [x0, , x1, y1] = R(it), dw = (x1 - x0) * 32 / SP.span, k = dw / 900, q = iso(x1, y1); return { x: q.x - SP.ax * dw + A.at[0] * k, y: q.y - SP.ay * dw * SP.ratio + A.at[1] * k, k }; };
  const show = on => { if (on === live) return; read(); if (an) { if (on) { an.currentTime = ((-th / (Math.PI * 2)) % 1 + 1) % 1 * TURN; an.play(); } else an.pause(); } live = on; for (const k in c) c[k].style.display = on ? '' : 'none'; lastDraw = -1e9; drawSig = NaN; };
  const put0 = k => { const e = c[k] ||= document.createElement('canvas'); if (!e.parentNode) { e.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;display:none'; cv.after(e); } return e; };
  const disc = (k, n) => { const e = put0(k), q = cell(), s = `${q}|${n}|${LITE.css()}`; if (e.src !== s) { e.src = s; e.r = Math.pow(2, -n / 2); const w = Math.ceil(HB.w * e.r), h = Math.ceil(HB.h * e.r), g = e.getContext('2d'); if (e.width !== w || e.height !== h) { e.width = w; e.height = h; } else g.clearRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(el[k], ...q, 0, 0, HB.w * e.r, HB.h * e.r); LITE.tint(g, e.width, e.height); } return e; };
  const paint = (k, n) => { const e = wrap ? wrap.cv : put0(k), im = mipOf(el[k], n), l = LITE.css(); if (e.src !== im || e.lit !== l) { e.src = im; e.lit = l; e.width = im.naturalWidth || im.width; e.height = im.naturalHeight || im.height; const g = e.getContext('2d'); g.drawImage(im, 0, 0); LITE.tint(g, e.width, e.height); } e.r = e.width / el[k].naturalWidth; return e; };
  // обёртка — место, размер и плоскость фронтона; внутри холст крыльев равномерно вращается. Угол игра читает у анимации, скорость — playbackRate
  const TURN = 20000; let wrap = null, an = null; const spin = e => { if (wrap) return; wrap = document.createElement('div'); wrap.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;transform-origin:0 0;display:none'; e.replaceWith(wrap); wrap.append(e); c.sails = wrap; wrap.cv = e;
      e.style.display = ''; e.style.width = el.sails.naturalWidth + 'px'; e.style.height = el.sails.naturalHeight + 'px'; const k = r => `rotate(${r}deg) matrix(${1 / A.a},${-A.s},0,1,0,0) translate(${-A.sails[0]}px,${-A.sails[1]}px)`; an = e.animate([{ transform: k(0) }, { transform: k(-360) }], { duration: TURN, iterations: Infinity }); an.pause(); };
  const read = () => { if (live && an) th = -((an.currentTime || 0) / TURN % 1) * Math.PI * 2; }, rate = () => { const r = Math.round(v * TURN / 2000 / Math.PI * 50) / 50; if (an.rt !== r) an.playbackRate = an.rt = r; };
  // мука из жёлоба: пока мелет — катится по жёлобу и сыплется в мешок, над мешком лёгкая пыль. Точки — на картинке башни; свой маленький холст поверх карты
  const fl = { x: 540, y: 630, w: 110, h: 135, q: 2, k: 0, t: 0 }, TROUGH = [[551, 646], [566, 643], [612, 692], [612, 707], [595, 708], [592, 698]];
  const flour = (p, now, go) => { const X0 = p.x + (fl.x - A.at[0]) * p.k, Y0 = p.y + (fl.y - A.at[1]) * p.k, V = viewRect(0), W = fl.w * p.k, H = fl.h * p.k;
    const inFront = o => { const q = iso(o.x, o.y); return q.y > Y0 + H * .8 && q.y - 130 < Y0 + H && Math.abs(q.x - X0 - W / 2) < W / 2 + 32; };   // кто-то стоит перед мешками — холст его бы закрыл
    const see = X0 + W > V.x0 && X0 < V.x1 && Y0 + H > V.y0 && Y0 < V.y1 && !inFront(P) && !helpers.some(inFront); fl.k = see ? Math.max(0, Math.min(1, fl.k + (go ? .05 : -.05))) : 0;
    if (!fl.k) { if (fl.on) { fl.on = false; fl.c.style.display = 'none'; } return; }
    if (!fl.c) { const e = fl.c = document.createElement('canvas'); e.width = fl.w * fl.q; e.height = fl.h * fl.q; e.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;display:none'; cv.after(e); fl.g = e.getContext('2d'); }
    if (now - fl.t > 62 || !fl.on) { fl.t = now; const g = fl.g, t = now / 1000, rnd = i => { const r = Math.sin(i * 127.1) * 43758.5; return r - Math.floor(r); }, dot = (x, y, r, c, a) => { g.globalAlpha = a * fl.k; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
      g.setTransform(fl.q, 0, 0, fl.q, -fl.x * fl.q, -fl.y * fl.q); g.clearRect(fl.x, fl.y, fl.w, fl.h);
      g.save(); g.beginPath(); TROUGH.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.clip();   // комочки катятся по жёлобу
      for (let i = 0; i < 22; i++) { const u = (t * .5 + rnd(i)) % 1, o = (rnd(i + 40) - .5) * 13, x = 558 + 45 * u + o * .75, y = 645 + 60 * u - o * .6; dot(x + 1, y + 1.2, 2.6, '#cbbb98', .75); dot(x, y, 2.3, '#fffdf3', .95); } g.restore();
      for (let i = 0; i < 26; i++) { const u = (t * 1.3 + rnd(i + 80)) % 1, o = (rnd(i + 120) - .5), x = 602 + 5 * u + o * (13 - 5 * u), y = 703 + 40 * u * (.55 + .45 * u); g.globalAlpha = .95 * fl.k; g.strokeStyle = i % 3 ? '#fffef8' : '#dccfb0'; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + .5, y + 4 + 3 * u); g.stroke(); }
      for (let i = 0; i < 5; i++) { const u = (t * .38 + i / 5) % 1, d = i % 2 ? 1 : -1; dot(605 + d * 15 * u, 744 - 11 * u, 3 + 6 * u, '#fffaf0', .5 * (1 - u) * Math.min(1, u * 6)); } LITE.tint(g, fl.c.width, fl.c.height); }   // пыль над мешком
    const e = `translate(${((X0 - cam.x) * zoom + cw / 2).toFixed(2)}px,${((Y0 - cam.y) * zoom + ch / 2).toFixed(2)}px) scale(${(p.k * zoom / fl.q).toFixed(5)})`; if (e !== fl.s) fl.c.style.transform = fl.s = e; if (!fl.on) { fl.on = true; fl.c.style.display = ''; } };
  return { on: () => live, state: () => ({ th, v, live, flour: !!fl.on }), axis, still: () => { if (live || !ready()) return; const p = axis(), m = mat();   // на карте, вместе с башней
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.k, p.k); const hub = k => ctx.drawImage(el[k], ...cell(), -HB.at[0], -HB.at[1], HB.w, HB.h); hub('back'); ctx.save(); ctx.transform(...m, 0, 0); dimg(el.sails, -A.sails[0], -A.sails[1]); ctx.restore(); hub('front'); ctx.restore(); },
    draw: () => { const now = performance.now(), dt = Math.min(.1, (now - t0) / 1000); t0 = now; read(); const go = turning(); if (go || fl.on) flour(axis(), now, go); if (!go && !v) { show(false); return; }
      v = S.night || !boxes.includes(it) ? 0 : (m => v < m ? Math.min(m, v + dt * m * .6) : Math.max(m, v - dt * .2))(go ? .28 * (1 + .2 * (prodSpeed('mill') - 1)) * wxMill() : 0);   // спокойно: оборот ≈ 22 с, в ветер ×1,5, каждый уровень мельницы — ещё +20% (пользователь просил не мельтешить)
      if (!v || !ready()) { show(false); return; }
      const p = axis(), V = viewRect(0), r = 720 * .475 * p.k; if (p.x + r < V.x0 || p.x - r > V.x1 || p.y + r < V.y0 || p.y - r > V.y1) { show(false); return; }
      const z = p.k * zoom, n = Math.min(6, Math.max(0, Math.floor(-2 * Math.log2(z * dpr) + .05))), X = (p.x - cam.x) * zoom + cw / 2, Y = (p.y - cam.y) * zoom + ch / 2, bk = disc('back', n), hc = paint('sails', n), sl = (spin(hc), wrap), hb = disc('front', n); if (sl.previousSibling !== bk) bk.after(sl); if (hb.previousSibling !== sl) sl.after(hb);
      const put = (e, [a, b, c2, d], [ox, oy]) => { const s = z / e.r; const p = `matrix(${[a * s, b * s, c2 * s, d * s, X - (a * ox + c2 * oy) * z, Y - (b * ox + d * oy) * z].map(q => q.toFixed(4))})`; if (p !== e.pos) e.style.transform = e.pos = p; }; rate(); { const p = `matrix(${[A.a * z, A.s * A.a * z, 0, z, X, Y].map(q => q.toFixed(4))})`; if (p !== wrap.pos) wrap.style.transform = wrap.pos = p; } put(bk, [1, 0, 0, 1], HB.at); put(hb, [1, 0, 0, 1], HB.at); show(true); } };
})();
// пчёлы у ульев: день, сухо, не зима. Один холст поверх пасеки, как у дыма: по две на улей — одна кружит у летка, другая улетает к цветам и возвращается; 16 раз в секунду, только на экране
const BEES = !TOP && (() => {
  const it = L.items.find(i => i.n.startsWith('Ульи')); if (!it) return { draw() {} };
  const [x0, y0, x1, y1] = R(it), st = it.step, Q = 1.5, U = (x0 - y1) * 32 - 70, V0 = (x0 + y0) * 16 - 230, W = (x1 - x0 + y1 - y0) * 32 + 140, H = (x1 - x0 + y1 - y0) * 16 + 250, still = /still/.test(location.hash), HZ = L.treeArt[it.n][0].mix[0].w / 190;   // HZ — размер улья: пути пчёл привязаны к нему
  const bee = [0, 1].map(k => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 48; g.scale(2, 2); g.lineWidth = 1.2; g.strokeStyle = '#34180E';   // пчела летит вправо, 24×24; два кадра — крылья вверх и вниз
    const el = (x, y, a, b, r, f, o) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fillStyle = f; g.fill(); if (o) g.stroke(); };
    el(12, 13.5, 6, 4.4, 0, '#f6bf2c', 1); g.save(); g.beginPath(); g.ellipse(12, 13.5, 5.4, 3.8, 0, 0, 7); g.clip(); el(12, 11.4, 5, 1.6, 0, '#ffe07a'); g.fillStyle = '#4a2a14'; g.fillRect(8, 8, 1.9, 12); g.fillRect(11.4, 8, 1.9, 12); g.restore(); el(16.4, 12.8, .8, .9, 0, '#34180E');
    g.globalAlpha = .9; g.lineWidth = .8; el(10, k ? 9.6 : 7.4, 2.3, k ? 2.2 : 3.8, -.45, '#f2f8fb', 1); el(13.2, k ? 9.6 : 7.4, 2.3, k ? 2.2 : 3.8, .25, '#ffffff', 1); return c; });
  let c = null, g, last = 0, shown = false, pos = '', D = []; const hide = () => { if (shown) { shown = false; c.style.display = 'none'; } };
  const at = (i, k, t) => { const n = i % 5, r = i / 5 | 0, h = iso(x0 + (n + .5) * st, y0 + (r + .5) * st), s = Math.sin, p = i * 1.7;   // точка у летка (левый бок внизу), дальше — путь
    if (!k) { const a = t * (1.5 + i % 3 * .3) + p; return [h.x - 24 * HZ + Math.cos(a) * 42 * HZ, h.y - (74 - s(a) * 17 - s(a * 2.7) * 9) * HZ, -s(a)]; }
    const T = 9 + i % 4, f = (t / T + i * .37) % 1, d = f * Math.PI * 2, b = (1 - Math.cos(d)) / 2; return [h.x - 38 * HZ - b * (70 + i % 3 * 26) + s(d) * 34, h.y - 34 * HZ - b * 66 + s(t * 2.4 + p) * 7 * b, -s(d) * 2 + Math.cos(d) * .8, Math.min(1, b * 14)]; };   // вылетает из летка и туда же прячется
  return { at, n: () => D.length, draw: () => {
    const cols = MAXV ? 5 : hivesN() / 2, V = viewRect(0); if (!cols || zoom < .34 || START.boot || hiveAsleep() || U > V.x1 || U + W < V.x0 || V0 > V.y1 || V0 + H < V.y0) { hide(); return; }
    if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(W * Q); c.height = Math.ceil(H * Q); c.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;display:none'; cv.after(c); g = c.getContext('2d'); }
    const now = performance.now(); if (now - last > 60 || !shown) { last = now; const t = still ? 3 : now / 1000; g.setTransform(1, 0, 0, 1, 0, 0); for (const [x, y] of D) g.clearRect(x - 30, y - 30, 60, 60); D = [];
      for (let i = 0; i < 10; i++) if (i % 5 < cols) for (const k of [0, 1]) { const [x, y, dx, a = 1] = at(i, k, t); if (a < .03) continue; const X = Math.round((x - U) * Q), Y = Math.round((y - V0) * Q); g.setTransform(dx < 0 ? -1 : 1, 0, 0, 1, X, Y); g.globalAlpha = a; g.drawImage(bee[still ? 0 : (now / 60 + i | 0) & 1], -9 * Q, -9 * Q, 18 * Q, 18 * Q); D.push([X, Y]); } g.setTransform(1, 0, 0, 1, 0, 0); }
    const s = `translate(${((U - cam.x) * zoom + cw / 2).toFixed(2)}px,${((V0 - cam.y) * zoom + ch / 2).toFixed(2)}px) scale(${(zoom / Q).toFixed(5)})`; if (s !== pos) c.style.transform = pos = s; if (!shown) { shown = true; c.style.display = ''; } } };
})();
// фермер картинкой: листы из man.json — 8 сторон (rows: 8, тело снято с объёмной модели, голова и кисти с рисунка: tools/meshy/boy) × 12 фаз и стойка; первый лист — шаг, второй — бег; фаза идёт по пройденному пути, чтобы стопа не скользила; поворот — по одной восьмой за раз
// близко (до RUN_FROM клеток) — шагом, WALK от обычной скорости; дальше — бегом с обычной скоростью
const WALK = .5, RUN_FROM = 4;
function gait() { const e = path[path.length - 1] || null; if (e === MAN.rt) return; MAN.rt = e; let d = 0, x = P.x, y = P.y; for (const [a, b] of path) { d += Math.hypot(a + .5 - x, b + .5 - y); x = a + .5; y = b + .5; } if (path.length) MAN.run = d > RUN_FROM; }
const MAN = { h: 118, ph: 0, x: null, y: null, d: 1, to: 1, t: 0, im: {}, run: false, rt: null };   // h — рост в точках мира
if (!GAME && /girl/.test(location.hash)) S.farmer.girl = true;   // болванка: #girl — сразу фермерша; в игре выбирают в профиле: «Мальчик / Девочка»
// портреты фермера в окнах, меню и уголке экрана — тоже рисунки (cut_face.py); рубашка и кожа — как на них: этими цветами рисуются руки на рыбалке
{ const look1 = playerLook, img1 = lookImg, open1 = openProfile; playerLook = (...a) => { const k = look1(...a), g = !!k.girl; return { ...k, me: 1, shirt: g ? '#f2a3a8' : '#d54c41', shirtDark: g ? '#d9858c' : '#a93a32', skin: '#fccfae' }; };
  lookImg = (k, kind) => k.me ? L.face[k.girl ? 'girl' : 'boy'][kind] : k.pic && L.face[k.pic] ? L.face[k.pic][kind] : img1(k, kind);
  openProfile = () => { for (const k in L.face) new Image().src = L.face[k].full; open1(); }; applyFarmer(); }   // обе картинки сразу — чтобы при выборе не мигало
// почта и лавка: фон, ящики и всё на столе — картинки; фон подгружаем заранее, чтобы окно не открывалось пустым
{ const open1 = openMail, R = document.documentElement.style, M = L.props['Почтовый ящик'].stages; let on = 0; const abs = u => `url("${u.startsWith('data:') ? u : new URL(u, location.href)}")`;
  const pics = () => { if (on) return; on = 1; R.setProperty('--bgmail', abs(L.bg.mail)); for (const k in L.shop) R.setProperty('--sh' + k, abs(L.shop[k])); M.forEach((m, i) => R.setProperty('--mbox' + i, abs(m.img))); };
  openMail = (...a) => { pics(); open1(...a); }; const fair1 = openFairPack; openFairPack = (...a) => { pics(); fair1(...a); }; const stall1 = openStall; openStall = (...a) => { pics(); stall1(...a); document.querySelector('#sheet .sv')?.classList.toggle('top', stgN('stall', 6) === 6); };   // последняя ступень — прилавок белый, как у самой лавки
  onPlay(() => setTimeout(() => { for (const u of [L.bg.mail, ...Object.values(L.shop)]) new window.Image().src = u; }, 6000)); }
const manPic = k => { const Q = L.man || {}; let im = MAN.im[k]; if (!im && Q[k]) { im = MAN.im[k] = new Image(); im.onload = () => redraw(); im.src = Q[k].img; warmUp(im); } return im && im.complete && im.naturalWidth ? im : null; };
const manWho = () => { const w = S.farmer.girl ? 'girl' : 'boy'; if (manPic(w)) MAN.who = w; return MAN.who && manPic(MAN.who) ? MAN.who : null; };   // мальчик или девочка; пока новая картинка едет — прежний фермер, а если её ещё не было — null
function man(c) {
  const Q = L.man || {}, pic = manPic, who = manWho(); if (!who) return false; let im = pic(who);
  let q = Q[who]; const r = pic(who + 'run'); if (r && MAN.run && P.moving) { im = r; q = Q[who + 'run']; }
  if (MAN.x !== null) { const u = c.x - MAN.x, v = (c.y - MAN.y) * 2, d = Math.hypot(u, v); if (d > .05 && d < 90) { MAN.ph += d / (q.path * MAN.h); MAN.to = (Math.round(Math.atan2(u, v) / (Math.PI / 4)) + 8) % 8; } } MAN.x = c.x; MAN.y = c.y;
  if (MAN.sit > 0) MAN.to = MAN.d > 3 ? 7 : 1;   // на пикнике — лицом к нам
  const now = performance.now(); if (MAN.d !== MAN.to && now - MAN.t > 45) { MAN.d = (MAN.d + ((MAN.to - MAN.d + 8) % 8 <= 4 ? 1 : 7)) % 8; MAN.t = now; }
  const n = P.moving ? Math.floor((MAN.ph % 1) * q.n) : q.n; if (!P.moving) MAN.ph = 0;
  // действия (tools/meshy/boy/acts.py): берёт рукой перед собой, сеет из мешочка, садится на землю. Листы едут, когда ферма уже открыта; пока их нет — просто стоит
  if (!START.on && now > 4000) { pic(who + 'take'); pic(who + 'sow'); } const act = k => { const a = pic(who + k); return a && Q[who + k]; }, busy = !P.moving && P.work > 0 && P.act, u = busy ? Math.min(.999, Math.max(0, 1 - P.work / P.workT)) : 0;
  if (MAN.sit > 0) { const a = act('sit'); if (a && (MAN.d === 1 || MAN.d === 7)) { manDraw(MAN.im[who + 'sit'], a, Math.round(MAN.sit * (a.n - 1)), c, MAN.d === 1 ? 0 : 1); return true; } }
  else if (busy) { const a = act(P.act); if (a) { manDraw(MAN.im[who + P.act], a, P.act === 'sow' ? a.n + Math.floor(u * 8) : Math.floor(u * a.n), c); if (P.act === 'sow') seeds(c, MAN.d, (u - .3) / .7); return true; } }
  else if (P.moving && !MAN.run && tasks[0] && (tasks[0].sow || tasks[0].crop)) { const a = act('sow'); if (a) { manDraw(MAN.im[who + 'sow'], a, Math.floor((MAN.ph % 1) * a.n), c); return true; } }
  manDraw(im, q, n, c); return true;
}
// горсть семян летит из руки на землю перед ним: d — сторона, t — 0…1
function seeds(c, d, t) {
  if (t <= 0 || t >= 1) return; const h = MAN.h, a = d * Math.PI / 4, X = Math.sin(a), Y = Math.cos(a) / 2;
  for (let i = 0; i < 9; i++) { const f = Math.min(1, t * 1.25 - i % 3 * .08); if (f <= 0) continue; const s = (i * .37 % 1 - .5) * .34, r = .34 + (i * .61 % 1) * .26, x = X * (.2 + (r - .2) * f) + Y * 2 * s * f, y = -.42 * (1 - f) - .16 * Math.sin(f * Math.PI) + Y * r * f - X * s * f * .5;
    ctx.beginPath(); ctx.ellipse(c.x + x * h, c.y + y * h, 2, 1.5, i, 0, 7); ctx.fillStyle = i % 2 ? '#e9c46a' : '#c98f3c'; ctx.fill(); ctx.lineWidth = .7; ctx.strokeStyle = '#4a2416'; ctx.stroke(); }
}
// за прилавком: стоит лицом к покупателям (вниз-влево, сторона 7) в точке c, которую даёт лавка
function manStand(c, d) {
  const k = manWho(); if (!k) return !!L.man; const q = L.man[k], im = MAN.im[k];   // картинка ещё едет — кадр подождёт, старую модель не показываем
  const p = iso(P.x, P.y); MAN.x = p.x; MAN.y = p.y; MAN.d = MAN.to = d; MAN.ph = 0; manDraw(im, q, q.n, c); return true;
}
function manDraw(im, q, n, c, row = MAN.d) {
  const s = MAN.h / q.f, h = MAN.h;
  ctx.fillStyle = 'rgba(39,47,72,.34)'; ctx.beginPath(); ctx.ellipse(c.x + h * .07, c.y - 1, h * .23, h * .085, 0, 0, 7); ctx.fill();
  ctx.imageSmoothingQuality = 'high'; const f = row > 4 && q.rows !== 8; ctx.save(); ctx.translate(c.x, c.y); if (f) ctx.scale(-1, 1); ctx.drawImage(im, n * q.w, (f ? 8 - row : row) * q.h, q.w, q.h, -q.ax * s, -q.ay * s, q.w * s, q.h * s); ctx.restore();
}
/*LIGHT*/
/*GAME3*/
draw = (t) => {
  if (START.boot && GAME_GROUND && !TOP && !bootGround()) { START.left++; return; }
  if (!G.g1 && (TOP || !GAME_GROUND)) build();   // клетчатая земля нужна только виду сверху
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (LIVE.on() && GAME_GROUND && !TOP && (PASS || ctx === MAIN_CTX)) { ctx.clearRect(0, 0, cv.width, cv.height); const bg = look().bg; if (LIVE.bg !== bg) cv.parentElement.style.background = LIVE.bg = bg; } else { ctx.fillStyle = look().bg; ctx.fillRect(0, 0, cv.width, cv.height); }   // живая вода видна сквозь холст: фон не закрашиваем
  if (TOP) ctx.setTransform(dpr * zoom * SC / 64, -dpr * zoom * SC / 64, dpr * zoom * SC / 32, dpr * zoom * SC / 32, dpr * (cw / 2 - zoom * cam.x), dpr * (ch / 2 - zoom * cam.y)); else setWorld();
  const lk = look();
  if (GAME_GROUND && !TOP) { if (!PASS) { LIVE.draw(); SMOKE.draw(); BEES.draw(); SAILS.draw(); } drawPano(); newGround(); for (const b of L.bridges) if (bridgeOn(b)) { bridgeImg(b, 0); if (!gSeas) bridgeImg(b, 2); } drawFeet(); }
  else {
  ctx.fillStyle = lk.g[0]; ctx.fill(G.g1); ctx.fillStyle = lk.g[1]; ctx.fill(G.g2);
  ctx.fillStyle = '#d9c08a'; ctx.fill(G.p); ctx.fillStyle = '#8f8c86'; ctx.fill(G.r);
  ctx.fillStyle = '#5aa8d8'; ctx.fill(G.w); ctx.fillStyle = '#a07a4a'; ctx.fill(G.b); }
  if (TOP) for (const z of L.zones) { const [x0, y0, x1, y1] = z.fin, a = iso(x0, y0), b = iso(x1, y0), c = iso(x1, y1), d = iso(x0, y1); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]); }
  const up = f => +!!(L.padArt && L.padArt[f.n]);   // площадки и перрон — поверх рельсов
  const V = viewRect(160), vis = (r) => { if (TOP) return true; if (r[4]) { const p = iso(r[0], r[1]); return p.x > V.x0 - 60 && p.x < V.x1 + 60 && p.y > V.y0 && p.y < V.y1 + 260; } const a = iso(r[0], r[3]), b = iso(r[2], r[1]); return b.x >= V.x0 && a.x <= V.x1 && iso(r[2], r[3]).y + 20 >= V.y0 && iso(r[0], r[1]).y - 120 <= V.y1; };
  for (const f of [...flats].sort((a, b) => up(a) - up(b))) if (!PASS || vis(R(f))) drawFlat(f);
  if (!TOP) fairTraces();
  if (!TOP) drawPlans();
  const still = PASS ? SCN.filter(e => vis(e.r)) : [...(TOP ? [] : cropCells), ...wildOf(), ...railsOf(), ...(TOP ? [] : gates.map(g => Object.assign(gateOf(g), { tap: g }))), ...(TOP ? [] : gameStill()), ...boxes.map(b => ({ z: R(b)[2] + R(b)[3], r: R(b), f: () => drawBox(b), tap: b })), ...smalls.flatMap(s => s.t === 'a' && !TOP ? gridOf(s).map(e => (e.tap ||= s, e)) : { tap: s, z: R(s)[2] + R(s)[3] - .01, r: R(s), f: () => drawSmall(s) }),
    ...(TOP ? [] : flats.filter(f => L.padArt && L.padArt[f.n] && L.padArt[f.n].park).map(f => { const T = L.padArt[f.n].park, r = R(f), x = r[0] + T.at[0], y = r[1] + T.at[1], b = L.items.find(i => i.g === f.g && i.t === 'b');   // машина на площадке — всегда поверх фасада
      if (!T.el) { T.el = new Image(); T.el.onload = () => { lastDraw = -1e9; drawSig = NaN; }; T.el.src = T.img; warmUp(T.el); }
      return { trac: 1, z: Math.max(x + y + 1, b ? R(b)[2] + R(b)[3] + .02 : 0), r: [x - 1.5, y - .8, x + 1.5, y + .8], f: () => { if (!T.el.naturalWidth || !tracHome()) return; const q = iso(x, y), h = T.w * T.el.naturalHeight / T.el.naturalWidth; dimg(T.el, q.x - T.w * T.ax, q.y - h * T.ay, T.w, h); } }; })),
    ...(TOP ? [] : flats.filter(f => f.t === 'p' && L.penRing && L.penRing[f.n]).flatMap(ringSegs)),
    ...(TOP ? [] : flats.filter(f => f.t === 'p' && L.penArt && L.penArt[f.n]).flatMap(f => penSegs(f).map(g => ({ z: g.z - .005, r: g.r || R(f), f: () => penFence(L.penArt[f.n], g.P0, g.P1, g.gate ? L.penArt[f.n].go : null, g.np, g.ext) })))),
      ...(TOP ? [] : flats.filter(f => f.t === 'p' && L.penArt && L.penArt[f.n] && penRun(f)).flatMap(f => { const [, y0, x1, y1] = R(f), PA = L.penArt[f.n], st = PA.st || L.scale || 2, K = PA.rK, Pl = iso(x1 - st, y1), Pv = iso(x1, y1), Pw = iso(x1, y0);   // участок A+B: плечо A (вниз-вправо) и плечо B (две секции вверх-вправо) — отдельные записи, каждое со своей глубиной
        return [{ z: x1 + y1 + .01, r: [x1 - st, y1, x1, y1 + .3], f: () => penFence({ fe: PA.ra, A: K.S, B: K.V }, Pl, Pv, PA.ra) }, { z: x1 + y1 + .011, r: [x1, y0, x1 + .3, y1], f: () => penFence({ fe: PA.rb, A: K.V, B: K.W }, Pv, Pw, PA.rb) }]; })),
      ...(TOP ? [] : flats.filter(f => f.t === 'p' && L.penArt && L.penArt[f.n] && L.penArt[f.n].corner && !penRun(f)).map(f => { const [, , x1, y1] = R(f), st = L.penArt[f.n].st || L.scale || 2;   // угловой узел забора (V): две секции + столб в нижнем углу
        return { z: x1 + y1 + .01, r: [x1, y1, x1 + .3, y1 + .3], f: () => penCorner(L.penArt[f.n], iso(x1 - st, y1), iso(x1, y1), iso(x1, y1 - st)) }; }))].filter(e => vis(e.r)).sort((a, b) => a.z - b.z); if (!PASS) SCN = still;
  if (PASS === 'back') { folk(still.filter(railBack), 'back'); return; }
  const list = rideList(still);
  if (!TOP) { folk(list, true); drawAbove(t); return; }
  list.forEach(e => e.f());
  { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const q = topOf(iso(P.x, P.y).x, iso(P.x, P.y).y), sx = cw / 2 + (q.x - cam.x) * zoom, sy = ch / 2 + (q.y - cam.y) * zoom; ctx.beginPath(); ctx.arc(sx, sy, Math.max(7, zoom * 12), 0, 7); ctx.fillStyle = '#e8604c'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.font = Math.max(12, zoom * 18) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🧑‍🌾', sx, sy + 1); ctx.textBaseline = 'alphabetic'; for (const z of L.zones) { const m = iso((z.fin[0] + z.fin[2]) / 2, z.fin[1] + 1); label('— ' + z.n + ' —', m.x, m.y); } }
};
const ZMAX = .786, ZSOFT = .14, zEnd = z => Math.max(ZMIN, Math.min(ZMAX, z));   // ZMAX — по скриншотам пользователя (склад и грядки, айфон). За пределом масштаб тянется всё туже (не дальше 14 %), отпустил — мягко возвращается
const zSoft = z => { const e = zEnd(z), o = Math.log(z / e); return e * Math.exp(Math.sign(o) * ZSOFT * (1 - Math.exp(-Math.abs(o) / ZSOFT))); };
const ZMIN = .26;   // дальше камера не отъезжает: за краем карты видно только холм с лесом (вид «Сверху» — редакторский, ему можно всё)
setZoom = z => { zoom = TOP ? Math.max(.2, Math.min(ZMAX, z)) : zSoft(z); userZoom = true; zoomTo = null; clampCam(); };
snapZoom = () => { if (!TOP && zEnd(zoom) !== zoom) zoomTo = zEnd(zoom); };
const fog = () => { if (TOP) return; ctx.save(); setWorld(); const V = viewRect(600), p = [iso(REG[0], REG[1]), iso(REG[2], REG[1]), iso(REG[2], REG[3]), iso(REG[0], REG[3])];
  ctx.beginPath(); ctx.rect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0); p.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.fillStyle = 'rgba(25,45,20,.55)'; ctx.fill('evenodd');
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([16, 10]); ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.stroke(); ctx.restore(); };
// затемнение и пунктир зоны убраны
/*RIDE*/
const uc0 = updateCam; updateCam = r => { if (TOP) camFree = true; uc0(r); };
motionSig = () => { trainSig = TOP ? 0 : rideSig(); return cam.x * 7.13 + cam.y * 3.31 + zoom * 977 + cw + ch * 2.17 + P.x * 1.1 + P.y * 2.1 + LITE.nightK() * 5 + tasks.length * 3.3 + (MAN.sit || 0) * 9.7 + folkSig(); };   // поезд и грузовик — отдельно: они кадр торопят не чаще 30 раз в секунду
// карта стоит — телефон дремлет: кадры идут не 60 раз в секунду, а с частотой воды (15; воды на экране нет — 12). Коснулись экрана, поехал поезд, пошёл фермер — сразу полный ход
let nap = false; { const raf = window.requestAnimationFrame.bind(window), Q = []; let tm = 0, at = 0; const go = () => { clearTimeout(tm); tm = 0; const q = Q.splice(0); raf(t => { at = performance.now(); for (const f of q) f(t); }); };
  window.requestAnimationFrame = f => { if (!nap || START.on) return raf(f); Q.push(f); tm ||= setTimeout(go, Math.max(4, at + (LIVE.wet ? 57 : 73) - performance.now())); return 0; };
  for (const e of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'resize', 'visibilitychange']) addEventListener(e, () => { nap = false; if (Q.length) go(); }, { capture: true, passive: true }); }
// ничего не двигается — всю карту заново не рисуем, живёт только слой воды; два раза в секунду — полный кадр (следы тают, всходы растут)
// карта стоит — весь экран не перерисовываем: вода живёт своим слоем, поезд и грузовик — своим клочком. Полный кадр — когда что-то сдвинулось, выросла грядка (проверка дважды в секунду) или раз в 5 с про запас
{ const full = draw, stages = () => { let s = 0; for (const c of FC) s = s * 5 % 1e9 + stageOf(c) + 1; return s; }, grown = () => (FEET.length ? performance.now() : gSeas ? gSeas.charCodeAt(0) : 0) + stages() + gameSig(); let bt = 0, sg = NaN; const acting = () => MAN.sit > 0 && MAN.sit < 1 || gstBusy() || helpers.some(h => now0() - (h.sowT || -1e9) < 1600 || h.work > 0 && h.act && h.work !== h.wd && (h.wd = h.work, true) || h.man && now0() - h.man.at < 400 && (h.man.d !== h.man.to || h.man.sit > 0 && h.man.sit < 1 || now0() - h.man.go < 900)), now0 = () => performance.now(); let asig = NaN, ft = -1e9, ct = 0, gs = NaN, idle = false, busy = 0, mt = -1e9;
  draw = t => { const now = performance.now(); LITE.sky(); if (START.boot && PEND.size) { START.left++; return; }
    let calm = !START.boot && lastDraw > 0 && gDone && (LIVE.on() || gSeas === 'w') && !TOP && motionSig() === drawSig && !pointers.size && !path.length && !floats.length && !(P.work > 0) && !acting() && actSig() === asig, ok = calm && now - ft < 5000, arm = false;
    if (ok && now - bt > 95) { bt = now; const g = stages(); if (g !== sg) ok = false; else barsPart(); }   // полоски — поверх готовой карты, 10 раз в секунду; у растения сменилась картинка — сразу полный кадр
    if (ok && now - ct > 500) { ct = now; ok = grown() === gs; }
    // в кадре качаются деревья (sway.js): пока кто-то ходит или едет — рисуем их в карте; тихо 0,3 с — один кадр с окошками, и карта снова замирает
    if (SWAY.n) { if (ok && trainSig !== drawTrainSig) ok = calm = false; if (!calm) mt = now; else if (!ok) arm = SWAY.cap; else if (!SWAY.cap) { arm = now - mt > 300; ok = !arm && now - ft < 58; } }
    if (ok) { idle = true; if (trainSig !== drawTrainSig) { ridePart(full, t); busy = now; } else if (gNext()) busy = now; cowPart(full, t); nap = now - busy > 400 && !lively() && !SWAY.hot(); LIVE.gap = nap ? 40 : 62; return; } idle = nap = false; LIVE.gap = 62; busy = now; freshWorld(); SWAY.begin(arm); full(t); SWAY.end(); BKn++; rideSeen(); ft = ct = now; asig = actSig(); gs = grown(); sg = stages(); if (START.boot && PEND.size) START.left++; };
  const tick = () => { requestAnimationFrame(tick); if (idle && !document.hidden) { setWorld(); SWAY.draw(); LIVE.draw(); SMOKE.draw(); BEES.draw(); SAILS.draw(); } }; tick(); }
if (MAXV) { try { closeNight(); } catch {} S.night = false; S.t = 40; }
/*GAME4*/
const LAND = () => innerWidth > innerHeight; zoom = LAND() ? 0.7 : 0.75; userZoom = true; zoomTo = null;   // камера чуть ближе, чем в игре; в горизонтали дом ≈ 22% ширины экрана
addEventListener('resize', () => { if (LAND() && zoom === 0.75) zoom = 0.7; else if (!LAND() && zoom === 0.7) zoom = 0.75; lastDraw = -1e9; });
cam.x = iso(P.x, P.y).x; cam.y = iso(P.x, P.y).y;

// горизонтальная раскладка — из самой игры (body.land, с версии 297); болванка только прячет свою табличку
{ const st = document.createElement('style'); st.textContent = '.land #bnote { display: none !important; } #shelf .more.full { animation: none; box-shadow: 0 0 0 3px rgba(224,80,43,.35); } #fairBtn .glow { animation: none; opacity: .8; }'; document.head.appendChild(st); }
// ---- правка дорожек: рисовать / стирать (сохраняется в этом браузере)
const applyEdit = (x, y, v) => { if (!inG(x, y)) return false; const k = gi(x, y); if (blk[k] && v) return false; if (kind[k] > 2 && kind[k] !== 5) return false; if (kind[k] === 2 || kind[k] === 5) return false; const nk = v ? 1 : 0; if (kind[k] === nk) return false; kind[k] = nk; if (baseKind[k] === nk) delete edits[x + ',' + y]; else edits[x + ',' + y] = nk; return true; };
let mode = 'walk', last = null, dirty = false;
const cellAt = e => { const r = cv.getBoundingClientRect(); return cellAtScreen(e.clientX - r.left, e.clientY - r.top); };
const paint = (c) => { let ch2 = false; const [x1, y1] = c, [x0, y0] = last || c, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) ch2 = applyEdit(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), mode === 'draw') || ch2; last = c; if (ch2) { dirty = true; GCH.clear(); gLeft = null; build(); lastDraw = -1e9; drawSig = NaN; } };
const ptr = e => { if (mode === 'walk' || e.target !== cv) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.type === 'pointerdown') { last = null; cv.setPointerCapture?.(e.pointerId); paint(cellAt(e)); } else if (e.type === 'pointermove' && e.buttons) paint(cellAt(e)); else if (e.type !== 'pointermove') { last = null; if (dirty) { try { localStorage.setItem(PK, JSON.stringify(edits)); } catch {} dirty = false; } } };
['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, ptr, true));
window.addEventListener('click', e => { if (mode !== 'walk' && e.target === cv) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
const bar = document.createElement('div'); Object.assign(bar.style, { position: 'fixed', left: '8px', top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: '6px', zIndex: 6 });
const mkb = (t, fn) => { const b = document.createElement('button'); b.textContent = t; Object.assign(b.style, { font: 'bold 13px sans-serif', padding: '8px 10px', borderRadius: '12px', border: '2px solid #c98f1c', background: '#eadbbb', color: '#3a2a1a' }); b.onclick = fn; bar.appendChild(b); return b; };
const mbs = {};
const setMode = m => { mode = m; for (const k in mbs) { mbs[k].style.background = k === m ? 'linear-gradient(#ffe27a,#f4a92b)' : '#eadbbb'; } cv.style.touchAction = 'none'; };
mbs.walk = mkb('🚶 Ходить', () => setMode('walk')); mbs.draw = mkb('✏️ Рисовать', () => setMode('draw')); mbs.erase = mkb('🧽 Стереть', () => setMode('erase'));
const vb = mkb('🗺 Сверху', () => { const t = !TOP; if (t) { const q = topOf(cam.x, cam.y); cam.x = q.x; cam.y = q.y; camFree = true; } else { const q = isoOfTop(cam.x, cam.y); cam.x = q.x; cam.y = q.y; camFree = false; } TOP = t; vb.textContent = t ? '📐 Изометрия' : '🗺 Сверху'; clampCam(); lastDraw = -1e9; drawSig = NaN; });
mkb('📋 Копия', () => { const t = JSON.stringify(edits); (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => toast('Правки дорожек скопированы'), () => prompt('Правки дорожек:', t)); });
mkb('↺ Сброс', () => { if (!confirm('Вернуть дорожки как на карте?')) return; for (const k in edits) { const [x, y] = k.split(',').map(Number); kind[gi(x, y)] = baseKind[gi(x, y)]; delete edits[k]; } try { localStorage.removeItem(PK); } catch {} build(); lastDraw = -1e9; });
setMode('walk');   // левое меню (ходить/рисовать/сверху…) убрано по просьбе: bar не добавляется на страницу
if (!GAME) { const hb = document.createElement('div'); hb.id = 'bnote'; hb.textContent = '🧱 Болванка: игра на новой карте, своё сохранение (настоящая ферма не трогается).'; Object.assign(hb.style, { position: 'fixed', left: '50%', top: 'calc(150px + env(safe-area-inset-top))', transform: 'translateX(-50%)', background: 'rgba(0,0,0,.6)', color: '#fff', padding: '4px 10px', borderRadius: '10px', font: '12px sans-serif', zIndex: 5, pointerEvents: 'none', maxWidth: '90vw', textAlign: 'center' }); document.body.appendChild(hb); }
})();
