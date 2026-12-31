// Игра на новой карте (шаг 2 переноса, docs/TRANSFER.md): что построено — по сохранению, места — с карты по имени блока, дорожки — только к построенному,
// люди, звери, покупатели, трактор, грузовик и поезд живут по правилам игры. Вставляется в inject.js частями (build.js режет по строкам «часть N»).
// ====== часть 1 — что построено и какие дорожки есть
const itemOf = n => L.items.find(i => i.n === n) || L.items.find(i => i.n.startsWith(n)), BG = r => r.map(v => v / MS), mid = r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];   // BG — прямоугольник в крупных клетках
const FAIR_ROLE = { farm: [3, 6, 8], bread: 2, rival: [1, 4, 5], sweets: 7 };
const fairTent = n => { const k = FAIR_ROLE.farm.indexOf(n); return n === FAIR_ROLE.bread ? UPG('fairbake') > 0 : k < 1 || UPG('fairstall') >= k; };   // лоток куплен — к нему и подходят
// что лежит в двух ящиках палатки: у фермы — её ящики (по четыре на лоток), у соседей — что у них осталось; не в ярмарочный день пусто
const fairBoard = n => { const f = FAIR_ROLE.farm, c = MAXV ? 3 : 1 + Math.min(2, UPG('fairstall')); return f.indexOf(nNum({ n })) === c - 1 && (c - 1) / 2; };   // вывеску рисует последняя секция (поверх соседних крыш), сдвиг — до середины прилавка
const fairGoods = n => { if (MAXV || !fairOn()) return []; const k = nNum({ n }), f = FAIR_ROLE.farm.indexOf(k), r = FAIR_ROLE.rival.indexOf(k), of = a => [...new Set(a.filter(c => c && c.n > 0).map(c => c.id))].slice(0, 2);
  if (f >= 0) return of(S.fair.crates.slice(f * CRATES_PER, (f + 1) * CRATES_PER)); if (k === FAIR_ROLE.bread) return of(S.fair.crates.slice(BAKE_CRATE0)); if (r < 0) return []; const st = rivals()[r].stock; return Object.keys(st).filter(c => st[c] > 0).slice(0, 2); };
const fairSeen = () => fairUnlocked() || !!S.trophies?.length, nNum = it => +(it.n.match(/\d+/) || [1])[0];
const ZN = Object.fromEntries(L.zones.map(z => [z.n, z.fin])), zoneItem = it => { const [x, y] = mid(R(it)); return FUTURE.find(Z => Z.rect && x > Z.rect[0] && x < Z.rect[2] && y > Z.rect[1] && y < Z.rect[3]); };
// блок карты → улучшение, которым его строят; on — построен ли
const KEYOF = { 'Коровник': 'barn', 'Кормоцех': 'feedmill', 'Мельница': 'mill', 'Курятник': 'coop', 'Теплица 1': 'greenhouse', 'Теплица 2': 'greenhouse', 'Молочный дом': 'dairy', 'Склад': 'store', 'Свинарник': 'sty', 'Винодельня': 'winery', 'Кухня': 'kitchen', 'Ткацкая': 'weave',
  'Пресс (соки)': 'press', 'Букеты': 'floral', 'Вокзал': 'station', 'Гараж': 'east', 'Овчарня': 'fold', 'Зал': 'resto', 'Сезонная лавка': 'seasonstand', 'Ульи: 2 столбца × 4': 'hive', 'Рекламный щит': 'ads', 'Бак удобрений': 'fert', 'Лавка': 'sign', 'Дом': 'house', 'Пекарня': 'bakery' };
const LVL = { 'Теплица 2': 3, 'Пристройка': 3, 'Клумба у дома': 1, 'Будка': 2, 'Колодец': 3, 'Качели': 4, 'Клумба с гирляндой': 5, 'Скамейка 1': 1, 'Скамейка 2': 3 };
const COZYN = ['Клумба у дома', 'Будка', 'Колодец', 'Качели', 'Клумба с гирляндой'], NEVER = ['Коптильня', 'Гостевой домик', 'Котёл'], GRP = { cow: 'barn', hen: 'coop', pig: 'sty', fold: 'fold', st: 'station', gar: 'east', rs: 'resto' };
function on(it) {
  if (MAXV) return true; const n = it.n; if (NEVER.includes(n)) return false;   // коптильни и гостевого домика в игре ещё нет
  if (n === 'Почтовый ящик' || n === 'Дом' || n === 'Лавка') return true;
  if (COZYN.includes(n)) return UPG('cozy') >= LVL[n]; if (n.startsWith('Скамейка')) return UPG('bench') >= LVL[n]; if (n === 'Фонарь') return UPG('bench') > 0;
  if (it.g === 'far') return UPG('far') >= nNum(it); if (it.g === 'fl') return FL_OPEN[UPG('grove')] >= nNum(it) * 6; if (it.g === 'bf') return bfN() >= nNum(it);
  if (n.startsWith('Деревья')) return UPG('orchard') > 0 || groveZ(); if (n.startsWith('Ульи')) return UPG('hive') > 0;
  if (n.startsWith('Палатка')) return fairUp() && fairTent(nNum(it));   // лотки фермы — по мере покупки
  if (it.g === 'fair' || n === 'арка ярмарки') return fairUp(); if (n === 'Доска почёта') return fairSeen();   // площадь — с первого дня, постройки и арка приезжают на ярмарку
  if (KEYOF[n]) return UPG(KEYOF[n]) >= (LVL[n] || 1); if (GRP[it.g]) return UPG(GRP[it.g]) >= (LVL[n] || 1);
  return true;
}
// дерево на месте стройки растёт, пока участок не расчищен; под построенным домом его нет в любом случае
// мосты: дорожный стоит всегда, мостик к полю появляется с зоной «За рекой», мостик к вокзалу — со станцией; пока за рекой всё закрыто, перейти нельзя и по дорожному
const farOpen = () => MAXV || UPG('east') > 0 || UPG('station') > 0, bridgeKey = b => b[3] - b[1] > MS ? '' : b[1] >= 0 ? 'east' : 'station';
const bridgeOn = b => MAXV || !bridgeKey(b) || UPG(bridgeKey(b)) > 0, crossOn = b => bridgeKey(b) ? bridgeOn(b) : farOpen(), pastRiver = (x, y) => x / MS > riverC(y / MS)[0];
const ZTREE = ['За рекой', 'Ж/Д станция', 'Сад', 'Склад', 'Цеховой двор', 'Ресторан'];   // лес в закрытой зоне: уходит, когда зона открыта (или в ней уже что-то построено)
const zoneFree = n => { const Z = FUTURE.find(F => F.name === n); return !Z || zoneOpen(Z) || items.some(i => (KEYOF[i.n] || GRP[i.g] || i.g === 'far' || i.g === 'fl') && zoneItem(i) === Z && on(i)); };
const CLEARZ = { 'Под мельницу': 1, 'Под сыроварню': 2 };
const lotAt = (x, y) => Object.keys(CLEARZ).find(n => ZN[n] && UPG('clear') < CLEARZ[n] && inR2(ZN[n], x, y));   // нерасчищенный лесок под этой точкой
function treeGone([, x, y, w]) { if (!w?.u) return false; if (MAXV || pathOn(x * MS, y * MS)) return true; if (ZTREE.includes(w.u)) return zoneFree(w.u); if (w.u > 0) return mapLvl() >= w.u; if (w.u === 'Ярмарка') return true; const c = CLEARZ[w.u], it = c ? null : itemOf(w.u); if (c ? UPG('clear') >= c : it && on(it)) return true; return L.items.some(i => { if (i.t !== 'b' || !on(i)) return false; const r = BG(R(i)); return x > r[0] - .5 && x < r[2] + 1 && y > r[1] - .5 && y < r[3] + 1.5; }); }
// дорожки: от большой дороги по клеткам карты кратчайшим путём к каждому построенному месту; широкие остаются широкими
const PC = new Set(L.cells.map(k => k.split(',').map(v => Math.floor(v / MS)).join())), nb4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let PSET = PC; const pathOn = (x, y) => PSET.has(Math.floor(x / MS) + ',' + Math.floor(y / MS));
const NARROW = L.bridges.filter(bridgeKey).map(b => ({ b, r: b.map(v => v / MS) })), onNarrow = (x, y) => NARROW.some(({ r }) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3]);   // мостики в клетках карты
// ⭐ клеток — из редактора карты: раньше своего уровня клетка не появляется, даже если к чему-то ведёт
const mapLvl = () => Math.max(farmLevel(), ...Object.keys(UP_LVL).map(k => UPG(k) > 0 ? UP_LVLS[k]?.[UPG(k) - 1] ?? UP_LVL[k] : 1));   // уровень для карты: куплено раньше своего ⭐ (уровни в игре менялись) — дорожка к нему всё равно есть
const HAND = new Set(L.cellHand), cellsAt = l => new Set([...PC].filter(k => (L.cellLv[k] || 1) <= l));
const pathsFrom = PC => {   // через мостики не ведём: дорожка к постройке своего берега не должна сворачивать за реку; обход от дороги: откуда пришли в каждую клетку дорожки
  const o = new Map(), q = [], ok = (x, y) => !onNarrow(x, y) && (PC.has(x + ',' + y) || [2, 5].includes(kind[gi(x * MS, y * MS)]));
  for (let x = Math.ceil(X0 / MS); x < X1 / MS; x++) for (let y = Math.floor(dy0 / MS); y < dy1 / MS; y++) { o.set(x + ',' + y, null); q.push([x, y]); }
  for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [a, b] of nb4) { const k = (x + a) + ',' + (y + b); if (!o.has(k) && inG((x + a) * MS, (y + b) * MS) && ok(x + a, y + b)) { o.set(k, x + ',' + y); q.push([x + a, y + b]); } } } return o; };
const nearPath = (r, PC) => { let b = null, bd = 3.3; for (const k of PC) { const [x, y] = k.split(',').map(Number), dx = Math.max(r[0] - x - 1, x - r[2], 0), dy = Math.max(r[1] - y - 1, y - r[3], 0), d = Math.hypot(dx, dy) + .04 * Math.hypot(x + .5 - (r[0] + r[2]) / 2, y - r[3]); if (d < bd) { bd = d; b = k; } } return b; };
function findPaths() {
  const PC = cellsAt(mapLvl()), PFROM = pathsFrom(PC), s = new Set(), go = k => { while (k && !s.has(k)) { s.add(k); k = PFROM.get(k); } }, all = f => { for (const k of PC) { const [x, y] = k.split(',').map(Number); if (f(x, y)) go(k); } }, inR = r => (x, y) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3];
  for (const it of items) if (on(it) && !it.n.startsWith('Рельсы')) { const k = nearPath(BG(R(it)), PC); if (k) go(k); }
  for (const { b, r } of NARROW) if (bridgeOn(b)) { const y = r[1]; for (let x = r[0]; x < r[2]; x++) if (PC.has(x + ',' + y)) s.add(x + ',' + y); go((r[0] - 1) + ',' + y); go(r[2] + ',' + y); }   // мостик — вместе с дорожками с обеих сторон
  all(inR(BG(ZN['Ярмарка'])));   // площадь ярмарки — вся и с первого дня
  if (groveZ()) all(inR(BG(ZN['Сад']))); if (UPG('east')) all((x, y) => x >= 35 && y >= 7 && y < 15);
  for (const k of [...s]) { const [x, y] = k.split(',').map(Number);   // квадрат 2×2 целиком из дорожки, половина его уже есть — берём весь
    for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const q = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => (x + a + u) + ',' + (y + b + v)); if (q.every(c => PC.has(c)) && q.filter(c => s.has(c)).length >= 2) q.forEach(c => s.add(c)); } }
  const seen = new Set(), by = k => { const [x, y] = k.split(',').map(Number); return nb4.map(([a, b]) => (x + a) + ',' + (y + b)).filter(c => PC.has(c)); };   // перемычка между двумя дорожками — тоже дорожка; клетка, которой ⭐ поставлен руками, продолжает дорожку, если дальше идти пока некуда
  for (const k0 of PC) { if (s.has(k0) || seen.has(k0) || onNarrow(...k0.split(',').map(Number))) continue; const q = [k0], ends = new Set(); seen.add(k0); for (const k of q) for (const c of by(k)) if (s.has(c)) ends.add(c); else if (!seen.has(c)) { seen.add(c); q.push(c); } if (ends.size && q.length < 2 && HAND.has(k0)) s.add(k0); if (ends.size < 2) continue;
    const Q = new Set(q); for (let n = -1; n !== Q.size;) { n = Q.size; for (const k of Q) if (by(k).filter(c => s.has(c) || Q.has(c)).length < 2) Q.delete(k); } Q.forEach(k => s.add(k)); }   // отростки к ещё не построенному не берём
  return s;
}
const shopRow = () => Array.from({ length: shopN() }, (_, i) => S.shop.a[i] || null);   // ящики на прилавке: купленные места, пустое место — пустой ящик
// загон кур растёт с «Просторным вольером» секциями забора: 2×2 → 3×2 → 3×3
const HENP = itemOf('Загон кур'), YSTEP = [[2, 2], [3, 2], [3, 3]]; HENP.full = [...HENP.fin];
function penFit(all) { const [x, y, X, Y] = HENP.full, st = L.penArt[HENP.n].st, [w, h] = YSTEP[all || MAXV ? 2 : cl0(UPG('yard'), 0, 2)]; HENP.fin = [x, y, Math.min(X, x + w * st), Math.min(Y, y + h * st)]; cowFit(all); }
// загон коров — так же, с «Большим пастбищем»: 9×6 → 12×6 → 12×7,5 → 18×9 мелких клеток (3, 5, 7, 9 коров); вода стоит внутри
const COWP = itemOf('Пастбище'), TROUGH = itemOf('Корыто'); COWP.full = [...COWP.fin]; TROUGH.full = [...TROUGH.fin];
function cowFit(all) { const PR = L.penRing[COWP.n], [X, y] = COWP.full, Q = PR.now = PR.steps[all || MAXV ? 3 : cl0(UPG('pasture'), 0, 3)], x = X + (Q.x || 0), T = Q.water, z = PR.water.size; COWP.fin = [x, y, x + Q.w, y + Q.h]; TROUGH.fin = T ? [x + T[0] - z[0] / 2 - 1, y + T[1] - z[1] / 2 - 1, x + T[0] - z[0] / 2 + 1, y + T[1] - z[1] / 2 + 1] : [...TROUGH.full]; }
// ====== часть 2 — поля, грядки, сад: что растёт, берётся из сохранения
const redraw = () => { lastDraw = -1e9; drawSig = NaN; };
const FIELD_Z = [1, 3, 2, 4];   // в каком порядке открываются участки основного поля (номера «Грядка N» на карте): второй — рядом с первым, поле растёт квадратом, а не полоской
{ const a = PLOT_SLOTS.slice(0, MAX_PLOTS), at = (s, X, Y) => { s.x = X * MS + 1; s.y = Y * MS + 1; };   // места игры по номерам → клетки карты: номера и посевы остаются прежними
  a.forEach((s, i) => { const z = FIELD_Z[i / 6 | 0] - 1; const f = BG(R(itemOf('Грядка ' + (z + 1)))); at(s, f[0] + i % 3, f[1] + (i % 6 / 3 | 0)); }); PLOT_SLOTS.slice(MAX_PLOTS).forEach(s => at(s, s.x - FAR.x0, s.y - FAR.y0 - 15));
  const F = [1, 2, 3, 4].map(n => BG(R(itemOf('Цветник ' + n)))); FL_SLOTS.forEach((s, i) => { const f = F[Math.floor(i / 6)]; at(s, f[0] + i % 3, f[1] + Math.floor(i % 6 / 3)); });
  ['Грядка ', 'Дальняя грядка '].forEach((n, k) => [1, 2, 3, 4].forEach(i => { const r = R(itemOf(n + (k ? i : FIELD_Z[i - 1]))); Object.assign(ZONES[k * 4 + i - 1], { x0: r[0], y0: r[1], x1: r[2] - 1, y1: r[3] - 1 }); })); }
