const GAME='file://'+require('path').resolve('/home/user/game-fmly-testl-/index.html');
const {chromium}=require('playwright');const fs=require('fs');
const OUT='/tmp/claude-0/s/809314902528/scratchpad/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const save=JSON.parse(fs.readFileSync('/home/user/game-fmly-testl-/tests/fixtures/stages/lv31.json','utf8'));save.tut={done:1};save.started=true;
await p.goto(GAME);await p.evaluate(s=>{noSave=true;localStorage.setItem('farm-save-v1',s)},JSON.stringify(save));await p.reload();await p.waitForTimeout(1500);
const SEASONS=process.argv[2]||'summer';
await p.evaluate(async ([SEAS,STY,FOREST])=>{ closeNight(); timeScale=0;
const K=2, Wd=1240, Hd=185; const [LO,HI]=[0,11];
const L=(a,b,t)=>a+(b-a)*t;
// ---------- помощники нового стиля ----------
const blob=(bl)=>{ctx.beginPath();for(const [x,y,r] of bl){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,7);}};
const ell=(x,y,rx,ry)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);};
function groundShadow(x,y,rx,ry){ blurPoly(3.5, ellPts(x+rx*.25,y+1.5,rx,ry), 'rgba(30,45,15,.34)'); }
function trunk(x,y,w,h,cols=['#a06a3e','#6b3f22'],bark='rgba(60,30,12,.45)'){
  // ствол: свет слева, тень справа; корни расходятся у земли
  const P=[{x:x-w*1.7,y:y+1},{x:x-w,y:y-h*.18},{x:x-w*.72,y:y-h},{x:x+w*.72,y:y-h},{x:x+w,y:y-h*.18},{x:x+w*1.7,y:y+1}];
  const path=()=>{ctx.beginPath();ctx.moveTo(P[0].x,P[0].y);ctx.quadraticCurveTo(x-w,y,P[1].x,P[1].y);ctx.lineTo(P[2].x,P[2].y);ctx.lineTo(P[3].x,P[3].y);ctx.lineTo(P[4].x,P[4].y);ctx.quadraticCurveTo(x+w,y,P[5].x,P[5].y);ctx.closePath();};
  const g=ctx.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,cols[0]);g.addColorStop(.45,cols[0]);g.addColorStop(1,cols[1]);
  path();ctx.fillStyle=g;ctx.fill();
  ctx.save();path();ctx.clip();
  ctx.strokeStyle=bark;ctx.lineWidth=.9;
  for(let i=0;i<4;i++){const yy=y-h*(.2+i*.2);ctx.beginPath();ctx.moveTo(x-w*.4+(i%2)*w*.5,yy);ctx.quadraticCurveTo(x,yy-3,x-w*.1+(i%2)*w*.4,yy-6);ctx.stroke();}
  ctx.restore();
  path();ctx.strokeStyle=INK;ctx.lineWidth=1.1;ctx.lineJoin='round';ctx.stroke();
}
// крона: одна фигура из шаров; внутри — градиент свет↖ тень↘, тёмные «доли» снизу-справа у каждого шара, блики, листва; контур — снаружи
function crown(bl,base,shade,light,o={}){
  const xs=bl.map(b=>b[0]),ys=bl.map(b=>b[1]),x0=Math.min(...bl.map(b=>b[0]-b[2])),x1=Math.max(...bl.map(b=>b[0]+b[2])),y0=Math.min(...bl.map(b=>b[1]-b[2])),y1=Math.max(...bl.map(b=>b[1]+b[2]));
  ctx.save();ctx.translate(0,0);
  ctx.fillStyle=INK;for(const [x,y,r] of bl){ell(x,y,r+1.2,r+1.2);ctx.fill();}
  blob(bl);ctx.save();ctx.clip();
  const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,light);g.addColorStop(.42,base);g.addColorStop(1,shade);ctx.fillStyle=g;ctx.fillRect(x0-2,y0-2,x1-x0+4,y1-y0+4);
  // доли: каждый шар отбрасывает тень на соседей снизу (тёмная лунка под шаром) — объём
  const srt=[...bl].sort((a,b)=>a[1]-b[1]);
  for(const [x,y,r] of srt){ ctx.fillStyle=shade; ctx.globalAlpha=.55; ell(x+r*.18,y+r*.32,r*.95,r*.8); ctx.fill(); ctx.globalAlpha=1;
    const gg=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x-r*.1,y-r*.1,r*1.05); gg.addColorStop(0,light); gg.addColorStop(.55,base); gg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=gg; ell(x-r*.08,y-r*.1,r*.92,r*.88); ctx.fill(); }
  // листва: мелкие зубчики-лепестки по светлой стороне
  if(o.leaf!==false) for(const [x,y,r] of bl){ for(let k=0;k<5;k++){const a=-2.4+k*.42,lx=x+Math.cos(a)*r*.62,ly=y+Math.sin(a)*r*.55; ctx.beginPath();ctx.arc(lx,ly,r*.2,.3,Math.PI-.3);ctx.strokeStyle=shade;ctx.globalAlpha=.35;ctx.lineWidth=1;ctx.stroke();ctx.globalAlpha=1;} }
  for(const [x,y,r] of srt.slice(0,Math.ceil(srt.length/2))){ ctx.fillStyle='rgba(255,255,240,.28)'; ell(x-r*.38,y-r*.42,r*.32,r*.2); ctx.fill(); }
  if(o.extra) o.extra();
  ctx.restore();ctx.restore();
}
// ---------- варианты ----------
const T={};
T.old=(x,y,s,P)=>{ ctx.fillStyle='rgba(30,50,15,.25)';ell(x+3,y+1,17*s,7.5*s);ctx.fill(); toonTrunk(x,y,3.6*s,24*s); toonCrown([[x-10*s,y-28*s,12*s],[x+10*s,y-28*s,12*s],[x,y-40*s,15*s]],P.c[0],P.c[1],P.c[2]); };
T.oak=(x,y,s,P)=>{ groundShadow(x+4,y,20*s,8*s); trunk(x,y,3.6*s,26*s);
  crown([[x-12*s,y-27*s,11*s],[x+12*s,y-26*s,11*s],[x,y-24*s,10*s],[x-7*s,y-40*s,13*s],[x+8*s,y-39*s,12*s],[x,y-50*s,11*s]],P.c[0],P.c[1],P.c[2]); };
