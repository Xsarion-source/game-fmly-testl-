// node tools/blockout/shots.js → docs/map/pics/ — картинки для редактора карты, снятые с болванки (dist/blockout.html, сначала собрать build.js):
// ground.webp — земля целиком (трава, река, море, большая дорога, рельсы, тоннель, склоны, лес у края) без дорожек, мостов, построек и деревьев; <номер>.webp — каждый блок карты отдельно; pics.json — размеры и сдвиги.
// Запускать после новой картинки в болванке или смены формы реки; после простой перестановки не нужно.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const root = path.resolve(__dirname, '../..'), dist = path.join(root, 'dist'), out = path.join(root, 'docs/map/pics'), Q = .5, GQ = .25;   // Q — точек картинки на точку мира у предметов, GQ — у земли
const BR = JSON.parse(fs.readFileSync(path.join(root, 'docs/map/user_x2.json'), 'utf8')).items.filter(i => i.t === 'k').map(i => [i.n, i.r]);
const BOX = [-6600, -3300, 13900, 7300];   // какой кусок мира снимать: u, v, ширина, высота
(async () => {
  let html = fs.readFileSync(path.join(dist, 'blockout.html'), 'utf8'); const H = 'const uc0 = updateCam;'; if (!html.includes(H)) throw new Error('нет места для подключения');
  if (!html.includes('const label = (txt')) throw new Error('подписи не выключить'); html = html.replace('const label = (txt', 'let label = (txt');
  html = html.replace(H, () => `window.SH = { iso, L, R, MS, boxes, smalls, flats, gates, kind, GIMG, GCS, groundChunk, drawBox, drawSmall, drawFlat, gateOf, gridOf, ringSegs, penSegs, penFence, penCorner, cropCells, bridgeImg, GFR, PEND, treeAt, mute: () => { label = () => {}; }, grow: () => { const ripe = c => ({ crop: c, prog: 1 }), Z = ['carrot', 'wheat', 'corn', 'potato', 'wheat', 'pumpkin', 'corn', 'beet'].filter(k => L.fields[k]); for (const c of FC) { if (c.k === 'plot' && S.plots[c.i]) Object.assign(S.plots[c.i], ripe(Z[(c.j + (/^Даль/.test(c.it.n) ? 4 : 0)) % Z.length])); if (c.k === 'bf' && S.bf?.s[c.j]) Object.assign(S.bf.s[c.j], ripe(c.j % 2 ? 'sunflower' : 'wheat'), { cut: 0, sow: 99, from: 0 }); } for (const c of FC) { const g = growOf(c)[0]; if (g) fimg(g); } return FC.filter(c => growOf(c)[0]).length; }, on: (g, f) => { const c = ctx; ctx = g; try { return f(); } finally { ctx = c; } }, nopath: () => { for (let k = 0; k < kind.length; k++) if (kind[k] === 1) kind[k] = 0; GCH.clear(); GFAR.clear(); GLOW.clear(); }, wide: f => { const v = viewRect; viewRect = () => ({ x0: -9e3, y0: -9e3, x1: 9e3, y1: 9e3 }); try { return f(); } finally { viewRect = v; } } };\n` + H);
  if (!/function viewRect|let viewRect/.test(html)) throw new Error('viewRect не подменить');
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end(html); } const f = path.join(dist, path.normalize(u)); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'image/webp'); r.end(fs.readFileSync(f)); });
  await new Promise(f => srv.listen(0, f));
  const b = await chromium.launch(), shoot = async what => { const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); p.on('pageerror', e => console.log('ошибка страницы:', e.message.slice(0, 200)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/#play&max&still&season2`); await p.waitForFunction(() => window.SH && window.BLK, null, { timeout: 60000 }); 
  await p.waitForFunction(() => SH.GFR.every(k => SH.GIMG[k].naturalWidth), null, { timeout: 60000 });
  return p.evaluate(async ({ Q, GQ, BOX, what, BR }) => {
    const S = window.SH, { iso, R } = S, wait = ms => new Promise(f => setTimeout(f, ms)), enc = (c, q) => new Promise(f => c.toBlob(async b => { const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); f(btoa(s)); }, 'image/webp', q));
    const snap = async (r, f) => {   // рисуем на большом холсте и обрезаем по непрозрачному
      const a = iso(r[0], r[3]).x - 420, z = iso(r[2], r[1]).x + 420, t = iso(r[0], r[1]).y - 620, d = iso(r[2], r[3]).y + 220, c = document.createElement('canvas'); c.width = Math.ceil((z - a) * Q); c.height = Math.ceil((d - t) * Q);
      const g = c.getContext('2d', { willReadFrequently: true }), go = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(Q, 0, 0, Q, -a * Q, -t * Q); S.on(g, () => S.wide(f)); };
      go(); do await wait(30); while (S.PEND.size); go();
      const D = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (D[(y * c.width + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) return null; const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0); const O = iso(r[0], r[1]);
      return { dx: +(a + x0 / Q - O.x).toFixed(1), dy: +(t + y0 / Q - O.y).toFixed(1), w: +(o.width / Q).toFixed(1), h: +(o.height / Q).toFixed(1), b: await enc(o, .82) }; };
    const P = {}, L = S.L; S.mute(); if (what === 'items') { S.grow(); await wait(400); while (S.PEND.size) await wait(30); const has = n => L.sprites[n] || L.stall.n === n || L.season.n === n;
    for (const i of S.boxes) if (has(i.n)) P[i.n] = await snap(R(i), () => S.drawBox(i));
    for (const i of S.smalls) if (i.t === 'a' && L.treeArt[i.n] && !L.treeArt[i.n][0].mix) continue;   // сад редактор рисует сам, по дереву
      else if (i.t === 'a') P[i.n] = await snap(R(i), () => S.gridOf(i).sort((a, b) => a.z - b.z).forEach(e => e.f())); else if (L.props[i.n]) P[i.n] = await snap(R(i), () => S.drawSmall(i));
    for (const i of S.gates) P[i.n] = await snap(R(i), () => S.gateOf(i).f());
    for (const i of S.flats) { const r = R(i);
      if (i.t === 'f') { const C = S.cropCells.filter(e => e.r[0] >= r[0] && e.r[1] >= r[1] && e.r[2] <= r[2] && e.r[3] <= r[3]).sort((a, b) => a.z - b.z); if (C.length) P[i.n] = await snap(r, () => { S.drawFlat(i); C.forEach(e => e.f()); }); }
      else if (i.t === 'p' && L.penRing[i.n]) P[i.n] = await snap(r, () => { S.drawFlat(i); S.ringSegs(i).sort((a, b) => a.z - b.z).forEach(e => e.f()); });
      else if (i.t === 'p' && L.penArt[i.n]) P[i.n] = await snap(r, () => { S.drawFlat(i); const A = L.penArt[i.n], st = A.st || 2, E = S.penSegs(i).map(g => ({ z: g.z, f: () => S.penFence(A, g.P0, g.P1, g.gate ? A.go : null, g.np, g.ext) })), a = iso(r[2] - st, r[3]), v = iso(r[2], r[3]), w = iso(r[2], r[1]);
        E.push({ z: r[2] + r[3] + .01, f: () => S.penFence({ fe: A.ra, A: A.rK.S, B: A.rK.V }, a, v, A.ra) }, { z: r[2] + r[3] + .02, f: () => S.penFence({ fe: A.rb, A: A.rK.V, B: A.rK.W }, v, w, A.rb) }); E.sort((a, b) => a.z - b.z).forEach(e => e.f()); });
      else if (i.t === 's' && L.padArt[i.n] || i.t === 'm') P[i.n] = await snap(r, () => S.drawFlat(i)); }
    for (const [n, b] of BR) P[n] = { ...await snap(b.map(v => v * S.MS), () => { for (const k of [0, 2, 1]) S.bridgeImg(b.map(v => v * S.MS), k); }), s: [b[2] - b[0], b[3] - b[1]] };   // мосты появляются по уровням — отдельными картинками
    for (const n in P) if (P[n] && !P[n].s) { const i = S.L.items.find(i => i.n === n), r = R(i); P[n].s = [(r[2] - r[0]) / S.MS, (r[3] - r[1]) / S.MS]; }   // размер блока, для которого снята картинка
    const T = {}, fr = Object.values(L.treeArt).find(a => !a[0].mix), NM = ['peach', 'pear', 'cherry', 'apple'];   // деревья: свои у леса, спелые у сада; тень отдельно
    for (const [k, a] of [...['oak', 'birch', 'spruce', 'maple'].map(k => [k, L.wildArt[k]]), ...NM.map((k, i) => [k, fr[i][4]])]) T[k] = await Promise.all(['sh', 'img'].map(q => { const o = { ...a, _img: null, _sh: null }; delete o._img; delete o._sh; if (q === 'sh') delete o.img; else delete o.sh; return snap([0, 0, 0, 0], () => { const e = (o.done ||= S.treeAt(o, 0, 0, [0, 0, 0, 0])); e.forEach(e => e.f()); }); }));
    return { P, T }; }
    // земля
    S.nopath(); const c = document.createElement('canvas'); c.width = Math.round(BOX[2] * GQ); c.height = Math.round(BOX[3] * GQ); const g = c.getContext('2d'), G = S.GCS;
    const paint = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(GQ, 0, 0, GQ, -BOX[0] * GQ, -BOX[1] * GQ);
      for (let y = Math.floor(BOX[1] / G); y * G < BOX[1] + BOX[3]; y++) for (let x = Math.floor(BOX[0] / G); x * G < BOX[0] + BOX[2]; x++) { let k; try { k = S.groundChunk(x, y, 1); } catch (e) { continue; } g.drawImage(k, x * G, y * G, G + 2, G + 2); }
      S.on(g, () => S.wide(() => { const r = S.flats.find(f => f.n === L.railArt.n); S.drawFlat(r); })); };
    const grab = () => S.on(document.createElement('canvas').getContext('2d'), () => S.wide(() => { S.drawFlat(S.flats.find(f => f.n === L.railArt.n)); S.groundChunk(-14, -10, .25); S.groundChunk(15, -4, .25); }));   // сперва позвать все картинки, потом печь один раз
    grab(); do await wait(200); while (S.PEND.size); await wait(600); paint();
    return { g: await enc(c, .72) };
  }, { Q, GQ, BOX, what, BR }); };
  const [I, E] = await Promise.all([shoot('items'), shoot('ground')]), res = { P: I.P, T: I.T, g: E.g };
  await b.close(); srv.close();
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); const J = { ground: { u: BOX[0], v: BOX[1], w: BOX[2], h: BOX[3] }, items: {}, trees: {} }; let n = 0, kb = 0;
  for (const [k, a] of Object.entries(res.T)) J.trees[k] = a.map((v, i) => { const { b, ...q } = v, f = `t_${k}${i ? '' : '_sh'}.webp`; fs.writeFileSync(path.join(out, f), Buffer.from(b, 'base64')); kb += b.length * .75 / 1024; return { f, ...q }; });
  fs.writeFileSync(path.join(out, 'ground.webp'), Buffer.from(res.g, 'base64'));
  for (const [k, v] of Object.entries(res.P)) { if (!v) { console.log('пусто:', k); continue; } const { b, ...q } = v, f = String(++n).padStart(2, '0') + '.webp', B = Buffer.from(b, 'base64'); fs.writeFileSync(path.join(out, f), B); kb += B.length / 1024; J.items[k] = { f, ...q }; }
  fs.writeFileSync(path.join(out, 'pics.json'), JSON.stringify(J, null, 1)); console.log('предметов', n, Math.round(kb), 'КБ, земля', Math.round(fs.statSync(path.join(out, 'ground.webp')).size / 1024), 'КБ');
})().catch(e => { console.error(e); process.exit(1); });
