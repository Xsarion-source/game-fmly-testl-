// свиньи и поросята не стоят в кормушке и не проходят сквозь неё: день, ночь, утро, появление; кормушка — там, где её картинка (L.penRing)
const A = process.argv.slice(2); require('./_srv.js')(A.length ? A : ['свиньи'], async (n, { p, ev, ok, open }) => {
  await open('lv31'); await p.evaluate(() => 0);
  const q = JSON.parse(await ev(`(()=>{closeNight();S.started=true;S.t=30;visitors=[];spawnVisitor=()=>{};S.helpers.forEach(h=>h.stations=[]);S.sty.lets=[S.day,S.day];S.sty.extra=99;
    const F=L.penRing['Загон свиней'].feed,r=R(itemOf('Загон свиней')),x1=r[0]+F.at[0],y1=r[1]+F.at[1],x0=x1-F.size[0],y0=y1-F.size[1];
    const inT=(x,y)=>x>x0-.1&&x<x1+.1&&y>y0-.1&&y<y1+.1, o={pigs:0,lets:0,r,box:[x0,y0,x1,y1],spawn:0,dayStand:0,dayWalk:0,nightStand:0,nightWalk:0,letStand:0,letWalk:0,letNight:0,out:0,mud:0,stuck:0,ex:[]};
    const look=()=>{for(const [l,a] of [['pig',pigState],['let',pigletState]])for(const c of a){if(c.x<r[0]+.3||c.x>r[2]-.3||c.y<r[1]+.3||c.y>r[3]-.2)o.out++;if(!inT(c.x,c.y))continue;o[l==='let'?(S.night?'letNight':c.moving?'letWalk':'letStand'):(S.night?'night':'day')+(c.moving?'Walk':'Stand')]++;if(o.ex.length<6)o.ex.push([l,S.night?1:0,c.moving?1:0,+c.x.toFixed(2),+c.y.toFixed(2)])}};
    for(let k=0;k<300;k++){pigState.length=pigletState.length=0;updatePigs(0);for(const c of [...pigState,...pigletState])if(inT(c.x,c.y))o.spawn++}
    o.pigs=pigState.length;o.lets=pigletState.length;
    for(let d=0;d<6;d++){S.night=false;const was=pigState.map(c=>[c.x,c.y,0]);for(let i=0;i<6000;i++){updatePigs(.05);look();pigState.forEach((c,j)=>{was[j][2]=Math.max(was[j][2],Math.hypot(c.x-was[j][0],c.y-was[j][1]));if(c.mud)o.mud++})}o.stuck+=was.filter(w=>w[2]<1).length;S.night=true;for(let i=0;i<1200;i++){updatePigs(.05);look()}}
    S.night=false;return JSON.stringify(o)})()`));
  if (process.env.V) console.log(q);
  for (const [k, t] of [['spawn', 'появляются в кормушке'], ['dayStand', 'днём стоят в кормушке'], ['dayWalk', 'днём идут сквозь кормушку'], ['nightStand', 'ночью стоят в кормушке'], ['nightWalk', 'вечером идут сквозь кормушку'], ['letStand', 'поросята стоят в кормушке'], ['letWalk', 'поросята идут сквозь'], ['letNight', 'поросята ночью в кормушке'], ['out', 'за забором'], ['stuck', 'застряли']]) ok(t + ': ' + q[k], !q[k]);
  ok('в луже не валяются', q.mud > 0); return q.pigs + ' свиней, ' + q.lets + ' поросят';
});