T.lime=(x,y,s,P)=>{ groundShadow(x+4,y,16*s,7*s); trunk(x,y,3*s,30*s);
  crown([[x,y-44*s,17*s],[x-9*s,y-34*s,10*s],[x+9*s,y-34*s,10*s]],P.c[0],P.c[1],P.c[2],{leaf:true}); };
T.birch=(x,y,s,P)=>{ groundShadow(x+3,y,14*s,6*s);
  trunk(x,y,2.4*s,40*s,['#ffffff','#c9cfd2'],'rgba(0,0,0,0)');
  ctx.fillStyle='#2b2522';for(const [dy,dx,w] of [[8,-1,3],[15,1,2.5],[23,-.5,3.5],[31,1,2]]){ctx.fillRect(x+dx*s-w*s*.5,y-dy*s,w*s,1.3);}
  const c=P.b; crown([[x-9*s,y-36*s,8*s],[x+8*s,y-40*s,8*s],[x-3*s,y-48*s,9*s],[x+3*s,y-30*s,7*s],[x+10*s,y-50*s,6*s]],c[0],c[1],c[2]); };
T.spruce=(x,y,s,P)=>{ groundShadow(x+4,y,15*s,6.5*s); trunk(x,y,2.6*s,10*s);
  const c=P.sp, tiers=[[0,17,18],[14,14,17],[27,10.5,16],[38,7,15]];
  for(const [dy,w,h] of tiers){ const by=y-6*s-dy*s, tip={x,y:by-h*s}, bl={x:x-w*s,y:by}, br={x:x+w*s,y:by};
    const path=()=>{ctx.beginPath();ctx.moveTo(tip.x,tip.y);ctx.quadraticCurveTo(x-w*s*.45,by-h*s*.35,bl.x,bl.y);
      for(let i=0;i<4;i++){const a=L(bl.x,br.x,i/4),b2=L(bl.x,br.x,(i+1)/4);ctx.quadraticCurveTo((a+b2)/2,by+3*s,b2,by);} ctx.quadraticCurveTo(x+w*s*.45,by-h*s*.35,tip.x,tip.y);ctx.closePath();};
    path();ctx.strokeStyle=INK;ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.stroke();
    path();ctx.save();ctx.clip();
    const g=ctx.createLinearGradient(bl.x,0,br.x,0);g.addColorStop(0,c[2]);g.addColorStop(.48,c[0]);g.addColorStop(.52,c[1]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.fillRect(bl.x-2,tip.y-2,w*2*s+4,h*s+8);
    ctx.globalAlpha=.35;ctx.fillStyle=c[1];ell(x,by+2*s,w*s,3*s);ctx.fill();ctx.globalAlpha=1;
    if(P.snow){ctx.fillStyle='#f6fafc';ctx.beginPath();ctx.moveTo(tip.x,tip.y-2);ctx.lineTo(x-w*s*.55,by-h*s*.3);ctx.quadraticCurveTo(x,by-h*s*.15,x+w*s*.4,by-h*s*.38);ctx.closePath();ctx.fill();}
    ctx.restore(); }
};
T.pine=(x,y,s,P)=>{ groundShadow(x+5,y,16*s,6.5*s); trunk(x,y,2.6*s,46*s,['#c07a44','#80462a']);
  ctx.strokeStyle=INK;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x,y-34*s);ctx.lineTo(x-9*s,y-40*s);ctx.stroke();ctx.strokeStyle='#8a4f2c';ctx.lineWidth=1.2;ctx.stroke();
  const c=P.sp; crown([[x-12*s,y-42*s,7*s],[x-4*s,y-44*s,8*s],[x+6*s,y-50*s,9*s],[x-3*s,y-54*s,8*s],[x+12*s,y-46*s,6*s]].map(([a,b,r])=>[a,b,r]),c[0],c[1],c[2]); };
T.poplar=(x,y,s,P)=>{ groundShadow(x+4,y,9*s,5*s); trunk(x,y,2.2*s,12*s);
  crown([[x,y-18*s,7*s],[x,y-28*s,8*s],[x,y-39*s,8.5*s],[x,y-50*s,7.5*s],[x,y-59*s,5.5*s]],P.c2[0],P.c2[1],P.c2[2]); };
