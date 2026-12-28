// лавка: у первых двух стадий позади прилавка трава — ходят напрямик, с третьей — обходят домик; тап издалека — рамка вокруг лавки и подсказка, фермер доходит, второй тап — окно
require('./_srv.js')(['stall1', 'stall2', 'stall3', 'stall6'], async (n, { ev, ok, open, click, p }) => {
  await open('lv7&' + n); const early = +n.slice(-1) < 3;
  await ev(`{closeNight();while(isFair()||isRest())S.day++;S.night=false;S.started=true;S.t=5;helpers.length=0;visitors=[];S.toSpawn=0;window.RINGS=0;window.TOASTS=[];const r0=boothRing;boothRing=()=>{RINGS++;r0()};const t0=toast;toast=m=>{TOASTS.push(m);t0(m)};0}`);
  const back = await ev('findPath(-13,27,1,27).some(([x,y])=>x>-8&&x<-4&&y>26&&y<28)'); ok('за прилавком ' + (early ? 'обходят пустое место' : 'идут сквозь домик'), back === early);
  ok('сквозь прилавок', !(await ev('findPath(-7,27,-7,33).some(([x,y],i,a)=>i&&Math.floor(x/2)===Math.floor(a[i-1][0]/2)&&y>30&&a[i-1][1]<30&&x>-8&&x<-4)')));
  await ev('{P.x=-19;P.y=21;path=[];tasks=[];0}'); const c = await ev('{const q=iso(-6,30);[q.x-10,q.y-40]}'); await click(...c); await p.waitForTimeout(250);
  const g = await ev('[RINGS,TOASTS.join("|"),path.length]'); ok('рамки нет ' + g, g[0] > 0 && g[2] > 0); ok('подсказки нет ' + g[1], /идёт к лавке/.test(g[1]));
  await ev(`{const a=iso(-9,25);cam.x=a.x;cam.y=a.y;camFree=true;zoom=1;lastDraw=-1e9;0}`); await p.waitForTimeout(500); await p.screenshot({ path: 'tests/out/stallgo_' + n + '.png' });
  await p.waitForFunction(() => EV('!path.length&&!tasks.length'), null, { timeout: 20000 }); ok('не за прилавком', await ev('Math.floor(P.x)===COUNTER.x&&Math.floor(P.y)===COUNTER.y'));
  const r = await ev('RINGS'); await p.waitForTimeout(500); ok('рамка не гаснет', await ev('RINGS') === r);
  await click(...c); ok('окно не открылось', await ev(`document.getElementById('sheet').dataset.view==='stall'&&document.getElementById('overlay').classList.contains('show')`)); return 'рамка ' + r; });
