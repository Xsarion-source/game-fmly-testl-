// проверка по этапам игры: зазоры ≥3 (мелочь d — ≥1), всё внутри зон, зазор до реки/дороги ≥2, ничто не стоит на дорожках
const L = require('./layout.js');
const gap = (A, B) => Math.max(0, A[0] - B[2], B[0] - A[2], A[1] - B[3], B[1] - A[3]);
const ov = (A, B) => A[0] < B[2] && B[0] < A[2] && A[1] < B[3] && B[1] < A[3];
const vis = (lv, l) => !lv || (lv[0] <= l && l <= lv[1]);
const cells = r => { const o = []; for (let x = r[0]; x < r[2]; x++) for (let y = r[1]; y < r[3]; y++) o.push(x + ',' + y); return o; };
const levels = new Set([0, 99]); L.items.forEach(i => i.lv && (levels.add(i.lv[0]), levels.add(Math.min(98, i.lv[1] + 1))));
let bad = 0;
for (const l of [...levels].sort((a, b) => a - b)) {
  const I = L.items.filter(i => vis(i.lv, l)), sp = new Set(); L.spines.forEach(r => vis(r.length > 4 ? [r[4], r[5]] : null, l) && cells(r).forEach(c => sp.add(c)));
  for (let a = 0; a < I.length; a++) for (let b = a + 1; b < I.length; b++) { if (I[a].g && I[a].g === I[b].g) continue;
    const need = I[a].t === 'd' || I[b].t === 'd' ? 1 : 3, g = ov(I[a].fin, I[b].fin) ? -1 : gap(I[a].fin, I[b].fin);
    if (g < need) { console.log('⭐' + l, 'ТЕСНО', g, '<', need, I[a].n, '|', I[b].n); bad++; } }
  for (const i of I) { if (cells(i.fin).some(c => sp.has(c))) { console.log('⭐' + l, 'НА ДОРОЖКЕ', i.n); bad++; }
    if (!L.zones.some(z => z.fin[0] <= i.fin[0] && z.fin[1] <= i.fin[1] && z.fin[2] >= i.fin[2] && z.fin[3] >= i.fin[3])) { console.log('ВНЕ ЗОНЫ', i.n); bad++; }
    for (const [nm, r] of [['река', L.river], ['дорога', L.road]]) if (gap(i.fin, r) < 2) { console.log('У', nm, i.n); bad++; } }
}
console.log(bad ? 'проблем: ' + bad : 'всё ок: ' + L.items.length + ' объектов, этапы ⭐' + [...levels].sort((a, b) => a - b).join(', '));