T.willow=(x,y,s,P)=>{ groundShadow(x+4,y,22*s,8*s); trunk(x,y,3.8*s,22*s);
  const c=P.w; crown([[x-12*s,y-30*s,12*s],[x+12*s,y-30*s,12*s],[x,y-38*s,14*s]],c[0],c[1],c[2],{leaf:false,extra(){
    // свисающие пряди: светлые слева, тёмные справа
    for(let i=0;i<14;i++){const px=x-22*s+i*3.3*s, top=y-30*s-Math.sin(i/13*Math.PI)*10*s; ctx.strokeStyle=i<7?c[2]:c[1]; ctx.lineWidth=1.6; ctx.globalAlpha=.75; ctx.beginPath();ctx.moveTo(px,top);ctx.quadraticCurveTo(px+1.5,top+12*s,px+.5,y-14*s+Math.sin(i)*2*s);ctx.stroke();} ctx.globalAlpha=1; }});
  // пряди ниже кроны
  for(let i=0;i<10;i++){const px=x-21*s+i*4.6*s; if(Math.abs(px-x)<4*s) continue; ctx.strokeStyle=INK;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(px,y-22*s);ctx.quadraticCurveTo(px+1,y-14*s,px,y-(8+(i%3)*2)*s);ctx.stroke();ctx.strokeStyle=i<5?c[0]:c[1];ctx.lineWidth=1.4;ctx.stroke();}
};
T.bush=(x,y,s,P)=>{ groundShadow(x+3,y,15*s,6*s);
  crown([[x-8*s,y-8*s,8*s],[x+8*s,y-8*s,8*s],[x,y-14*s,9*s]],P.c[0],P.c[1],P.c[2],{extra(){ if(P.berry) for(const [a,b2] of [[-8,-10],[-2,-17],[6,-12],[9,-6],[-5,-5],[2,-8]]){circle(x+a*s,y+b2*s,2*s+.6,INK);circle(x+a*s,y+b2*s,2*s,P.berry);circle(x+a*s-.6,y+b2*s-.6,.7,'rgba(255,255,255,.8)');} }}); };
T.stump=(x,y,s,P)=>{ groundShadow(x+2,y,9*s,4*s); const w=6*s,h=6*s; 
  ctx.beginPath();ctx.moveTo(x-w*1.3,y);ctx.lineTo(x-w,y-h);ctx.lineTo(x+w,y-h);ctx.lineTo(x+w*1.3,y);ctx.closePath();const g=ctx.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'#a06a3e');g.addColorStop(1,'#6b3f22');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=1.1;ctx.stroke();
  ell(x,y-h,w,w*.45);ctx.fillStyle='#e8c690';ctx.fill();ctx.stroke();ell(x,y-h,w*.55,w*.25);ctx.strokeStyle='rgba(140,90,40,.6)';ctx.lineWidth=.8;ctx.stroke();
  circle(x-w*1.6,y-2,2.4,'#e8e0c8'); };
// лунка у ствола на траве — как кромка дорожек: темнее трава, пара травинок
function patch(x,y,s){ blurPoly(2.5, ellPts(x,y,13*s,5.5*s), 'rgba(60,90,30,.25)'); }

// зима: голые ветки со снежком сверху — вместо серых шаров
function bare(x,y,s,h,spread,n=3,tc,nar=1){ trunk(x,y,3*s,h*s*.55,tc,tc?'rgba(0,0,0,0)':undefined);
  const br=[]; const grow=(px,py,ang,len,d)=>{ const qx=px+Math.cos(ang)*len, qy=py+Math.sin(ang)*len; br.push([px,py,qx,qy,d]); if(d<n){ grow(qx,qy,ang-.45,len*.7,d+1); grow(qx,qy,ang+.4,len*.72,d+1);} };
  const top={x,y:y-h*s*.55}; grow(top.x,top.y,-Math.PI/2-.55*nar,spread*s,1); grow(top.x,top.y,-Math.PI/2+.5*nar,spread*s,1); grow(top.x,top.y,-Math.PI/2,spread*s*1.1,1);
  for(const [a,b,c,d,k] of br){ctx.strokeStyle=INK;ctx.lineWidth=(4.4-k)*s*.9+1.6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();}
  for(const [a,b,c,d,k] of br){ctx.strokeStyle=tc?(k<2?'#eef1f2':'#6b5a50'):(k<2?'#8a5530':'#7a4a2a');ctx.lineWidth=(4.4-k)*s*.9;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();}
  for(const [a,b,c,d,k] of br){ if(k<2) continue; ctx.strokeStyle='#f7fafc';ctx.lineWidth=Math.max(1.2,(4.4-k)*s*.55);ctx.beginPath();ctx.moveTo(L(a,c,.25),L(b,d,.25)-1.2);ctx.lineTo(L(a,c,.85),L(b,d,.85)-1.2);ctx.stroke();}
  ctx.lineCap='butt'; return br;
}
const BARE={oak:[44,13],lime:[48,12],birch:[50,9],poplar:[50,11],bush:[18,7]};

// ===== стиль 2: резной силуэт, плоско в два тона =====
let SEED=1; const rnd=()=>{SEED=(SEED*16807)%2147483647;return SEED/2147483647;};
// точки силуэта: форма f(θ) → радиус (доли rx/ry), зубцы-листья по краю
function leafPts(cx,cy,rx,ry,n,jag,seed,f=()=>1){ SEED=seed*7919+13; const P=[];
  for(let i=0;i<n;i++){ const a0=i/n*6.2832-1.57, a1=(i+.5)/n*6.2832-1.57, k0=f(a0)*(1-jag*(.6+rnd()*.5)), k1=f(a1)*(1+jag*(rnd()*.5));
    P.push({v:{x:cx+Math.cos(a0)*rx*k0,y:cy+Math.sin(a0)*ry*k0},t:{x:cx+Math.cos(a1)*rx*k1,y:cy+Math.sin(a1)*ry*k1}}); }
  return P; }
function leafPath(P){ ctx.beginPath(); ctx.moveTo(P[0].v.x,P[0].v.y);
  P.forEach((p,i)=>{ const q=P[(i+1)%P.length].v, m1={x:(p.v.x+p.t.x)/2,y:(p.v.y+p.t.y)/2}, m2={x:(p.t.x+q.x)/2,y:(p.t.y+q.y)/2};
    ctx.quadraticCurveTo(m1.x+(p.t.y-p.v.y)*-.0,m1.y,p.t.x,p.t.y); ctx.quadraticCurveTo(m2.x,m2.y-(1),q.x,q.y); }); ctx.closePath(); }
