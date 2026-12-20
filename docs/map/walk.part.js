// ===== 🚶 ПРОГУЛКА: блокинг в масштабе игры (клетка 64×32, фермер ~55 px, скорость 3,2×0,85 клетки/с) =====
const WTW = 64, WTH = 32, WSPD = 3.2 * .85;
const wk = { on: false, cam: { x: 0, y: 0 }, s: 1, pos: { x: 6.5, y: 18.5 }, path: [], follow: true, grid: null, A: null, info: '', t0: 0, plen: 0, ph: 0, last: 0 };
const wsc = (x, y, z = 0) => [(x - y) * WTW / 2, (x + y) * WTH / 2 - z];
const shadeC = (hex, k) => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k))).toString(16).padStart(2, '0')).join(''); };
const hashN = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); };
const WALLS = ['#ead6ae', '#e6cba0', '#dcc7a2', '#efdcbc'], ROOFS = ['#b5523b', '#a64b36', '#8a5a44', '#6a7a86'];
function wStyle(i) {
  const N = i.n, big = i.r[2] - i.r[0] + i.r[3] - i.r[1];
  const T = [[/Дом$/, 78, '#f0dfc0', '#b5523b'], [/Склад/, 60, '#c9523f', '#7d5a48'], [/Коровник/, 54, '#c9523f', '#7d5a48'], [/Вокзал/, 62, '#e9dcc0', '#6a7a86'], [/Мельница/, 86, '#ddd5c6', '#8a5a44'],
    [/Теплица/, 30, '#cfe9ee', '#e3f3f5'], [/Курятник|Свинарник|Овчарня/, 38, '#d8b98a', '#9a6a4a'], [/Гараж/, 42, '#d9d4c8', '#6a7a86'], [/Зал|Пристройка/, 50, '#f2e4c4', '#b5523b'], [/Винодельня/, 50, '#d9c3a0', '#7a3b3b']];
  for (const [re, h, wall, roof] of T) if (re.test(N)) return { h, wall, roof, glass: /Теплица/.test(N) };
  const k = hashN(N); return { h: 36 + Math.min(14, big * 2), wall: WALLS[k % 4], roof: ROOFS[(k >> 3) % 4] };
}
const PROPH = [[/Мельница/, 0], [/Почтовый/, 24], [/Будка/, 16], [/Колодец/, 20], [/Скамейки/, 10], [/щит/, 46], [/Качели/, 42], [/Доска/, 34], [/Холодильник/, 30], [/Корыто/, 8], [/Клумба/, 5], [/Тюки/, 18], [/Лодка/, 6], [/Камыши/, 26]];
const wh = n => { for (const [re, h] of PROPH) if (re.test(n)) return h; return 14; };
const wpoly = (c, pts, fill, line) => { c.beginPath(); pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = 1.4; c.stroke(); } };

