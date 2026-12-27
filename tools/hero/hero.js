// Фермер объёмом: фигура задана формулами (SDF), рисуется плоскими цветами с обводкой, как одобренный рисунок. Единица = 1000 точек рисунка, рост со шляпой 1.70.
// Оси: y — вверх, z — вперёд, x — левая рука персонажа. Ходьба — gait.json (усреднённые записи ходьбы людей, CMU mocap 007/008, 40 шагов).
const FS = `#version 300 es
precision highp float; precision highp int;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oG;
uniform vec2 uRes; uniform vec3 uCam[3]; uniform vec2 uC; uniform float uS; uniform mat4 M[13]; uniform vec3 L[8]; uniform vec3 uSun; uniform int uGirl;
// M (мир → часть): 0 таз, 1 грудь, 2 голова, 3/4 стопа Л/П, 5/6 носок, 7/8 плечо, 9/10 предплечье, 11/12 кисть. L: таз-колено-край штанов-щиколотка Л, П
float el(vec3 p, vec3 r){ float a=length(p/r), b=length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
float cap(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 q=p-a,d=b-a; float h=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(r1,r2,h); }
float sm(float a, float b, float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float sx(float a, float b, float k){ return -sm(-a,-b,k); }
float box(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
vec3 T(int i, vec3 p){ return (M[i]*vec4(p,1.)).xyz; }
float hatY(float r, float a){ float q=max(0.,r-.24); return -.10*q - .9*q*q*(.6+.4*sin(a)*sin(a)) + .035*sin(a*2.+.5)*q*4.; }   // изгиб полей
float hairLine(vec3 h){ float a=atan(h.x,h.z), b=abs(a), z=fract(a*1.55+.34); float f=.098+.052*(z<.70?z/.70:(1.-z)/.30)+.012*sin(a*1.6); f-=.03*smoothstep(.35,.8,b); float s=mix(f,-.045-.03*fract(b*4.),smoothstep(.86,1.02,b)); s=mix(s,.035,smoothstep(1.22,1.34,b)*(1.-smoothstep(1.78,1.86,b))); return mix(s,-.165+.030*abs(sin(a*6.)),smoothstep(1.80,1.95,b)); }
vec2 mn(vec2 a, vec2 b){ return a.x<b.x?a:b; }
float torso(vec3 q){ vec3 s=vec3(1.04,1.,.86); q/=s; return cap(q,vec3(0,.02,0),vec3(0,.275,0),.200,.136)*.86; }
float boot(vec3 p, int i, vec3 an, vec3 hem, out float sole){
  vec3 f=T(3+i,p), t=T(5+i,p); float sh=cap(p,hem,an,.074,.068);
  float b=el(f-vec3(0,-.004,-.010),vec3(.070,.066,.078)); b=sm(b,cap(f,vec3(0,.012,.0),vec3(0,-.008,.070),.064,.060),.03);
  float to=el(t-vec3(0,.014,.018),vec3(.073,.060,.072)); float k=sm(sm(sh,b,.05),to,.035);
  k=max(k,-(f.y+.062)); float cut=max(-(t.y+.047), -1.); k=mix(k,max(k,cut),step(.0,t.z));
  float s1=box(f-vec3(0,-.053,.010),vec3(.074,.015,.094),.013), s2=box(vec3(t.x,t.y+.036,t.z-.026),vec3(.077,.014,.070),.013); s1=max(s1,length(f.xz*vec2(1.,.86)-vec2(0,.012))-.088); s2=max(s2,length(vec2(t.x,t.z-.014)*vec2(1.,.92))-.084); sole=min(s1,s2); return k; }
vec2 map(vec3 p){
  vec2 r=vec2(1e3,0);
  vec3 h=T(2,p), c=T(1,p), pe=T(0,p);
  // голова
  float hd=sm(el(h-vec3(0,.02,0),vec3(.250,.232,.232)), el(h-vec3(0,-.078,.018),vec3(.230,.158,.206)),.07);
  float ear=min(el(h-vec3(.252,-.036,-.012),vec3(.032,.056,.044)),el(h-vec3(-.252,-.036,-.012),vec3(.032,.056,.044)));
  float nose=el(h-vec3(0,-.050,.236),vec3(.021,.018,.019)); float face=sm(hd,nose,.026); r=mn(r,vec2(face,1.)); r=mn(r,vec2(ear,2.));
  float hr=el(h-vec3(0,.008,-.012),vec3(.272,.250,.256)); hr=sx(hr,(hairLine(h)-h.y)*.55,.010); r=mn(r,vec2(hr,3.));
  // шляпа: купол, лента, поля; сдвинута на затылок
  vec3 t=h-vec3(0,.158,-.040); float ca=cos(.33),sa=sin(.33); t=vec3(t.x,ca*t.y-sa*t.z,sa*t.y+ca*t.z);
  float R=length(t.xz), an=atan(t.x,t.z), hy=hatY(R,an);
  float dome=el(t-vec3(0,.0,0),vec3(.276,.300,.272)); dome=max(dome,-t.y-.01); dome=sx(dome,(t.y-.285)*.9,.10); r=mn(r,vec2(dome,4.));
  float w=.452+.006*sin(an*5.)+.005*sin(an*9.+1.); float nt=abs(an-2.2)*w; w-=.034*max(0.,1.-nt/.018);
  float brim=length(vec2(max(R-w,0.),max(abs(t.y-hy)-.004,0.)))-.015; r=mn(r,vec2(brim*.72,5.));
  // тело
  float to=torso(c); float nk=cap(p,(L[0]+L[4])*.5+vec3(0,.36,0),(L[0]+L[4])*.5+vec3(0,.50,0.),.075,.075); r=mn(r,vec2(to,6.)); r=mn(r,vec2(nk,7.));
  vec3 co=vec3(abs(c.x),c.yz); float col=max(abs(length(c.xz*vec2(1.,1.06))-.094)-.010,abs(c.y-.398)-.022)-.006; col=max(col,-(c.z-.02+co.x*.2)*-1.); r=mn(r,vec2(col*.75,8.));
  vec3 bq=vec3(co.x-.096,c.y-.226,c.z-.122); float bk=min(length(bq+vec3(0,.010,0))-.020,length(vec2(length(bq.xy-vec2(0,.024))-.023,bq.z+.10*bq.y))-.0095); r=mn(r,vec2(bk,9.));
  // штаны: таз и ноги срастаются мягко
  float pz=el(pe-vec3(0,.012,0),vec3(.203,.135,.172));
  for(int i=0;i<2;i++){ int j=i*4; vec3 H=L[j],K=L[j+1],E=L[j+2],A=L[j+3];
    float lg=sm(cap(p,H,K,.104,.094),cap(p,K,E,.094,.099),.03); vec3 ax=normalize(A-K); lg=max(lg,dot(p-E,ax)-.035); lg=lg+.0; pz=i==0?sm(pz,lg,.05):pz; r=mn(r,vec2(i==0?1e3:sm(lg,el(pe-vec3(0,.012,0),vec3(.203,.135,.172)),.05),12.)); if(i==0) r=mn(r,vec2(pz,11.));
    float so,bt=boot(p,i,A,E,so); r=mn(r,vec2(bt,13.+float(i))); r=mn(r,vec2(so,15.+float(i))); }
  // руки: рукав, подвёрнутый край, предплечье, кисть
  for(int i=0;i<2;i++){ vec3 u=T(7+i,p), f=T(9+i,p), q=T(11+i,p); float o=float(i);
    float sl=cap(u,vec3(0,0,0),vec3(0,-.168,0),.074,.074); r=mn(r,vec2(sl,17.+o));
    float cu=cap(u,vec3(0,-.160,0),vec3(0,-.186,0),.080,.080); cu=max(cu,max(u.y+.146,-(u.y+.212))); r=mn(r,vec2(cu-.004,19.+o));
    float fa=cap(f,vec3(0,.02,0),vec3(0,-.135,0),.052,.042);
    float hn=el(q-vec3(0,-.030,0),vec3(.026,.044,.040)); for(int k=0;k<4;k++){ float z=(float(k)-1.5)*.0215; float ln=k==0||k==3?.060:.074; hn=sm(hn,cap(q,vec3(0,-.046,z*.95),vec3((o*2.-1.)*.016,-.048-ln*.66,z*1.12),.0132,.0118),.004); }
    hn=sm(hn,cap(q,vec3(0,-.018,.030),vec3((o*2.-1.)*.012,-.062,.062),.0145,.0125),.008); r=mn(r,vec2(sm(fa,hn,.02),21.+o)); }
  return r; }
vec3 nrm(vec3 p){ vec2 e=vec2(.0012,-.0012); return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }
vec3 hex(int c){ return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.; }
const vec3 INK=vec3(74.,32.,20.)/255.;
float ln(float d, float w){ return 1.-smoothstep(w-.0018,w+.0018,abs(d)); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
float arc(vec2 p, vec2 c, float r, float a0, float a1){ p-=c; float a=atan(p.y,p.x), m=.5*(a0+a1), d=mod(a-m+3.14159,6.28318)-3.14159; float h=.5*(a1-a0); d=clamp(d,-h,h); return length(p-r*vec2(cos(m+d),sin(m+d))); }
float plaid(vec2 q){ q=fract(q/.052)-.5; return .5*(step(0.,q.x)+step(0.,q.y)); }
void main(){
  vec2 s=(gl_FragCoord.xy-.5*uRes)/uS+uC; vec3 rd=-uCam[2], ro=uCam[0]*s.x+uCam[1]*s.y+uCam[2]*2.; float t=.9; vec2 h; bool hit=false;
  for(int i=0;i<110;i++){ h=map(ro+rd*t); if(h.x<.0006){ hit=true; break; } t+=h.x*.82; if(t>3.2) break; }
  if(!hit){ oC=vec4(0); oG=vec4(0,99.,0,0); return; }
  vec3 p=ro+rd*t, n=nrm(p); int id=int(h.y+.5); float li=dot(n,uSun); float g=float(id); vec3 a, b; float ink=0., soft=0.; float th=-.16, fc=smoothstep(.22,.34,dot(n,uCam[2]));
  if(id==1||id==2||id==7||id==21||id==22){ a=hex(0xFDD1AF); b=hex(0xF6B08C); th=-.22; if(id==7) li-=.6;
    if(id==1){ vec3 f=T(2,p); float az=atan(f.x,f.z)*.236, v=f.y; vec2 q=vec2(az,v); float ax=abs(az);
      if(f.z>-.05){ vec2 e=(vec2(ax-.116,v-.004))/vec2(.0255,.037); fc*=1.; ink=max(ink,smoothstep(.10,.2,dot(n,uCam[2]))*(1.-smoothstep(.94,1.06,length(e))));
        ink=max(ink,smoothstep(.16,.26,dot(n,uCam[2]))*ln(arc(vec2(ax,v),vec2(.118,.048),.044,.85,2.30),.0062)); vec2 bl=vec2(ax-.160,v+.072)/vec2(.040,.027); a=mix(a,hex(0xFFAE95),1.-smoothstep(.9,1.05,length(bl))); b=mix(b,hex(0xF59A80),1.-smoothstep(.9,1.05,length(bl)));
        ink=max(ink,fc*ln(arc(q,vec2(.0,-.082),.060,-2.38,-.76),.0056)); ink=max(ink,smoothstep(.56,.72,dot(vec3(M[2][0].z,M[2][1].z,M[2][2].z),uCam[2]))*fc*ln(arc(q,vec2(.004,-.050),.0175,-2.0,.9),.0048)); } }
    if(id==2){ vec3 f=T(2,p); ink=max(ink,ln(arc(vec2(f.z,f.y),vec2(-.010,-.036),.022,-.6,2.6),.004)); } }
  else if(id==3){ a=hex(0x8A5030); b=hex(0x6E3E27); }
  else if(id==4||id==5){ a=hex(0xF7D387); b=hex(0xE5AE52); vec3 f=T(2,p)-vec3(0,.158,-.040); float ca=cos(.33),sa=sin(.33); f=vec3(f.x,ca*f.y-sa*f.z,sa*f.y+ca*f.z); if(id==4&&f.y<.075){ a=hex(0xB5773F); b=hex(0x8F5A30); g=30.; }
    float A=atan(f.x,f.z); if(id==4&&f.y>.1){ for(int k=0;k<4;k++){ float c=float(k)*1.5708+.5; float dA=(mod(A-c+3.14159,6.28318)-3.14159)*.25; vec2 q=vec2(dA,f.y-.165); for(int m=0;m<3;m++){ float o=(float(m)-1.)*.020; soft=max(soft,ln(seg(q,vec2(-.032,o-.008),vec2(.032,o+.010)),.0028)); soft=max(soft,ln(seg(q,vec2(o-.006,-.032),vec2(o+.008,.032)),.0028)); } } }
    if(id==5){ float R=length(f.xz); for(int k=0;k<5;k++){ float c=float(k)*1.2566+.35; float dA=(mod(A-c+3.14159,6.28318)-3.14159)*R; for(int m=0;m<3;m++){ float o=(float(m)-1.)*.024; soft=max(soft,ln(seg(vec2(dA,R-.37),vec2(o,-.022),vec2(o+.018,.022)),.0028)); } } } }
  else if(id==6||id==8||(id>=17&&id<=20)){ a=hex(0xF0655A); b=hex(0xD94A3E); vec3 da=hex(0xD4483B), db=hex(0xB8372C); float pl;
    if(id==6||id==8){ vec3 c=T(1,p); pl=plaid(vec2(atan(c.x,c.z)*.18,c.y)); if(id==6){ // комбинезон: нагрудник, лямки, спинка
        float y=c.y; float ov=-1.; float ax=abs(c.x); float lim=.118+.085*pow(clamp((.225-y)/.165,0.,1.),2.6); if(y<.05) ov=1.; if(c.z>0.&&y<.225&&ax<lim) ov=1.; if(c.z<=0.&&y<.075+.155*(1.-smoothstep(.04,.17,ax))) ov=1.; float sx0=c.z>0.?.096+.03*max(0.,y-.23):mix(.03,.105,smoothstep(.20,.36,y)); if(y>=.2&&abs(ax-sx0)<.026) ov=1.;
        if(c.z>0.&&y>.27){ vec2 q=vec2(ax,y); vec2 P0=vec2(.050,.400),P1=vec2(.002,.300),P2=vec2(.052,.306),P3=vec2(.108,.385); float e=min(min(seg(q,P0,P1),seg(q,P1,P2)),seg(q,P2,P3)); float inF=min(min((q.x-P1.x)*(P0.y-P1.y)-(q.y-P1.y)*(P0.x-P1.x),(q.y-P1.y)*(P2.x-P1.x)-(q.x-P1.x)*(P2.y-P1.y)),-((q.x-P2.x)*(P3.y-P2.y)-(q.y-P2.y)*(P3.x-P2.x))); if(inF>0.) ov=-2.; if(ov<0.) ink=max(ink,ln(e,.0052)); else if(e<.0075) ink=1.; }
        if(ov<=0.&&c.z>0.&&ax<.002+(y-.300)*.48){ a=hex(0xFDD1AF); b=hex(0xF6B08C); da=a; db=b; pl=0.; li-=.6; g=7.; }
        if(ov==-1.&&c.z>0.&&y<.300&&ax<.03) ink=max(ink,ln(c.x-.0,.0036));
        if(ov>0.){ a=hex(0x4170B4); b=hex(0x335A93); da=a; db=b; pl=0.; g=y>.225&&c.z>0.||y>.23?31.:32.; if(c.z>0.&&g==32.){ vec2 q=vec2(c.x,y-.115); float bx=max(abs(q.x)-.060,q.y-.042); bx=max(bx,-(q.y+.034)-max(0.,.020*(1.-abs(q.x)/.060))); ink=max(ink,ln(bx,.0040)); } ink=max(ink,ln(y-.022,.0030)); } } }
    else { vec3 u=T(id>=19?id-12:id-10,p); pl=plaid(vec2(atan(u.x,u.z)*.074,u.y)); }
    a=mix(a,da,pl*.8); b=mix(b,db,pl*.8); }
  else if(id==9){ a=hex(0xF6C45A); b=hex(0xD79A34); }
  else if(id==11||id==12){ a=hex(0x4170B4); b=hex(0x335A93); g=32.; vec3 q=T(0,p); if(q.z>0.){ ink=max(ink,ln(q.y-.062,.0030)); ink=max(ink,ln(arc(vec2(abs(q.x),q.y),vec2(.215,.062),.072,2.9,4.5),.0030)); ink=max(ink,ln(seg(q.xy,vec2(.012,.055),vec2(.010,-.035)),.0030)); } else { ink=max(ink,ln(q.y-.062,.0030)); vec2 w=vec2(abs(q.x)-.088,q.y+.015); float bx=max(abs(w.x)-.044,abs(w.y)-.040); ink=max(ink,ln(bx,.0034)); } g=id==11?32.:33.; }
  else if(id==13||id==14){ a=hex(0x9E673E); b=hex(0x7F4E2E); vec3 f=T(id-10,p); for(int k=0;k<3;k++) ink=max(ink,f.z>.0?ln(seg(vec2(f.x,f.y),vec2(-.030,.030+float(k)*.026),vec2(.030,.030+float(k)*.026)),.0036):0.); g=id==13?34.:35.; }
  else { a=hex(0x6B4028); b=hex(0x553020); g=id==15?36.:37.; }
  float sh=smoothstep(th-.015,th+.015,li); vec3 c=mix(b,a,sh); c=mix(c,b*.86,soft*.85); c=mix(c,INK,ink); oC=vec4(c,1.); oG=vec4(g,t,dot(n,uCam[0]),dot(n,uCam[1])); }`;