// крона: заливка тенью, поверх — светлая часть того же силуэта, сдвинутая влево-вверх (чёткая граница, без градиентов-шаров);
// внутри — пара зубчатых «складок» листвы и несколько светлых штрихов; контур — последним
function flatCrown(parts,c,o={}){
  const all=parts.map(([cx,cy,rx,ry,n,jag,seed,f])=>leafPts(cx,cy,rx,ry,n,jag,seed,f));
  const lit=parts.map(([cx,cy,rx,ry,n,jag,seed,f])=>leafPts(cx-rx*.16,cy-ry*.2,rx*.86,ry*.8,n,jag*1.1,seed+3,f));
  ctx.save(); ctx.beginPath(); for(const P of all){ leafPath(P); ctx.save(); } for(let i=0;i<all.length;i++) ctx.restore();
  // клип по объединению частей
  ctx.beginPath(); all.forEach(P=>{ ctx.moveTo(P[0].v.x,P[0].v.y); P.forEach((p,i)=>{const q=P[(i+1)%P.length].v; ctx.quadraticCurveTo((p.v.x+p.t.x)/2,(p.v.y+p.t.y)/2,p.t.x,p.t.y); ctx.quadraticCurveTo((p.t.x+q.x)/2,(p.t.y+q.y)/2,q.x,q.y);}); ctx.closePath(); });
  ctx.strokeStyle=INK; ctx.lineWidth=2.6; ctx.lineJoin='round'; ctx.stroke(); ctx.fillStyle=c[1]; ctx.fill(); ctx.clip();
  lit.forEach(P=>{ leafPath(P); const ys=P.map(p=>p.t.y), g=ctx.createLinearGradient(0,Math.min(...ys),0,Math.max(...ys)); g.addColorStop(0,c[2]); g.addColorStop(.35,c[0]); g.addColorStop(1,c[0]); ctx.fillStyle=g; ctx.fill(); });
  // складки листвы: зубчатые полоски тени внутри светлой части
  parts.forEach(([cx,cy,rx,ry,n,jag,seed])=>{ SEED=seed*31+5; for(let j=0;j<(o.folds??2);j++){ const y0=cy-ry*.05+j*ry*.4+rnd()*ry*.1, x0=cx-rx*.35+rnd()*rx*.3, w=rx*(.45+rnd()*.2);
    ctx.beginPath(); ctx.moveTo(x0,y0); const st=3; for(let q=1;q<=st;q++){ ctx.lineTo(x0+w*q/st-w/st/2, y0+(q%2?-ry*.1:0)); ctx.lineTo(x0+w*q/st,y0); }
    ctx.lineTo(x0+w*.8,y0+ry*.07); ctx.lineTo(x0+w*.2,y0+ry*.07); ctx.closePath(); ctx.fillStyle=c[1]; ctx.globalAlpha=.4; ctx.fill(); ctx.globalAlpha=1; } });
  // светлые штрихи-листики слева сверху
  parts.forEach(([cx,cy,rx,ry,n,jag,seed])=>{ SEED=seed*17+1; for(let j=0;j<4;j++){ const x=cx-rx*.5+rnd()*rx*.5, y=cy-ry*.6+rnd()*ry*.6; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+2.5,y-2.5,x+5,y-1); ctx.strokeStyle=c[2]; ctx.lineWidth=1.3; ctx.globalAlpha=.8; ctx.stroke(); ctx.globalAlpha=1; } });
  if(o.extra) o.extra();
  ctx.restore();
}
const egg=a=>1+.12*Math.sin(a), flat=a=>Math.sin(a)>0?.75:1;
const T2={};
T2.oak=(x,y,s,P)=>{ groundShadow(x+4,y,20,8); trunk(x,y,3.6,26);
  flatCrown([[x-8,y-31,14,11,9,.13,11],[x+9,y-33,14,12,9,.13,12],[x,y-44,15,12,10,.13,13]],P.c,{folds:1}); };
T2.lime=(x,y,s,P)=>{ groundShadow(x+4,y,16,7); trunk(x,y,3,28); flatCrown([[x,y-42,17,20,16,.09,21,egg]],P.c,{folds:3}); };
T2.birch=(x,y,s,P)=>{ groundShadow(x+3,y,14,6); trunk(x,y,2.4,40,['#ffffff','#c9cfd2'],'rgba(0,0,0,0)');
  ctx.fillStyle='#2b2522';for(const [dy,dx,w] of [[8,-1,3],[15,1,2.5],[23,-.5,3.5],[31,1,2]]) ctx.fillRect(x+dx-w*.5,y-dy,w,1.3);
  flatCrown([[x-7,y-35,9,8,8,.2,31],[x+7,y-42,9,9,8,.2,32],[x-2,y-50,9,8,8,.2,33]],P.b,{folds:1});
  // висячие веточки берёзы
  for(const [dx,dy] of [[-15,-34],[-12,-28],[14,-40],[15,-34]]){ ctx.strokeStyle=P.b[1]; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(x+dx,y+dy-4); ctx.quadraticCurveTo(x+dx-1,y+dy,x+dx,y+dy+6); ctx.stroke(); } };