const big = v => Math.floor(v / MS), sameCell = (s, x, y) => big(s.x) === big(x) && big(s.y) === big(y);
slotAt = (x, y) => PLOT_SLOTS.findIndex(s => sameCell(s, x, y)); flAt = (x, y) => FL_SLOTS.findIndex(s => sameCell(s, x, y)); snakeOrd = q => { const X = big(q.x), Y = big(q.y) + 15; return Y * 20 + (Y & 1 ? 19 - X : X); };
const FC = L.items.filter(it => it.t === 'f').flatMap(it => { const [x0, y0, x1, y1] = R(it), cs = it.cs, o = []; for (let y = y0; y < y1; y += cs) for (let x = x0; x < x1; x += cs) o.push({ it, x, y, cs, k: it.g === 'bf' ? 'bf' : it.g === 'fl' ? 'fl' : 'plot', i: it.g === 'bf' ? (x - x0) / cs : it.g === 'fl' ? flAt(x, y) : slotAt(x, y), j: nNum(it) - 1 }); return o; });
const FAT = new Map(FC.map(c => [c.x + ',' + c.y, c])), cellOf = (tx, ty) => FAT.get(big(tx) * MS + ',' + big(ty) * MS);
const stOf = q => q >= 1 ? 3 : q >= .75 ? 2 : q >= .35 ? 1 : 0, own = c => c.k === 'bf' ? c.j < bfN() : c.i < (c.k === 'fl' ? S.fl : S.plots).length;
function growOf(c) {   // [культура, рост] на клетке
  if (c.k !== 'bf') { const p = (c.k === 'fl' ? S.fl : S.plots)[c.i]; return p?.crop ? [p.crop, p.prog] : [null, 0]; }
  const p = S.bf?.s[c.j]; if (!p?.crop) return [null, 0]; if (p.cut > 0 && bfDone(p, c.i, p.cut)) return p.re ? [p.re, .05] : [null, 0]; return bfDone(p, c.i, p.sow) ? [p.crop, p.prog] : [null, 0];
}
const stageOf = c => { const [g, q] = own(c) ? growOf(c) : [null]; return g ? stOf(q) : -1; };
function drawSoil(it) { const w = it.cs * 64; for (const c of FC) if (c.it === it && own(c)) { const q = iso(c.x + c.cs / 2, c.y + c.cs / 2), st = stageOf(c); dimg(FIMG.soil, st === 0 || st === 1 ? 402 : 2, 2, 396, 201, q.x - w / 2, q.y - w / 4, w, w / 2); } }
const VEC = new Map();   // рисунки игры кодом (цветы, растения без картинки) — по одному холсту на вид и ступень
function vecImg(key, w, h, ax, ay, k, paint) { let c = VEC.get(key); if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const main = ctx; ctx = c.getContext('2d'); ctx.setTransform(k, 0, 0, k, ax * k, ay * k); try { paint(); } finally { ctx = main; } if (VEC.size > 300) VEC.clear(); VEC.set(key, c); } return c; }
function drawCropCell(c) {
  if (!own(c)) return; const [g, p] = growOf(c); if (!g) return; const q = iso(c.x + c.cs / 2, c.y + c.cs / 2);
  if (fimg(g)) { if (!FIMG[g].naturalWidth) return; const w = c.cs * 64 * 1000 / 742; dimg(FIMG[g], stOf(p) * 512, 0, 512, 512, q.x - w * .5, q.y - w * .752, w, w); return; }
  const s = Math.floor(Math.min(1, p) * 8), im = vecImg('c' + g + s, 70, 70, 35, 52, 5, () => drawCropAt({ crop: g, prog: s >= 8 ? 1 : (s + .5) / 8 }, c.k === 'fl' ? 'fl' : false, { x: 0, y: 0 })), K = 1.9; ctx.drawImage(im, q.x - 35 * K, q.y - 4 - 52 * K, 70 * K, 70 * K);
}
const cropCells = FC.map(c => ({ z: c.x + c.y + c.cs * 2 - .02, r: [c.x, c.y, c.x + c.cs, c.y + c.cs], f: () => drawCropCell(c) }));
const treeNo = (r, c) => c < 4 ? [12, 8, 4, 0][r] + c : [18, 17, 16, 19][r], treeStage = v => v.grow < .5 ? 0 : v.grow < 1 ? 1 : v.fruit >= 1 ? 4 : v.fruit >= .5 ? 3 : 2;   // ряды карты: персики, груши, вишни, яблони
const sowable = c => own(c) && !growOf(c)[0];
// ====== часть 3 — рисование того, что живёт
const HK = 2.1, AK = 1.9;   // во сколько раз люди и звери крупнее, чем в старой игре
const AIM = new WeakMap();
function actImg(o, key, x, y, w, h, ax, ay, sc, paint) {   // кадр позы рисуется один раз на масштаб, дальше копируется
  const Q = Math.max(1, Math.min(4, Math.ceil(zoom * dpr * sc * 2 / 1.5) / 2)); let M = AIM.get(o); if (!M || M.Q !== Q) AIM.set(o, M = { Q, m: new Map() }); let im = M.m.get(key);
  if (!im) { im = document.createElement('canvas'); im.width = Math.ceil(w * Q); im.height = Math.ceil(h * Q); const main = ctx; ctx = im.getContext('2d'); ctx.setTransform(Q, 0, 0, Q, ax * Q, ay * Q); try { paint(); } finally { ctx = main; } if (M.m.size > 60) M.m.clear(); M.m.set(key, im); }
  const c = iso(x, y); ctx.drawImage(im, c.x - ax * sc, c.y - ay * sc, w * sc, h * sc);
}
function person(p, look, o = look, sit = false) {
  const ph = p.moving ? Math.round(((p.phase % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 16) % 16 : -1, wk = p.work > 0 ? Math.round(Math.sin(p.work * 30) * 3) : 0;
  actImg(o, [ph, wk, p.flip ? 1 : 0, sit ? 1 : 0, S.day - S.day % 21].join(), p.x, p.y, 34, 66, 17, 56, HK, () => sit ? drawSitting({ x: 0, y: 0, moving: false, flip: p.flip, phase: 0, work: 0 }, look) : drawPerson({ x: 0, y: 0, moving: ph >= 0, phase: ph * 6.2832 / 16, flip: p.flip, workOff: wk }, look, true));
}
const scaled = (x, y, k, f) => { const c = iso(x, y); ctx.save(); ctx.translate(c.x, c.y); ctx.scale(k, k); ctx.translate(-c.x, -c.y); f(); ctx.restore(); };
const atCell = (o, c) => Math.floor(o.x) === Math.floor(c.x) && Math.floor(o.y) === Math.floor(c.y);
// за прилавком стоит один: фермер, а без него — помощник. Его рисует сама лавка (между полками и навесом), на карте он уже не рисуется
const inShop = () => { if (MAXV || fairOn()) return null; if (!path.length && !P.moving && atCell(P, COUNTER)) return P; return helpers.find(h => !indoors(h) && !h.moving && !h.path.length && (atCell(h, STATIONS.stall.idle) || atCell(h, CLERK2))) || null; };
function seller(px, py) {
  if (MAXV) { manAt(px, py, { shirt: '#5a9a4a', shirtDark: '#467a3a', pants: '#6a5238', skin: '#f2c49b', hair: '#5a3a22', hat: 'straw', overalls: true }); return; }
  const h = inShop(); if (!h || h === P && manStand({ x: px, y: py }, 7)) return; { const k = h !== P && helperPic(h); if (k) { if (h.man) h.man.d = h.man.to = 7; manDraw(MAN.im[k], L.man[k], L.man[k].n, { x: px, y: py }, 7); return; } } const look = h === P ? PLAYER_LOOK : h.look, z = iso(0, 0); ctx.save(); ctx.translate(px - z.x, py - z.y); scaled(0, 0, PSC, () => drawPerson({ x: 0, y: 0, moving: false, phase: 0, flip: true, work: h.work }, look)); ctx.restore();
}
function helperIcons(h) {   // над головой — значки его работы, как в игре
  const cfg = S.helpers[h.id] || { stations: [] }, st = cfg.stations, fi = !cfg.replant ? '🧺' : cfg.seed === 'same' ? '🔁' : CROP[cfg.seed]?.e || '🧺';
  const ic = isRest() && !S.night ? [S.picnic === S.day ? '🧺' : REST.ico] : st.length ? st.map(k => k === 'field' ? (!cfg.zones.length ? '❓' : fi) : k === 'gh' && cfg.ghReplant && cfg.ghSeed !== 'same' ? CROP[cfg.ghSeed].e : STATIONS[k].ico) : [REST.ico]; if (h.broke) ic.push('💰');
  const c = iso(h.x, h.y), w = ic.length * 24 + 8, y = c.y - 146; rr(c.x - w / 2, y, w, 27, 11, 'rgba(255,253,246,.92)'); ic.forEach((e, i) => emoji(e, c.x - w / 2 + 16 + i * 24, y + 13.5, 17));
}
// помощник картинкой (tools/meshy/helper): листы как у фермера; по ферме ходит, бежит к покупателю, который заждался (h.run, решение пользователя 31.12), и с бонусом дома или пикника — на дальней дороге (h.jog). Кто нарисован — HELPER_LOOKS[i].pic; остальные пока прежние
const HMAN = ['vanya']; HMAN.forEach((k, i) => HELPER_LOOKS[i].pic = k);
const helperPic = h => { const k = h.look.pic; return k && L.man[k] && manPic(k) ? k : null; };
function helperMan(h, pose) {
  const who = helperPic(h); if (!who) { const k = h.look.pic; return !!(k && L.man[k]) && performance.now() < (h.wait0 ||= performance.now() + 8000); }   // картинка едет — кадр-другой подождёт, старого помощника не показываем
  const c = iso(h.x, h.y), now = performance.now(), act = k => manPic(who + k) && L.man[who + k], run = (h.run || h.jog) && h.moving && act('run'), q = run || L.man[who];
  const m = h.man ||= { x: c.x, y: c.y, d: h.flip ? 7 : 1, to: h.flip ? 7 : 1, t: 0, ph: 0, sit: 0, at: now, go: now };
  const u = c.x - m.x, v = (c.y - m.y) * 2, l = Math.hypot(u, v), dt = Math.min(100, now - m.at) / 1000; m.at = now; m.x = c.x; m.y = c.y; if (l > .05 && l < 90) { m.ph += l / (q.path * MAN.h); m.to = (Math.round(Math.atan2(u, v) / (Math.PI / 4)) + 8) % 8; }
  const busy = h.work > 0 && h.act; if (l > .05 || busy && h.work !== m.w) m.go = now; else if (!h.moving && !busy && !h.target && now - m.go > 700 && m.to > 1 && m.to < 7) m.to = m.to > 3 ? 7 : 1; m.w = h.work;   // без дела — лицом к нам
  if (pose) m.to = m.d > 3 ? 7 : 1; m.sit = pose ? Math.min(1, m.sit + dt / 1.25) : 0;
  if (m.d !== m.to && now - m.t > 45) { m.d = (m.d + ((m.to - m.d + 8) % 8 <= 4 ? 1 : 7)) % 8; m.t = now; }
  if (!START.on && now > 4000) { act('take'); act('sow'); act('run'); }
  if (pose && (m.d === 1 || m.d === 7)) { const a = act('sit'); if (a) { manDraw(MAN.im[who + 'sit'], a, Math.round(m.sit * (a.n - 1)), c, m.d === 1 ? 0 : 1); return true; } }
  if (busy) { const a = act(h.act), w = Math.min(.999, Math.max(0, 1 - h.work / h.workT)); if (a) { manDraw(MAN.im[who + h.act], a, h.act === 'sow' ? a.n + Math.floor(w * 8) : Math.floor(w * a.n), c, m.d); if (h.act === 'sow') seeds(c, m.d, (w - .3) / .7); return true; } }
  if (h.moving && !run && now - (h.sowT || -1e9) < 1500) { const a = act('sow'); if (a) { manDraw(MAN.im[who + 'sow'], a, Math.floor(m.ph % 1 * a.n), c, m.d); return true; } }   // сеет дальше — мешочек в руке
  if (!h.moving) m.ph = 0; manDraw(MAN.im[run ? who + 'run' : who], q, h.moving ? Math.floor(m.ph % 1 * q.n) : q.n, c, m.d); return true;
}
const drawHelper = h => { const pose = picPose(h); if (helperMan(h, pose)) { helperIcons(h); return; } if (pose === 'lie' || pose === 'talk') scaled(h.x, h.y, HK, () => drawHelperPose(h, pose, performance.now() / 1000)); else person(h, h.look, h, pose === 'sit'); helperBag(h); helperIcons(h); };
// помощник сеет — в руке тот же мешочек, семена летят на грядку; несёт его, пока идёт к следующей
function helperBag(h) { const t = performance.now() - (h.sowT || -1e9); if (t > 1500) return; const im = helperBag.im ||= Object.assign(new Image(), { src: L.bag.img }); if (!im.naturalWidth) return; const c = iso(h.x, h.y), f = h.flip ? -1 : 1, w = 27, k = w / im.naturalWidth; if (t < 500) seeds({ x: c.x, y: c.y }, h.flip ? 7 : 1, t / 500); ctx.drawImage(im, c.x + f * 17 - w / 2, c.y - 48, w, im.naturalHeight * k); }
const edgeA = v => v.y > ROAD + 5 ? 1 : v.x < VEDGE[0] + 5 ? Math.max(0, (v.x - VEDGE[0]) / 5) : v.x > VEDGE[1] - 5 ? Math.max(0, (VEDGE[1] - v.x) / 5) : 1;   // у края дороги покупатель появляется и тает (на площади ярмарки — нет)
// покупатель картинкой (tools/meshy/guest): 10 обликов — шаг и стойка с 8 сторон (5 рядов, влево — отражение), шестой ряд — садится на лавочку, встаёт теми же кадрами назад. Лист едет, только когда такой гость появился; не приехал совсем — прежний человечек
const GST = { im: {}, st: new WeakMap(), path: .58, SIT: 1.1 };   // path — путь за два шага в долях роста: гость идёт быстрее фермера, поэтому шаг шире
const gstPic = k => { let im = GST.im[k]; if (!im) { im = GST.im[k] = new Image(); im.onload = () => redraw(); im.onerror = () => { im.bad = 1; redraw(); }; im.src = L.gst[k].img; warmUp(im); } return im; };
const gstKey = v => { if (L.gst[v.g]) return v.g; const w = season().id === 'winter', busy = new Set([...visitors, ...fairFolk, ...tentMen()].map(o => o.g)), all = Object.keys(L.gst).filter(k => L.gst[k].when !== (w ? 's' : 'w')), free = all.filter(k => !busy.has(k)); return v.g = pick(free.length ? free : all); };
const gstSit = v => !v.sitting ? 0 : Math.max(0, Math.min(1, ((v.sit0 ??= v.sit) - v.sit - .3) / GST.SIT, v.sit / GST.SIT));   // 0 — стоит, 1 — сидит
function gstPose(v) {   // [кадр, ряд, отразить]
  const c = iso(v.x, v.y), now = performance.now(); let m = GST.st.get(v); if (!m) GST.st.set(v, m = { x: c.x, y: c.y, d: v.x < 0 ? 1 : 5, to: v.x < 0 ? 1 : 5, ph: Math.random(), t: 0 });
  const face = (x, y) => (Math.round(Math.atan2(x, y) / (Math.PI / 4)) + 8) % 8, u = c.x - m.x, w = (c.y - m.y) * 2, l = Math.hypot(u, w);
  if (l > .05) { if (l < 90) { m.ph += l / (GST.path * MAN.h); m.to = face(u, w); } m.x = c.x; m.y = c.y; }
  if (v.sitting) m.to = 7; else if (!v.moving && v.state === 'waiting') { const q = counterOf(v), p = iso(q.x + .5, q.y + .5); m.to = face(p.x - c.x, (p.y - c.y) * 2); }   // ждёт — лицом к прилавку
  else if (!v.moving && v.look2) { const p = iso(...v.look2); m.to = face(p.x - c.x, (p.y - c.y) * 2); }   // гость ярмарки смотрит на палатку, сцену или колесо
  if (m.d !== m.to && now - m.t > 45) { m.d = (m.d + ((m.to - m.d + 8) % 8 <= 4 ? 1 : 7)) % 8; m.t = now; }
  const s = m.d === 7 ? gstSit(v) : 0, f = m.d > 4; if (s > 0) return [Math.round(s * 11), 5, 1]; return [v.moving ? Math.floor(m.ph % 1 * 12) : 12, f ? 8 - m.d : m.d, f ? 1 : 0];
}
const gstSeen = v => { const V = viewRect(90), q = iso(v.x, v.y); return q.x >= V.x0 && q.x <= V.x1 && q.y >= V.y0 && q.y <= V.y1; };
const gstBusy = () => [...visitors, ...fairFolk, ...tentMen()].some(v => { if (!gstSeen(v)) return false; const m = GST.st.get(v), s = v.sitting && gstSit(v); return m && m.d !== m.to || v.sitting && (s > 0 && s < 1 || s === 0); });
const drawVisitor = v => {
  const a = edgeA(v); if (a <= 0) return; const k = gstKey(v), im = gstPic(k); ctx.globalAlpha = a; if (im.bad) { person(v, v.look, v.look, !!v.sitting); ctx.globalAlpha = 1; return; } if (!im.naturalWidth) { ctx.globalAlpha = 1; return; }
  const c = iso(v.x, v.y), q = L.gst[k], h = MAN.h, s = h / q.f, [n, r, f] = gstPose(v);
  ctx.fillStyle = 'rgba(39,47,72,.34)'; ctx.beginPath(); ctx.ellipse(c.x + h * .07, c.y - 1, h * .23, h * .085, 0, 0, 7); ctx.fill();
  ctx.imageSmoothingQuality = 'high'; ctx.save(); ctx.translate(c.x, c.y); if (f) ctx.scale(-1, 1); ctx.drawImage(im, n * q.w, r * q.h, q.w, q.h, -q.ax * s, -q.ay * s, q.w * s, q.h * s); ctx.restore(); ctx.globalAlpha = 1;
};
function drawMe() {
  const pp = iso(P.x, P.y); if (man(pp)) return; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(pp.x, pp.y, 13 * PSC, 6 * PSC, 0, 0, 7); ctx.fill(); scaled(P.x, P.y, PSC, () => drawPerson(P, PLAYER_LOOK));
}
const beast = (a, kind, extra, w, h, ax, ay, fn) => { const key = kind + animKey(a, extra); return { x: a.x, y: a.y, o: a, f: () => actImg(a, key, a.x, a.y, w, h, ax, ay, AK, () => fn({ ...a, x: 0, y: 0, phase: phaseOf(animKey(a, '')) }, 0)) }; };
// корова картинкой (tools/meshy/cow): 8 сторон × 12 кадров — шаг, оглядывается (40), ложится и спит (10), щиплет траву (6 кадров наклона + 10 жуёт); стоит она только по диагоналям — их четыре, зато кадров больше. Пока листы едут — прежняя. Стоящие коровы меняют кадр в общем такте (COWT мс), и карта ради них не перерисовывается: только клочки вокруг тех, у кого кадр сменился (cowPart, как грузовик в ride.js)
const COW = { u: 130, st: new WeakMap(), im: {} };   // u — сколько точек мира в единице модели (длина коровы ≈ .95)
const cowPic = k => { let im = COW.im[k]; if (!im && L.cow) { im = COW.im[k] = new Image(); im.onload = () => redraw(); im.src = L.cow[k].img; warmUp(im); } return im && im.complete && im.naturalWidth ? im : null; };
// овца (tools/meshy/sheep) — теми же кадрами и тем же кодом; листы s<стадия>_<движение>: 0 — только постригли (тёмная), 1, 2 — отрастает, 3 — пора стричь (белая, пышная). Держим только стадии, что сейчас в загоне, и следующую: все сразу — много памяти
const SHEEP = { u: 92, step: .197, w: new WeakMap() }, isSheep = c => c.wool != null, cowU = c => isPig(c) ? pigU(c) : birdK(c) ? BIRD.u[birdK(c)] : isSheep(c) ? SHEEP.u : COW.u, KIN4 = ['walk', 'look', 'graze', 'lie'];
const woolOf = c => c.wool < .15 ? 0 : c.wool < .5 ? 1 : c.wool < 1 ? 2 : 3, sheepSet = w => KIN4.map(k => cowPic('s' + w + '_' + k)).every(Boolean);
const sheepW = c => { const w = woolOf(c), o = SHEEP.w.get(c); if (o !== w && sheepSet(w)) { SHEEP.w.set(c, w); return w; } return o; };   // новая стадия — когда её листы доехали, до тех пор прежняя
function sheepTidy() { const on = new Set(); for (const c of sheepState) { const w = woolOf(c), o = SHEEP.w.get(c); on.add(w); on.add((w + 1) % 4); if (o != null) on.add(o); } if (sheepState.length) for (const w of on) sheepSet(w); for (const k in COW.im) if (k[0] === 's' && k[2] === '_' && !on.has(+k[1])) { COW.im[k].onload = null; COW.im[k].src = ''; delete COW.im[k]; } }
const sheepReady4 = c => sheepW(c) != null, kine = () => [...(cowsState.length && cowReady() ? cowsState : []), ...sheepState.filter(sheepReady4), ...flock().filter(birdReady), ...(pigReady() ? [...pigState, ...pigletState] : [])];
const cowReady = () => ['walk', 'look', 'graze', 'lie'].map(cowPic).every(Boolean);
const COWT = 100, cowNow = () => COW.time ?? performance.now();   // COW.time — остановить (проверки)
function cowPose(c) {   // [лист, кадр, сторона]
  if (birdK(c)) return birdPose(c); if (isPig(c)) return pigPose(c);
  const now = cowNow(), T = Math.floor(now / COWT), w = COW.st.get(c); if (w && !c.moving && w.tick === T) return w.pose; const q = cowNext(c, now, T), m = COW.st.get(c); if (isSheep(c)) q[0] = 's' + sheepW(c) + '_' + q[0]; m.tick = T; return m.pose = q;
}
function cowIdle(m, T) {   // m.q: что делает — b дышит, t хвост, l и r голову вбок; n — сколько тиков по 0,1 с
  let q = m.q; if (!q || T - q.t >= q.n || T < q.t) { const b = !q || q.k !== 'b', k = b ? 'b' : ['t', 'l', 'r'][Math.floor(Math.random() * 3)]; q = m.q = { k, t: T, n: b ? 36 * (1 + Math.floor(Math.random() * 3)) : k === 't' ? 12 : 32 + Math.floor(Math.random() * 14) }; }
  const i = T - q.t; if (q.k === 'b') return Math.floor(i / 3) % 12; if (q.k === 't') return 12 + i; return (q.k === 'l' ? 24 : 32) + Math.max(0, Math.min(7, i, q.n - 1 - i));
}
function cowNext(c, now, T) {
  const p = iso(c.x, c.y); let m = COW.st.get(c); if (!m) COW.st.set(c, m = { x: p.x, y: p.y, d: c.flip ? 7 : 1, to: c.flip ? 7 : 1, t: 0, ph: 0, dn: 0, at: now, o: Math.floor(Math.random() * 40) });
  const u = p.x - m.x, v = (p.y - m.y) * 2, l = Math.hypot(u, v); if (l > 90) { m.x = p.x; m.y = p.y; } else if (l > .4) { m.ph += l / (isSheep(c) ? SHEEP.step * SHEEP.u : .47 * COW.u); m.to = (Math.round(Math.atan2(u, v) / (Math.PI / 4)) + 8) % 8; m.x = p.x; m.y = p.y; }
  if (!c.moving && !(m.to & 1)) m.to = (m.to + (m.o & 1 ? 1 : 7)) % 8;   // остановилась — встаёт вполоборота
  if (m.d !== m.to && now - m.t > 110) { m.d = (m.d + ((m.to - m.d + 8) % 8 <= 4 ? 1 : 7)) % 8; m.t = now; }
  const eat = c.graze && !c.moving && !S.night && !(c.ly > 0), dt = Math.min(200, now - m.at); m.at = now; m.dn = Math.max(0, Math.min(1, m.dn + dt / 1400 * (eat ? 1 : -1)));   // dn — насколько опущена голова
  const d = m.d & 1 ? m.d : m.to & 1 ? m.to : (m.d + 1) % 8;
  // коровы и овцы спокойные (кадры — tools/meshy/cow/sprites.py, sheep/poses.py): опускают голову 1,4 с, жуют 2 с на круг; стоя дышат, изредка машут хвостом или плавно поворачивают голову
  if (m.dn >= 1) { m.q = null; m.gz ??= T; return ['graze', 10 + ((T - m.gz) >> 1) % 10, d]; } m.gz = null; if (m.dn > 0) { m.q = null; return ['graze', Math.min(9, Math.floor(m.dn * 10)), d]; }
  if (!c.moving && !S.night && !(c.ly > 0)) return ['look', cowIdle(m, T), d]; m.q = null;
  if (c.ly > 0 && !c.moving) return ['lie', c.ly >= 1 ? 9 : Math.floor(c.ly * 9), d];   // ночь: 9 кадров ложится, последний — спит, глаза закрыты
  return c.moving ? ['walk', Math.floor((m.ph % 1) * 12), m.d] : ['look', 0, d];
}
// ночью на своём месте корова ложится (c.ly: 0 — стоит, 1 — спит), утром сперва встаёт. Две из трёх поворачиваются мордой к нам. Кого не видно на экране — сразу в нужной позе
function cowSleep(dt) {
  for (const c of [...cowsState, ...sheepState]) { const m = COW.st.get(c), seen = m && cowNow() - m.at < 1500; if (!S.night) { if (c.ly > 0) { c.moving = false; c.ly = seen ? Math.max(0, c.ly - dt / .9) : 0; } continue; } if (c.moving) { c.ly = 0; continue; } if (c.ly >= 1) continue;
    if (!seen) { c.ly = 1; if (m) { m.dn = 0; m.d = m.to; } continue; }
    if (!(c.ly > 0) && m.o % 3 && (m.to === 3 || m.to === 5)) m.to = m.to === 3 ? 1 : 7; if (m.dn > 0 || m.d !== m.to) continue; c.ly = Math.min(1, (c.ly || 0) + dt / 1.3); }
}
function drawCowPic(c) {
  const u = cowU(c);
  const [k, n, d] = cowPose(c), q = L.cow[k]; COW.st.get(c).seen = k + n + d; const s = u / q.u, p = iso(c.x, c.y), a = d * Math.PI / 4;
  ctx.save(); ctx.translate(p.x + 5 - Math.sin(a) * u * .06, p.y - Math.cos(a) * u * .03); ctx.scale(1, .5); ctx.rotate(Math.atan2(Math.cos(a), Math.sin(a))); ctx.fillStyle = 'rgba(39,47,72,.34)'; ctx.beginPath(); ctx.ellipse(0, 0, u * .37, u * .2, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(COW.im[k], n % q.c * q.w, ((q.four ? d >> 1 : d) * q.rows + Math.floor(n / q.c)) * q.h, q.w, q.h, p.x - q.ax * s, p.y - q.ay * s, q.w * s, q.h * s);
}
function cowPart(full, t) {   // карта замерла: перерисовать только коров, у которых сменился кадр
  if (MAXV || START.on || !kine().length) return; const T = Math.floor(cowNow() / COWT); if (COW.tick === T) return; COW.tick = T; const V = viewRect(80), bs = [];
  for (const c of kine()) { const p = iso(c.x, c.y); if (p.x < V.x0 || p.x > V.x1 || p.y < V.y0 || p.y > V.y1) continue; const m = COW.st.get(c), old = m && m.pose, q = cowPose(c); if (!old || m.seen === q.join('')) continue;
    const u = cowU(c); bs.push([p.x - u * .74, p.y - u * .9, p.x + u * .74, p.y + u * .42]); }
  if (!bs.length) return; COW.parts = (COW.parts || 0) + 1; PASS = 'truck'; try { clipTo(bs, (q, all) => { SWAY.part = all; full(t); }); } finally { PASS = ''; SWAY.part = null; } SWAY.fresh();
}
// свиньи и поросята картинкой (tools/meshy/pig): идут — 8 сторон; оглядываются, ложатся и спят, едят из кормушки (20) — четыре по диагонали; катаются в луже (24) — мордой к нам, две. Грязь — отдельные листы m_ того же кроя: рисуются поверх с силой c.dirty и постепенно пропадают
// c: act — зачем пришла: 'mud' или 'eat', at — сколько секунд уже там, for — сколько пробудет, ly — насколько легла (0…1), dn — насколько опустила голову
const PIG = { u: 88, let: 48, fade: 90, keep: .33 }, isPig = c => pigState.includes(c) || pigletState.includes(c), pigU = c => c.s ? PIG.let : PIG.u;   // fade — за сколько секунд сходит грязь, keep — первую треть держится целиком
const PIGK = ['walk', 'look', 'lie', 'graze', 'mud', 'm_walk', 'm_look', 'm_lie', 'm_graze', 'm_mud'], pigReady = () => pigState.length > 0 && PIGK.map(k => cowPic('pig_' + k)).every(Boolean), pigMud = c => Math.round(Math.min(1, (c.dirty || 0) / (1 - PIG.keep)) * 20) / 20;
function pigPose(c) {
  const now = cowNow(), T = Math.floor(now / COWT), p = iso(c.x, c.y); let m = COW.st.get(c); if (m && !c.moving && m.tick === T) return m.pose; if (!m) COW.st.set(c, m = { x: p.x, y: p.y, d: c.flip ? 7 : 1, to: c.flip ? 7 : 1, t: 0, ph: 0, at: now, o: Math.floor(Math.random() * 40) });
  const u = p.x - m.x, v = (p.y - m.y) * 2, l = Math.hypot(u, v); if (l > 90) { m.x = p.x; m.y = p.y; } else if (l > .4) { m.ph += l / (.26 * pigU(c)); m.to = (Math.round(Math.atan2(u, v) / (Math.PI / 4)) + 8) % 8; m.x = p.x; m.y = p.y; }
  if (c.act && !c.moving) { if (c.face != null) m.to = c.face; } else if (!c.moving && !(m.to & 1)) m.to = (m.to + (m.o & 1 ? 1 : 7)) % 8;
  if (m.d !== m.to && now - m.t > 110) { m.d = (m.d + ((m.to - m.d + 8) % 8 <= 4 ? 1 : 7)) % 8; m.t = now; } m.at = now; m.tick = T;
  const d = m.d & 1 ? m.d : m.to & 1 ? m.to : (m.d + 1) % 8, g = '|' + pigMud(c), n = Math.floor((c.at || 0) * 10 + .01); let q;
  if (c.moving) q = ['walk', Math.floor((m.ph % 1) * 12), m.d]; else if (c.ly > 0) q = c.ly >= 1 && c.act === 'mud' ? ['mud', Math.floor(n / 1.5) % 24, d === 7 ? 7 : 1] : ['lie', c.ly >= 1 && S.night ? 9 : Math.min(8, Math.floor(c.ly * 9)), d];
  else if (c.dn > 0) q = ['graze', c.dn < 1 ? Math.floor(c.dn * 10) : 10 + (T >> 1) % 10, d]; else q = ['look', S.night || c.act ? 0 : cowIdle(m, T), d];
  if (q[0] !== 'look') m.q = null; q[0] = 'pig_' + q[0]; m.g = g; return m.pose = [...q, g];
}
function drawPigPic(c) {
  const u = pigU(c), [k, n, d, g] = cowPose(c), q = L.cow[k], s = u / q.u, p = iso(c.x, c.y), a = d * Math.PI / 4, w = .34, dirt = +g.slice(1); COW.st.get(c).seen = [k, n, d, g].join('');
  ctx.save(); ctx.translate(p.x + 3 - Math.sin(a) * u * .03, p.y - Math.cos(a) * u * .015); ctx.scale(1, .5); ctx.rotate(Math.atan2(Math.cos(a), Math.sin(a))); ctx.fillStyle = c.act === 'mud' && !c.moving ? 'rgba(46,26,14,.4)' : 'rgba(39,47,72,.34)'; ctx.beginPath(); ctx.ellipse(0, 0, u * w, u * .19, 0, 0, 7); ctx.fill(); ctx.restore();
  const r = q.dirs === 8 ? d : q.dirs === 4 ? d >> 1 : d === 7 ? 1 : 0, put = im => ctx.drawImage(im, n % q.c * q.w, (r * q.rows + Math.floor(n / q.c)) * q.h, q.w, q.h, p.x - q.ax * s, p.y - q.ay * s, q.w * s, q.h * s);
  ctx.imageSmoothingQuality = 'high'; put(COW.im[k]); const m = dirt > 0 && COW.im['pig_m_' + k.slice(4)]; if (m) { ctx.save(); ctx.globalAlpha *= dirt; put(m); ctx.restore(); }
}
// куры, петух, цыплята картинкой (tools/meshy/birds): идут — 8 сторон, остальное — четыре по диагонали: оглядываются (40), клюют (20), садятся (9) и спят (10-й), петух кукарекает (30), курица сидит в гнезде (40, две стороны). Клочки — вместе с коровами (cowPart)
// h: k — кто, act — 'peck' или 'crow' и at — сколько секунд уже длится, ly — насколько сел (0…1), nest — номер гнезда, в котором сидит
const BIRD = { u: { hen: 62, rooster: 66, chick: 31 }, cyc: { hen: .29, rooster: .29, chick: .44 }, kind: new WeakMap() };   // u — точек мира в единице модели, cyc — сколько единиц проходит за два шага
const birdK = h => BIRD.kind.get(h), flock = () => [...hensState, ...chicksState], BKEYS = { hen: ['walk', 'look', 'peck', 'lie', 'nest'], rooster: ['walk', 'look', 'peck', 'crow', 'lie'], chick: ['run', 'look', 'peck', 'lie'] };
const birdReady = h => { const k = birdK(h); return !!k && BKEYS[k].map(q => cowPic(k + '_' + q)).every(Boolean); };
const birdSort = () => { for (const h of hensState) { const k = h.rooster ? 'rooster' : 'hen'; if (birdK(h) !== k) { BIRD.kind.set(h, k); h.nest = h.go = h.act = null; } } for (const h of chicksState) if (!birdK(h)) BIRD.kind.set(h, 'chick'); };
const NESTS = () => [0, 1, 2].map(i => ({ x: HENP.fin[0] + 1.05, y: HENP.fin[1] + 2.3 + i * 1.45, d: i === 1 ? 7 : 1 }));   // три гнезда вдоль дальнего забора — помещаются и в самом маленьком дворике
function birdPose(h) {
  const now = cowNow(), T = Math.floor(now / COWT), k = birdK(h), p = iso(h.x, h.y); let m = COW.st.get(h); if (m && !h.moving && m.tick === T) return m.pose; if (!m) COW.st.set(h, m = { x: p.x, y: p.y, d: h.flip ? 7 : 1, to: h.flip ? 7 : 1, t: 0, ph: 0, at: now, o: Math.floor(Math.random() * 40) });
  const u = p.x - m.x, v = (p.y - m.y) * 2, l = Math.hypot(u, v); if (l > 90) { m.x = p.x; m.y = p.y; } else if (l > .4) { m.ph += l / (BIRD.cyc[k] * BIRD.u[k]); m.to = (Math.round(Math.atan2(u, v) / (Math.PI / 4)) + 8) % 8; m.x = p.x; m.y = p.y; }
  if (h.nest != null) m.to = NESTS()[h.nest].d; else if (!h.moving && !(m.to & 1)) m.to = (m.to + (m.o & 1 ? 1 : 7)) % 8;
  if (m.d !== m.to && now - m.t > (k === 'chick' ? 50 : 80)) { m.d = (m.d + ((m.to - m.d + 8) % 8 <= 4 ? 1 : 7)) % 8; m.t = now; }
  const d = m.d & 1 ? m.d : m.to & 1 ? m.to : (m.d + 1) % 8, a = Math.floor((h.at || 0) * 10 + .01); m.at = now; m.tick = T;
  return m.pose = h.moving ? k === 'chick' ? [k + '_run', Math.floor((m.ph % 1) * 12), m.d] : [k + '_walk', Math.floor((m.ph % 1) * 16), m.d]
    : h.ly > 0 ? h.ly < 1 ? [k + '_lie', Math.min(8, Math.floor(h.ly * 9)), d] : h.nest != null && !S.night ? ['hen_nest', (T + m.o) % 40, NESTS()[h.nest].d] : [k + '_lie', S.night ? 9 : 8, d]
    : h.act === 'peck' ? [k + '_peck', a % 20, d] : h.act === 'crow' ? ['rooster_crow', Math.min(29, a), d] : [k + '_look', S.night ? 0 : (T + m.o) % 40, d];
}
function drawBird(h) {
  const u = cowU(h), [k, n, d] = birdPose(h), q = L.cow[k], ny = h.nest != null ? h.ly || 0 : 0, s = u / q.u * (1 + ny * .1), p = iso(h.x, h.y), a = d * Math.PI / 4, up = h.nest != null ? u * (.04 - ny * .1) : 0; COW.st.get(h).seen = k + n + d;
  if (h.nest == null)   // в гнезде — ниже и чуть пышнее: под ней не должно быть пустого места
    { ctx.save(); ctx.translate(p.x + 2 - Math.sin(a) * u * .02, p.y - Math.cos(a) * u * .01); ctx.scale(1, .5); ctx.rotate(Math.atan2(Math.cos(a), Math.sin(a))); ctx.fillStyle = 'rgba(39,47,72,.34)'; ctx.beginPath(); ctx.ellipse(0, 0, u * .27, u * .16, 0, 0, 7); ctx.fill(); ctx.restore(); }
  const r = q.dirs === 8 ? d : q.dirs === 4 ? d >> 1 : d === 7 ? 1 : 0; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(COW.im[k], n % q.c * q.w, (r * q.rows + Math.floor(n / q.c)) * q.h, q.w, q.h, p.x - q.ax * s, p.y - up - q.ay * s, q.w * s, q.h * s);
}
function drawNest(o, h) {   // задняя половина, курица, передняя
  const im = cowPic('nest'); if (!im) { if (h) drawBird(h); return; } const q = L.cow.nest, s = BIRD.u.hen / q.u, p = iso(o.x, o.y), half = i => ctx.drawImage(im, i * q.w, 0, q.w, q.h, p.x - q.ax * s, p.y - q.ay * s, q.w * s, q.h * s);
  half(0); if (h) { drawBird(h); half(1); }
}
const BFRONT = () => R(itemOf('Скамейка 1'))[3] + .1;
const onBench = v => v.state === 'leaving' && v.y < BFRONT() && v.y > BFRONT() - 1.4 && ['Скамейка 1', 'Скамейка 2'].some(n => { const r = R(itemOf(n)); return v.x > r[0] && v.x < r[2] + .3; });   // сидит — всегда поверх лавочки
const atFair = p => fairUp() && !path.length && !p.moving && atCell(p, FAIR_SELL), inTentAt = (p, f) => { const { x, y } = p; [p.x, p.y] = tentAt(fairLast()); const c = iso(p.x, p.y); ctx.save(); ctx.beginPath(); ctx.rect(c.x - 200, c.y - 260, 400, 226); ctx.clip(); try { f(); } finally { ctx.restore(); Object.assign(p, { x, y }); } };   // за прилавком ярмарки: лицо — в открытом боку палатки
function actors() {   // все, кто ходит: { x, y, f }
  if (MAXV) return [{ x: P.x, y: P.y, o: P, f: drawMe }];
  const o = [], sh = inShop(); if (sh !== P) o.push({ x: P.x, y: P.y, o: P, f: atFair(P) ? () => inTentAt(P, drawMe) : drawMe });
  for (const h of helpers) if (h !== sh && !indoors(h)) { const f = () => drawHelper(h), w = fairOn() && !h.moving && !h.path.length && atCell(h, FAIR_HELP) && !atFair(P), z = w && R(itemOf('Палатка ' + fairLast())); o.push({ x: w ? z[0] + 1.8 : h.x, y: w ? z[1] + 1.05 : h.y, o: h, f: w ? () => inTentAt(h, f) : f }); }   // фермера за прилавком нет — на его месте помощник
  for (const v of visitors) if (!v.bench || v.sitting || v.x > VEDGE[0]) o.push({ x: v.x, y: onBench(v) ? BFRONT() : v.y, o: v, f: () => drawVisitor(v) });
  for (const v of [...fairFolk, ...tentMen()]) o.push({ x: v.zx ?? v.x, y: v.zy ?? v.y, o: v, f: v.zx == null ? () => drawVisitor(v) : () => { const c = iso(v.x, v.y); ctx.save(); ctx.beginPath(); ctx.rect(c.x - 90, c.y - 190, 180, 156); ctx.clip(); drawVisitor(v); ctx.restore(); } });   // продавец: ног из-под прилавка не видно
  birdSort(); if (hensState.length) NESTS().forEach((q, i) => { const h = hensState.find(h => h.nest === i && birdReady(h)); o.push({ x: q.x, y: q.y, o: h || q, f: () => drawNest(q, h) }); });
  for (const h of flock()) if (birdReady(h)) { if (h.nest == null) o.push({ x: h.x, y: h.y, o: h, f: () => drawBird(h) }); } else o.push(birdK(h) === 'chick' ? beast(h, 'c', '', 20, 18, 10, 14, q => drawChick(q, 0)) : beast(h, 'h', '0|' + (h.rooster ? 1 : 0), 34, 36, 17, 29, q => drawHen(q, 0)));
  for (const c of cowsState) o.push(cowReady() ? { x: c.x, y: c.y, o: c, f: () => drawCowPic(c) } : beast(c, 'w', c.graze ? 'g' : '', 64, 56, 32, 45, q => drawCow(q, 0)));
  if (pigReady()) for (const c of [...pigState, ...pigletState]) o.push({ x: c.x, y: c.y, o: c, f: () => drawPigPic(c) }); else {
  for (const c of pigState) { const d = Math.ceil((c.dirty || 0) * 3); o.push(beast(c, 'p', (c.graze ? 'g' : '') + (c.mud ? 'm' : '') + d, 48, 44, 24, 34, q => drawPig({ ...q, dirty: d / 3 }, 0))); }
  for (const c of pigletState) o.push(beast(c, 'l', '', 48, 44, 24, 34, q => drawPig(q, 0))); }
  for (const c of sheepState) o.push(sheepReady4(c) ? { x: c.x, y: c.y, o: c, f: () => drawCowPic(c) } : beast(c, 's', (c.graze ? 'g' : '') + woolOf(c), 48, 46, 24, 36, q => drawSheep({ ...q, wool: [0, .35, .7, 1][woolOf(c)] }, 0)));
  if (eastOpen() && S.bf && !tracHome()) { const T = S.bf.tr; o.push({ x: T.x, y: T.y, o: T, f: () => scaled(T.x, T.y, AK, () => drawTractor(T.x, T.y, T.t || 0, T.dir || 0)) }); }
  if (matveyHere()) o.push({ x: MATVEY.x, y: MATVEY.y, o: MATVEY, f: () => scaled(MATVEY.x, MATVEY.y, HK, drawMatvey), up: 0 });
  return o;
}
const tracHome = () => MAXV || !S.bf || Math.abs(S.bf.tr.x - BF.park.x) < .3 && Math.abs(S.bf.tr.y - BF.park.y) < .3;
// предметы и все живые: то, за чем кто-то стоит, рисуется после него (предмет e закрывает a, если a дальше его передних краёв)
const behindOf = (a, e) => a.x < e.r[2] && a.y < e.r[3] && (e.tap?.n === 'Лавка' || e.tap?.g === 'fair' || !(a.x >= e.r[0] && a.y >= e.r[1]));   // кто внутри лавки — за её прилавком
function folk(list, who) {   // who: true — все, 'back' — кто за рельсами, 'front' — кто перед ними
  const sh = list.filter(e => e.z < -1e5); if (sh.length) { sh.forEach(e => e.f()); list = list.filter(e => e.z >= -1e5); }   // тени деревьев лежат на земле: сначала они, никого не закрывают и порядок не путают
  const V = viewRect(150), A = actors().filter(a => { if (who === 'back' && a.y >= RIDE.ty || who === 'front' && a.y < RIDE.ty) return false; const c = iso(a.x, a.y); return c.x > V.x0 && c.x < V.x1 && c.y > V.y0 && c.y < V.y1 + 100; }).sort((a, b) => a.x + a.y - b.x - b.y);
  if (!A.length) { list.forEach(e => e.f()); return; }
  // bb — место на экране, если оно больше основания (передний забор загона идёт и по правой стороне)
  // предметы — в своём порядке; каждый живой — после того, перед чем стоит, и до того, что его закрывает. Предмет сдвигается, только если этого требует живой рядом и на экране предметы друг друга не задевают
  const N = [...list, ...A], n0 = list.length, B = N.map((e, i) => { if (i >= n0) { const c = iso(e.x, e.y); return [c.x - 26, c.y - 130, c.x + 26, c.y + 8]; } const r = e.bb || e.r, m = r[4] ? 100 : 12; return [(r[0] - r[3]) * 32 - m, (r[0] + r[1]) * 16 - (e.tap?.g === 'fair' ? 560 : r[4] || e.tap?.t === 'b' ? 330 : 150), (r[2] - r[1]) * 32 + m, (r[2] + r[3]) * 16 + 20]; });
  const near = (i, j) => B[i][0] < B[j][2] && B[j][0] < B[i][2] && B[i][1] < B[j][3] && B[j][1] < B[i][3], seen = new Uint8Array(N.length), O = [], hide = A.map((a, k) => list.map((e, i) => near(n0 + k, i) ? behindOf(a, e) ? 1 : 2 : 0));   // 1 — предмет закрывает живого, 2 — живой перед предметом
  const go = i => { if (seen[i]) return; seen[i] = 1;
    if (i < n0) { for (let j = 0; j < i; j++) if (!seen[j] && near(i, j) && !hide.some(h => h[j] === 1 && h[i] === 2)) go(j);   // дом, человек, дерево: дерево ждёт человека, а не тянет его под дом
      for (let k = 0; k < A.length; k++) if (hide[k][i] === 1) go(n0 + k); }
    else { const k = i - n0; for (let j = 0; j < k; j++) if (!seen[n0 + j] && near(i, n0 + j) && !hide[k].some((v, q) => v === 1 && hide[j][q] === 2)) go(n0 + j); for (let j = 0; j < n0; j++) if (hide[k][j] === 2) go(j); } O.push(i); };
  for (let i = 0; i < N.length; i++) go(i);
  const put = a => { const up = a.up ?? deckUp(a.x, a.y); if (up) { ctx.save(); ctx.translate(0, -up); a.f(); ctx.restore(); } else a.f(); };
  for (const i of O) i < n0 ? N[i].f() : put(N[i]);
}
const gameStill = () => [];   // награды-украшения (S.decor) на новой карте пока не показываем — решение пользователя 27.12; в сохранении они целы
// земля: где можно строить (пунктир и замок), закрытые зоны (верёвка и табличка), плед пикника, отметка цели
const planOf = () => items.filter(it => { const k = KEYOF[it.n]; return k && !on(it) && it.n !== 'Зал' && it.n !== 'Вокзал' && it.n !== 'Гараж' && (k !== 'hive' || groveZ()) && (!zoneItem(it) || zoneOpen(zoneItem(it))); });
const planKey = it => it.n === 'Мельница' && UPG('clear') < 1 || (it.n === 'Молочный дом' || it.n === 'Пекарня') && UPG('clear') < 2 ? 'clear' : KEYOF[it.n];
const dash = (r, fill, w = 2) => { ctx.setLineDash([9, 8]); poly([iso(r[0], r[1]), iso(r[2], r[1]), iso(r[2], r[3]), iso(r[0], r[3])], fill); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = w; ctx.stroke(); ctx.setLineDash([]); };
// куда подойти забрать готовое: клетка у постройки подсвечена на земле, готово — ярче (места — PICKUP и PROD игры)
function drawPicks() {
  for (const p of pickupSpots()) { const x = big(p.x) * MS, y = big(p.y) * MS, m = .22, c = iso(x + 1, y + 1);
    poly([iso(x + m, y + m), iso(x + 2 - m, y + m), iso(x + 2 - m, y + 2 - m), iso(x + m, y + 2 - m)], p.ready ? 'rgba(255,214,90,.5)' : 'rgba(255,240,190,.24)'); ctx.lineJoin = 'round'; ctx.strokeStyle = p.ready ? '#fff3b8' : 'rgba(255,250,225,.75)'; ctx.lineWidth = p.ready ? 3.4 : 2.4; ctx.stroke();
    ctx.fillStyle = p.ready ? 'rgba(150,95,20,.6)' : 'rgba(120,90,50,.32)'; ctx.beginPath(); ctx.ellipse(c.x - 7, c.y + 1, 4.6, 2.8, 0, 0, 7); ctx.ellipse(c.x + 7, c.y - 2, 4.6, 2.8, 0, 0, 7); ctx.fill(); }
}
function drawPlans() {
  if (MAXV) return;
  for (const it of planOf()) { const r = R(it), k = planKey(it), [x, y] = mid(r), c = iso(x, y); if (k === 'clear') continue; dash(r, 'rgba(255,255,255,.1)'); ctx.globalAlpha = .55; emoji(PROD[KEYOF[it.n]]?.ico || UPGRADES[KEYOF[it.n]].ico, c.x - 14, c.y - 6, 27); ctx.globalAlpha = .95; emoji('🔒', c.x + 18, c.y - 5, 18); ctx.globalAlpha = 1; }
  for (const it of L.items) if (it.t === 'f' && it.g !== 'bf' && !FC.some(c => c.it === it && own(c)) && (it.g === 'beds' || zoneOpen(zoneItem(it)))) { dash(R(it), 'rgba(255,255,255,.08)'); const c = iso(...mid(R(it))); emoji('🔒', c.x, c.y - 4, 20); }
  if (UPG('orchard') || groveZ()) TREEC.forEach((t, n) => { if (S.trees[n]?.kind) return; const c = iso(t.cx, t.cy); ctx.beginPath(); ctx.ellipse(c.x, c.y, 34, 17, 0, 0, 7); if (treeOpen(n)) { ctx.fillStyle = '#8a5a36'; ctx.fill(); } else { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = .5; emoji(TREES[slotKind(n)].e, c.x, c.y - 6, 24); ctx.globalAlpha = 1; } });
  if (!zoneOpen(FUTURE[0]) || FUTURE.some(Z => !zoneOpen(Z))) drawZoneRopes();
  for (const Z of FUTURE) if (!zoneOpen(Z)) { const [x, y] = Z.sign; scaled(x + .5, y + .5, 2, () => drawZoneSign({ Z, x, y })); }
  if (S.picnic === S.day && !S.night) scaled(PICNIC.x + .5, PICNIC.y + .5, HK, drawPicnic);
  drawPicks();
  if (tasks.length) tasks.forEach((q, i) => { if (i && !q.q) return; if (inBooth(big(q.x), big(q.y))) { if (!i) boothRing(); return; } const x = big(q.x) * MS, y = big(q.y) * MS, m = i ? .2 : .2 + Math.sin(performance.now() / 160) * .06; if (i) ctx.setLineDash([7, 5]); poly([iso(x + m, y + m), iso(x + 2 - m, y + m), iso(x + 2 - m, y + 2 - m), iso(x + m, y + 2 - m)], null); ctx.strokeStyle = i ? 'rgba(255,255,255,.85)' : '#fff'; ctx.lineWidth = i ? 2.4 : 3; ctx.stroke(); ctx.setLineDash([]); });
}
// фермер идёт к лавке: клетка за прилавком не видна — мигает рамка вокруг всей лавки
function boothRing() { const m = .3 + Math.sin(performance.now() / 160) * .08, [x0, , x1, y1] = BOOTH.map(v => v * MS), y0 = boothTop() * MS; poly([iso(x0 - m, y0 - m), iso(x1 + m, y0 - m), iso(x1 + m, y1 + m), iso(x0 - m, y1 + m)], null); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke(); }
// над миром: полоски роста, облачка «готово», значки улучшений, корзинки покупателей, цифры
const topPt = (n, dz = 0) => {   // точка над крышей блока карты
  const it = itemOf(n), [x0, y0, x1, y1] = R(it), m = iso((x0 + x1) / 2, (y0 + y1) / 2), A = L.sprites && L.sprites[it.n]; if (!on(it)) return { x: m.x, y: m.y - 34 - dz }; if (it.n === 'Лавка') return { x: m.x, y: m.y - 215 - dz };
  const Q = A && (A.stages ? A.stages[stgN(A.key || 'house', A.stages.length, 0)] : A); if (!Q) return { x: m.x, y: m.y - 90 - dz }; const dw = (x1 - x0) * 32 / (Q.span || A.span), dh = dw * (Q.ratio || A.ratio), S0 = iso(x1, y1); return { x: S0.x + (.5 - Q.ax) * dw, y: S0.y - Q.ay * dh - 4 - dz };
};
function bars() {   // [x, y, доля, цвет]
  const o = [], c2 = isWinter() ? '#a9cbe8' : '#9be15d', cell = (s, p, col) => { if (p.crop && p.prog < 1) { const c = iso(big(s.x) * MS + 1, big(s.y) * MS + 1); o.push([c.x, c.y + 14, p.prog, col]); } };
  S.plots.forEach((p, i) => cell(PLOT_SLOTS[i], p, c2)); S.fl.forEach((p, i) => cell(FL_SLOTS[i], p, '#9be15d'));
  S.trees.forEach((v, i) => { if (!v.kind || treeReady(v) || !treeOpen(i)) return; const c = iso(TREEC[i].cx, TREEC[i].cy); if (v.grow < 1) o.push([c.x, c.y + 12, v.grow, '#9be15d']); else if (treeSeason(v.kind) || v.fruit > 0) o.push([c.x, c.y + 12, v.fruit, '#ffb35c']); });
  for (const k in PROD) { const st = S.prod[k]; if (!S.up[k] || !prodQ(k)) continue; const c = iso(PROD[k].spot.x, PROD[k].spot.y); if (PROD[k].multi) kOf().forEach((b, i) => { if (b.cur) o.push([c.x, c.y - 14 + i * 11, Math.min(1, b.cur.t / DAIRY[b.cur.r].time), '#ffd34d']); });
    else o.push([c.x, c.y - 14, st.q ? st.t / PROD[k].time : st.s?.q ? st.s.t / SUGAR.time : st.o?.q ? st.o.t / OIL.time : 0, '#ffd34d']); }
  if (S.up.bakery) S.bake.ov.forEach((b, i) => { if (b) { const c = iso(BAKE_SPOT.x, BAKE_SPOT.y); o.push([c.x, c.y + 26 + i * 11, Math.min(1, b.t / BAKE[b.r].time), '#ffd34d']); } });
  [0, 1].forEach(k => { const a = S.gh.slice(k * 6, k * 6 + 6).filter(p => p.crop && p.prog < 1); if (!a.length) return; const c = iso(GH_SLOTS[k * 6].x, GH_SLOTS[k * 6].y); o.push([c.x, c.y - 14, Math.max(...a.map(p => p.prog)), '#9be15d']); });
  return o;
}
let CAP = null; const bub0 = drawBubbleAt, first = o => GOODS[Object.keys(o).find(g => o[g])]?.e || '';
drawBubbleAt = (c, text, ok) => { if (CAP) { CAP.push([text, ok]); return; } bub0(c, text, ok); };
const said = f => { CAP = []; try { f(); return CAP; } finally { CAP = null; } };   // что сказало бы облачко игры — без её старых координат
function bubbles() {   // [x, y, текст, готово ли]
  const o = [], put = (n, t, ok, dz = 0) => { const q = topPt(n, dz); o.push([q.x, q.y, t, ok]); };
  for (const [f, n] of [[drawCoopBubble, 'Курятник'], [drawBarnBubble, 'Коровник'], [drawFoldBubble, 'Овчарня'], [drawStyBubble, 'Свинарник'], [drawRestoBubble, 'Зал']]) for (const [t, ok] of said(f)) put(n, t, ok);
  if (S.up.bakery) { const n = bakeOut(); if (n) put('Пекарня', first(S.bake.out) + n, true); else if (!bakeBusy() && !S.night && bakeHave(S.bake.sel) > 0) put('Пекарня', GOODS[S.bake.sel].e + '?', false); }
  for (const [k, n, cnt] of [['hive', 'Ульи', () => hiveOut()], ['kitchen', 'Кухня', () => kitOut()], ['winery', 'Винодельня', () => wineOut()], ['weave', 'Ткацкая', () => weaveOut()], ['floral', 'Букеты', () => floralOut()], ['press', 'Пресс', () => pressOut()]]) if (S.up[k] && cnt()) put(n, (k === 'hive' ? S.hive.comb ? GOODS.comb.e : GOODS.honey.e : first(S[k].out)) + cnt(), true);
  { const c = iso(...mid(R(itemOf('Почтовый ящик')))); if (S.order && (!S.order.seen || orderReady())) o.push([c.x, c.y - 100, orderReady() ? '📦✔' : '✉️', orderReady()]); }
  for (const k in PROD) if (S.up[k]) { const n = k === 'mill' ? 'Мельница' : 'Молочный дом'; if (prodOut(k)) put(n, prodOutE(k) + prodOut(k), true); else if (!prodQ(k) && !S.night) put(n, GOODS[PROD[k].in].e + '?', false); }
  if (!S.night) TREEC.forEach((q, i) => { if (!emptyPit(i)) return; const c = iso(q.cx, q.cy); o.push([c.x, c.y - 16, '🌱?', false]); });   // пустая лунка сада: её часто закрывает крона дерева впереди
  [0, 1].forEach(k => { const a = S.gh.slice(k * 6, k * 6 + 6).filter(p => p.crop && p.prog >= 1); if (a.length) put('Теплица ' + (k + 1), CROP[a[0].crop].e + a.length * GH_YIELD, true); });
  return o;
}
const emptyPit = i => treeOpen(i) && !!S.trees[i] && !S.trees[i].kind;
function treeTap(u, v, g) {   // какое дерево под пальцем: пустая лунка — раньше неспелой кроны, что её закрывает; дальше — картинка, потом просвет между кроной и корнями (по столбу дерева, ближнее — первое)
  if (!UPG('orchard') && !groveZ()) return -1; const at = TREEC.map((q, i) => ({ i, c: iso(q.cx, q.cy) })), hit = Array.isArray(g) ? g[1] : -1;
  if (hit < 0 || !treeReady(S.trees[hit])) { const e = at.find(({ i, c }) => emptyPit(i) && Math.abs(u - c.x) < 36 && v > c.y - 66 && v < c.y + 18); if (e) return e.i; }
  if (hit >= 0 || g) return hit; const s = at.filter(({ i, c }) => treeOpen(i) && S.trees[i]?.kind && S.trees[i].grow >= .5 && Math.abs(u - c.x) < 34 && v > c.y - 120 && v < c.y + 12).sort((a, b) => b.c.y - a.c.y)[0]; return s ? s.i : -1;
}
const BK2 = 1.6; let BADG = [];
function badges() { if (!S.night) return []; const o = [], done = new Set(); for (const g of BADGE_GROUPS) { g.keys.forEach(k => done.add(k)); const ks = g.keys.filter(upAvail); if (ks.length) o.push({ keys: ks, group: g, ...g.at() }); }
  for (const k in UPGRADES) if (!done.has(k) && upAvail(k)) { const s = upSpot(k); if (s) { const c = iso(s.x, s.y); o.push({ keys: [k], x: c.x, y: c.y - (s.h || 40) }); } } return o; }
const barFill = (x, y, f, col) => rr(x - 23.4, y + 1.6, 46.8 * f, 5.8, 2.9, col);
// карта замерла: полоски заполняются прямо на готовой картинке — серединка заливается заново, контур не трогаем.
// Над полоской облачко, корзинка гостя или метка дела — такую не трогаем: её обновит полный кадр (gameSig, шаг 5%)
const BWAS = new Map();   // какой полоска нарисована сейчас: не сдвинулась на полточки — не трогаем (иначе край темнеет)
const barKey = b => Math.round(b[0]) + ',' + Math.round(b[1]);
function barCover(bs) { const o = bubbles().map(b => [b[0], b[1] - 20, 75, 60]); for (const v of visitors) { const c = iso(v.x, v.y); o.push([c.x, c.y - 70, 90, 115]); } for (const q of tasks) if (q.q) { const c = iso(big(q.x) * MS + 1, big(q.y) * MS + 1); o.push([c.x, c.y - 53, 50, 32]); }
  return new Set(bs.filter(b => o.some(([x, y, w, h]) => Math.abs(b[0] - x) < w && Math.abs(b[1] - y) < h)).map(barKey)); }
function barsPart() {
  if (MAXV || zoom <= .34) return; const V = viewRect(60), bs = bars().filter(b => b[0] > V.x0 && b[0] < V.x1 && b[1] > V.y0 && b[1] < V.y1); if (!bs.length) return; const cov = barCover(bs); setWorld();
  for (const b of bs) if (!cov.has(barKey(b))) { const [x, y, f, col] = b, k = x + ',' + y; if (Math.abs(f - (BWAS.get(k) ?? 9)) * 46.8 * zoom * dpr < .5) continue; BWAS.set(k, f); rr(x - 24.2, y + .8, 48.4, 7.4, 3.7, INK); barFill(x, y, f, col); }
}
function drawAbove(t) {
  if (MAXV) return; const V = viewRect(60), vis = (x, y) => x > V.x0 && x < V.x1 && y > V.y0 && y < V.y1;
  LITE.paint();   // свет времени суток — под полосками и облачками; light.js
  if (zoom > .34) for (const [x, y, f, col] of bars()) if (vis(x, y)) { rr(x - 25, y, 50, 9, 4.5, INK); barFill(x, y, f, col); if (!PASS && ctx === MAIN_CTX) BWAS.set(x + ',' + y, f); }
  if (zoom > .34) tasks.forEach(q => { if (!q.q) return; const c = iso(big(q.x) * MS + 1, big(q.y) * MS + 1), e = q.crop === 'sapling' ? '🌱' : q.crop ? CROP[q.crop].e : '🧺'; rr(c.x - 19, c.y - 72, 38, 38, 19, 'rgba(255,253,246,.85)'); emoji(e, c.x, c.y - 53, 28); });
  const at = (x, y, k, f) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); f({ x: 0, y: -12 }); ctx.restore(); };
  for (const [x, y, s, ok] of bubbles()) if (vis(x, y)) at(x, y, 1.7, c => bub0(c, s, ok));
  BADG = badges(); badgeHits = BADG; for (const b of BADG) if (vis(b.x, b.y)) at(b.x, b.y, BK2, () => { const ok = b.keys.some(k => S.coins >= UPGRADES[k].cost(S.up[k])), R0 = BADGE_R; ctx.globalAlpha = ok ? 1 : .75; circle(0, 2, R0, ok ? '#2a7a27' : '#5e5040'); circle(0, 0, R0, ok ? '#45b041' : '#8a7a63'); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.beginPath(); [[0, -7.5], [7, .5], [3, .5], [3, 7], [-3, 7], [-3, .5], [-7, .5]].forEach(([u, v], i) => i ? ctx.lineTo(u, v) : ctx.moveTo(u, v)); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.globalAlpha = 1; });
  for (const v of visitors.slice().sort((a, b) => a.x + a.y - b.x - b.y)) if (edgeA(v) >= 1) scaled(v.x, v.y, 1.7, () => { const c = iso(v.x, v.y); ctx.translate(0, -6); drawBubble(v); void c; });
  for (const f of floats) { const c = iso(f.x, f.y); ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2); drawRich(f.text, c.x, c.y - 84 - f.t * 50, 29, '#ffe066', 'rgba(40,25,10,.85)'); ctx.globalAlpha = 1; }
  void t;
}
// что поменялось на карте само (облачка, полоски, ночь) — раз в полсекунды сверяется; кто двигается в кадре — кадр нужен сразу, но не чаще 30 раз в секунду. Люди (folkSig) — столько, сколько выбрано движком «30 кадров»: они входят в motionSig
const gameSig = () => { if (MAXV) return 0; let h = (S.night ? 7 : 0) + visitors.length * 3 + S.trees.length; const add = v => { for (const c of String(v)) h = (h * 31 + c.charCodeAt(0)) % 1e9; }; for (const b of bubbles()) add(b[2]); { const bs = bars(), cov = barCover(bs); for (const b of bs) { add(barKey(b)); if (cov.has(barKey(b))) add(Math.floor(b[2] * 20)); } } for (const v of visitors) add(v.state + v.slot); for (const p of pickupSpots()) add(p.ready ? 1 : 0); add(worldKey()); add(LITE.sig()); if (fairOn()) for (let k = 1; k < 9; k++) add(fairGoods('Палатка ' + k)); return h; };
const movers = () => MAXV ? [] : [...helpers, ...visitors, ...fairFolk, ...hensState, ...chicksState, ...cowsState, ...pigState, ...pigletState, ...sheepState, ...(S.bf && eastOpen() ? [S.bf.tr] : [])];
const folkSig = () => { if (MAXV) return 0; const V = viewRect(90); let s = 0, k = 1.3; for (const o of [...helpers, ...visitors, ...fairFolk]) { const q = iso(o.x, o.y); k += .61; if (q.x >= V.x0 && q.x <= V.x1 && q.y >= V.y0 && q.y <= V.y1) s += o.x * k + o.y * (k + 1.7); } return s; };
function actSig() { const V = viewRect(90); let s = 0, k = 1.3; if (!MAXV && wheelOn()) { const r = R(itemOf('Колесо (площадка)')), a = iso(r[0], r[3]), b = iso(r[2], r[1]); if (b.x > V.x0 && a.x < V.x1 && iso(r[2], r[3]).y > V.y0 && iso(r[0], r[1]).y - 520 < V.y1) s += Math.floor(performance.now() / 33) % 9973; }   // колесо в кадре крутится — нужен новый кадр
  for (const o of movers()) { const q = iso(o.x, o.y); k += .61; if (q.x >= V.x0 && q.x <= V.x1 && q.y >= V.y0 && q.y <= V.y1) s += o.x * k + o.y * (k + 1.7) + (o.graze || o.peck ? k * .37 : 0) + (o.nest != null ? k * .53 : 0) + (o.work > 0 ? Math.round(Math.sin(o.work * 30) * 3) * .1 : 0); } for (const v of [...visitors, ...fairFolk, ...tentMen()]) if (GST.st.has(v) && gstSeen(v)) { const p = gstPose(v); k += .37; s += (p[0] + p[1] * 13 + p[2] * 78) * k * .01; } return s; }
