// лес в закрытых зонах (сад, склад, цеховой двор): растёт, пока зона закрыта; открыли или что-то построили — ушёл; из леса можно выйти, к местам работы — дойти; тап — про новую зону
const Z = [['Сад', 'grove'], ['Склад', 'store'], ['Цеховой двор', 'kitchen']];
require('./_srv.js')(['закрыто', 'открыто', 'построено'], async (n, { p, ev, ok, open, click }) => {
  await open('new'); const cnt = z => ev(`WLIVE.filter(t=>t[3]?.u==='${z}').length`), all = z => ev(`L.wild.filter(t=>t[3]?.u==='${z}').length`);
  const pit = () => ev(`(()=>{const o=[];for(const n of ['Сад','Склад','Цеховой двор']){const r=BG(ZN[n]);for(let y=Math.ceil(r[1]);y<r[3];y++)for(let x=Math.ceil(r[0]);x<r[2];x++)if(cok(x,y)&&!wet(x+.5,y+.5)>-.12&&!findPath(x*2,y*2,HOME.x,HOME.y))o.push(x+','+y)}return o.join(' ')})()`);
  if (n === 'закрыто') { for (const [z] of Z) { const c = await cnt(z); ok(z + ': деревьев ' + c, c > 8 && c === await all(z)); } ok('не выйти из ' + await pit(), !await pit());
    await p.addStyleTag({ content: 'body>*:not(canvas):not(:has(canvas)):not(#toast){visibility:hidden!important}' });
    for (const [z] of Z) { await ev(`{setTasks([]);$('toast').innerText=''}`); await click(...await ev(`(c=>[c.x,c.y])(iso(...mid(ZN['${z}'])))`)); const t = await ev(`$('toast').innerText`); const l = await ev(`UP_LVL['${z === 'Сад' ? 'orchard' : z === 'Склад' ? 'store' : 'kitchen'}']`); ok(z + ' тап: ' + t, new RegExp('на\\s+' + l + '\\s+уровне').test(t)); } }
  if (n === 'открыто') for (const [z, k] of Z) { await ev(`{S.up.${k}=1;freshWorld()}`); ok(z + ' лес остался', await cnt(z) === 0); }
  if (n === 'открыто') { const far = await ev(`(()=>{const q=GMAP.spots(),o=[];for(const k in q)if(q[k].x<60&&q[k].y<-6&&!findPath(HOME.x,HOME.y,q[k].x,q[k].y))o.push(k);return o.join(' ')})()`); ok('не дойти: ' + far, !far); }
  if (n === 'построено') { await ev(`{S.up.sty=1;freshWorld()}`); ok('свинарник в лесу', await cnt('Склад') === 0 && await cnt('Сад') > 8); await ev(`{S.up.winery=1;freshWorld()}`); ok('винодельня в лесу', await cnt('Цеховой двор') === 0); }
  return '';
});