T2.spruce=(x,y,s,P)=>{ groundShadow(x+4,y,15,6.5); trunk(x,y,2.6,10);
  const c=P.sp; for(const [dy,w,h] of [[0,17,18],[14,14,17],[27,10.5,16],[38,7,15]]){ const by=y-6-dy;
    const pts=[{x,y:by-h}]; const st=5; for(let i=0;i<=st;i++){ pts.push({x:x-w+2*w*i/st,y:by+(i%2?0:2)}); if(i<st) pts.push({x:x-w+2*w*(i+.5)/st,y:by-2}); }
    const L1=[{x,y:by-h},{x:x-w,y:by+2}], path=()=>{ctx.beginPath();ctx.moveTo(x,by-h);ctx.lineTo(x-w*.45,by-h*.45);ctx.lineTo(x-w*.35,by-h*.42);ctx.lineTo(x-w,by+2);
      for(let i=1;i<=6;i++){ctx.lineTo(x-w+2*w*(i-.5)/6,by-1.5);ctx.lineTo(x-w+2*w*i/6,by+(i%2?1:2.5));} ctx.lineTo(x+w*.35,by-h*.42);ctx.lineTo(x+w*.45,by-h*.45);ctx.closePath();};
    path(); ctx.fillStyle=c[1]; ctx.fill(); ctx.save(); ctx.clip(); ctx.beginPath(); ctx.moveTo(x-1,by-h-2); ctx.lineTo(x-w-3,by+4); ctx.lineTo(x+w*.15,by+4); ctx.lineTo(x+1,by-h*.4); ctx.closePath(); ctx.fillStyle=c[0]; ctx.fill();
    if(P.snow){ctx.fillStyle='#f6fafc';ctx.beginPath();ctx.moveTo(x,by-h-2);ctx.lineTo(x-w*.6,by-h*.3);ctx.lineTo(x-w*.2,by-h*.38);ctx.lineTo(x+w*.1,by-h*.26);ctx.lineTo(x+w*.45,by-h*.4);ctx.closePath();ctx.fill();}
    ctx.restore(); path(); ctx.strokeStyle=INK; ctx.lineWidth=1.2; ctx.lineJoin='round'; ctx.stroke(); } };
T2.pine=(x,y,s,P)=>{ groundShadow(x+5,y,16,6.5); trunk(x,y,2.6,46,['#c07a44','#80462a']);
  ctx.strokeStyle=INK;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(x,y-34);ctx.lineTo(x-10,y-40);ctx.stroke();ctx.strokeStyle='#8a4f2c';ctx.lineWidth=1.2;ctx.stroke();
  flatCrown([[x-11,y-42,9,4.5,8,.22,41,flat],[x+3,y-48,13,5.5,10,.2,42,flat],[x-2,y-56,9,4.5,8,.22,43,flat]],P.sp,{folds:0}); };
T2.poplar=(x,y,s,P)=>{ groundShadow(x+4,y,9,5); trunk(x,y,2.2,12);
  flatCrown([[x,y-38,8,24,16,.12,51,a=>1-.25*Math.max(0,-Math.sin(a))]],P.c2,{folds:3}); };
T2.willow=(x,y,s,P)=>{ groundShadow(x+4,y,22,8); trunk(x,y,3.8,22); const c=P.w;
  flatCrown([[x,y-34,21,12,12,.1,61,flat]],c,{folds:0});
  // пряди — узкие зубчатые полосы, свет слева, тень справа
  for(let i=0;i<12;i++){ const px=x-20+i*3.7, top=y-28, bot=y-10-((i*7)%3)*3; if(Math.abs(px-x)<4) continue;
    const pth=()=>{ctx.beginPath();ctx.moveTo(px-1.6,top);ctx.quadraticCurveTo(px-1.4,(top+bot)/2,px-.3,bot);ctx.lineTo(px+.3,bot+2.5);ctx.lineTo(px+1,bot);ctx.quadraticCurveTo(px+1.6,(top+bot)/2,px+1.6,top);ctx.closePath();};
    pth(); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.stroke(); ctx.fillStyle=i<6?c[0]:c[1]; ctx.fill(); } };
T2.bush=(x,y,s,P)=>{ groundShadow(x+3,y,15,6);
  flatCrown([[x,y-11,15,11,14,.14,71,a=>Math.sin(a)>0?.9:1]],P.c,{folds:1,extra(){ if(P.berry) for(const [a,b2] of [[-8,-10],[-2,-15],[6,-11],[9,-6],[-5,-5],[2,-8]]){circle(x+a,y+b2,2.6,INK);circle(x+a,y+b2,2,P.berry);circle(x+a-.6,y+b2-.6,.7,'rgba(255,255,255,.8)');} }}); };
T2.stump=T.stump;