function wkBuild() {   // сетка проходимости на выбранном этапе
  const L = LVL(), I = M.items.filter(i => vis(i.lv, L)), g = new Uint8Array(WC * HC), at = (x, y) => (x - X0) + (y - Y0) * WC, set = (x, y) => { if (x >= X0 && x < X0 + WC && y >= Y0 && y < Y0 + HC) g[at(x, y)] = 1; };
  for (const i of I) if ('bpfdm'.includes(i.t)) cellsOf(i.r).forEach(([x, y]) => set(x, y));
  for (const i of I.filter(i => i.t === 'a')) { const k = i.step || 1; for (let y = i.r[1]; y + k <= i.r[3]; y += k) for (let x = i.r[0]; x + k <= i.r[2]; x += k) set(Math.floor(x + k / 2), Math.floor(y + k / 2)); }
  cellsOf(D.river).forEach(([x, y]) => set(x, y)); D.bridges.forEach(r => cellsOf(r).forEach(([x, y]) => { if (x >= X0 && x < X0 + WC && y >= Y0 && y < Y0 + HC) g[at(x, y)] = 0; }));
  for (let y = Y0; y < Y0 + HC; y++) for (let x = X0; x < X0 + WC; x++) { const dx = (x + .5 - D.lake.x) / D.lake.rx, dy = (y + .5 - D.lake.y) / D.lake.ry; if (dx * dx + dy * dy < 1) g[at(x, y)] = 1; }
  wk.grid = g; wk.A = analyse(); wk.items = I;
}
const wfree = (x, y) => x >= X0 && x < X0 + WC && y >= Y0 && y < Y0 + HC && !wk.grid[(x - X0) + (y - Y0) * WC];
function wnear(x, y) { if (wfree(x, y)) return [x, y]; for (let r = 1; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && wfree(x + dx, y + dy)) return [x + dx, y + dy]; return null; }
function wdijk(sx, sy) {   // кратчайшие пути из клетки: 8 направлений, без срезания углов
  const N = WC * HC, dist = new Float64Array(N).fill(1e9), prev = new Int32Array(N).fill(-1), at = (x, y) => (x - X0) + (y - Y0) * WC, heap = [[0, at(sx, sy)]]; dist[at(sx, sy)] = 0;
  const push = v => { heap.push(v); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { let m = k; const a = 2 * k + 1, b = a + 1; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  while (heap.length) { const [d, id] = pop(); if (d > dist[id]) continue; const x = id % WC + X0, y = Math.floor(id / WC) + Y0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nx = x + dx, ny = y + dy; if (!wfree(nx, ny)) continue; if (dx && dy && (!wfree(x + dx, y) || !wfree(x, y + dy))) continue;
      const nd = d + (dx && dy ? 1.4142 : 1), nid = at(nx, ny); if (nd < dist[nid]) { dist[nid] = nd; prev[nid] = id; push([nd, nid]); } } }
  return { dist, prev, at };
}
function wGo(tx, ty, name) {
  const f = wnear(Math.floor(wk.pos.x), Math.floor(wk.pos.y)); if (!f) return; const t = wnear(tx, ty); if (!t) return;
  const R = wdijk(f[0], f[1]), id = R.at(t[0], t[1]); if (R.dist[id] > 1e8) { wk.info = 'Туда не пройти (нет пути)'; return; }
  const cells = []; for (let c = id; c !== -1; c = R.prev[c]) cells.push([c % WC + X0 + .5, Math.floor(c / WC) + Y0 + .5]); cells.reverse();
  wk.path = cells.slice(1); wk.plen = R.dist[id]; wk.t0 = performance.now(); wk.name = name || ''; wk.info = `${name ? '«' + name + '»: ' : ''}${R.dist[id].toFixed(0)} клеток ≈ ${(R.dist[id] / WSPD).toFixed(1)} с`;
}
const wDoor = i => [Math.floor((i.r[0] + i.r[2]) / 2), i.r[3]];
function wTimes() {   // время пешком от дверей дома до всех зданий
  const home = wk.items.find(i => /Дом$/.test(i.n)); if (!home) return '';
  const hd = wnear(...wDoor(home)), R = wdijk(hd[0], hd[1]);
  const rows = wk.items.filter(i => i.t === 'b' && i !== home).map(i => { const d = wnear(...wDoor(i)); const dd = d ? R.dist[R.at(d[0], d[1])] : 1e9; return [i.n, dd]; }).sort((a, b) => a[1] - b[1]);
  return '<b>От дома пешком:</b><br>' + rows.map(([n, d]) => `${esc(n)} — ${d > 1e8 ? 'нет пути' : (d / WSPD).toFixed(0) + ' с (' + d.toFixed(0) + ' кл.)'}`).join('<br>');
}
const wtile = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#6fa84c'; x.fillRect(0, 0, 64, 32); x.fillStyle = '#7bb556'; x.beginPath(); x.moveTo(32, 0); x.lineTo(64, 16); x.lineTo(32, 32); x.lineTo(0, 16); x.fill(); return c; })();

function wDrawBldg(c, i) {
  const [x0, y0, x1, y1] = i.r, st = wStyle(i), h = st.h, S = wsc, ln = shadeC(st.wall, .6), w = x1 - x0, d = y1 - y0;
  wpoly(c, [S(x0, y1, 0), S(x1, y1, 0), S(x1, y1, h), S(x0, y1, h)], st.wall, ln);
  wpoly(c, [S(x1, y0, 0), S(x1, y1, 0), S(x1, y1, h), S(x1, y0, h)], shadeC(st.wall, .76), ln);
  const dx = Math.floor((x0 + x1) / 2); wpoly(c, [S(dx + .2, y1, 0), S(dx + .8, y1, 0), S(dx + .8, y1, 26), S(dx + .2, y1, 26)], '#6b4a2a', '#3b2a14');
  if (!st.glass) for (let k = 0; k < w; k++) { if (x0 + k === dx) continue; wpoly(c, [S(x0 + k + .3, y1, 18), S(x0 + k + .7, y1, 18), S(x0 + k + .7, y1, 32), S(x0 + k + .3, y1, 32)], '#9bc7e0', '#3b2a14'); }
  const rh = Math.min(40, 12 + Math.min(w, d) * 7);
  if (w >= d) { const ym = (y0 + y1) / 2;   // конёк вдоль x
    wpoly(c, [S(x1, y0, h), S(x1, y1, h), S(x1, ym, h + rh)], shadeC(st.wall, .7), ln);
    wpoly(c, [S(x0 - .15, y1 + .15, h), S(x1 + .15, y1 + .15, h), S(x1 + .15, ym, h + rh), S(x0 - .15, ym, h + rh)], st.roof, shadeC(st.roof, .6)); }
  else { const xm = (x0 + x1) / 2;   // конёк вдоль y
    wpoly(c, [S(x0, y1, h), S(x1, y1, h), S(xm, y1, h + rh)], shadeC(st.wall, 1), ln);
    wpoly(c, [S(x1 + .15, y0 - .15, h), S(x1 + .15, y1 + .15, h), S(xm, y1 + .15, h + rh), S(xm, y0 - .15, h + rh)], shadeC(st.roof, .8), shadeC(st.roof, .55)); }
}
function wDrawBox(c, r, h, col) { const [x0, y0, x1, y1] = r, S = wsc, ln = shadeC(col, .55);
  wpoly(c, [S(x0, y1, 0), S(x1, y1, 0), S(x1, y1, h), S(x0, y1, h)], col, ln); wpoly(c, [S(x1, y0, 0), S(x1, y1, 0), S(x1, y1, h), S(x1, y0, h)], shadeC(col, .76), ln); wpoly(c, [S(x0, y0, h), S(x1, y0, h), S(x1, y1, h), S(x0, y1, h)], shadeC(col, 1.08), ln); }
function wFence(c, r) { const [x0, y0, x1, y1] = r, S = wsc; c.strokeStyle = '#9a7040'; c.lineWidth = 2;
  for (const [a, b] of [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x0, y1], [x1, y1]], [[x0, y0], [x0, y1]]]) { for (const z of [7, 13]) { c.beginPath(); c.moveTo(...S(a[0], a[1], z)); c.lineTo(...S(b[0], b[1], z)); c.stroke(); }
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; c.beginPath(); c.moveTo(...S(x, y, 0)); c.lineTo(...S(x, y, 15)); c.stroke(); } } }
function wFarmer(c, x, y, moving, ph) {
  const [sx, sy] = wsc(x, y), sw = moving ? Math.sin(ph * 9) : 0, bob = moving ? Math.abs(Math.sin(ph * 9)) * 2 : 0;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(sx, sy, 13, 5, 0, 0, 7); c.fill();
  c.strokeStyle = '#3b3f66'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx - 4, sy - 16 - bob); c.lineTo(sx - 4 + sw * 5, sy); c.moveTo(sx + 4, sy - 16 - bob); c.lineTo(sx + 4 - sw * 5, sy); c.stroke();
  c.fillStyle = '#3f7fd4'; c.strokeStyle = '#1f3f6f'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(sx - 8, sy - 38 - bob, 16, 24, 5); c.fill(); c.stroke();
  c.fillStyle = '#f1c8a0'; c.beginPath(); c.arc(sx, sy - 46 - bob, 8, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#e8c15a'; c.beginPath(); c.ellipse(sx, sy - 51 - bob, 13, 4.5, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(sx, sy - 54 - bob, 7, 5, 0, 0, 7); c.fill(); c.stroke();
}

