// проверка: зазоры ≥3 (для мелочи d — ≥1), всё внутри своих зон, зазор до реки/дороги ≥2
const L = require('./layout.js');
const gap = (A, B) => Math.max(0, A[0] - B[2], B[0] - A[2], A[1] - B[3], B[1] - A[3]);
const ov = (A, B) => A[0] < B[2] && B[0] < A[2] && A[1] < B[3] && B[1] < A[3];
let bad = 0; const I = L.items;
for (let a = 0; a < I.length; a++) for (let b = a + 1; b < I.length; b++) { if (I[a].g && I[a].g === I[b].g) continue;
  const need = I[a].t === 'd' || I[b].t === 'd' ? 1 : 3, g = ov(I[a].fin, I[b].fin) ? -1 : gap(I[a].fin, I[b].fin);
  if (g < need) { console.log('ТЕСНО', g, '<', need, I[a].n, '|', I[b].n); bad++; } }
for (const i of I) { if (!L.zones.some(z => z.fin[0] <= i.fin[0] && z.fin[1] <= i.fin[1] && z.fin[2] >= i.fin[2] && z.fin[3] >= i.fin[3])) { console.log('ВНЕ ЗОНЫ', i.n); bad++; }
  for (const [nm, r] of [['река', L.river], ['дорога', L.road]]) if (gap(i.fin, r) < 2) { console.log('У', nm, i.n); bad++; } }
console.log(bad ? 'проблем: ' + bad : 'всё ок: ' + I.length + ' объектов');