// ===== стиль 3: как первый, но меньше шаров и бликов =====
function crown3(bl,base,shade,light,o={}){
  const E=(x,y,r,ry)=>ell(x,y,r,ry??r);
  const x0=Math.min(...bl.map(b=>b[0]-b[2])),x1=Math.max(...bl.map(b=>b[0]+b[2])),y0=Math.min(...bl.map(b=>b[1]-b[2])),y1=Math.max(...bl.map(b=>b[1]+b[2]));
  ctx.fillStyle=INK;for(const [x,y,r,ry] of bl){ell(x,y,r+1.2,(ry??r)+1.2);ctx.fill();}
  ctx.beginPath();for(const [x,y,r,ry] of bl){ctx.moveTo(x+r,y);ctx.ellipse(x,y,r,ry??r,0,0,7);} ctx.save();ctx.clip();
  const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,light);g.addColorStop(.4,base);g.addColorStop(1,shade);ctx.fillStyle=g;ctx.fillRect(x0-2,y0-2,x1-x0+4,y1-y0+4);
  // тень только под верхними шарами — на те, что ниже; без бликов на каждом
  const srt=[...bl].sort((a,b)=>a[1]-b[1]);
  for(const [x,y,r,ry] of srt.slice(0,-1)){ if(ry) continue; ctx.fillStyle=shade; ctx.globalAlpha=.45; ell(x+r*.2,y+r*.95,r*.9,r*.35); ctx.fill(); ctx.globalAlpha=1; }
  { const [x,y,r]=srt[0]; ctx.fillStyle='rgba(255,255,235,.22)'; ell(x-r*.35,y-r*.4,r*.38,r*.24); ctx.fill(); }   // один блик на верхнем шаре
  if(o.extra) o.extra();
  ctx.restore();
}
const T3={};
T3.oak=(x,y,s,P)=>{ groundShadow(x+4,y,20,8); trunk(x,y,3.6,26); crown3([[x-10,y-30,12],[x+10,y-30,12],[x,y-43,15]],P.c[0],P.c[1],P.c[2]); };
T3.lime=(x,y,s,P)=>{ groundShadow(x+4,y,16,7); trunk(x,y,3,30); crown3([[x-4,y-38,13],[x+3,y-47,14]],P.c[0],P.c[1],P.c[2]); };
T3.birchOld=(x,y,s,P)=>{ groundShadow(x+3,y,14,6); trunk(x,y,2.4,40,['#ffffff','#c9cfd2'],'rgba(0,0,0,0)');
  ctx.fillStyle='#2b2522';for(const [dy,dx,w] of [[8,-1,3],[15,1,2.5],[23,-.5,3.5],[31,1,2]]) ctx.fillRect(x+dx-w*.5,y-dy,w,1.3);
  crown3([[x-7,y-37,9],[x+7,y-40,9],[x,y-50,10]],P.b[0],P.b[1],P.b[2]); };

// берёза: тонкие ветви вверх-в стороны, с них вниз свисают плети
function birchBranches(x,y,winter){
  const B=[[-1,-32,-15,-52],[1,-34,16,-54],[-1,-42,-10,-60],[1,-44,10,-62],[0,-46,1,-66]];
  for(const pass of [0,1]) for(const [sx,y0,ex,ey] of B){ ctx.lineCap='round'; ctx.strokeStyle=pass?'#eef1f2':INK; ctx.lineWidth=pass?1.5:3; ctx.beginPath(); ctx.moveTo(x,y+y0); ctx.quadraticCurveTo(x+ex*.35,y+ey+4,x+ex,y+ey); ctx.stroke(); }
  if(winter) for(const [sx,y0,ex,ey] of B){ ctx.strokeStyle='#f7fafc'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(x+ex*.4,y+ey+1); ctx.quadraticCurveTo(x+ex*.7,y+ey-1.5,x+ex,y+ey-1.2); ctx.stroke(); }
  ctx.lineCap='butt'; return B;
}
function strands(x,y,P,winter){   // плети: из-под кроны вниз, чуть наружу
  const S=[[-17,-50,20],[-13,-47,25],[-8,-46,18],[8,-47,19],[13,-48,25],[17,-51,21],[-3,-44,14],[3,-45,15]];
  for(const [dx,dy,len] of S){ const dir=dx<0?-1:1, px=x+dx, py=y+dy, bx=px+dir*2.5, by=py+len;
    ctx.lineCap='round'; ctx.strokeStyle=winter?'#6b5a50':darken(P.b[1],.8); ctx.lineWidth=winter?1:.9; ctx.beginPath(); ctx.moveTo(px,py); ctx.quadraticCurveTo(px+dir*2.5,py+len*.4,bx,by); ctx.stroke();
    if(!winter) for(let k=0;k<4;k++){ const q=.25+k*.22, lx=L(px,bx,q*q)+dir*1.2*q, ly=py+len*q; ctx.beginPath(); ctx.ellipse(lx,ly,1.5,2.1,0,0,7); ctx.fillStyle=dx<0?P.b[0]:P.b[1]; ctx.fill(); } }
  ctx.lineCap='butt';
}
T3.birch=(x,y,s,P)=>{ groundShadow(x+3,y,14,6); trunk(x,y,2.4,44,['#ffffff','#c9cfd2'],'rgba(0,0,0,0)');
  ctx.fillStyle='#2b2522';for(const [dy,dx,w] of [[8,-1,3],[15,1,2.5],[23,-.5,3.5],[31,1,2]]) ctx.fillRect(x+dx-w*.5,y-dy,w,1.3);
  if(false){ const br=bare(x,y,.8,90,17,3,['#ffffff','#c9cfd2']);   // зимой: голые белые ветви, с концов свисают тонкие прутья
    for(const [a1,b1,c,d,k] of br){ if(k<2) continue; const dir=c<x?-1:1, len=k===3?13:9; ctx.strokeStyle='#6b5a50'; ctx.lineWidth=.9; ctx.beginPath(); ctx.moveTo(c,d); ctx.quadraticCurveTo(c+dir*3,d+1,c+dir*3,d+len); ctx.stroke(); }
    return; }
  // крона: три шара и снизу свисающие «пряди» — узкие капли той же кроны, общий контур
  crown3([[x-8,y-48,9],[x+8,y-49,9],[x,y-58,10],[x-15,y-40,3.2,8],[x-9,y-36,3,8.5],[x-3,y-36,2.8,7],[x+4,y-37,2.8,7],[x+10,y-37,3,8.5],[x+16,y-41,3.2,8]],P.b[0],P.b[1],P.b[2]); };
T3.birch=T3.birchOld;
T3.spruce=T.spruce;
T3.pine=(x,y,s,P)=>{ groundShadow(x+5,y,16,6.5); trunk(x,y,2.6,46,['#c07a44','#80462a']);
  ctx.strokeStyle=INK;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x,y-34);ctx.lineTo(x-9,y-40);ctx.stroke();ctx.strokeStyle='#8a4f2c';ctx.lineWidth=1.2;ctx.stroke();
  crown3([[x-10,y-42,8],[x+5,y-49,11]],P.sp[0],P.sp[1],P.sp[2]); };