const FO = `#version 300 es
precision highp float; uniform sampler2D C, G; uniform float uR, uS; out vec4 o; const vec3 INK=vec3(74.,32.,20.)/255.;
bool grp(float a, float b){ if(a==b) return false; float x=min(a,b), y=max(a,b); if(x==31.&&y==32.) return false; if(x==31.&&y==33.) return false; if(x==32.&&y==33.) return false; if(x==36.&&y==37.) return true; return true; }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 g=texelFetch(G,p,0), c=texelFetch(C,p,0); float e=0.; int R=int(ceil(uR));
  for(int y=-R;y<=R;y++) for(int x=-R;x<=R;x++){ float d=length(vec2(x,y)); if(d>uR+.5) continue; vec4 q=texelFetch(G,clamp(p+ivec2(x,y),ivec2(0),textureSize(G,0)-1),0); float nz=sqrt(max(.02,1.-dot(g.zw,g.zw))); float pz=clamp(dot(g.zw,vec2(x,y))/nz/uS,-.12,.12); bool k=grp(g.x,q.x)||(g.x>0.&&q.x>0.&&min(abs(g.y-q.y),abs(q.y-g.y-pz))>.040); if(k) e=max(e,clamp(uR+.5-d,0.,1.)); }
  float a=max(c.a,e); o=vec4(mix(c.rgb,INK,e),a); }`;