const lively = () => { const V = viewRect(90); return movers().some(o => { if (!o.moving) return false; const q = iso(o.x, o.y); return q.x >= V.x0 && q.x <= V.x1 && q.y >= V.y0 && q.y <= V.y1; }); };
let WK = '', PK2 = ''; const worldKey = () => MAXV ? 'max' : JSON.stringify(S.up) + farmLevel() + ',' + S.trees.map(v => v.kind ? 1 : 0).join('') + S.plots.length + ',' + S.fl.length + fairSeen() + fairUp() + archStage();
function freshWorld() {   // построили или купили — карта пересобирается; земля перепекается, только если изменились дорожки
  const k = worldKey(); if (k === WK) return; WK = k; penFit(false); if (!MAXV) PSET = findPaths(); world(false); if (!MAXV) for (const o of [P, ...helpers]) if (o && Number.isFinite(o.x) && !findPath(o.x, o.y, HOME.x, HOME.y)) { o.x = HOME.x + .5; o.y = HOME.y + .5; if (o === P) setTasks([]); else o.path = []; }   // стоял там, откуда теперь не выйти (за рекой, на путях), — возвращается к дому
  applyYard(); applyPasture(); const p = [...PSET].sort().join(';'); if (p !== PK2) { PK2 = p; GCH.clear(); GFAR.clear(); GLOW.clear(); gLeft = null; G.g1 = null; }
}
// ====== часть 4 — места, люди, покупатели, поля и машины по правилам игры
const VEDGE = [-40, 30]; Object.defineProperty(VEDGE, 0, { get: () => fairSeen() ? -49 : -40 }); Object.defineProperty(window, 'VOUT', { get: () => VEDGE[0], configurable: true });   // с ярмаркой гости появляются левее — за колесом обозрения, а не рядом с ним
 window.BFK = MS; window.REST_DX = [[2, 0], [-2, 0], [0, 2], [2, 2], [-2, 2], [4, 0]];