T3.poplar=(x,y,s,P)=>{ groundShadow(x+4,y,9,5); trunk(x,y,2.2,12); crown3([[x,y-24,8],[x,y-38,9],[x,y-52,7.5]],P.c2[0],P.c2[1],P.c2[2]); };
T3.willow=(x,y,s,P)=>{ groundShadow(x+4,y,22,8); trunk(x,y,3.8,22); const c=P.w;
  crown3([[x-11,y-31,12],[x+11,y-31,12],[x,y-38,14]],c[0],c[1],c[2],{extra(){ if(false){ ctx.fillStyle='#f7fafc'; for(const [a,b2,r] of [[x-11,y-31,12],[x+11,y-31,12],[x,y-38,14]]){ ell(a-r*.1,b2-r*.75,r*.8,r*.4); ctx.fill(); } } }});
  for(let i=0;i<8;i++){const px=x-21+i*6; if(Math.abs(px-x)<4) continue; ctx.strokeStyle=INK;ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(px,y-24);ctx.quadraticCurveTo(px+1,y-16,px,y-(9+(i%3)*2));ctx.stroke();ctx.strokeStyle=i<4?c[0]:c[1];ctx.lineWidth=1.5;ctx.stroke();} };
T3.bush=(x,y,s,P)=>{ groundShadow(x+3,y,15,6);
  crown3([[x-8,y-8,8],[x+8,y-8,8],[x,y-14,9]],P.c[0],P.c[1],P.c[2],{extra(){ if(P.berry) for(const [a,b2] of [[-8,-10],[-2,-15],[6,-12],[9,-6],[-5,-5],[2,-8]]){circle(x+a,y+b2,2.6,INK);circle(x+a,y+b2,2,P.berry);circle(x+a-.6,y+b2-.6,.7,'rgba(255,255,255,.8)');} }}); };
T3.stump=T.stump;
// ---------- сцена ----------
const SE={
 summer:{c:LOOKS.summer.crowns[0],c2:['#4f9a2e','#3c7a22','#79bf45'],b:['#7fc04a','#5a9634','#b8e070'],sp:['#2f6e4a','#1f4f35','#4a9466'],w:['#8cc35a','#5f9a3c','#c2e68a']},
 autumn:{c:['#e0892f','#b8651c','#f4b45e'],c2:['#d8b23a','#ad8a24','#f0d26a'],b:['#f0cf48','#c9a028','#fbe58a'],sp:['#2f6e4a','#1f4f35','#4a9466'],w:['#c9c25a','#9a9238','#e8e090']},
 winter:{c:['#c9d6de','#9fb2bf','#f4f8fb'],c2:['#c9d6de','#9fb2bf','#f4f8fb'],b:['#d6e0e6','#aebdc7','#f7fafc'],sp:['#3f7a5a','#2a5640','#5c9a78'],w:['#c9d6de','#9fb2bf','#f4f8fb'],snow:1},
};
const list=STY===3?[['old','сейчас'],['oak','1 Дуб'],['birch','2 Берёза'],['spruce','3 Ель'],['bush','4 Куст'],['bush','5 Малина',{berry:'#d8344a'}],['stump','6 Пень']]:[['old','сейчас'],['oak','1 Дуб'],['lime','2 Липа'],['birch','3 Берёза'],['spruce','4 Ель'],['pine','5 Сосна'],['poplar','6 Тополь'],['willow','7 Ива'],['bush','8 Куст'],['bush','9 Малина',{berry:'#d8344a'}],['stump','10 Пень']];