const V3 = { a: (a, b) => a.map((v, i) => v + b[i]), s: (a, k) => a.map(v => v * k) };
const rotX = d => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, rotY = d => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rotZ = d => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const mul = (a, b) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return r; }, app = (m, v) => [0, 1, 2].map(i => m[i * 3] * v[0] + m[i * 3 + 1] * v[1] + m[i * 3 + 2] * v[2]);
const inv = (m, t) => { const u = [0, 1, 2].map(i => -(m[i] * t[0] + m[3 + i] * t[1] + m[6 + i] * t[2])); return [m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, u[0], u[1], u[2], 1]; };   // мир → часть, по столбцам
const B = { thigh: .185, shin: .190, foot: .068, hipW: .100, hip: .5, belt: .135, shW: .140, shY: .285, up: .185, fore: .150, headY: .640 };
const at = (a, p) => { const x = ((p % 1) + 1) % 1 * a.length, i = Math.floor(x), f = x - i; return a[i] * (1 - f) + a[(i + 1) % a.length] * f; };
const bump = (f, c, w) => { let d = Math.abs(((f % 1) + 1) % 1 - c); return d < w ? .5 + .5 * Math.cos(d / w * Math.PI) : 0; };
// углы частей тела в данный момент: ходьба по фазе 0…1 (0 — левая пятка коснулась земли) или стойка
function angles(kind, p, G, o = {}) {
  if (kind === 'idle') { const q = Math.sin(p * 2 * Math.PI); const leg = { th: 1, kn: 3, ft: 0, to: 0 }; return { legs: [leg, { ...leg }], arms: [{ a: -2 + q, e: 10, o: 21 }, { a: -2 + q, e: 10, o: 21 }], py: 0, pl: 0, cy: 0, lean: 0, hy: 0, hx: q * .8, hz: 0, br: q }; }
  const leg = f => ({ th: G.th2 ? at(G.th2, f) : at(G.thigh, f) * .92 - 1 + 5 * bump(f, .80, .16), kn: G.kn2 ? at(G.kn2, f) : Math.max(2, (at(G.knee, f) - 12) * 1.12) + 26 * bump(f, .77, .17), ft: at(G.foot, f) * .92, to: at(G.toe, f) * .92 }), arm = f => ({ a: (at(G.arm, f) + 6) * 1.05 - 1, e: at(G.elbow, f) * .75 + 4, o: 17 }), c = Math.cos(p * 2 * Math.PI), s2 = Math.cos(p * 4 * Math.PI);
  return { legs: [leg(p), leg(p + .5)], arms: [arm(p), arm(p + .5)], py: -5 * c, pl: 2.2 * Math.sin(p * 2 * Math.PI), cy: 6 * c, lean: 3, hy: -1.5 * c, hx: 1.2 * s2, hz: 1.2 * Math.sin(p * 2 * Math.PI), br: 0, st: ((p % 1) + 1) % 1 < .5 ? 0 : 1 };
}
function pose(A, headCheat = 0) {   // углы → положения частей; самая низкая точка подошв стоит на земле
  const pel = mul(rotY(A.py), rotZ(A.pl)), build = hy => {
    const O = [0, hy, 0], M = [], L = [], feet = []; M[0] = inv(pel, V3.a(O, app(pel, [0, .055, 0])));
    A.legs.forEach((g, i) => { const sd = i ? -1 : 1, H = V3.a(O, app(pel, [sd * B.hipW, 0, 0])), d = (a, w = 0) => { const r = a * Math.PI / 180; return [sd * w, -Math.cos(r), Math.sin(r)]; }; const K = V3.a(H, V3.s(d(g.th, .05), B.thigh)), an = V3.a(K, V3.s(d(g.th - g.kn, .03), B.shin)), hem = V3.a(K, V3.s(d(g.th - g.kn, .03), B.shin * .44)); L.push(H, K, hem, an);
      const fr = mul(rotY(sd * 5), rotX(-g.ft)), ball = V3.a(an, app(fr, [0, -.021, .078])), tr = mul(rotY(sd * 5), rotX(-g.to)); M[3 + i] = inv(fr, an); M[5 + i] = inv(tr, ball);
      for (const z of [-.080, .078]) feet.push(V3.a(an, app(fr, [0, -B.foot, z]))); for (const z of [.02, .080]) feet.push(V3.a(ball, app(tr, [0, -.050, z]))); });
    const ch = mul(mul(rotY(A.cy), rotX(A.lean)), rotZ(-A.pl * .5)), C = V3.a(O, [0, B.belt, 0]); M[1] = inv(ch, C);
    const hd = mul(mul(rotY(A.hy + headCheat), rotX(A.hx + A.lean * .3)), rotZ(A.hz)), HC = V3.a(V3.a(C, app(ch, [0, .40 + A.br * .004, .012])), app(hd, [0, B.headY - .40, .0])); M[2] = inv(hd, HC);
    A.arms.forEach((g, i) => { const sd = i ? -1 : 1, S = V3.a(C, app(ch, [sd * B.shW, B.shY + A.br * .003, 0])), u = mul(ch, mul(rotZ(sd * g.o), rotX(-g.a))), E = V3.a(S, app(u, [0, -B.up, 0])), f = mul(u, mul(rotZ(-sd * g.o * .7), rotX(-g.e))), W = V3.a(E, app(f, [0, -B.fore, 0])); M[7 + i] = inv(u, S); M[9 + i] = inv(f, E); M[11 + i] = inv(mul(f, rotX(-6)), W); });
    return { M, L, feet }; };
  const q = build(0), lo = Math.min(...(A.st === undefined ? q.feet : q.feet.slice(A.st * 4, A.st * 4 + 4)).map(f => f[1])); const r = build(-lo); r.h = -lo; r.low = q.feet.map(f => [f[1] - lo, f[2]]); return r;
}
// шаг без проскальзывания: наклон бедра подобран так, что стоящая стопа едет назад с постоянной скоростью; G.path — путь за цикл
function prepare(G) {
  if (G.th2) return G; const N = 64, B0 = [], foot = (f, th) => { const A = angles('walk', f, G); if (th !== undefined) A.legs[0].th = th; const P = pose(A), g = A.legs[0], b = P.low[2][1] - .02 * Math.cos(g.to * Math.PI / 180); return g.ft > 1 ? P.low[0][1] + .080 + .078 : b; };
  const raw = [...Array(N)].map((_, i) => angles('walk', i / N, G).legs[0].th); for (let i = 0; i <= 34; i++) B0.push([i / N, foot(i / N)]);
  const n = B0.length, mx = B0.reduce((a, b) => a + b[0], 0) / n, my = B0.reduce((a, b) => a + b[1], 0) / n, k = B0.reduce((a, b) => a + (b[0] - mx) * (b[1] - my), 0) / B0.reduce((a, b) => a + (b[0] - mx) ** 2, 0);
  const th = raw.map((v, i) => { const f = i / N; if (f > .56) return v; let a = v - 25, b = v + 25; for (let j = 0; j < 30; j++) { const m = (a + b) / 2; foot(f, m) < my + k * (f - mx) ? a = m : b = m; } return (a + b) / 2; });
  const d0 = th[0] - raw[0], d1 = th[35] - raw[35]; for (let i = 36; i < N; i++) { const u = (i - 35) / 29, a = Math.max(0, 1 - u * 2.4), b = Math.max(0, 1 - (1 - u) * 2.4); th[i] = raw[i] + d1 * a * a * (3 - 2 * a) + d0 * b * b * (3 - 2 * b); }
  const kn = raw.map((_, i) => angles('walk', i / N, G).legs[0].kn), need = f => f < .5 ? -1 : f < .58 ? .001 : f < .72 ? .001 + .054 * (f - .58) / .14 : f < .84 ? .055 : f < .97 ? .055 - .049 * (f - .84) / .13 : .002, add = kn.map(() => 0); G.th2 = th; G.kn2 = kn;
  for (let i = N / 2; i < N; i++) { const f = i / N; for (let j = 0; j < 60; j++) { const P = pose(angles('walk', f, G)); if (Math.min(...P.low.slice(0, 4).map(l => l[0])) >= need(f)) break; kn[i] += 1.5; add[i] += 1.5; } }
  const sm = kn.map((_, i) => { let a = 0, w = 0; for (let d = -3; d <= 3; d++) { const q = 4 - Math.abs(d); a += q * kn[(i + d + N) % N]; w += q; } return a / w; }); G.kn2 = sm; G.path = -k; return G;
}
class Hero {
  constructor(cv, W, H, scale) {
    const gl = this.gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false }); cv.width = W; cv.height = H; Object.assign(this, { cv, W, H, scale }); gl.getExtension('EXT_color_buffer_float');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }, V = '#version 300 es\nin vec2 a; void main(){ gl_Position=vec4(a,0,1); }', pr = f => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, V)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; };
    this.p1 = pr(FS); this.p2 = pr(FO); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.t = [gl.RGBA8, gl.RGBA32F].map(f => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; });
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); this.t.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, W, H);
  }
  draw(P, yaw, pitch, cy = .80) {   // yaw — куда смотрит: 0 — на нас, 90 — вправо, 180 — от нас
    const { gl } = this, a = -yaw * Math.PI / 180, q = pitch * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), z = [Math.cos(q) * sa, Math.sin(q), Math.cos(q) * ca], x = [ca, 0, -sa], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    const l = [-.55, .62, .56], S = [0, 1, 2].map(i => x[i] * l[0] + y[i] * l[1] + z[i] * l[2]), p = this.p1, u = n => gl.getUniformLocation(p, n); gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.uniform2f(u('uRes'), this.W, this.H); gl.uniform3fv(u('uCam'), [...x, ...y, ...z]); gl.uniform2f(u('uC'), 0, cy * Math.cos(q)); gl.uniform1f(u('uS'), this.scale); gl.uniform3fv(u('uSun'), S); gl.uniformMatrix4fv(u('M'), false, P.M.flat()); gl.uniform3fv(u('L'), P.L.flat()); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(this.p2); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.t.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.uniform1i(gl.getUniformLocation(this.p2, 'C'), 0); gl.uniform1i(gl.getUniformLocation(this.p2, 'G'), 1); gl.uniform1f(gl.getUniformLocation(this.p2, 'uR'), .0068 * this.scale); gl.uniform1f(gl.getUniformLocation(this.p2, 'uS'), this.scale); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  }
}