// место у фасада: ближняя к середине переднего края свободная клетка, лучше на дорожке; у каждого дела своя клетка
const USED = new Set(), PCELL = (x, y) => PC.has(x + ',' + y);
function spotAt(fx, fy, o = {}) { let b = null, bd = 1e9; for (let y = Math.floor(fy) - 5; y <= fy + 5; y++) for (let x = Math.floor(fx) - 6; x <= fx + 6; x++) { if (!cok(x, y) || USED.has(x + ',' + y) || FAT.has(x * MS + ',' + y * MS)) continue; const d = Math.hypot(x + .5 - fx, y + .5 - fy) + (PCELL(x, y) ? 0 : o.grass ?? 1.1) + (y < fy - .6 ? 2 : 0); if (d < bd) { bd = d; b = [x, y]; } } if (!b) b = [Math.floor(fx), Math.floor(fy)]; if (!o.share) USED.add(b.join()); return { x: b[0] * MS + 1, y: b[1] * MS + 1 }; }
const spotOf = (n, dx = 0, o) => { const r = BG(R(itemOf(n))); return spotAt((r[0] + r[2]) / 2 + dx, r[3] + .5, o); }, cellPt = (x, y) => ({ x: x * MS + 1, y: y * MS + 1 });
{ const s = BG(R(itemOf('Лавка')));   // фермер и помощник стоят внутри лавки, у самого прилавка; место второго — позади неё
  Object.assign(COUNTER, cellPt(s[2] - 1, s[3] - 1)); Object.assign(COUNTER2, COUNTER); Object.assign(STATIONS.stall.idle, cellPt(s[0], s[3] - 1)); for (let y = s[1]; y < s[3]; y++) for (let x = s[0]; x < s[2]; x++) USED.add(x + ',' + y); Object.assign(CLERK2, cellPt(s[0] - 1, s[1] - 1)); for (const c of [COUNTER, STATIONS.stall.idle, CLERK2]) USED.add(big(c.x) + ',' + big(c.y)); Object.assign(CNT_OFF, { x: .5, y: .5 });
  const S0 = [[-5.2, 31.2], [-3.3, 31.4], [-1.4, 31.4], [.4, 31.9], [2.2, 32.4]], S1 = [[-7.2, 31.3], [-9.1, 31.5], [-11, 31.5], [-12.9, 32.2], [-14.8, 32.4]]; QUEUE_SLOTS.forEach((q, i) => Object.assign(q, { x: S0[i][0], y: S0[i][1] })); QUEUE_SLOTS2.forEach((q, i) => Object.assign(q, { x: S1[i][0], y: S1[i][1] }));
  Object.assign(STALL2, { x: s[0] * MS, y: s[1] * MS }); Object.assign(SEASON_SPOT, spotOf('Сезонная лавка', 0, { share: true })); }
{ const b1 = R(itemOf('Скамейка 1')), b2 = R(itemOf('Скамейка 2')); [[b1, .454], [b1, .83], [b2, .454], [b2, .64], [b2, .83]].forEach(([b, u], i) => Object.assign(BENCHES[i], { x: b[0] + (b[2] - b[0]) * u - .5, y: b[3] - .75 })); }
Object.assign(HOME, spotOf('Дом', .3)); Object.assign(REST.idle, HOME); STATIONS.field.idle = spotAt(4.5, 6.4);
// у этих середина фасада закрыта деревом, забором или товаром у стены — место на видной клетке рядом (проверка — tests/pickup.js)
const CLEAR = { coop: [3, -2], hive: [9, -14], press: [-19, -4], winery: [23, -12], dairy: [23, 12] }, clearAt = k => { USED.add(CLEAR[k].join()); return cellPt(...CLEAR[k]); };
for (const [o, n, dx, k] of [[BAKE_SPOT, 'Пекарня', 0, 'bakery'], [COOP_SPOT, 'Курятник', 0, 'coop'], [BARN_SPOT, 'Коровник', 0, 'barn'], [FM_SPOT, 'Кормоцех', 0], [PRESS_SPOT, 'Пресс', 0, 'press'], [FLORAL_SPOT, 'Букеты', 0, 'floral'], [KITCHEN_SPOT, 'Кухня', 0, 'kitchen'], [WINE_SPOT, 'Винодельня', 0, 'winery'], [WEAVE_SPOT, 'Ткацкая', 0, 'weave'], [STY_SPOT, 'Загон свиней', 0, 'pigs'], [FOLD_SPOT, 'Загон овец', 0, 'sheep'], [HIVE_SPOT, 'Ульи', 0, 'hive'], [RESTO_SPOT, 'Веранда', 0]]) {
  const f = CLEAR[k] ? clearAt(k) : k === 'barn' ? spotAt(11, 3.6) : spotOf(n, dx); Object.assign(o, f); if (k) STATIONS[k].idle = { ...f }; }
{ const m = spotOf('Мельница'), d = clearAt('dairy'); Object.defineProperty(PROD.mill, 'spot', { value: m }); Object.defineProperty(PROD.dairy, 'spot', { get: () => d }); STATIONS.mill.idle = { ...m }; STATIONS.dairy.idle = { ...d }; }
[0, 1].forEach(k => { const g = spotOf('Теплица ' + (k + 1)); Object.assign(k ? GH2_IDLE : GH_IDLE, g); if (!k) STATIONS.gh.idle = { ...g }; for (let i = 0; i < 6; i++) Object.assign(GH_SLOTS[k * 6 + i], { x: g.x + i * .01, y: g.y }); });   // шесть грядок внутри: дело у двери, место у каждой своё
ghAt = (x, y) => GH_SLOTS.findIndex(s => Math.abs(s.x - x) < .001 && s.y === y);
const TREEC = []; { const it = itemOf('Деревья'), [x0, y0] = R(it), st = it.step; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) TREEC[treeNo(r, c)] = { cx: x0 + (c + .5) * st, cy: y0 + (r + .5) * st }; TREEC.forEach((t, i) => Object.assign(ORCHARD_SLOTS[i], spotAt(t.cx / MS + .2, t.cy / MS + 1, { grass: 0 }), t)); STATIONS.orchard.idle = spotAt(-20, -6.5); STATIONS.flowers.idle = spotAt(-7.5, -11); }
orchardAt = (x, y) => ORCHARD_SLOTS.findIndex((s, i) => sameCell(s, x, y) || big(TREEC[i].cx) === big(x) && big(TREEC[i].cy) === big(y));
Object.assign(MAIL_SPOT, spotOf('Почтовый ящик')); { const t = R(itemOf('Доска почёта')); Object.assign(TROPHY, { x: t[0], y: t[1] }); const m = R(itemOf('Почтовый ящик')); Object.assign(MAIL, { x: m[0], y: m[1] }); }
{ const w = [[3, 13], [2, 13], [1, 13], [4, 12], [0, 12], [4, 13]]; Object.assign(PICNIC, cellPt(2, 12)); PIC_SPOTS.forEach((q, i) => { q.dx = (w[i][0] - 2) * MS; q.dy = (w[i][1] - 12) * MS; }); }
// закрытые зоны: рамка с карты, табличка — у дорожки к ней
{ const Z = { 'Склад': [9, -5], 'Цеховой двор': [22, -5], 'Сад': [-13, -5], 'За рекой': [36, 6], 'Ресторан': [-15, 13], 'Ж/Д станция': [37, -4] }; for (let i = FUTURE.length - 1; i >= 0; i--) { const F = FUTURE[i], r = ZN[F.name]; if (!r || !Z[F.name]) { FUTURE.splice(i, 1); continue; } F.rect = r; Object.assign(F, { x0: r[0] - .5, y0: r[1] - .5, x1: r[2] - .5, y1: r[3] - .5, sign: Z[F.name].map(v => v * MS) }); } }
// ярмарка: фермер внутри своей палатки, виден между ящиками и навесом; помощник рядом; очередь — вправо вдоль лотков фермы, вход с улицы свободен
{ const live = (o, f) => Object.defineProperties(o, { x: { get: () => f().x, set() {}, enumerable: true }, y: { get: () => f().y, set() {}, enumerable: true } }), box = () => BG(R(itemOf('Палатка ' + fairLast()))); live(FAIR_SELL, () => { const f = box(); return cellPt(f[0] + 1, f[1]); }); Object.defineProperty(FAIR_SELL, 'pos', { get: () => fairPos() }); live(FAIR_HELP, () => { const f = box(); return cellPt(f[0], f[1]); });
  FAIR_QUEUE.forEach((q, i) => live(q, () => { const f = box(); return { x: f[2] * MS - .8 + i * fairDir() * 1.9, y: f[3] * MS + .9 }; })); }
