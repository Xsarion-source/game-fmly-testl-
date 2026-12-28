// дорожки и деревья по уровням — как в редакторе карты: на каждом ⭐ куплено всё, что открыто, — дорожки те же (user_cells_lv.json), лишних нет; новый ⭐ без покупок тоже обновляет карту; свинарник и сезонная лавка — на местах с карты, до них доходят
const fs = require('fs'), M = f => JSON.parse(fs.readFileSync(__dirname + '/../../../docs/map/' + f, 'utf8')), C = M('user_cells_x2.json'), V = M('user_cells_lv.json'), U = M('user_x2.json');
const later = k => V[k] === 33 && +k.split(',')[1] >= 18;   // к гостевому домику: его в игре ещё нет
require('./_srv.js')(['уровни', 'место'], async (n, { ev, ok, open }) => {
  await open('lv31');
  if (n === 'место') { for (const [i, k] of [['Свинарник', 'STY_SPOT'], ['Сезонная лавка', 'SEASON_SPOT']]) { const r = U.items.find(q => q.n === i).r, [f, s, w] = await ev(`[itemOf('${i}').fin,[${k}.x,${k}.y],!!findPath(HOME.x,HOME.y,${k}.x,${k}.y)]`);
      ok(i + ' не на своём месте ' + f, f.join() === r.map(v => v * 2).join()); ok(i + ': место работы далеко ' + s, Math.abs(s[0] / 2 - (r[0] + r[2]) / 2) < 5 && Math.abs(s[1] / 2 - r[3]) < 5); ok(i + ': не дойти', w); } return ''; }
  const G = await ev(`(()=>{const o={};for(let l=1;l<35;l++){for(const k in UPGRADES){let n=0;const u=UPGRADES[k],m=(typeof u.max==='function'?u.max():u.max)??1;while(n<m){const a=UP_LVLS[k]?UP_LVLS[k][n]??UP_LVLS[k].at(-1):UP_LVL[k];if(a===undefined||a>l)break;n++}S.up[k]=n}S.trophies=[];S.xp=LVL_XP(l);freshWorld();o[l]=[[...PSET],WLIVE.filter(t=>t[3]?.u>0).map(t=>t[3].u)]}
    S.up={house:0};S.xp=LVL_XP(3);freshWorld();const a=WLIVE.length;S.xp=LVL_XP(4);freshWorld();o.up=a-WLIVE.length;S.xp=LVL_XP(5);S.up={house:0,east:1};freshWorld();o.early=['28,5','35,7'].every(k=>PSET.has(k));return o})()`);
  for (let l = 1; l < 35; l++) { const [p, t] = G[l], g = new Set(p), miss = C.filter(k => (V[k] || 1) <= l && !g.has(k) && !later(k)), more = p.filter(k => V[k] > l); ok(`⭐${l}: нет дорожек ${miss.slice(0, 6).join(' ')}`, miss.length < 2); ok(`⭐${l}: рано дорожки ${more.slice(0, 6).join(' ')}`, !more.length); ok(`⭐${l}: дерево со сроком ${t}`, t.every(u => u > l)); }
  ok('куплено раньше своего ⭐ — без дорожки', G.early); ok('новый ⭐ не обновил карту', G.up === U_N(4)); return ''; });
const U_N = l => M('wild_x2.json').filter(t => t[3]?.u === l).length;
