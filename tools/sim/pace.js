// Темп открытий по уровням (для скилла «Темп открытий»): node tools/sim/pace.js [sim.json]
// Что открывается — из карты улучшений tools/upmap/index.html (const D, levels[].ev), дни — из прогона бота (lvlDay), если он передан.
// Крупное — новая постройка, культура или механика (build/crop/feat); мелкое — улучшение или рецепт (up/rec); next — следующая ступень.
// Флаги:
//   ⚠️пусто     — нет ничего, кроме следующих ступеней
//   ⚠️перегруз  — 4+ крупных открытия на одном уровне (правило «одна механика за раз»)
//   ⚠️без крупн — 3+ уровня подряд без крупного открытия, или 30+ дней бота
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.resolve(__dirname, '../upmap/index.html'), 'utf8');
const D = JSON.parse(h.match(/const D = (\{.*?\});?\n/s)[1]);
const sim = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : null;
const day = L => sim ? sim.lvlDay[L] : D.levels.find(l => l.L === L)?.day;
const BIG = ['build', 'crop', 'feat'], SMALL = ['up', 'rec'];
console.log(`Дни: ${sim ? 'прогон бота ' + process.argv[2] : 'из карты улучшений (могут быть старыми)'}`);
console.log('⭐\tдень\tдней\tкрупное\tмелкое\tnext\tчто открывается\tфлаги');
let lastBig = null, lastBigDay = null, run = 0; const out = [];
for (const l of D.levels) {
  const c = k => l.ev.filter(e => k.includes(e.k)).length, big = c(BIG), small = c(SMALL), nx = c(['next']);
  const d = day(l.L), d2 = day(l.L + 1), len = d != null && d2 != null ? d2 - d : null, flags = [];
  if (!big && !small) flags.push('⚠️пусто');
  if (big >= 4) flags.push('⚠️перегруз');
  if (big) { run = 0; lastBig = l.L; lastBigDay = d; } else run++;
  const gapDays = !big && d2 != null && lastBigDay != null ? d2 - lastBigDay : 0;
  if (!big && (run >= 3 || gapDays >= 30)) flags.push(`⚠️без крупн (с ⭐${lastBig}, ${run} ур.${gapDays ? ', ' + gapDays + ' дн.' : ''})`);
  const what = l.ev.filter(e => e.k !== 'next' && e.k !== 'rec').map(e => (e.s || '') + e.t).join(', ') + (small - c(['up']) ? ` +рецептов: ${small - c(['up'])}` : '');
  console.log([l.L, d ?? '—', len ?? '—', big, small, nx, what.slice(0, 90) || '—', flags.join(' ')].join('\t'));
  if (flags.length) out.push(`⭐${l.L} ${flags.join(' ')}`);
}
console.log(`\nУровней с флагами: ${out.length} из ${D.levels.length}` + (out.length ? '\n' + out.join('\n') : ''));
