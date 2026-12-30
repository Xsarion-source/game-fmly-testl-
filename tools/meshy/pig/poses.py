import math
sin,cos,pi=math.sin,math.cos,math.pi; ss=lambda t:(lambda t:t*t*(3-2*t))(min(1,max(0,t))); mix=lambda a,b,t:a+(b-a)*t
# three.js без точек в именах костей: frontLwr.L → frontLwrL
LEG=dict(FL=('frontLwrL','frontHorselinkL'),FR=('frontLwrR','frontHorselinkR'),HL=('rearLwrL','rearFootL'),HR=('rearLwrR','rearFootR'))
def leg(P,k,u,lift=0,bend=0,dy=0): a,b=LEG[k]; t=math.asin(u/.30); P[a]=[-math.degrees(t),0,0,0,-.30*(1-cos(t))+lift+dy,0]; P[b]=[bend,0,0]
def walk(t,A=.105,duty=.60):
    P={}; bob=.010*cos(4*pi*t+.6)
    for k,f in(('HL',0),('FL',.25),('HR',.5),('FR',.75)):
        s=(t+f)%1
        if s<duty: leg(P,k,A*(1-2*s/duty),dy=-bob/.72)
        else: q=(s-duty)/(1-duty); leg(P,k,-A*cos(pi*q),lift=.055*sin(pi*q),bend=34*sin(pi*min(1,q*1.15)) if q<.87 else 0,dy=-bob/.72)
    P['_']=[0,bob,0,1.6*sin(2*pi*t),1,0]; P['head']=[2.2*sin(4*pi*t),0,-1.6*sin(2*pi*t)]; P['earL_01']=[0,0,7*sin(4*pi*t+1)]; P['earR_01']=[0,0,-7*sin(4*pi*t+1)]; P['tail_06']=[0,16*sin(2*pi*t),0]; return P
def look(i):   # 0–11 дышит, 12–23 хвост и ухо, 24–31 и 32–39 голову вбок
    P={}; e=0; ta=0; yaw=0; br=0
    if i<12: br=sin(2*pi*i/12)
    elif i<24: j=i-12; w=ss(j/2)*ss((11-j)/3); ta=26*sin(2*pi*j/4)*w; e=18*max(0,1-abs(j-4)/2.4)
    else: yaw=(24 if i<32 else -24)*ss((i%8+1)/8)
    P['head']=[-2*abs(yaw)/24+1.2*br,yaw,yaw*.10]; P['earL_01']=[0,0,-e+2*br]; P['earR_01']=[0,0,e*.4-2*br]; P['tail_06']=[0,ta,0]; return P
def lie(k,side=1):   # ложится на живот: ноги подбирает, голову кладёт
    P={}; q=ss(k); f=ss(k*1.4); P['_']=[0,-.088*q,0,2*side*q,1-.04*q,0]
    for n,s in(('FL',1),('FR',-1)): a,b=LEG[n]; P[a]=[-82*f,7*s*f,0,0,-.135*f,.0]; P[b]=[10*f,0,0]
    for n,s in(('HL',1),('HR',-1)): a,b=LEG[n]; P[a]=[-80*f,14*s*f,0,.01*s*f,-.135*f,-.02*f]; P[b]=[10*f,0,0]
    P['head']=[9*q,-5*side*q,3*side*q,0,-.02*q,0]; P['earL_01']=[0,0,-10*q]; P['earR_01']=[0,0,10*q]; return P
def graze(i):   # 0–9 опускает голову к корыту, 10–19 жуёт (по кругу)
    P={}; d=ss((i+1)/10) if i<10 else 1; w=0 if i<10 else 1; c=2*pi*(i-10)/10*w
    P['_']=[7*d,-.012*d,.02*d,0,1,-.1]; P['head']=[(17+2.6*w*(1-cos(c)))*d-0,0,1.2*w*sin(c),0,-.03*d,.02*d]
    for n in('HL','HR'): a,b=LEG[n]; P[a]=[-7*d,0,0]
    for n in('FL','FR'): a,b=LEG[n]; P[a]=[-7*d,0,0,0,.02*d,0]
    P['earL_01']=[0,0,8*d+3*w*sin(c)]; P['earR_01']=[0,0,-8*d-3*w*sin(c)]; P['tail_06']=[0,14*w*sin(c),0]; return P
def mud(i,side=1,n=24):   # лёжа в луже: перекатывается с боку на бок, трётся щекой, машет хвостом; начинается и кончается позой «легла»
    P=lie(1,side); t=2*pi*i/n; a=P['_']; P['_']=[a[0],a[1]+.012*(1-cos(2*t))/2,0,a[3]+9*sin(t),a[4],0]; h=P['head']; P['head']=[h[0]-5*(1-cos(2*t))/2,h[1]+9*sin(t),h[2]-7*sin(t),*h[3:]]
    for n_,g in(('FL',0),('FR',pi)): k=LEG[n_][0]; q=P[k]; P[k]=[q[0]+10*sin(2*t+g)*sin(t/2)**2*2,*q[1:]]
    P['tail_06']=[0,24*sin(4*t),0]; P['earL_01'][2]+=8*sin(2*t); P['earR_01'][2]-=8*sin(2*t); return P