// загоны: где гуляют звери
applyYard = () => { const r = HENP.fin; YARD = { x0: r[0] + .6, y0: r[1] + 1, x1: r[2] - .6, y1: r[3] - .6 }; for (const h of [...hensState, ...chicksState]) if (h.x > YARD.x1 || h.y > YARD.y1 || h.x < YARD.x0 || h.y < YARD.y0) { h.x = YARD.x0 + Math.random() * (YARD.x1 - YARD.x0); h.y = YARD.y0 + Math.random() * (YARD.y1 - YARD.y0); h.moving = false; }
  Object.assign(COOP_SPOT, cellPt(...CLEAR.coop)); Object.assign(STATIONS.coop.idle, COOP_SPOT); };
// корова крупная: ясли и воду обходит, а из нескольких мест выбирает то, где до соседок дальше всего (кто идёт — считается там, куда идёт)
const cowWall = (x, y) => { const PR = L.penRing[COWP.n], f = COWP.fin; return ['feed', 'water'].some(k => { const F = PR[k], A = PR.now?.[k] || F?.at; if (!F || !A || k === 'water' && !PR.now?.water && F.item) return false; const X = f[0] + A[0], Y = f[1] + A[1]; return x > X - F.size[0] - .65 && x < X + .6 && y > Y - F.size[1] - .5 && y < Y + .6; }); };
// на ночь — по местам: каждое следующее как можно дальше от занятых
// места в загоне: каждое следующее как можно дальше от занятых
const farSpots = (B, n, wall) => { const a = [], p = []; for (let y = B.y0; y <= B.y1 + .01; y += .25) for (let x = B.x0; x <= B.x1 + .01; x += .25) if (!wall(x, y)) a.push([x, y]); while (p.length < Math.max(1, n)) p.push(p.length ? a.reduce((m, q) => { const d = Math.min(...p.map(o => Math.hypot(o[0] - q[0], o[1] - q[1]))); return d > m[2] ? [...q, d] : m; }, [...a[0], -1]).slice(0, 2) : a[0] || [B.x0, B.y0]); return p; };
let BEDS = null; const cowBed = i => { const B = PASTURE; if (!BEDS || BEDS.B !== B || BEDS.p.length < cowsState.length) BEDS = { B, p: farSpots(B, cowsState.length, cowWall) }; return BEDS.p[i]; };
applyPasture = () => { const r = COWP.fin, B = PASTURE = { x0: r[0] + 1.4, y0: r[1] + 1.4, x1: r[2] - 1.6, y1: r[3] - 1.7 }; for (const c of cowsState) if (c.x > B.x1 || c.y > B.y1 || c.x < B.x0 || c.y < B.y0) { [c.x, c.y] = cowBed(cowsState.indexOf(c)); c.moving = false; }
  Object.assign(BARN_SPOT, r[3] > 6 && on(itemOf('Теплица 2')) ? cellPt(10, 5) : r[3] > 8 ? cellPt(12, 5) : cellPt(11, r[3] > 6 ? 4 : 3));   // молоко — у калитки, на дорожке; калитку большого пастбища закрывает вторая теплица — тогда рядом, на той же дорожке
  Object.assign(STATIONS.barn.idle, BARN_SPOT); }; applyYard(); applyPasture(); applyLots = () => {};   // кормят и собирают яйца прямо у гнёзд, где кончается дорожка: вольер растёт в другую сторону, место не меняется
Object.assign(PEN, { x0: 74.6, y0: 4.6, x1: 82.4, y1: 12.6 }); Object.assign(FOLD, { x: 74, y: 0 }); 
// свинки: загон, лужа, кормушка и ночлег считаются от места загона на карте — переедет он, переедут и они
const PIGR = R(itemOf('Загон свиней')); Object.assign(SPEN, { x0: PIGR[0] + .6, y0: PIGR[1] + .6, x1: PIGR[2] - .6, y1: PIGR[3] - .4 }); Object.assign(STY, { x: PIGR[0] + 1, y: PIGR[1] - 4 }); Object.assign(MUD, { x: PIGR[0] + 5, y: PIGR[1] + 3.1, rx: 1.8, ry: 1.2 });
styBed = i => ({ x: PIGR[0] + 1.6 + i * 1.25, y: PIGR[1] + 1.2 }); letBed = i => ({ x: PIGR[0] + 5.2 + i * .9, y: PIGR[1] + 2.1 });   // вдоль стены свинарника, поросята — перед ними
// свинья сама заходит в лужу, ложится, катается, встаёт и выходит грязной; к кормушке подходит, опускает голову, ест и отходит. В луже до двух свиней, у кормушки тоже
const pigSpots = act => { if (act === 'mud') return [[MUD.x - .95, MUD.y + .35, 7], [MUD.x + .95, MUD.y - .35, 1]]; const t = PEN_PROPS.find(o => o.pen === 'sty'); return [[t.x0 - .75, (t.y0 + t.y1) / 2, 1], [t.x0 + 1, t.y1 + .8, 3], [t.x1 - .9, t.y1 + .8, 3]]; };   // x, y, куда мордой
const pigPlace = (c, act) => { const P = pigSpots(act), busy = pigState.filter(o => o !== c && o.act === act); if (busy.length > 1) return null; const i = P.findIndex((q, i) => !busy.some(o => o.pl === i)); if (i < 0) return null; c.pl = i; c.face = P[i][2]; return { x: P[i][0], y: P[i][1] }; };
const pigSeen = c => { const m = COW.st.get(c); return m && cowNow() - m.at < 1500; };
function pigRest(c, bed, v, dt) {   // ночь: сперва встать, потом дойти до своего места и лечь
  if (c.act && c.ly > 0) { pigWake(c, dt); return; } if (c.dn > 0) { c.dn = pigSeen(c) ? Math.max(0, c.dn - dt / 1.2) : 0; return; } c.act = null; c.mud = false; const done = penStep('sty', c, bed.x, bed.y, v, dt); c.moving = !done; if (!done) { c.ly = 0; return; } const m = COW.st.get(c);
  if (!pigSeen(c)) { c.ly = 1; if (m) m.d = m.to; return; } if (!(c.ly > 0) && (m.to === 3 || m.to === 5)) m.to = m.to === 3 ? 1 : 7; if (m.d === m.to) c.ly = Math.min(1, (c.ly || 0) + dt / 1.3); }
