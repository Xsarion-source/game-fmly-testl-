// поле: второй участок открывается рядом с первым (квадратом), сбор и посев идут змейкой без скачков, до последней грядки — тем же шагом
require('./_srv.js')(['r12', 'r24'], async (w, T) => {
  const n = +w.slice(1);
  await T.open('lv12'); await T.ev(`closeNight();S.night=false;S.t=20;S.day-=(S.day-1)%84-2;S.coins=9999;S.helpers.forEach(h=>h.stations=[]);S.plots=S.plots.slice(0,${n});while(S.plots.length<${n})S.plots.push({crop:null,prog:0});S.gh=[];S.fl=[];S.trees=[]`);
  T.ok('участки не по порядку', await T.ev(`[0,1,2,3].map(z=>[ZONES[z].x0/MS,ZONES[z].y0/MS].join()).join(' ')`) === '0,7 0,9 3,7 3,9' && await T.ev(`S.plots.every((p,i)=>zoneOf(i)===(i/6|0))`));
  await T.ev(`{window.LOG=[];const sp=stepToward;let last=null;stepToward=(o,x,y,v,dt)=>{const a=[P.x,P.y],r=sp(o,x,y,v,dt);if(o===P&&LOG.rec)LOG.rec.push([tasks.length,MAN.run,brisk]);return r};const pa=plotAct;plotAct=(i,...a)=>{LOG.push(i);return pa(i,...a)}}`);
  const spots = [[0, 6.5], [2.5, 11.5], [6.5, 8]], res = [];
  for (const mode of ['сбор', 'посев', 'зреет']) for (const [x, y] of mode === 'зреет' ? spots.slice(0, 1) : spots) {
    await T.ev(`{setTasks([]);LOG.length=0;LOG.rec=[];P.x=${x * 2}+.5;P.y=${y * 2}+.5;S.plots.forEach((p,i)=>{p.crop=${mode === 'посев' ? 'null' : "'wheat'"};p.prog=${mode === 'зреет' ? 'i%3?1:.97' : mode === 'посев' ? 0 : 1}});S.sel='wheat';S.store&&0;for(const k in S.inv||{})S.inv[k]=0;${mode === 'посев' ? 'sowAll()' : "document.getElementById('harvestAll').onclick()"}}`);
    T.ok(mode + ' не закончен', await T.ev(`{let k=0;while(new Set(LOG).size<${n}&&k++<20000){updatePlayer(1/60);if(${mode === 'зреет'}&&k===60)S.plots.forEach(p=>{if(p.crop&&p.prog<1)p.prog=1})}new Set(LOG).size===${n}}`)); const L = await T.ev(`LOG.map(i=>[big(PLOT_SLOTS[i].x),big(PLOT_SLOTS[i].y)])`), hop = L.slice(1).map((q, i) => Math.abs(q[0] - L[i][0]) + Math.abs(q[1] - L[i][1]));
    const slow = await T.ev(`LOG.rec.filter(q=>q[0]===1&&!q[1]&&!q[2]).length`), far = Math.max(...hop); res.push(`${mode}: лишних клеток ${hop.reduce((a, b) => a + b, 0) - n + 1}, скачок до ${far}`);
    if (mode !== 'зреет') T.ok(`${mode} от ${x},${y}: скачет ${hop.join('')}`, far <= 2 && hop.filter(h => h > 1).length <= 1); T.ok(`${mode}: к последней — медленно (${slow})`, !slow);
  }
  // темп на грядках один — и к одной грядке, и в длинной очереди (иначе в дождь фермер ускорялся)
  const pace = await T.ev(`[1,${n}].map(c=>{setTasks([]);P.work=0;P.x=PLOT_SLOTS[0].x+.5;P.y=PLOT_SLOTS[0].y+.5;for(const k in S.inv||{})S.inv[k]=0;S.plots.forEach(p=>{p.crop='wheat';p.prog=1});for(let i=1;i<=c&&i<${n};i++)tapPlot(i);const v=[];for(let k=0;k<3000&&(tasks.length||path.length);k++){const x=P.x,y=P.y;updatePlayer(1/60);const e=Math.hypot(P.x-x,P.y-y)*60;if(e>.5)v.push(e)}return v.sort((a,b)=>a-b)[v.length>>1]||0})`);
  T.ok('темп на поле разный: ' + pace, pace[0] > 3 && pace[0] < 4 && Math.abs(pace[0] - pace[1]) < .1); res.push('темп ' + pace.map(v => v.toFixed(2)).join(' = '));
  return res.join(' · ');
});