if(FOREST){
  // кусок леса: породы и оттенки — по клетке (hash), как сейчас в игре; дорожка насквозь; порядок — по глубине
  const BIRCH={spring:[['#a8dc72','#7fb84e','#d4f0a0'],['#b8e480','#8cc25a','#e0f6b4']],summer:[['#8cc95a','#64a03c','#b8e488'],['#7fc04a','#5a9634','#b0dc74'],['#9ad064','#70a844','#c4ea94']],
    autumn:[['#f0cf48','#c9a028','#fbe58a'],['#e8b83a','#bf8e22','#f6d878'],['#f4dc6a','#cfae3c','#fff0a8']],winter:[['#c9d6de','#9fb2bf','#f4f8fb']]};
  const SPR=[['#2f6e4a','#1f4f35','#4a9466'],['#356f3f','#22522c','#4f8f58'],['#2a6450','#1a4838','#43866c']];
  const sids=SEAS.split(','), PW=620, PH=330, Z=1.5;
  const cv=document.createElement('canvas'); cv.width=PW*2*K; cv.height=PH*Math.ceil(sids.length/2)*K; document.body.appendChild(cv); cv.style.cssText='position:fixed;left:0;top:0;width:'+(PW*2)+'px;z-index:99999';
  const main=ctx; ctx=cv.getContext('2d');
  sids.forEach((sid,pi)=>{ const ox=(pi%2)*PW, oy=Math.floor(pi/2)*PH;
    ctx.setTransform(K,0,0,K,ox*K,oy*K); ctx.save(); ctx.beginPath(); ctx.rect(0,0,PW,PH); ctx.clip();
    ctx.scale(Z,Z); const c0=iso(5,5); ctx.translate(PW/Z/2-c0.x, PH/Z/2-c0.y+18);
    const gcol=LOOKS[sid].g, path=(x,y)=>x===5&&y>=-2||y===6&&x>=5;   // тропинка: сверху вниз, потом вправо
    for(let y=-6;y<16;y++)for(let x=-6;x<16;x++){ const col=path(x,y)?'#cfae78':gcol[(x+y)&1]; poly(tilePts(x,y),col,col); }
    const cells=[]; for(let y=-6;y<16;y++)for(let x=-6;x<16;x++){ if(path(x,y)) continue; const h=hash(x*7+3,y*11+1); if(h<.45) continue; cells.push([x,y]); }
    cells.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
    for(const [x,y] of cells){ const c=iso(x+.5,y+.5), r=hash(x*13+5,y*3+7), sz=.85+hash(y*5,x*9)*.3, pc=hash(x*3+1,y*5+2);
      const P={snow:sid==='winter'}, crs=sid==='winter'?[['#c9d6de','#9fb2bf','#f4f8fb'],['#d3dee5','#a8bac6','#f7fafc']]:LOOKS[sid].crowns, kc=crs[Math.floor(pc*crs.length)%crs.length];
      ctx.save(); ctx.translate(c.x,c.y); ctx.scale(sz,sz);
      const near=(x===4||x===6)&&y>=-2||(y===5||y===7)&&x>=5;   // у тропинки — кусты, малина, пни
      if(near&&r<.5){ P.c=kc; if(r<.18) P.berry='#d8344a'; (r>.42?T3.stump:T3.bush)(0,0,1,Object.assign({b:kc,sp:SPR[0]},P)); }
      else if(r<.66){ P.c=kc; T3.oak(0,0,1,P); }
      else if(r<.85){ const bp=BIRCH[sid]; P.b=bp[Math.floor(pc*bp.length)%bp.length]; T3.birch(0,0,1,P); }
      else { P.sp=SPR[Math.floor(pc*3)%3]; T3.spruce(0,0,1,P); }
      ctx.restore(); }
    ctx.restore();
    ctx.setTransform(K,0,0,K,ox*K,oy*K); ctx.font='700 13px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='rgba(255,255,255,.88)'; ctx.fillRect(6,6,74,20); ctx.fillStyle='#3a2a1a'; ctx.fillText({summer:'лето',autumn:'осень',winter:'зима',spring:'весна'}[sid],12,21);
    ctx.fillStyle='#3a2a1a'; ctx.fillRect(PW-1,0,1,PH); ctx.fillRect(0,PH-1,PW,1);
  });
  ctx=main; return;
}
const cv=document.createElement('canvas');const rows=SEAS.split(',');cv.width=Wd*K;cv.height=Hd*K*rows.length;document.body.appendChild(cv);cv.style.cssText='position:fixed;left:0;top:0;width:'+Wd+'px;z-index:99999';
const main=ctx; ctx=cv.getContext('2d');
rows.forEach((sid,ri)=>{
  const P=SE[sid], gcol=LOOKS[sid].g, Z=1.75, RH=Hd;
  ctx.setTransform(K,0,0,K,0,ri*RH*K); ctx.save(); ctx.beginPath(); ctx.rect(0,0,Wd,RH); ctx.clip();
  ctx.save(); ctx.scale(Z,Z);
  const O=iso(0,0); ctx.save(); ctx.translate(Wd/Z/2-O.x, -60-O.y);
  for(let gy=-14;gy<30;gy++)for(let gx=-14;gx<30;gx++){ const col=gcol[(gx+gy)&1]; poly(tilePts(gx,gy),col,col); }
  ctx.restore();
  list.forEach(([k,name,extra],i)=>{ const x=(52+i*(STY===3?140:103))/Z, y=(RH-48)/Z; const Pp=Object.assign({},P,extra||{});
    if(k!=='old') patch(x,y,1);
    if(STY!==3&&P.snow&&BARE[k]&&!extra){ groundShadow(x+4,y,14,6); if(k==='bush'){ for(const dx of [-7,0,7]) bare(x+dx,y,.6,18,7,2); } else bare(x,y,1,BARE[k][0],BARE[k][1],k==='poplar'?3:3,k==='birch'?['#ffffff','#c9cfd2']:undefined,k==='poplar'?.25:1); if(k==='birch'){ctx.fillStyle='#2b2522';for(const [dy,dx,w] of [[6,-1,3],[12,1,2.5],[18,-.5,3]]) ctx.fillRect(x+dx-w*.5,y-dy,w,1.3);} }
    else (STY===3&&T3[k]?T3:STY===2&&T2[k]?T2:T)[k](x,y,1,Pp); });
  ctx.restore();
  ctx.font='700 13px sans-serif';ctx.textAlign='center';
  if(ri===rows.length-1) list.forEach(([k,name],i)=>{ const x=52+i*(STY===3?140:103), y=RH-30; ctx.fillStyle='rgba(255,255,255,.88)';ctx.fillRect(x-44,y+2,88,20);ctx.fillStyle='#3a2a1a';ctx.fillText(name,x,y+17); });
  ctx.fillStyle='rgba(255,255,255,.88)';ctx.fillRect(4,4,70,20);ctx.fillStyle='#3a2a1a';ctx.textAlign='left';ctx.fillText({summer:'лето',autumn:'осень',winter:'зима',spring:'весна'}[sid],10,19);
  ctx.restore();
});
ctx=main;
},[SEASONS,+(process.argv[3]||1),process.argv[4]==='forest']);
await p.waitForTimeout(300);
const h=await p.evaluate(()=>[...document.querySelectorAll('canvas')].pop().height/2);
await p.setViewportSize({width:1240,height:Math.ceil(h)});
await p.screenshot({path:OUT+(process.argv[4]==='forest'?'forest':'trees'+(process.argv[3]||''))+'_'+SEASONS.replace(/,/g,'_')+'.png',clip:{x:0,y:0,width:1240,height:Math.ceil(h)}});
console.log(errs);await b.close();})();