const pigWake = (c, dt) => { if (!(c.ly > 0)) return false; c.moving = false; c.ly = pigSeen(c) ? Math.max(0, c.ly - dt / .9) : 0; return c.ly > 0; };
updatePigs = (old => dt => {
  if (!S.up.sty) { pigState.length = pigletState.length = 0; return; }
  const was = pigState.length; if (was !== pigN()) { old(0); } const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  pigState.forEach((c, i) => {
    if (c.dirty) c.dirty = Math.max(0, c.dirty - dt / PIG.fade); if (S.night) { pigRest(c, styBed(i), .45, dt); c.phase += dt * 6; return; } if (!c.act && pigWake(c, dt)) return;
    if (c.act && !c.moving) {   // на месте: повернуться, лечь или опустить голову, побыть, встать
      const m = COW.st.get(c), up = c.at >= c.for, k = c.act === 'mud' ? 'ly' : 'dn'; if (pigSeen(c) && !(c[k] > 0) && !up && m.d !== c.face) return;
      c[k] = Math.max(0, Math.min(1, (c[k] || 0) + dt / (up ? -1.1 : 1.3))); if (up) { if (!c[k]) { c.act = null; c.mud = false; c.wait = .6; } return; }
      if (k === 'ly' && c.ly > .5) { c.mud = true; c.dirty = Math.min(1, Math.max(c.dirty || 0, (c.ly - .5) * 2)); } if (c[k] >= 1) c.at += dt; return; }
    if (c.wait > 0) { c.wait -= dt; c.moving = false; return; }
    if (!c.moving) { const r = Math.random(), act = r < .3 && c.last !== 'mud' ? 'mud' : r < .62 && c.last !== 'eat' && pigsFedToday() ? 'eat' : null; let p = act && pigPlace(c, act); c.act = p ? act : null; c.last = c.act; c.at = 0; if (p) c.for = act === 'eat' ? 7 + Math.random() * 6 : 7.2 + Math.floor(Math.random() * 3) * 3.6;
      if (!p) { let far = -1; for (let k = 0; k < 20; k++) { const q = penPick('sty', () => ({ x: cl(c.x + (Math.random() - .5) * 7, SPEN.x0 + .7, SPEN.x1 - .7), y: cl(c.y + (Math.random() - .5) * 5, SPEN.y0 + .8, SPEN.y1 - .6) }), c), d = Math.min(3, ...pigState.filter(o => o !== c).map(o => Math.hypot((o.moving ? o.tx : o.x) - q.x, (o.moving ? o.ty : o.y) - q.y))) + (Math.hypot(q.x - c.x, q.y - c.y) > 1 ? 1 : 0) - (((q.x - MUD.x) / MUD.rx) ** 2 + ((q.y - MUD.y) / MUD.ry) ** 2 < 1 ? 2 : 0); if (d > far) { far = d; p = q; } } p ??= { x: c.x, y: c.y }; }
      c.tx = p.x; c.ty = p.y; c.moving = true; c.flip = c.tx < c.x; }
    if (penStep('sty', c, c.tx, c.ty, .45, dt)) { c.moving = false; c.wait = c.act ? 0 : 7 + Math.random() * 10; } c.phase += dt * 9; });
  pigletState.length = Math.min(pigletState.length, pigletN()); if (S.night) { if (pigletState.length < pigletN()) updatePiglets(0); pigletState.forEach((c, i) => pigRest(c, letBed(i), .5, dt)); } else { const up = pigletState.filter(c => pigWake(c, dt)); for (const c of up) c.wait = Math.max(c.wait || 0, dt * 2); updatePiglets(dt); }
})(updatePigs);
// напрямик через кормушку нельзя — идём через её свободный угол
penStep = (pen, c, x, y, v, dt) => { const clear = (a, b, x, y) => { for (let t = 0; t <= 1; t += .04) if (!penFree(pen, a + (x - a) * t, b + (y - b) * t)) return false; return true; };
  if (!penFree(pen, c.x, c.y) || clear(c.x, c.y, x, y)) return stepToward(c, x, y, v, dt);
  let q = null, m = 1e9; for (const o of PEN_PROPS) if (o.pen === pen) for (const X of [o.x0 - .35, o.x1 + .35]) for (const Y of [o.y0 - .3, o.y1 + .35]) { const d = Math.hypot(X - c.x, Y - c.y); if (d < .05 || X < SPEN.x0 || X > SPEN.x1 || Y < SPEN.y0 || Y > SPEN.y1 || !clear(c.x, c.y, X, Y)) continue; const w = d + Math.hypot(X - x, Y - y) + (clear(X, Y, x, y) ? 0 : 9); if (w < m) { m = w; q = [X, Y]; } }
  if (!q) return stepToward(c, x, y, v, dt); stepToward(c, q[0], q[1], v, dt); return false; };
// ясли и корыто — там, где их картинки (L.penRing): звери их обходят. Первая запись — перёд яслей, к нему овцы подходят поесть; звери крупнее прежних, поэтому с запасом
PEN_PROPS.splice(0, 9, { p: 'rack', pen: 'fold', x0: 80, y0: 4.6, x1: 81.7, y1: 5.55 }, { p: 'rack', pen: 'fold', x0: 79.7, y0: 3, x1: 84, y1: 5.55 }, { p: 'water', pen: 'fold', x0: 78, y0: 7.4, x1: 80, y1: 8.3 }, { p: 'tub', pen: 'sty', ...(F => ({ x0: PIGR[0] + F.at[0] - F.size[0] - .2, y0: PIGR[1] + F.at[1] - F.size[1] - .2, x1: PIGR[0] + F.at[0] + .2, y1: PIGR[1] + F.at[1] + .2 }))(L.penRing['Загон свиней'].feed) });
penReset(); function penReset() { for (const a of [hensState, chicksState, cowsState, sheepState, pigState, pigletState]) a.length = 0; syncHens(); syncCows(); }
syncCows = (f => () => { const n = cowsState.length; f(); BEDS = null; for (let i = n; i < cowsState.length; i++) [cowsState[i].x, cowsState[i].y] = cowBed(i); })(syncCows); cowsState.length = 0; syncCows();   // новая корова — на свободное место
// овцы: ясли и воду обходят; иногда идут к яслям, если там никого
const FOLDB = { x0: 75.1, y0: 5.1, x1: 81.4, y1: 11.3 }, foldWall = (x, y) => PEN_PROPS.some(r => r.pen === 'fold' && x > r.x0 - .85 && x < r.x1 + .85 && y > r.y0 - .7 && y < r.y1 + .85);
let FBED = null; const foldBed = i => { if (!FBED || FBED.length < sheepState.length) FBED = farSpots(FOLDB, 6, foldWall); return FBED[i]; };
const nestWall = (x, y) => NESTS().some(q => Math.abs(x - q.x) < 1 && Math.abs(y - q.y) < .85);
const apart = (h, all, pick) => { const wall = birdK(h) ? nestWall : cowsState.includes(h) ? cowWall : sheepState.includes(h) ? foldWall : null; if (!wall) return pick();
  if (wall === foldWall) { const r = PEN_PROPS[0], x = r.x0 + .6, y = r.y1 + .95; h.eat = Math.random() < .22 && !all.some(o => o !== h && Math.hypot((o.moving ? o.tx : o.x) - x, (o.moving ? o.ty : o.y) - y) < 2) && [.2, .4, .6, .8].every(t => !foldWall(h.x + (x - h.x) * t, h.y + (y - h.y) * t)); if (h.eat) return [x, y]; }
  let best = null, far = -99, out = wall(h.x, h.y); for (let i = 0; i < 14; i++) { const q = pick(); let d = 9; for (const o of all) if (o !== h) d = Math.min(d, Math.hypot((o.moving ? o.tx : o.x) - q[0], (o.moving ? o.ty : o.y) - q[1])); if (wall(...q)) d -= 50; else if (!out) for (let t = 1; t < 10; t++) if (wall(h.x + (q[0] - h.x) * t / 10, h.y + (q[1] - h.y) * t / 10)) { d -= 20; break; } if (d > far) { far = d; best = q; } } return best; };
const roam = (list, B, v, gap, night, calm = 0) => dt => list().forEach((h, i) => { if (S.night) { const p = night(i), d = stepToward(h, p[0], p[1], v, dt); h.moving = !d; h.phase += dt * 8; return; }
  if (h.wait > 0) { h.wait -= dt; h.moving = false; if ((h.pt = (h.pt || 0) - dt) <= 0) { const q = Math.random() < .5; h.peck = q; h.graze = q; h.pt = calm ? calm + Math.random() * calm : v > .6 && q ? .5 : 3 + Math.random() * 5; } return; }
  const b = B(); if (!h.moving) { [h.tx, h.ty] = apart(h, list(), () => [cl0(h.x + (Math.random() - .5) * 5, b.x0, b.x1), cl0(h.y + (Math.random() - .5) * 4, b.y0, b.y1)]); h.moving = true; } if (stepToward(h, h.tx, h.ty, v, dt)) { h.moving = false; h.wait = gap + Math.random() * 12; } h.phase += dt * (v > .6 ? 14 : 7); });
const cowGo = roam(() => S.night ? cowsState : cowsState.filter(c => !(c.ly > 0)), () => PASTURE, .45, 12, cowBed, 9); updateCows = dt => { if (cowsState.some(c => c.x > PASTURE.x1 + .1 || c.y > PASTURE.y1 + .1 || c.x < PASTURE.x0 - .1 || c.y < PASTURE.y0 - .1)) applyPasture(); if (!S.night) for (const c of cowsState) if (!c.moving && c.wait > 0 && cowWall(c.x, c.y)) c.wait = 0; cowGo(dt); cowSleep(dt); };
// куры бродят, клюют, садятся в гнёзда; у каждого цыплёнка своя курица: клюёт рядом, а отойдёт она — бежит следом. Ночью три курицы спят в гнёздах, остальные — по дворику, цыплята у мам
const yardIn = () => ({ x0: YARD.x0, y0: YARD.y0, x1: YARD.x1 - 1, y1: YARD.y1 - .9 });   // не вплотную к ближнему забору — за ним кур не видно
let HBED = null; const henBed = i => { if (!HBED || HBED.Y !== YARD || HBED.p.length < hensState.length) HBED = { Y: YARD, p: farSpots(yardIn(), hensState.length, nestWall) }; return HBED.p[i]; };
const inYard = (x, y) => { const B = yardIn(); return [cl0(x, B.x0, B.x1), cl0(y, B.y0, B.y1)]; }, roomy = (me, qs) => qs.map(q => [q, nestWall(...q) ? -9 : Math.min(1.2, ...flock().filter(o => o !== me).map(o => Math.hypot((o.moving ? o.tx : o.x) - q[0], (o.moving ? o.ty : o.y) - q[1])))]).reduce((a, b) => b[1] > a[1] ? b : a)[0];   // из мест — самое свободное, не в гнезде
const beside = (h, m, r) => roomy(h, Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283 + Math.random() * .3; return inYard(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r); }).filter(q => Math.hypot(q[0] - m.x, q[1] - m.y) > r * .6).concat([inYard(m.x + r, m.y)]));
const seenBird = h => { const m = COW.st.get(h); return m && cowNow() - m.at < 1500; };
const birdSit = (h, dt) => { h.ly = seenBird(h) ? Math.min(1, (h.ly || 0) + dt / .9) : 1; }, birdUp = (h, dt) => { h.moving = false; h.ly = seenBird(h) ? Math.max(0, h.ly - dt / .7) : 0; if (!h.ly && h.nest != null) { h.nest = null; const q = NESTS().find(q => Math.hypot(q.x - h.x, q.y - h.y) < .3) || h; [h.tx, h.ty] = roomy(h, [0, -.4, .4, -.8, .8].flatMap(b => [1.1, 1.6].map(a => inYard(q.x + a, q.y + b)))); h.moving = true; } };
const birdIdle = (h, dt, crow) => { h.moving = false; if (h.act) { h.at += dt; if (h.at >= (h.act === 'crow' ? 3 : 2)) { h.act = null; h.pt = .5 + Math.random() * 4; } } else if ((h.pt = (h.pt || 0) - dt) <= 0) { h.at = 0; h.act = crow && Math.random() < .3 ? 'crow' : Math.random() < .75 ? 'peck' : null; if (!h.act) h.pt = 2 + Math.random() * 3; } };
const birdGo = (h, v, dt) => { h.act = null; h.moving = !stepToward(h, h.tx, h.ty, v, dt); h.phase += dt * 10; return !h.moving; };
updateHens = dt => {
  birdSort(); if (flock().some(h => h.x > YARD.x1 + .1 || h.y > YARD.y1 + .1 || h.x < YARD.x0 - .1 || h.y < YARD.y0 - .1)) applyYard(); const N = NESTS(), hs = hensState.filter(h => !h.rooster);
  hensState.forEach((h, i) => {
    if (S.night) { h.act = null; h.go = null; const n = h.rooster ? -1 : hs.indexOf(h), q = n >= 0 && n < 3 ? [N[n].x, N[n].y] : henBed(i); if (h.nest != null && h.nest !== n) { birdUp(h, dt); return; } if (!h.moving && Math.hypot(h.x - q[0], h.y - q[1]) < .05) { if (n >= 0 && n < 3) h.nest = n; birdSit(h, dt); return; }
      if (h.ly > 0) { birdUp(h, dt); return; } h.nest = null; [h.tx, h.ty] = q; h.moving = true; birdGo(h, .5, dt); return; }
    if (h.nest != null) { if ((h.sit = (h.sit || 0) - dt) > 0) { birdSit(h, dt); return; } birdUp(h, dt); return; }
    if (h.ly > 0) { birdUp(h, dt); return; }
    if (h.go != null) { if (h.moving && !birdGo(h, .36, dt)) return; h.nest = h.go; h.go = null; h.moving = false; h.sit = 14 + Math.random() * 20; h.wait = 0; return; }
    if (h.wait > 0) { h.wait -= dt; birdIdle(h, dt, h.rooster); return; }
    if (!h.moving) { if (h.act) { birdIdle(h, dt); return; } const free = h.rooster ? [] : [0, 1, 2].filter(i => !hensState.some(o => o !== h && (o.nest === i || o.go === i)));
      if (free.length && hensState.filter(o => o.nest != null || o.go != null).length < Math.max(1, Math.min(3, hs.length >> 1)) && Math.random() < .3) { h.go = free[Math.floor(Math.random() * free.length)]; h.tx = N[h.go].x; h.ty = N[h.go].y; }
      else [h.tx, h.ty] = apart(h, hensState, () => inYard(h.x + (Math.random() - .5) * 5, h.y + (Math.random() - .5) * 4)); h.moving = true; return; }
    if (birdGo(h, .36, dt)) h.wait = 5 + Math.random() * 10; });
  chicksState.forEach((h, i) => { const m = hs[i % hs.length]; if (!m) return; const d = Math.hypot(h.x - m.x, h.y - m.y);
    if (S.night) { if (m.moving || !(m.ly > 0)) { h.ly = 0; if (d > 1.3 && !h.moving) { [h.tx, h.ty] = beside(h, m, .8); h.moving = true; } if (h.moving) birdGo(h, .62, dt); return; } if (h.moving) { birdGo(h, .62, dt); return; } if (!(h.ly > 0) && (d > 1.5 || nestWall(h.x, h.y))) { [h.tx, h.ty] = m.nest != null ? [m.x + 1.1, m.y + (i % 3 - 1) * .4] : beside(h, m, .75); if (Math.hypot(h.tx - h.x, h.ty - h.y) > .1) { h.moving = true; return; } } h.act = null; birdSit(h, dt); return; }
    if (h.ly > 0) { birdUp(h, dt); return; } if (h.moving) { if (birdGo(h, .62, dt)) h.wait = 2 + Math.random() * 5; return; }
    h.wait -= dt; if (d > 1.7 || h.wait <= 0 && !h.act) { [h.tx, h.ty] = m.nest != null || m.go != null ? inYard(m.x + 1.2 + Math.random() * .4, m.y + (Math.random() - .5) * 1.2) : beside(h, m, .8 + Math.random() * .3); h.moving = true; return; } birdIdle(h, dt); });
};
const sheepGo = roam(() => S.night ? sheepState : sheepState.filter(c => !(c.ly > 0)), () => FOLDB, .36, 9, foldBed, 9);
updateSheep = dt => { if (!S.up.fold) { sheepState.length = 0; return; } syncSheep(); if (!S.night && S.started && !START.on) S.fold.w.forEach((w, i) => { S.fold.w[i] = Math.min(1, w + dt / WOOL_T); });
  while (sheepState.length < sheepN()) { const [x, y] = foldBed(sheepState.length); sheepState.push({ x, y, tx: 0, ty: 0, wait: Math.random() * 8, phase: 0, moving: false, flip: Math.random() < .5 }); } sheepState.length = sheepN();
  sheepState.forEach((c, i) => { c.wool = S.fold.w[i]; if (!S.night && !c.moving && foldWall(c.x, c.y)) c.wait = 0; }); sheepGo(dt); for (const c of sheepState) if (c.eat && !c.moving && !S.night) { c.graze = true; if (c.wait > 0) c.pt = 9; } if ((SHEEP.n = (SHEEP.n || 0) + dt) > 1 || !SHEEP.on) { SHEEP.n = 0; SHEEP.on = 1; sheepTidy(); } };
