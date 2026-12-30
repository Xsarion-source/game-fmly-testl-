import math; from rig import r as Q_,K as BIRD
HIP={'L':Q_['hip'],'R':(-Q_['hip'][0],*Q_['hip'][1:])}; ROOT=Q_['root']; LL=HIP['L'][1]; CH=BIRD=='chick'
sin,cos,pi=math.sin,math.cos,math.pi
LEG=dict(L=('001','008','007'),R=('002','011','010')); 
ss=lambda t:(lambda t:t*t*(3-2*t))(min(1,max(0,t)))
def body(P,pitch=0,dy=0,dz=0,roll=0): P['000']=[pitch,0,roll,0,dy,dz]
def leg(P,k,u=0,lift=0,toe=0,sc=None):   # ступня на u вперёд, на земле; наклон тела ноги не трогает
    a,b,c=LEG[k]; r=P.get('000',[0]*6); t=math.radians(r[0]); h=[HIP[k][i]-ROOT[i] for i in range(3)]; g=[h[1]-r[4],h[2]-r[5]]   # где бедро должно остаться
    y,z=g[0]*cos(t)+g[1]*sin(t),-g[0]*sin(t)+g[1]*cos(t); f=max(-.62,min(.62,u*2.7)); sh=u-LL*sin(f); dy=-LL*(1-cos(f))+lift   # нога качается до 35°, остальной путь — само бедро под перьями
    dy_,dz_=dy*cos(t)+sh*sin(t),-dy*sin(t)+sh*cos(t); P[a]=[-math.degrees(f)-r[0],0,0,0,y-h[1]+dy_,z-h[2]+dz_]+([sc] if sc else []); P[c]=[math.degrees(f)+toe,0,0]
def head(P,neck=0,hd=0,yaw=0,roll=0,fz=0,fy=0): P['006']=[neck,yaw*.35,0,0,fy,fz]; P['005']=[hd,yaw*.65,roll]
def wings(P,a): P['009']=[0,-a,a*.5]; P['012']=[0,a,-a*.5]
WN=16
def walk(t,A=.235,duty=.58):   # куры ходят, а не прыгают: тело плывёт ровно и чуть приподнято, шагают ноги — по очереди, высоко поднимая лапу
    P={}; body(P,3,.075+.006*cos(4*pi*t),0,3.5*sin(2*pi*t+.5))
    for k,f in(('L',0),('R',.5)):
        s=(t+f)%1
        if s<duty: leg(P,k,.02+A*(1-2*s/duty))
        else: q=(s-duty)/(1-duty); leg(P,k,.02-A*cos(pi*q),lift=.24*sin(pi*q)**.8,toe=36*sin(pi*min(1,q*1.15)) if q<.87 else 0)
    q=(2*t+.1)%1; f=q/.65 if q<.65 else 1-(q-.65)/.35; f=ss(f); head(P,2-5*f,3*f,fz=.05-.10*f)
    P['003']=[0,6*sin(2*pi*t),0]; wings(P,2); return P
def run(t,A=.27,duty=.5):   # цыплёнок бежит (по видео: 5–6 шагов в секунду): корпус вперёд, шея вытянута, спина ровная, лапки широко и часто
    P={}; body(P,11,.075+.010*cos(4*pi*t+.6),.03,4*sin(2*pi*t+.5))
    for k,f in(('L',0),('R',.5)):
        s=(t+f)%1
        if s<duty: leg(P,k,.05+A*(1-2*s/duty))
        else: q=(s-duty)/(1-duty); leg(P,k,.05-A*cos(pi*q),lift=.22*sin(pi*q)**.8,toe=42*sin(pi*min(1,q*1.15)) if q<.87 else 0)
    head(P,-3,-7+1.5*sin(4*pi*t),fz=.07,fy=-.01); P['003']=[-5,5*sin(2*pi*t),0]; wings(P,9+3*sin(4*pi*t)); return P
def peck(i,n=20):
    d=ss((i+1)/5) if i<5 else ss((n-i)/4) if i>=n-4 else 1; c=0 if i<5 or i>=n-4 else .5-.5*cos(2*pi*(i-5)/11*3)
    a,b,e,yy,zz=(34,26,0,0,.02) if CH else (42,28,2,-.02,.05)
    P={}; body(P,(a-4*c)*d,.03*d if CH else 0,-.05*d); leg(P,'L'); leg(P,'R'); head(P,(b-9*c)*d,(e-6*c)*d,fy=yy*d,fz=zz*d); P['003']=[-8*d+5*c,0,0]; wings(P,(14 if CH else 5)*d); return P
def crow(i,n=30):   # кукарекает: вытягивается вверх, хлопает крыльями, голова дрожит
    d=ss(i/6) if i<6 else ss((n-1-i)/6) if i>n-7 else 1; P={}; body(P,-15*d,.03*d); leg(P,'L'); leg(P,'R'); q=sin(2*pi*i/3)*d if 8<=i<=n-8 else 0; head(P,-4*d,-16*d+2.5*q,fy=.10*d,fz=.02*d); P['003']=[10*d,0,3*q]; f=max(0,sum(14*max(0,1-abs(i-a)/1.8) for a in(4,7,10,n-6))); wings(P,3+f); return P
def look(i):
    t=i/40; Y=lambda a,b:ss((t-a)/(b-a)); yaw=38*(Y(.05,.10)-Y(.30,.35))-34*(Y(.55,.60)-Y(.82,.87)); roll=14*(Y(.17,.21)-Y(.28,.33))-12*(Y(.68,.72)-Y(.80,.85)); P={}; body(P,0,.006*sin(4*pi*t)); leg(P,'L'); leg(P,'R'); head(P,0,-2+1.5*sin(4*pi*t),yaw,roll); P['003']=[0,sum(16*sin(2*pi*(i-a)/4)*max(0,1-abs(i-a-4)/4.5) for a in(17,)),0]; wings(P,max(0,sum(13*max(0,1-abs(i-a)/1.8) for a in(18,21,24)))); return P
def sit(k,i=None,n=20):   # k: 0 — стоит, 1 — сидит, голова убрана, спит; i — дышит
    q=ss(k); P={}; b=.012*sin(2*pi*(i or 0)/n); body(P,-3*q,-.215*q+b,0); 
    for s in 'LR': leg(P,s,0,lift=.17*q,sc=1-.45*q)
    head(P,10*q,14*q+4*b/.012*q*.5,fy=-.10*q,fz=-.06*q); wings(P,3*q+2*b/.012); return P
def nest(i,n=40):   # днём в гнезде: сидит и поглядывает
    P=sit(1,i,n/2); L=look(i); P['006']=[0,L['006'][1],0,0,-.05,-.03]; P['005']=L['005']; return P
