// помощник на поле и в лавке сразу: успевает ли собирать (считаем 4 дня без отрисовки, шагом 1/30 с) — node tools/blockout/tests/helperpace.js
require('./_srv.js')(['поле', 'поле и лавка', 'порядок'], async (w, T) => {
  await T.open('lv7'); await T.p.waitForTimeout(1500);
  if (w === 'порядок') {   // зелёный покупатель ждёт конца круга, жёлтый — срывает с грядки, после круга — к лавке
    const o = JSON.parse(await T.ev(`(()=>{closeNight();tgOff();const st0=step;step=()=>{};S.up.helper=1;syncHelpers();S.helpers.forEach(h=>{h.stations=[];h.zones=[]});Object.assign(S.helpers[0],{stations:['field','stall'],zones:[0,1,2,3],replant:true,seed:'wheat'});
      S.day-=(S.day-1)%84-2;S.night=false;S.started=true;S.coins=9999;const h=helpers[0],out={};P.x=HOME.x+.5;P.y=HOME.y+.5;setTasks([]);
      const go=yellow=>{visitors=[];S.t=20;S.toSpawn=S.spawned=0;S.inv={};h.grp=null;h.target=null;h.path=[];h.work=0;h.think=0;h.bedRun=0;h.x=PLOT_SLOTS[0].x+.5;h.y=PLOT_SLOTS[0].y+.5;S.plots.forEach(p=>{p.crop='wheat';p.prog=1});
        let bed=0,v=null;const hp=helperPlot,sl=sell;let sold=false;helperPlot=(i,c)=>{bed++;return hp(i,c)};sell=q=>{sold=true;sl(q)};
        for(let k=0;k<120*30&&!sold;k++){S.plots.forEach(p=>{if(p.crop&&p.prog<1)p.prog=0});if(bed>=3&&!v){S.inv[shopGoods()[0]]=9;spawnVisitor();v=visitors[0];v.items=[{id:shopGoods()[0],n:1}];v.wps=[];v.state='waiting';v.x=QUEUE_SLOTS[0].x;v.y=QUEUE_SLOTS[0].y}if(v){S.inv[v.items[0].id]=9;v.pat=v.max*(yellow?.55:.95)}st0(1/30)}helperPlot=hp;sell=sl;return[bed,sold]};
      out.g=go(false);out.y=go(true);out.n=S.plots.length;return JSON.stringify(out)})()`));
    T.ok('зелёный: не доделал круг ' + o.g, o.g[0] === o.n && o.g[1]); T.ok('жёлтый: не бросил ' + o.y, o.y[0] <= 4 && o.y[1]); return JSON.stringify(o);
  }
  const r = JSON.parse(await T.ev(`(()=>{closeNight();const st0=step;tgOff();TG_HOLD=0;S.up.helper=Math.max(1,S.up.helper);syncHelpers();S.helpers.forEach(h=>{h.stations=[];h.zones=[]});
    Object.assign(S.helpers[0],{stations:'${w}'==='поле'?['field']:'${w}'==='поле и лавка'?['field','stall']:['gh','coop','stall'],zones:[0,1,2,3],replant:true,seed:'wheat',ghReplant:true,ghSeed:'same'});
    let seed=7;Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;
    S.day-=(S.day-1)%84-2;S.night=false;S.started=true;S.coins=99999;S.plots.forEach(p=>{p.crop=null;p.prog=0});P.x=HOME.x+.5;P.y=HOME.y+.5;setTasks([]);visitors=[];
    const h=helpers[0];let bed=0,trips=0,at=false,mis=0,sold=0,walk=0,busy=0,ripe=0,n=0;const hp=helperPlot,gh=helperGh,sl=sell;helperPlot=(i,c)=>{bed++;return hp(i,c)};helperGh=(i,c)=>{bed++;return gh(i,c)};sell=v=>{sold++;sl(v)};
    for(let d=0;d<4;d++){S.t=5;S.stats.missed=0;S.toSpawn=26;S.spawned=0;S.closing=false;TG_HOLD=0;S.night=false;S.started=true;for(let k=0;k<170*30;k++){S.inv={};for(const g of shopGoods())S.inv[g]=4;for(const v of visitors)for(const i of v.items)S.inv[i.id]=9;st0(1/30);const a=serveable()&&!h.path.length&&atCell(h,shopSpot(h.shopK||0));if(a&&!at)trips++;at=a;n++;if(h.moving)walk++;ripe+=S.plots.filter(p=>!p.crop||p.prog>=1).length/S.plots.length}mis+=S.stats.missed}
    return JSON.stringify({грядок:bed,походов:trips,продано:sold,ушли:mis,'идёт%':Math.round(walk/n*100),'поле ждёт%':Math.round(ripe/n*100),plots:S.plots.length,house:S.up.house})})()`));
  if (w === 'поле') T.ok('поле: мало грядок ' + r.грядок, r.грядок > 420); else { T.ok('мало грядок ' + r.грядок, r.грядок > 200); T.ok('покупатели уходят ' + r.ушли, r.ушли < 6 && r.продано > 80); }
  return JSON.stringify(r);
});