// шаг: клетка карты вдвое крупнее прежней — все, кроме фермера (у него своя скорость), идут во столько же раз быстрее
// помощники ходят чуть быстрее спокойного шага фермера (HCAP, клеток/с; у фермера 2,3): быстрее — семенят (решение пользователя 31.12). Дом и пикник (homeMult) шаг не трогают: они короче делают паузу и взмах на любом месте (h.debt — сколько времени бонус должен был сберечь в пути), а на дальней дороге по делу помощник бежит трусцой (h.jog) — во столько раз быстрее, каков бонус
let HWALK = .95; const HCAP = 2.6, st0 = stepToward; stepToward = (o, x, y, v, dt) => { let s = o === P ? v : v * MS * .85; if (o !== P && helpers.includes(o)) { const u = unpaid(o.id) ? WAGE.slow : 1, r = o.run ? SPEED * u : o.jog ? Math.min(SPEED, HCAP * homeMult()) * u : Math.min(s * HWALK, HCAP * u); s = r; } return st0(o, x, y, s, dt); };
// взмах рукой (P.act): «берёт» и «сеет» — что именно, видно по тому, потрачены ли семена (SOW). Шаг между грядками — BEDPACE
const SOW = { n: 0 }, ACT_T = { take: .3, sow: .36 }, pay0 = paySeed; paySeed = c => { SOW.n++; pay0(c); };
const picnicking = () => S.picnic === S.day && !S.night && !path.length && !tasks.length && Math.floor(P.x) === PICNIC.x && Math.floor(P.y) === PICNIC.y;
let brisk = false;   // работает подряд: быстрый шаг до самой последней грядки, а не пока в очереди больше одной
const sT0 = setTasks; setTasks = (l, k) => { if (!k) brisk = false; sT0(l, k); };
// на грядках (поле, теплица, цветники) темп всегда один — средний, сколько бы их ни было в очереди: иначе в дождь, когда зреет больше сразу, фермер заметно ускорялся. К грядкам издалека бежит, а ступил на участок — идёт этим темпом
const BEDPACE = .77, onBeds = () => { const t = tasks[0]; if (!t || !path.length) return false; const L = [PLOT_SLOTS, GH_SLOTS, FL_SLOTS].find(l => l.some(s => s.x === t.x && s.y === t.y)); return !!L && (!MAN.run || L.some(s => Math.abs(s.x + .5 - P.x) < 1.6 && Math.abs(s.y + .5 - P.y) < 1.6)); };
const up0 = updatePlayer; updatePlayer = dt => {
  if (picnicking()) MAN.sit = MAN.sit > .002 || MAN.d === 1 || MAN.d === 7 ? Math.min(1, (MAN.sit || 0) + dt / 1.25) : .001; else if (MAN.sit > 0) { MAN.sit = Math.max(0, MAN.sit - dt / 1); P.moving = false; return; }   // повернулся к нам, присел, сел на плед; позвали — сперва встаёт
  const x = P.x, y = P.y, w = P.work, n = SOW.n; gait(); const bed = onBeds(); if (bed) MAN.run = false; if (tasks.length > 1 || autoHarvest || tasks[0]?.sow) brisk = true; else if (!tasks.length && !path.length) brisk = false; up0(path.length && !MAN.run && !(P.work > 0) ? dt * (bed ? BEDPACE : brisk && tasks.length ? .95 : WALK) : dt); footStep(x, y);   // обходит сад и дворы подряд — шаг быстрый, гуляет — спокойный
  if (P.work > 0 && !(w > 0) && inShop() !== P) { P.act = SOW.n > n ? 'sow' : 'take'; P.work = P.workT = ACT_T[P.act]; }
};
// к покупателю, который заждался, бежит — как фермер, если дальше RUN_FROM клеток; вблизи и по остальным делам ходит
const helperRun = h => { const e = h.path[h.path.length - 1], k = h.shopK || 0, s = shopSpot(k); return !!e && !h.target && !fairOn() && !isRest() && !!S.helpers[h.id]?.stations.includes('stall') && Math.hypot(e[0] - s.x, e[1] - s.y) < 1 && (h.run || shopCalls(k) && Math.hypot(e[0] + .5 - h.x, e[1] + .5 - h.y) > RUN_FROM); };
const helperJog = h => { const e = h.path[h.path.length - 1]; if (!e) return false; if (e === h.jogE) return h.jog; h.jogE = e; if (homeMult() <= 1 || isRest() && !S.night || !h.target && !(h.grp === null && serveable(h.shopK || 0))) return false; let d = 0, x = h.x, y = h.y; for (const [a, b] of h.path) { d += Math.hypot(a + .5 - x, b + .5 - y); x = a + .5; y = b + .5; } return d > RUN_FROM; };
const uh0 = updateHelper; updateHelper = (h, dt) => { h.run = helperRun(h); h.jog = !h.run && helperJog(h); const n = SOW.n, w = h.work, go = h.path.length && !(w > 0), job = h.target && !go && !(w > 0); uh0(h, dt); const sv = Math.max(0, 1 - 1 / (homeMult() * (unpaid(h.id) ? WAGE.slow : 1))); if (go) h.debt = Math.min(6, (h.debt || 0) + (h.run || h.jog ? 0 : dt * sv)); else if (job && !h.target) { h.debt = (h.debt || 0) + h.think * sv; const k = Math.min(h.debt, h.think - .05); if (k > 0) { h.debt -= k; h.think -= k; } } if (SOW.n > n) h.sowT = performance.now(); if (h.work > 0 && !(w > 0)) { h.act = SOW.n > n ? 'sow' : 'take'; h.workT = h.work; } };
zoneIdle = z => { const Q = ZONES[z], [x, y] = [(Q.x0 + Q.x1 + 1) / 2 / MS, (Q.y1 + 1) / MS]; return (zoneIdle.c ??= [])[z] ??= spotAt((z < 4 ? z > 1 : z % 2) ? 6.5 : -.5, z < 4 ? y - 1 : y - .5, { share: true, grass: 0, x }); };
// дорога и покупатели: появляются на дороге в стороне от лавки, уходят обратно по ней же
ROAD = dy0;
const sp0 = spawnVisitor; spawnVisitor = () => { const had = new Set(visitors); sp0(); for (const v of visitors) if (!had.has(v)) { v.x = v.x < 5 ? VEDGE[0] : VEDGE[1]; v.y = ROAD + .5 + Math.random() * .4; } retarget(); };
const BSIT = -.92;   // где стоят ступни сидящего, от переднего края места лавочки (подогнано по картинке p_bench)
const fairDir = () => UPG('fairstall') ? -1 : 1, fairPos = () => { const [x, y] = tentAt(fairLast()); return { x: Math.min(FAIR_SELL.x + .9, Math.max(FAIR_SELL.x + .1, x)), y: Math.min(FAIR_SELL.y + .9, Math.max(FAIR_SELL.y + .1, y)) }; };   // очередь: первый — перед продавцом, остальные вдоль прилавка
const GW2 = () => { const r = R(itemOf('арка ярмарки')); return (r[0] + r[2]) / 2; };
const FQWAY = y => [{ x: GW2(), y: 45.2 }, { x: -8.8, y: 45.2 }, { x: -8.8, y }];   // от арки к прилавку фермы — мимо шатра
retarget = () => { QGATE = GW2(); queueOrder(); const F = fairOn(), n = [0, 0]; for (const v of visitors) { if (v.state === 'leaving') continue; const sh = F ? 0 : v.shop || 0, i = n[sh]++; v.slot = i; const Q = F ? FAIR_QUEUE : sh ? QUEUE_SLOTS2 : QUEUE_SLOTS, q = Q[i] || { x: Q[4].x + (F ? fairDir() : sh ? -1 : 1) * 1.5, y: F ? Q[4].y : ROAD + .6 };
  v.wps = !F ? [{ x: q.x, y: v.y }, { x: q.x, y: q.y }] : v.y > FAIR_QUEUE[0].y - 1 ? [{ x: q.x, y: q.y }] : [...(v.y < ROAD + 2 ? [{ x: GW2(), y: v.y }] : []), ...FQWAY(q.y), { x: q.x, y: q.y }]; } };
const lv0 = leave; leave = (v, m) => { const F = fairOn(); lv0(v, m); if (F && v.state === 'leaving') v.wps = [...FQWAY(v.y).reverse(), { x: GW2(), y: ROAD + 1.4 }, { x: VEDGE[0], y: ROAD + 1.4 }]; };
// лавочка: гость встаёт перед ней спиной и садится; тройка на короткой лавочке не помещается — средний идёт дальше
const lv1 = leave; leave = (v, m) => { lv1(v, m); if (v.bench == null) return; const near = visitors.some(o => o !== v && o.bench != null && o.bench > 1 && v.bench > 1 && Math.abs(o.bench - v.bench) === 1);
  if (near) { v.bench = null; v.wps = [{ x: v.x, y: ROAD + 1.4 }, { x: VEDGE[0], y: ROAD + 1.4 }]; return; } const b = BENCHES[v.bench], x = b.x + .5, y = b.y + .75 + BSIT; delete v.sit0; v.wps = [{ x: v.x, y: ROAD + .4 }, { x, y: ROAD + .4 }, { x, y }]; };
// ярмарка: чья палатка где — фермы 3, 6, 8 (второй и третий лоток — улучшение), хлебный лоток 2, соседи 1, 4, 5, сладости 7
// куда подходят гости (клетки карты): шатёр цирка — посередине, вокруг него кольцо FRING (углы: у арки слева, справа, у моря справа, слева); у каждой остановки — c: с какого угла кольца сходить, by: точки по пути (x = null — напротив остановки)
const FRING = [[-11, 22.7], [-4.9, 22.7], [-4.9, 30.9], [-11, 30.9]], tentSpot = n => { const r = BG(R(itemOf('Палатка ' + n))); return { x: (r[0] + r[2]) / 2, y: r[3] + .45, see: [(r[0] + r[2]) / 2, r[1]] }; };
const FWAY = { 1: [0, []], 2: [1, [[-4.4, 25.7], [null, 25.7]]], 8: [1, [[-4.4, 25.7], [null, 25.7]]], 5: [3, [[-11, 31.5]]], 7: [2, [[-4.9, 31.5]]], 4: [2, [[-4.9, 29.2], [3.5, 29.2], [3.5, 31.5]]] };
const FSPOTS = [1, 2, 4, 5, 7, 8].flatMap(n => [-.5, .4].map(d => { const t = tentSpot(n); return { n, ...t, x: t.x + d, c: FWAY[n][0], by: FWAY[n][1] }; }));
const FSHOW = [[-16.8, 23.6, -20, 23, 0, [[-11, 24], [null, 24]]], [-16.8, 24.7, -20, 23, 0, [[-11, 24], [null, 24]]], [-18.8, 26.1, -20, 23, 0, [[-11, 26.1]]], [-17.6, 28.9, -20, 29.5, 3, [[-11, 29.2]]], [-17.8, 30.2, -20, 29.5, 3, [[-11, 29.2], [null, 29.2]]], [-16.6, 29.6, -20, 29.5, 3, [[-11, 29.2], [null, 29.2]]], [-7.9, 30, -8.4, 28, 3, [[null, 30.9]]], [-6.7, 29.8, -8.4, 28, 2, [[null, 30.9]]]].map(([x, y, a, b, c, by]) => ({ x, y, c, by, see: [a, b] }));   // у колеса, у сцены, у входа в шатёр
function fairRoute(stops, fromLeft) {   // от края дороги через арку, по кольцу к каждой остановке и обратно
  const o = (Math.random() - .5) * .5, w = [], go = (x, y, e) => w.push({ x: x * MS, y: y * MS, ...e }), gx = GW2() / MS + o, ry = ROAD / MS + .7, at = k => go(FRING[k][0] + o, FRING[k][1] + o * .6); let c = -1;
  const ring = k => { if (c < 0) at(c = k === 1 || k === 2 ? 1 : 0); const d = (k - c + 4) % 4, e = d === 3 || d === 2 && Math.random() < .5 ? 3 : 1; while (c !== k) at(c = (c + e) % 4); };   // по кольцу короткой стороной
  go(gx, ry); go(gx, FRING[0][1]); for (const s of stops) { const by = s.by.map(([x, y]) => [x ?? s.x, y]); ring(s.c); for (const p of by) go(...p); go(s.x, s.y); const q = w[w.length - 1]; q.wait = s.wait || 4 + Math.random() * 6; q.see = s.see.map(v => v * MS); q.s = s; for (const p of by.reverse()) go(...p); at(s.c); }
  if (c > 1) ring(3 - c);
  go(gx, FRING[0][1]); go(gx, ry); go((fromLeft ? VEDGE[0] : VEDGE[1]) / MS, ry); return w; }
// продавцы: у соседей, у сладостей и в хлебном лотке кто-то стоит за прилавком весь ярмарочный день
const tentAt = n => { const A = L.gateArt['Палатка ' + n], g = A.stages[0], u = (g.head[0] - g.a[0]) * g.s / 32, v = ((g.head[1] - g.a[1]) * g.s + 92) / 16; return [A.at[0] + (u + v) / 2, A.at[1] + (v - u) / 2]; };   // лицо — в просвете палатки; порядок рисования — по месту за прилавком (zx, zy)
let TMEN = null; const tentMen = () => { if (!fairOn()) { TMEN = null; return []; } if (TMEN?.d !== S.day) TMEN = { d: S.day, a: [1, 4, 5, 7, 2].map(n => { const r = R(itemOf('Палатка ' + n)); const [x, y] = tentAt(n); return { n, x, y, zx: r[0] + 1.8, zy: r[1] + 1.05, look2: [x, y + 3], moving: false, phase: 0, flip: true, look: { shirt: '#5b8def', shirtDark: '#4a74c4', pants: '#3b4a6b', skin: SKINS[n % SKINS.length], hair: HAIRS[n % HAIRS.length] } }; }) }; return TMEN.a.filter(m => fairTent(m.n)); };
const fairGuest = (stops, d = 0) => { const L0 = Math.random() < .7, shirt = pick(SHIRTS); return { fam: 1, x: L0 ? VEDGE[0] + .1 - d : VEDGE[1] - .1 + d, y: ROAD + 1.4, wps: fairRoute(stops, Math.random() < .7), phase: 0, moving: true, flip: false, wait: 0, look: { shirt, shirtDark: darken(shirt, .8), pants: '#3b4a6b', skin: pick(SKINS), hair: pick(HAIRS) } }; };
const FAIR_MAX = 14, fairFree = () => { const busy = new Set(fairFolk.flatMap(f => f.at || [])); return [...FSPOTS, ...FSHOW].filter(s => !busy.has(s) && (!s.n || fairTent(s.n))); };
spawnFamily = () => { const a = fairFree(), at = []; while (at.length < 2 && a.length) at.push(...a.splice(Math.floor(Math.random() * a.length), 1)); if (!at.length) return; const f = fairGuest(at); f.at = at; fairFolk.push(f); };   // места на троих не делят: у каждого гостя свои остановки
moveFolk = (dt, list = fairFolk) => { for (const f of list) { if (f.wait > 0) { f.wait -= dt; f.moving = false; if (f.wait <= 0 && f.at) f.at = f.at.filter(s => s !== f.now); continue; } const w = f.wps[0]; if (!w) { f.done = true; continue; } f.moving = true; f.look2 = null; if (stepToward(f, w.x, w.y, 1.5, dt)) { f.wps.shift(); if (w.wait) { f.wait = w.wait; f.now = w.s; f.look2 = w.see; f.moving = false; } } f.phase += dt * 11; } if (list === fairFolk) fairFolk = fairFolk.filter(f => !f.done); };
let FLAST = 0; updateFair = dt => { const k = fairLast(); if (FLAST && FLAST !== k && fairOn()) { const b = R(itemOf('Палатка ' + FLAST)); if (!tasks.length && !path.length && P.x > b[0] && P.x < b[2] && P.y > b[1] && P.y < b[3]) setTasks([{ x: FAIR_SELL.x, y: FAIR_SELL.y }]); retarget(); } FLAST = k;   // купили ещё секцию — фермер и очередь переходят к ней
  if (!fairOn()) { if (fairFolk.length) fairFolk = []; return; }
  if (!fairFolk.length) for (let k = 0; k < 8; k++) { const n = fairFolk.length; spawnFamily(); const g = fairFolk.slice(n); for (let i = 0; i < 90 + k * 45; i++) moveFolk(.2, g); }   // открыли игру посреди ярмарки — народ уже гуляет
  if ((fairSpawnT -= dt) <= 0) { if (fairFolk.filter(f => f.fam).length < FAIR_MAX) spawnFamily(); fairSpawnT = 4 + Math.random() * 4; } moveFolk(dt); };
const rs0 = rivalSale; rivalSale = (i, g) => { const n = fairFolk.length; rs0(i, g); for (const f of fairFolk.slice(n)) { const q = FSPOTS.find(s => s.n === FAIR_ROLE.rival[i]); Object.assign(f, fairGuest([{ ...q, x: q.x + (Math.random() - .5) * .5, wait: 3 }]), { fam: 0 }); } };   // купил у соседа: идёт к его палатке
// мостки и дед Матвей
pierSync = () => { const D = gStage(PIERA).deck; Object.assign(LAKE_SPOT, cellPt(D[1] - 1, D[2])); Object.assign(PIER, { x0: D[0] * MS, x1: (D[1] + 1) * MS, y0: D[2] * MS, y1: (D[2] + 1) * MS, hz: PIERA.lift / HK }); Object.assign(MATVEY, { x: (D[1] + .6) * MS, y: (D[2] + .6) * MS }); }; pierSync();
// большое поле: проезды слева и справа от полос, межа сверху, гараж над ней
Object.assign(BF, { x0: 74, x1: 94, y0: 18, head: 15, park: { x: 94, y: 13 }, lane: 94, west: 71, east: 97 });
bfPlan = () => {
  const T = S.bf.tr, need = p => p.crop && p.sow >= BF_COLS && p.prog >= 1 ? 'cut' : (p.crop ? p.sow < BF_COLS : p.c) && !noSow(p.crop || p.c) ? 'sow' : null; let best = null;
  S.bf.s.forEach((p, j) => { const k = need(p); if (!k) return; for (const from of (k === 'sow' ? p.crop && p.sow > 0 : p.cut > 0) ? [p.from || 0] : [0, 1]) { const d = (k === 'cut' ? (p.ripe || 0) * 100 - 1e9 : -2e9) + Math.abs(T.x - (from ? BF.east : BF.west)) + Math.abs(T.y - bfYc(j)); if (!best || d < best.d) best = { j, kind: k, from, d }; } });
  const W = [], H = BF.head, go = (x, y) => { const l = W.at(-1) || T; if (Math.abs(l.x - x) > .05 || Math.abs(l.y - y) > .05) W.push({ x, y }); }, side = [BF.west, BF.east].find(x => Math.abs(T.x - x) < .1);
  const out = () => { if (T.y < H + .1) go(T.x, H); else { const x = side ?? (T.x < 84 ? BF.west : BF.east); go(x, T.y); go(x, H); } };
  if (!best) { if (Math.abs(T.x - BF.park.x) < .05 && Math.abs(T.y - BF.park.y) < .05) return false; out(); go(BF.park.x, H); go(BF.park.x, BF.park.y); T.path = W; return true; }
  const ex = best.from ? BF.east : BF.west, ox = best.from ? BF.west : BF.east, y = bfYc(best.j); if (side !== ex || T.y < H + .1) { out(); go(ex, H); } go(ex, y); W.push({ x: ox, y, work: { j: best.j, kind: best.kind, from: best.from } }); T.path = W; return true;
};
// грузовик: по большой дороге, через арку к складу; стоит, пока не отправят или до вечера
truckSpawn = () => { const w = truckWay(); w[2].park = 1; w.at(-1).end = true; truckCar = { x: RIDE.gone[1], y: RIDE.road, f: 'back', mir: false, loaded: false, wait: 0, ph: 0, wps: w }; toast('🚚 Едет грузовик за заказом!'); };
updateTruck = dt => {
  if (S.night || !truckOn()) { truckCar = null; return; } const c = S.truck.c; if (!truckCar && c && S.day === c.due && S.started) truckSpawn(); const T = truckCar; if (!T) return;
  if (T.wait > 0) { T.moving = false; if (!T.parked) { T.parked = true; toast('🚚 Грузовик у склада — погрузи товар и отправь его в окне 🚚'); } if (T.go || S.t >= DAY_LEN * .88) { T.wait = 0; T.loaded = truckValue() > 0; toast(T.loaded ? '📦 Заказ погружен — грузовик уезжает' : '🚚 Грузовик уезжает'); } return; }
  const w = T.wps[0]; if (!w) { truckCar = null; return; } const dx = w.x - T.x, dy = w.y - T.y, d = Math.hypot(dx, dy), v = RIDE.gv * dt; T.moving = true; T.ph = (T.ph || 0) + dt * 10;
  if (d > .01) { T.f = dx > .01 || dy > .01 ? 'front' : 'back'; T.mir = Math.abs(dy) > Math.abs(dx); const ux = dx / d, uy = dy / d;
    for (const p of [P, ...visitors, ...helpers]) { const rx = p.x - T.x, ry = p.y - T.y, al = rx * ux + ry * uy, lat = rx * uy - ry * ux; if (al < -1.4 || al > 4.4 || Math.abs(lat) >= 1.5) continue; const m = (lat >= 0 ? 1 : -1) * Math.min(6.4 * dt, 1.5 - Math.abs(lat)), x = p.x + uy * m, y = p.y - ux * m; if (walkable(x, y)) { p.x = x; p.y = y; } } }
  if (d <= v) { T.x = w.x; T.y = w.y; T.wps.shift(); if (w.park) T.wait = 1; if (w.end) { truckCar = null; const r = truckArrive(); if (r) { toast(truckResText(r)); save(); renderUI(); } } } else { T.x += dx / d * v; T.y += dy / d * v; }
};
// поезд: по расписанию игры; у станции стоит, без неё дважды в день проходит мимо
updateTrain = dt => {
  if (S.night || !S.started || stationOn() && cal().dow === 6) { TR.st = 'off'; TR.w = 1e9; TR.smoke = []; trainRun = null; return; }
  const f = S.t / DAY_LEN, stops = trainStops(), go = () => { Object.assign(TR, { x: TUNX0, v: RIDE.tv, st: stops ? 'in' : 'out' }); };
  if (TR.st === 'off') TRAIN.at.forEach((t1, i) => { if (stops && i) return; const key = S.day + ':' + i, t0 = stops ? TRAIN_STOP.at : t1, late = stops && f >= t0 + .03 && f < TRAIN_STOP.go; if ((f >= t0 && f < t0 + .03 || late) && trainSeen !== key) { trainSeen = key; TR.spc = stops && spcDay(); go(); if (late) Object.assign(TR, { x: TSTOP, v: 0, st: 'stop' }); } });
  if (TR.st === 'stop') TR.w = f >= TRAIN_STOP.go || !stationOn() ? 0 : 1e9; trainGo(dt); if (TR.st === 'off') TR.w = 1e9;
  trainRun = TR.st === 'off' ? null : { dir: 1, x: 0, v: TR.v, st: TR.st, spc: TR.spc, ph: 0, puff: 0 };
};
if (MAXV) { updateTruck = truckGo; updateTrain = trainGo; }
// улучшения: значок над своим местом новой карты
const pt = (n, h) => { const [x, y] = mid(R(itemOf(n))); return { x, y, h }; };
const GAT = { house: 'Дом', east: 'Гараж', winery: 'Винодельня', weave: 'Ткацкая', kitchen: 'Кухня', store: 'Склад', fold: 'Овчарня', resto: 'Зал', station: 'Вокзал', sty: 'Свинарник', hive: 'Ульи', floral: 'Букеты', press: 'Пресс', bakery: 'Пекарня', coop: 'Курятник', feedmill: 'Кормоцех', barn: 'Коровник', mill: 'Мельница', dairy: 'Молочный дом', sign: 'Лавка' };
for (const g of BADGE_GROUPS) { const n = GAT[g.keys[0]]; if (n) g.at = () => { const q = topPt(n, 46); return { x: q.x + (g.keys[0] === 'house' ? -30 : 0), y: q.y }; }; }
upSpot = key => { const l = S.up[key], g = BADGE_GROUPS.find(q => q.keys.includes(key)), nx = (a, n) => { const s = a[Math.min(n, a.length - 1)]; return { x: s.x, y: s.y, h: 40 }; };
  if (key === 'land') return nx(PLOT_SLOTS, S.plots.length); if (key === 'far') return nx(PLOT_SLOTS, MAX_PLOTS + 6 * l); if (key === 'orchard') return { x: TREEC[l * 2 % 20].cx, y: TREEC[l * 2 % 20].cy, h: 150 }; if (key === 'grove') return groveZ() ? nx(FL_SLOTS, FL_OPEN[l]) : { x: FUTURE.find(Z => Z.key === 'grove').sign[0], y: FUTURE.find(Z => Z.key === 'grove').sign[1], h: 120 };
  if (key === 'greenhouse') return pt('Теплица ' + (l >= 3 || l === 2 ? 2 : 1), l ? 260 : 50); if (key === 'clear') return pt(l ? 'Молочный дом' : 'Мельница', 60); if (key === 'store') return pt('Склад', l ? 260 : 60); if (key === 'fert') return pt('Бак удобрений', 120); if (key === 'ads') return pt('Рекламный щит', l ? 280 : 60);
  if (key === 'tackle') return pt('Мостки', 110); if (key === 'seasonstand') return pt('Сезонная лавка', 60); if (key === 'fairstall' || key === 'fairbake') return fairSeen() ? pt('Палатка ' + (key === 'fairstall' ? FAIR_ROLE.farm[Math.min(2, UPG('fairstall') + 1)] : FAIR_ROLE.bread), 60) : null;
  if (g && GAT[g.keys[0]]) { const Z = FUTURE.find(F => F.key === key && !zoneOpen(F)); return Z ? { x: Z.sign[0], y: Z.sign[1], h: 110 } : pt(GAT[g.keys[0]], 120); } return null; };
