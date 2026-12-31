// кто за прилавком на каждой ступени лавки: голова видна, а не под крышей — фермер и помощник (картинки tests/out/seller_<ступень>_<кто>.png)
require('./_srv.js')(['stall1', 'stall2', 'stall3', 'stall4', 'stall5', 'stall6'], async (n, { ev, ok, open, p }) => {
  await open('lv7&' + n);
  await ev(`{closeNight();while(isFair()||isRest())S.day++;S.night=false;S.started=true;S.t=5;visitors=[];S.toSpawn=S.spawned=0;S.up.helper=1;syncHelpers();window.SPOT=null;const d=manDraw;manDraw=(im,q,k,c,r)=>{SPOT=[c.x,c.y,L.man.boy.f];return d(im,q,k,c,r)};manPic('vanya');0}`);
  const r = [];
  for (const who of ['me', 'vanya']) {
    await ev(who === 'me' ? `{helpers[0].x=HOME.x+.5;helpers[0].y=HOME.y+.5;helpers[0].path=[];S.helpers[0].stations=[];P.x=COUNTER.x+.5;P.y=COUNTER.y+.5;path=[];tasks=[];0}` : `{P.x=HOME.x+2.5;P.y=HOME.y+.5;path=[];S.helpers[0].stations=['stall'];const h=helpers[0],s=STATIONS.stall.idle;h.x=s.x+.5;h.y=s.y+.5;h.path=[];h.target=null;0}`);
    await ev(`{const a=iso(COUNTER.x,COUNTER.y);cam.x=a.x;cam.y=a.y-30;camFree=true;zoom=1.6;lastDraw=-1e9;drawSig=NaN;0}`); await p.waitForTimeout(1200); await p.screenshot({ path: `tests/out/seller_${n}_${who}.png` });
    ok('за прилавком не ' + who, await ev(`!!inShop()&&(inShop()===P)===${who === 'me'}&&!!SPOT`));
    r.push(await ev(`JSON.stringify([!!inShop(),inShop()===P,SPOT])`)); }
  return r.join(' '); });
