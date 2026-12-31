// бонус дома и пикника помощникам — на всех местах: сколько дел за 2 дня без дома, с домом (2 ступени) и с пикником; работа есть всегда (готово сразу после сбора)
require('./_srv.js')(['field', 'gh', 'orchard', 'flowers', 'mix', 'stall'], async (w, T) => {
  await T.open('lv31'); await T.p.waitForTimeout(1000); const r = [];
  for (const [house, pic] of [[0, 0], [1, 0], [2, 0], [2, 1]]) r.push(await T.ev(`(()=>{closeNight();if(!window.STP){window.STP=step;step=()=>{};window.HS=homeMult}const h=helpers[0];S.up.house=${house};S.day-=(S.day-1)%84;S.day+=${w === 'flowers' ? 24 : 2};S.picnic=${pic}?S.day-1:0;S.night=false;S.started=true;S.t=20;S.coins=1e6;
    S.helpers.forEach(c=>{c.stations=[];c.zones=[]});Object.assign(S.helpers[0],{stations:'${w}'==='mix'?['coop','barn','mill','dairy','bakery']:['${w}'],zones:[0,1,2,3],replant:true,seed:'wheat',ghReplant:true,ghSeed:'same',flSeed:'glad',feed:false});
    h.target=null;h.path=[];h.work=h.think=h.debt=0;h.grp=null;h.x=HOME.x+.5;h.y=HOME.y+.5;P.x=HOME.x+2.5;P.y=HOME.y+.5;setTasks([]);visitors=[];S.toSpawn=S.spawned=0;S.wage&&0;
    let n=0,tt=null,sl=sell;sell=v=>{n++;S.inv[v.items[0].id]=9;v.pat=v.max};
    const q=[];if('${w}'==='stall'){S.inv={};shopGoods().forEach(g=>S.inv[g]=9);spawnVisitor();const v=visitors[0];v.wps=[];v.state='waiting';v.x=QUEUE_SLOTS[0].x;v.y=QUEUE_SLOTS[0].y}
    for(let k=0;k<${w === 'mix' ? 700 : 240}*30;k++){S.t=20;S.inv='${w}'==='stall'?S.inv:{wheat:9,flour:9,egg:9,milk:9};[...S.plots,...S.gh,...S.fl].forEach(p=>{if(p.crop)p.prog=1});S.trees.forEach(t=>{if(t.kind){t.grow=1;t.fruit=1}});
      if('${w}'==='mix'){S.coop.eggs=3;S.barn.milk=3;S.prod.mill.out=2;S.prod.dairy.out!=null&&(S.prod.dairy.out=2)}
      if(visitors[0])visitors[0].pat=visitors[0].max;tt=h.target;updateHelper(h,1/30);if(tt&&!h.target)n++}
    sell=sl;return n})()`));
  const k0 = r.map(x => x / r[0]); T.ok('бонус мал ' + k0.map(x => x.toFixed(2)), k0[1] > 1.08 && k0[2] > 1.2 && k0[3] >= k0[2]);
  const k = r.map(x => +(x / r[0]).toFixed(2)); return JSON.stringify({ дел: r, раз: k });
});
