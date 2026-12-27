// отчёт по уровням: node lv.js out.json [index.html]
const { chromium } = require('playwright'); const o = require('./' + process.argv[2]);
(async () => { const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + (process.argv[3] || require('path').resolve(__dirname, '../../src/index.html'))); await p.waitForTimeout(800);
  const U = await p.evaluate(() => { const r = {}; for (const k in UPGRADES) { r[k] = { n: UPGRADES[k].name, c: [] }; for (let l = 0; l < UPGRADES[k].max; l++) { S.up[k] = l; try { r[k].c.push(UPGRADES[k].cost(l)); } catch { r[k].c.push(0); } } } return r; }); await b.close();
  const ld = Object.fromEntries(Object.entries(o.lvlDay).map(([k, v]) => [+k, v])), Ls = Object.keys(ld).map(Number).sort((a, b) => a - b);
  const lvAt = d => Math.max(...Ls.filter(L => ld[L] <= d)); const sp = {}, items = {};
  for (const [key, d] of Object.entries(o.firstUp)) { const [k, l] = key.split(':'); const L = lvAt(d), c = U[k]?.c[l - 1] || 0; sp[L] = (sp[L] || 0) + c; (items[L] ??= []).push(U[k].n + (l > 1 ? ' ' + l : '')); }
  for (const L of Ls) { const a = ld[L], z = ld[L + 1] ?? a + 14; const e = o.log.filter(r => r.day >= a && r.day < z).reduce((s, r) => s + r.earned, 0); const ce = o.log.find(r => r.day === z - 1);
    console.log(`⭐${L}\tд${a}\t${z - a}дн\tзараб ${Math.round(e / 1000)}к\tпотр ${Math.round((sp[L] || 0) / 1000)}к\t${Math.round((sp[L] || 0) / Math.max(e, 1) * 100)}%\tв конце ${ce ? Math.round(ce.coins / 1000) : '-'}к\t${(items[L] || []).join(', ')}`); }
})();