const sday0 = startDay; startDay = () => { sday0(); freshWorld(); redraw(); };   // утро: ярмарка приехала или уехала — карта пересобирается
const buy0 = buyUpgrade; buyUpgrade = key => { const l = S.up[key]; buy0(key); if (S.up[key] !== l) { freshWorld(); pierSync(); const s = upSpot(key); if (s) focusOn(s.x, s.y); redraw(); } };
// тап: сначала люди и значки, потом картинка под пальцем (по её непрозрачным точкам, ближняя — первая), потом земля
const TIP = document.createElement('canvas'); TIP.width = TIP.height = 3; const TG = TIP.getContext('2d', { willReadFrequently: true });
function under(u, v) {   // что нарисовано в точке мира
  const main = ctx, V = SCN; for (let i = V.length - 1; i >= 0; i--) { const e = V[i]; if (!e.tap || (e.r[2] - e.r[1]) * 32 + 160 < u || (e.r[0] - e.r[3]) * 32 - 160 > u || (e.r[2] + e.r[3]) * 16 + 40 < v || (e.r[0] + e.r[1]) * 16 - 620 > v) continue;
    TG.setTransform(1, 0, 0, 1, 0, 0); TG.clearRect(0, 0, 3, 3); TG.setTransform(1, 0, 0, 1, 1.5 - u, 1.5 - v); ctx = TG; try { e.f(); } finally { ctx = main; } TG.globalAlpha = 1; if (e.z > -1e5 && TG.getImageData(1, 1, 1, 1).data[3] > 90) return e.tap; } return null;
}
// лавка — навес на столбах: сквозь проёмы видна земля, но палец целится в лавку. Поэтому её картинка ловит тап сплошь: в каждой строке — от левого края до правого, с запасом M
const SPAN = new Map();
function inStall(u, v, M = 8) {
  const im = STI.get(stgN('stall', 6) - 1); if (!im || !im.naturalWidth) return false; const N = 100;
  let B = SPAN.get(im); if (!B) { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.drawImage(im, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data; B = []; for (let y = 0; y < N; y++) { let a = -1, b = -1; for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 90) { if (a < 0) a = x; b = x; } B.push([a, b]); } SPAN.set(im, B); }
  const [, , x1, y1] = R(itemOf('Лавка')), C = iso(x1, y1 - .15), k = 1000 * ST.K / N, x = u - (C.x - (ST.base[0] + 62) * ST.K), y = v - (C.y - (ST.base[1] - 31) * ST.K), r = B[Math.floor(y / k)]; return !!r && r[0] >= 0 && x > r[0] * k - M && x < (r[1] + 1) * k + M;
}
// палец толще точки: туда, куда не пройти, — ищем дом или дерево рядом, до 22 точек экрана
function nearTap(u, v) { for (const r of [11, 22]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, g = under(u + Math.cos(a) * r / zoom, v + Math.sin(a) * r / zoom); if (g) return g; } return null; }
const upOr = (key, open) => { if (S.night && !upLocked(key) && !S.up[key]) openUpgrade(key); else if (S.up[key]) open(); else toast(upLocked(key) ? `🔒 ${needTxt(key)}` : `${UPGRADES[key].ico} ${UPGRADES[key].name} — строится ночью`); };
function tapHouse(k) {   // теплица: спелое — собрать всё, пустое — засеять выбранным
  const a = S.gh.map((p, i) => i).slice(k * 6, k * 6 + 6); if (S.night) { openUpgrade('greenhouse'); return; } if (!a.length) { tapGh(k * 6); return; }
  const free = i => !tasks.some(t => t.x === GH_SLOTS[i].x && t.y === GH_SLOTS[i].y), ripe = a.filter(i => S.gh[i].crop && S.gh[i].prog >= 1), empty = a.filter(i => !S.gh[i].crop), go = ripe.length ? ripe : empty; if (!go.length) { tapGh(a.reduce((m, i) => S.gh[i].prog > S.gh[m].prog ? i : m, a[0])); return; }
  if (!ripe.length && !ghPick()) { toast(GH_WRONG()); return; } go.filter(free).forEach(tapGh);
}
function tapItem(it) {   // тап по блоку карты; false — это просто украшение, под ним земля
  const n = it.n, S1 = S.night; if (n === 'Дом') { if (S1) openUpPlace('house'); else toast('🏠 Дом фермера — улучшить можно ночью'); return true; } if (n === 'Лавка') { S1 ? openUpPlace('sign') : tapStall(); return true; } if (n === 'Сезонная лавка') { openStall(); return true; } if (n === 'Почтовый ящик') { openMail(); return true; }
  if (n === 'Доска почёта' || n === 'арка ярмарки' || it.g === 'fair') { fairOn() && it.g === 'fair' ? goFair() : fairLockedToast() || openTrophies(); return true; } if (n === 'Рекламный щит') { S1 ? openUpgrade('ads') : toast(`📣 Реклама ур. ${S.up.ads} — приводит покупателей. Улучшить можно ночью`); return true; } if (n === 'Бак удобрений') { S1 ? openUpgrade('fert') : toast('🧪 Удобрения — урожай растёт быстрее. Улучшить можно ночью'); return true; }
  const F = { 'Склад': openStore, 'Пекарня': tapBakery, 'Мельница': () => openProd('mill'), 'Молочный дом': () => openProd('dairy'), 'Кормоцех': tapFeedMill, 'Винодельня': openWinery, 'Кухня': openKitchen, 'Ткацкая': openWeave, 'Букеты': openFloral, 'Пресс (соки)': openPress, 'Вокзал': openStation }; if (F[n]) { F[n](); return true; }
  if (n.startsWith('Теплица')) { tapHouse(+n.slice(-1) - 1); return true; } if (n.startsWith('Ульи')) { if (S1 && upAvail('hive')) openUpgrade('hive'); else if (hiveOut()) setTasks([{ ...HIVE_SPOT, fn: collectHive }]); else collectHive(); return true; } if (it.g === 'pier') { pierTap(); return true; }
  if (it.g === 'hen' && n !== 'Клумба с гирляндой') { tapCoop(); return true; } if (it.g === 'cow') { tapBarn(); return true; } if (it.g === 'pig') { tapSty(); return true; } if (it.g === 'fold') { tapFold(); return true; } if (it.g === 'st') { openStation(); return true; } if (it.g === 'gar' || it.g === 'bf') { openBigField(); return true; } if (it.g === 'rs') { tapResto(); return true; }
  return false;
}
const inR2 = (r, x, y, m = 0) => x >= r[0] - m && x < r[2] + m && y >= r[1] - m && y < r[3] + m;
// площадь ярмарки, пока ярмарка не идёт: по тапу фермер туда не ходит — вместо этого подсказка, когда она откроется или приедет
const fairShut = (x, y) => !MAXV && !fairOn() && !!FE.d && FE.d(x / MS, y / MS) > 0;
const fairShutToast = () => { if (!fairUnlocked()) { toast(`🎪 Ярмарка откроется на ⭐ ${FAIR_LVL} уровне фермы`); return; } const n = nextFairDay(S.day + 1) - S.day, w = n === 1 ? 'завтра' : `через ${n} ${plural(n, 'день', 'дня', 'дней')}`; toast(fairUp() ? `🎪 Ярмарка закрылась — снова приедет ${w}` : `🎪 Ярмарка приедет ${w}`); };
onTap = (sx, sy) => {
  const u = (sx - cw / 2) / zoom + cam.x, v = (sy - ch / 2) / zoom + cam.y; let [tx, ty] = cellAtScreen(sx, sy), fx = (u / 32 + v / 16) / 2, fy = (v / 16 - u / 32) / 2;
  const walk = () => { if (DECK && !TOP) { const [a, b] = cellAtScreen(sx, sy + PIERA.lift * zoom), B = gStage(PIERA).box; if (a >= B[0] && a < B[2] && b >= B[1] && b < B[3]) { tx = Math.min(a, DECK[1] * MS); ty = b; } } P.work = 0; const p = findPath(Math.floor(P.x), Math.floor(P.y), tx, ty); if (!p) { const g = !MAXV && !TOP && nearTap(u, v); if (Array.isArray(g)) { tapTree(g[1]); return; } if (g && tapItem(g)) return; toast(!farOpen() && pastRiver(fx, fy) ? '🌉 За рекой пока лес — мостик появится вместе с новой зоной' : 'Сюда не пройти'); return; } setTasks([{ x: tx, y: ty }]); camFree = true; };   // настил мостков выше земли
  if (MAXV || TOP) { walk(); return; }
  const c = cellOf(tx, ty); if (trayOpen) { const g = under(u, v); if (!(c && c.k !== 'bf' && own(c)) && !(g?.n || '').startsWith('Теплица')) { closeTray(); return; } }
  if (S.night) for (const b of BADG) if (Math.hypot(u - b.x, v - b.y) < BADGE_R * BK2 + 12) { openUpBadge(b); return; }
  { let bv = null, bd = 1e9; for (const w of visitors) { if (w.state === 'leaving') continue; const q = iso(w.x, w.y), d = Math.abs(u - q.x); if (d < 34 && v > q.y - 150 && v < q.y + 12 && d < bd) { bd = d; bv = w; } } if (bv) { tapVisitor(bv); return; } }
  if (truckCar?.parked) { const q = iso(truckCar.x, truckCar.y); if (Math.abs(u - q.x) < 90 && v > q.y - 110 && v < q.y + 40 && typeof openTruck === 'function') { openTruck(); return; } }
  if (trainHere() && fy < R(PLAT)[1] + .5 && u > iso(TR.x - TLEN, RIDE.ty).x - 40 && u < iso(TR.x, RIDE.ty).x + 60 && v > u / 2 + RIDE.ty * 32 - 150 && v < u / 2 + RIDE.ty * 32 + 20) { trainRun.spc && u < iso(TR.x - TLEN + TCARS.at(-1).h * 2, RIDE.ty).x ? openSpecial() : openWagon(); return; }
  const g = under(u, v), tr = treeTap(u, v, g); if (tr >= 0) { tapTree(tr); return; } if (g && tapItem(g)) return; if (inStall(u, v) && tapItem(itemOf('Лавка'))) return;
  if (c) { if (c.k === 'bf') { if (own(c)) { openBigField(); return; } } else if (own(c)) { c.k === 'fl' ? tapFl(c.i) : tapPlot(c.i); return; } else if (c.it.g === 'beds' || zoneOpen(zoneItem(c.it))) { const k = c.k === 'fl' ? 'grove' : c.it.g === 'far' ? 'far' : 'land'; if (S.night && upAvail(k)) openUpgrade(k); else toast(upLocked(k) ? `🔒 ${needTxt(k)}` : '🌾 Здесь ночью можно вспахать новые грядки'); return; } }
  const pl = planOf().find(i => inR2(R(i), fx, fy)); if (pl || lotAt(fx, fy) && !PSET.has(big(tx) + ',' + big(ty))) { const k = pl ? planKey(pl) : 'clear'; if (S.night && !upLocked(k)) openUpgrade(k); else toast(upLocked(k) ? `🔒 ${needTxt(k)}` : k === 'clear' ? '🪓 Здесь растёт лесок — ночью его можно расчистить под новое здание' : `${UPGRADES[k].ico} ${UPGRADES[k].name} — построить можно ночью`); return; }
  const Z = FUTURE.find(Z => !zoneOpen(Z) && inR2(Z.rect, fx, fy)); if (Z && !PSET.has(big(tx) + ',' + big(ty))) { const k = Z.key === 'grove' ? 'orchard' : Z.key;   // сад открывают первые яблони, они раньше цветников
    if (S.night && !upLocked(k)) openUpgrade(k); else toast(upLocked(k) ? `🔒 ${needTxt(k)}` : '🔒 Новая зона — строится ночью'); return; }
  { const t = UPG('orchard') || groveZ() ? TREEC.findIndex(q => Math.hypot(q.cx - fx, q.cy - fy) < 1.3) : -1; if (t >= 0) { if (S.night && !treeOpen(t) && upAvail(t < 4 || t === 19 ? 'orchard' : 'grove')) openUpgrade(t < 4 || t === 19 ? 'orchard' : 'grove'); else tapTree(t); return; } }
  const f = flats.find(i => (i.t === 'p' || i.t === 'm' || i.t === 's') && !i.n.startsWith('Рельсы') && inR2(R(i), fx, fy)); if (f && tapItem(f)) return;
  const sm = [...smalls, ...gates].find(i => i.t !== 'a' && inR2(R(i), fx, fy)); if (sm && tapItem(sm)) return;
  if (fairShut(fx, fy)) { fairShutToast(); return; }
  walk();
};
// сохранение: координаты прежней карты один раз заменяем новыми — фермер у дома, трактор у гаража; остальное хранится по номерам и названиям и не меняется
if (!MAXV) {
  if (!S.mig.map2) { S.mig.map2 = 1; P.x = HOME.x; P.y = HOME.y; if (S.bf) Object.assign(S.bf.tr, { x: BF.park.x, y: BF.park.y, dir: 0, path: [] }); delete S.scene; window.SCENE0 = {}; truckCar = null; helpers.forEach((h, i) => { h.x = HOME.x + REST_DX[i % 6][0]; h.y = HOME.y + REST_DX[i % 6][1]; }); visitors.forEach((v, i) => { v.x = VEDGE[0] + i; v.y = ROAD + .6; v.bench = null; v.sitting = false; if (v.state !== 'leaving') v.state = 'coming'; else v.wps = []; }); retarget(); }
  else { P.x = S.player.x; P.y = S.player.y; if (!walkable(P.x, P.y)) { P.x = HOME.x; P.y = HOME.y; } helpers.forEach((h, i) => { h.x = HOME.x + REST_DX[i % 6][0]; h.y = HOME.y + REST_DX[i % 6][1]; }); visitors = []; truckCar = null; sceneBack(); }
  path = []; tasks = [];
} else { P.x = HOME.x; P.y = HOME.y; visitors = []; helpers = []; hensState.length = chicksState.length = cowsState.length = 0; }
freshWorld();
window.GMAP = { at: n => iso(...mid(R(itemOf(n)))), spots: () => ({ HOME, BAKE_SPOT, COOP_SPOT, BARN_SPOT, FM_SPOT, PRESS_SPOT, FLORAL_SPOT, KITCHEN_SPOT, WINE_SPOT, WEAVE_SPOT, STY_SPOT, FOLD_SPOT, HIVE_SPOT, RESTO_SPOT, MILL: PROD.mill.spot, DAIRY: PROD.dairy.spot, GH: GH_SLOTS[0], GH2: GH_SLOTS[6], COUNTER, CLERK2, STALL: STATIONS.stall.idle, FIELD: STATIONS.field.idle, FAIR_SELL, FAIR_HELP, LAKE_SPOT, PICNIC, MAIL_SPOT, ...Object.fromEntries(ORCHARD_SLOTS.map((s, i) => ['T' + i, s])), ...Object.fromEntries(PLOT_SLOTS.map((s, i) => ['P' + i, s])), ...Object.fromEntries(FL_SLOTS.map((s, i) => ['F' + i, s])), ...Object.fromEntries(ZONES.map((z, i) => ['Z' + i, zoneIdle(i)])) }), kind: (x, y) => kind[gi(x, y)], itemOf, R, on, PSET: () => PSET, topPt, FC, own, stageOf, BADG: () => BADG, PC };