function wFrame(now) {
  if (!wk.on) return; requestAnimationFrame(wFrame);
  const cv = $('wc'), c = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), Wd = cv.clientWidth, Hd = cv.clientHeight; if (cv.width !== Wd * dpr || cv.height !== Hd * dpr) { cv.width = Wd * dpr; cv.height = Hd * dpr; }
  const dt = Math.min(.1, (now - (wk.last || now)) / 1000); wk.last = now;
  if (wk.path.length) { let left = WSPD * dt; while (left > 0 && wk.path.length) { const [tx, ty] = wk.path[0], dx = tx - wk.pos.x, dy = ty - wk.pos.y, dd = Math.hypot(dx, dy); if (dd <= left) { wk.pos.x = tx; wk.pos.y = ty; wk.path.shift(); left -= dd; } else { wk.pos.x += dx / dd * left; wk.pos.y += dy / dd * left; left = 0; } } wk.ph += dt; wk.face = Math.sign(wk.path.length ? wk.path[0][0] - wk.pos.x - (wk.path[0][1] - wk.pos.y) : 0) || wk.face || 1;
    if (!wk.path.length) wk.info += ` — пришли за ${((now - wk.t0) / 1000).toFixed(1)} с`; }
  const me = wsc(wk.pos.x, wk.pos.y); if (wk.follow) { wk.cam.x += (me[0] - wk.cam.x) * Math.min(1, dt * 5); wk.cam.y += (me[1] - 20 - wk.cam.y) * Math.min(1, dt * 5); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#5d8f40'; c.fillRect(0, 0, cv.width, cv.height);
  c.setTransform(wk.s * dpr, 0, 0, wk.s * dpr, (Wd / 2 - wk.cam.x * wk.s) * dpr, (Hd / 2 - wk.cam.y * wk.s) * dpr);
  const world = [wsc(X0, Y0), wsc(X0 + WC, Y0), wsc(X0 + WC, Y0 + HC), wsc(X0, Y0 + HC)], pat = c.createPattern(wtile, 'repeat'); pat.setTransform(new DOMMatrix().translate(-32, 0)); wpoly(c, world, pat);
  const rect = (r, fill, line) => wpoly(c, [wsc(r[0], r[1]), wsc(r[2], r[1]), wsc(r[2], r[3]), wsc(r[0], r[3])], fill, line);
  rect(D.road, '#b9b3a3'); rect(D.river, '#8fc3e0'); { const lp = []; for (let k = 0; k < 48; k++) { const t = k / 48 * 6.2832; lp.push(wsc(D.lake.x + Math.cos(t) * D.lake.rx, D.lake.y + Math.sin(t) * D.lake.ry)); } wpoly(c, lp, '#8fc3e0'); }
  wk.A.sp.forEach(k => { const [x, y] = k.split(',').map(Number); rect([x, y, x + 1, y + 1], '#d9c79c'); }); wk.A.paths.forEach(k => { if (wk.A.sp.has(k)) return; const [x, y] = k.split(',').map(Number); rect([x, y, x + 1, y + 1], '#e3cf8e'); });
  D.bridges.forEach(r => { rect(r, '#a9774a', '#6e4a2a'); });
  const ups = [];
  for (const i of wk.items) { const r = i.r;
    if (i.t === 'f') { rect(r, i.c || '#8d6b4b', shadeC(i.c || '#8d6b4b', .6)); c.strokeStyle = 'rgba(0,0,0,.2)'; for (let y = Math.ceil(r[1]) + 1; y < r[3]; y++) { c.beginPath(); c.moveTo(...wsc(r[0], y)); c.lineTo(...wsc(r[2], y)); c.stroke(); } }
    else if (i.t === 'p') { rect(r, '#a8c97a'); ups.push([r[2] + r[3] - .5, () => wFence(c, r)]); }
    else if (i.t === 'm') rect(r, '#7a5c3c');
    else if (i.t === 's') { const stall = /Палатка/.test(i.n), deck = /Перрон|Помост|Веранда|Мостки/.test(i.n), hh = stall ? 30 : /Помост/.test(i.n) ? 10 : deck ? 5 : 2;
      if (stall) ups.push([r[2] + r[3], () => { wDrawBox(c, r, hh, '#e8c070'); wpoly(c, [wsc(r[0] - .2, r[3] + .2, hh + 4), wsc(r[2] + .2, r[3] + .2, hh + 4), wsc(r[2] + .2, r[1] - .2, hh + 4), wsc(r[0] - .2, r[1] - .2, hh + 4)], '#d65d4a', '#7a2a20'); }]);
      else if (/Рельсы/.test(i.n)) { rect(r, '#8a8478'); c.strokeStyle = '#444'; c.lineWidth = 2; for (const f of [.3, .7]) { c.beginPath(); c.moveTo(...wsc(r[0], r[1] + (r[3] - r[1]) * f)); c.lineTo(...wsc(r[2], r[1] + (r[3] - r[1]) * f)); c.stroke(); } }
      else if (hh > 2) ups.push([r[2] + r[3], () => wDrawBox(c, r, hh, '#cbb690')]); else rect(r, '#d6cfbf', '#9a9078'); }
    else if (i.t === 'b') ups.push([r[2] + r[3], () => wDrawBldg(c, i)]);
    else if (i.t === 'd') { const hh = wh(i.n); if (hh <= 6) rect(r, i.c || '#f2a6c4', '#7a4a5a'); else ups.push([r[2] + r[3], () => wDrawBox(c, r, hh, i.c || '#d6c9a8')]); }
    else if (i.t === 'a') { const k = i.step || 1; let ry = 0; for (let y = r[1]; y + k <= r[3]; y += k, ry++) { let cx = 0; for (let x = r[0]; x + k <= r[2]; x += k, cx++) { const col = (cx === 0 && i.col0) || (i.rows && i.rows[ry % i.rows.length]) || '#6c8f3a', X = x, Y = y;
      ups.push([X + Y + k * 2 - .2, () => { const [sx, sy] = wsc(X + k / 2, Y + k / 2); if (k > 1) { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(sx, sy, 16, 7, 0, 0, 7); c.fill(); c.fillStyle = '#6b4a2a'; c.fillRect(sx - 3, sy - 24, 6, 24); c.fillStyle = '#4f9a3c'; c.strokeStyle = '#2f6a26'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(sx, sy - 40, 22, 24, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = col; for (const [a, b] of [[-9, -44], [7, -38], [-2, -30], [10, -50], [-12, -32]]) { c.beginPath(); c.arc(sx + a, sy + b, 3.2, 0, 7); c.fill(); } }
        else wDrawBox(c, [X + .15, Y + .15, X + .85, Y + .85], 14, col); }]); } } } }
  ups.push([wk.pos.x + wk.pos.y + .01, () => { c.save(); wFarmer(c, wk.pos.x, wk.pos.y, wk.path.length > 0, wk.ph); c.restore(); }]);
  ups.sort((a, b) => a[0] - b[0]).forEach(u => u[1]());
  if ($('wlab').checked) { c.font = '600 13px system-ui'; c.textAlign = 'center'; for (const i of wk.items) if (i.t === 'b' || i.t === 'p' && false) { const st = wStyle(i), [sx, sy] = wsc((i.r[0] + i.r[2]) / 2, (i.r[1] + i.r[3]) / 2, st.h + 40); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.9)'; c.strokeText(i.n, sx, sy); c.fillStyle = '#2b1d0c'; c.fillText(i.n, sx, sy); } }
  $('winfo').textContent = wk.info || 'Нажми на землю — фермер пойдёт. Тащи пальцем — двигаешь камеру.';
}
function wkEnter() {
  wk.on = true; $('walk').style.display = 'block'; $('lv2').value = $('lv').value; $('lvt2').textContent = $('lvt').textContent; wkBuild();
  const home = wk.items.find(i => /Дом$/.test(i.n)) || wk.items[0], d = home ? wnear(...wDoor(home)) : [0, 0]; wk.pos = { x: d[0] + .5, y: d[1] + 1.5 }; wk.path = []; wk.cam = { x: wsc(wk.pos.x, wk.pos.y)[0], y: wsc(wk.pos.x, wk.pos.y)[1] }; wk.follow = true; wk.info = ''; wk.last = 0;
  const sel_ = $('wgo'); sel_.innerHTML = '<option value="">Идти к…</option>' + wk.items.map((i, k) => i.t === 'b' ? `<option value="${k}">${esc(i.n)}</option>` : '').join('');
  requestAnimationFrame(wFrame);
}
function wkExit() { wk.on = false; $('walk').style.display = 'none'; render(); }
$('wb').onclick = wkEnter; $('wback').onclick = wkExit;
$('lv2').oninput = () => { $('lv').value = $('lv2').value; $('lv').oninput(); $('lvt2').textContent = $('lvt').textContent; wkBuild(); const f = wnear(Math.floor(wk.pos.x), Math.floor(wk.pos.y)); if (f) { wk.pos.x = f[0] + .5; wk.pos.y = f[1] + .5; } wk.path = []; };
$('wgo').onchange = e => { const i = wk.items[+e.target.value]; if (!i) return; const d = wDoor(i); wk.follow = true; wGo(d[0], d[1] + 0, i.n); e.target.value = ''; };
$('wfol').onclick = () => { wk.follow = true; };
$('wtb').onclick = () => { const t = $('wtab'); t.style.display = t.style.display === 'block' ? 'none' : 'block'; if (t.style.display === 'block') t.innerHTML = wTimes(); };
const wc = $('wc'), wptr = new Map(); let wtap = null, wpinch = null;
wc.addEventListener('pointerdown', e => { wptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (wptr.size === 2) { const [p, q] = [...wptr.values()]; wpinch = { d0: Math.hypot(p.x - q.x, p.y - q.y) || 1, s0: wk.s }; wtap = null; return; } wtap = { x: e.clientX, y: e.clientY, cx: wk.cam.x, cy: wk.cam.y, moved: false }; wc.setPointerCapture(e.pointerId); });
wc.addEventListener('pointermove', e => { if (wptr.has(e.pointerId)) wptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (wpinch && wptr.size >= 2) { const [p, q] = [...wptr.values()]; wk.s = Math.max(.25, Math.min(2, wpinch.s0 * Math.hypot(p.x - q.x, p.y - q.y) / wpinch.d0)); return; }
  if (wtap) { const dx = e.clientX - wtap.x, dy = e.clientY - wtap.y; if (Math.abs(dx) + Math.abs(dy) > 6) { wtap.moved = true; wk.follow = false; } if (wtap.moved) { wk.cam.x = wtap.cx - dx / wk.s; wk.cam.y = wtap.cy - dy / wk.s; } } });
const wUp = e => { wptr.delete(e.pointerId); if (wptr.size < 2) wpinch = null; if (wtap && !wtap.moved) { const r = wc.getBoundingClientRect(), ix = (e.clientX - r.left - r.width / 2) / wk.s + wk.cam.x, iy = (e.clientY - r.top - r.height / 2) / wk.s + wk.cam.y; wk.follow = true; wGo(Math.floor((ix / 32 + iy / 16) / 2), Math.floor((iy / 16 - ix / 32) / 2), ''); } wtap = null; };
wc.addEventListener('pointerup', wUp); wc.addEventListener('pointercancel', e => { wptr.delete(e.pointerId); wtap = null; wpinch = null; });
wc.addEventListener('wheel', e => { e.preventDefault(); wk.s = Math.max(.25, Math.min(2, wk.s * (e.deltaY < 0 ? 1.12 : 1 / 1.12))); }, { passive: false });
