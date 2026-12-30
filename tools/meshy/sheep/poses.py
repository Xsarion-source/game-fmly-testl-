import math
sin,cos,pi=math.sin,math.cos,math.pi
LEG=dict(FL=('011','010','009'),FR=('007','006','005'),HL=('015','014','013'),HR=('019','018','017'))
ss=lambda t:(lambda t:t*t*(3-2*t))(min(1,max(0,t)))
def leg(P,k,u,lift=0,bend=0,dy=0):   # ступня на u вперёд; бедро спрятано в шерсти — опускаем его, чтобы ступня осталась на земле
    a,b,c=LEG[k]; t=math.asin(u/.54); P[a]=[-math.degrees(t),0,0,0,-.54*(1-cos(t))+lift+dy,0]; P[b]=[bend,0,0]; P[c]=[bend*.5,0,0]
def walk(t,A=.17,duty=.62):
    P={}; bob=.022*cos(4*pi*t+.6)
    for k,f in(('HL',0),('FL',.25),('HR',.5),('FR',.75)):
        s=(t+f)%1
        if s<duty: leg(P,k,A*(1-2*s/duty),dy=-bob)
        else: q=(s-duty)/(1-duty); leg(P,k,-A*cos(pi*q),lift=.10*sin(pi*q),bend=38*sin(pi*min(1,q*1.15)) if q<.87 else 0,dy=-bob)
    P['000']=[0,0,0,0,bob,0]; P['002']=[2.5*sin(4*pi*t),0,0]; P['001']=[-1.5*sin(4*pi*t+.5),0,2*sin(2*pi*t)]
    P['023']=[0,0,7*sin(4*pi*t+1)]; P['025']=[0,0,-7*sin(4*pi*t+1)]; P['020']=[0,14*sin(2*pi*t),0]; return P
def head(P,down,yaw=0,cry=0,roll=0):   # down 0…1 — к траве
    P['002']=[62*down,yaw*.35,0,0,-.12*down,.12*down]; P['001']=[-16*down+cry,yaw*.65,roll,0,-.05*down,0]
def graze(i):   # 0–9 опускает голову, 10–19 жуёт (по кругу)
    P={}; d=ss((i+1)/11) if i<10 else 1; c=0 if i<10 else (i-10)/10; w=0 if i<10 else 1
    head(P,d,cry=w*2.2*(cos(2*pi*c)-1)); P['023']=[0,0,18*d]; P['025']=[0,0,-18*d]; P['020']=[0,w*9*sin(2*pi*c),0]; return P
def look(i):   # 0–11 дышит (по кругу), 12–23 взмах хвостом и ухом, 24–31 и 32–39 голову в одну и в другую сторону
    P={}; e=0; ta=0; yaw=0; br=0
    if i<12: br=sin(2*pi*i/12)
    elif i<24: j=i-12; w=ss(j/2)*ss((11-j)/3); ta=22*sin(2*pi*j/4)*w; e=20*max(0,1-abs(j-4)/2.4)
    else: yaw=(28 if i<32 else -28)*ss((i%8+1)/8)
    head(P,0,yaw,cry=-3*abs(yaw)/28+.9*br,roll=yaw*.12); P['023']=[0,0,-e+2*br]; P['025']=[0,0,e*.4-2*br]; P['020']=[0,ta,0]; return P
FY,FX,FZ,HY,HX,HZ=10,.02,-.05,30,.0,.0
import os; WOOL=float(os.environ.get('WOOL','1'))   # стриженая ложится ниже: шерсти под брюхом нет
def lie(k,side=1):
    P={}; q=ss(k); f=ss(k*1.4); DY=-.235-.13*(1-WOOL)
    P['000']=[0,0,3*side*q,0,DY*q,0]
    for n,s in(('FL',1),('FR',-1)): a,b,c=LEG[n]; nr=s==side; P[a]=[-84*f,(FY if nr else -4)*s*f,0,FX*s*f*nr,(-.16+.13*(1-WOOL))*f,(FZ if nr else .02)*f]; P[c]=[16*f,0,0]
    for n,s in(('HL',1),('HR',-1)):
        a,b,c=LEG[n]; nr=s==side; P[a]=[-86*f,HY*s*f,0,HX*s*f,(-.16+.13*(1-WOOL))*f,HZ*f] if nr else [-60*f,0,0,0,.25*f,0]; P[c]=[14*f,0,0]
    P['002']=[(62-10*(1-WOOL))*q,0,0,0,(-.10+.10*(1-WOOL))*q,.12*q]; P['001']=[(-50+10*(1-WOOL))*q,-6*side*q,4*side*q,0,-.05*q,.0]; P['023']=[0,0,20*q]; P['025']=[0,0,-20*q]; return P
