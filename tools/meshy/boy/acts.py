# действия фермера поверх шага и бега: c — взять рукой перед собой, s — идти с мешочком, t — бросать семена, z — сесть на землю через присед, b — сесть на лавочку (встать — те же кадры в обратном порядке)
# python3 v2/acts.py [CUFF=…] [SEAT=…]   — после pose.py; дописывает v2/<кадр>.bin и v2/info.json; там же «bag» — где мешочек
from pose import *
K=lambda t,*p: float(np.interp(t,[q[0] for q in p],[q[1] for q in p]))       # значение по ключам
E3=lambda t: t*t*(3-2*t)
def keys(u,ks):   # плавно между ключевыми позами: ks = [(момент, (размах, локоть, отвод, внутрь))…]
    for (a,p),(b,q) in zip(ks,ks[1:]):
        if u<=b: f=E3(np.clip((u-a)/max(b-a,1e-6),0,1)); return tuple(x+(y-x)*f for x,y in zip(p,q))
    return ks[-1][1]
def arms2(B,r,l):   # как arms, но у каждой руки всё своё: размах вперёд, сгиб локтя, отвод, доворот предплечья внутрь
    a=arms(B,(r[0],0),(r[1],0),r[2],(r[3],0)); b=arms(B,(0,l[0]),(0,l[1]),l[2],(0,l[3])); return {'Right':a['Right'],'Left':b['Left']}
REST=(-9,18,17,4); HOLD=(12,72,14,42); DIP=(10,82,14,50)            # рука вдоль тела; рука с мешочком перед собой
def take(u):   # взял рукой перед собой, корпус не наклоняется
    r=keys(u,[(0,REST),(.42,(46,18,12,18)),(.56,(43,26,12,20)),(.82,(16,84,14,34)),(1,REST)]); return ID,arms2(ID,r,REST)
def carry(u):   # несёт мешочек, вторая рука — в нём, набирает семена
    B=body('Walking',u); c=np.cos(2*np.pi*(u-.20)); return B,arms2(B,(DIP[0]+3*c,DIP[1]+4*c,DIP[2],DIP[3]),(HOLD[0]+2*c,HOLD[1],HOLD[2],HOLD[3]))
def throw(u):   # из мешочка — вперёд и в сторону
    r=keys(u,[(0,DIP),(.12,DIP),(.3,(24,70,16,20)),(.5,(62,12,18,6)),(.66,(56,6,32,-6)),(1,DIP)]); return ID,arms2(ID,r,HOLD)
def leg(o,mv,s,hip,ank,yaw,ft):   # нога по двум точкам: бедро и щиколотка (в мире), стопа — своим наклоном
    a,b,c=J[s+'UpLeg'],J[s+'Leg'],J[s+'Foot']; l1,l2=np.linalg.norm(b-a),np.linalg.norm(c-b); d=ank-hip; L=min(np.linalg.norm(d),(l1+l2)*.995); d=d/np.linalg.norm(d); al=np.arccos(np.clip((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1))
    side=np.cross(d,[0,1,0]) if abs(d[1])<.98 else np.cross(d,[0,0,-1.]); side/=np.linalg.norm(side); k1=rot(side,np.degrees(al))@d; k2=rot(side,-np.degrees(al))@d; t=k1 if k1[1]+k1[2]>k2[1]+k2[2] else k2; kn=hip+t*l1; sh=hip+d*L-kn; Y=rot([0,1,0],yaw)
    def fit(p0,p1,q0,q1): R=ali(Y@(p1-p0),q1-q0)@Y; m=np.eye(4); m[:3,:3]=R; m[:3,3]=q0-R@p0; return m
    o[s+'UpLeg']=fit(a,b,hip,kn); o[s+'Leg']=fit(b,c,kn,kn+sh); R=Y@rot([1,0,0],-ft); m=np.eye(4); m[:3,:3]=R; m[:3,3]=kn+sh-R@c
    for n in nm:
        if n.startswith(s+'Foot') or n.startswith(s+'Toe'): o[n]=m
def low(o,hy,hz,tl,pel):   # таз на высоте hy и сдвинут на hz, корпус наклонён вперёд на tl, штаны сзади повёрнуты на pel
    mv=np.eye(4); mv[1,3]=hy-J['LeftUpLeg'][1]; mv[2,3]=hz-J['LeftUpLeg'][2]; T=mv@M4(rot([1,0,0],tl),J['Hips'])
    for n in nm: o[n]=T
    o['Hips']=mv@M4(rot([1,0,0],pel),J['LeftUpLeg']*[0,1,1]); return mv
S3=lambda q,a,b: E3(np.clip((q-a)/(b-a),0,1))
def sit(q):   # 0 — стоит, 1 — сидит на земле, ноги вперёд: присел на корточки (руки вперёд, для равновесия), рука назад — на землю, опустился, вытянул ноги по одной
    hy=keys(q,[(0,(.549,)),(.42,(.30,)),(.50,(.285,)),(.70,(.185,)),(1,(.185,))])[0]; hz=keys(q,[(0,(.03,)),(.42,(-.12,)),(.50,(-.135,)),(.70,(-.235,)),(1,(-.235,))])[0]; tl=keys(q,[(0,(0,)),(.36,(30,)),(.50,(26,)),(.70,(2,)),(.86,(-4,)),(1,(-5,))])[0]
    o=dict(ID); mv=low(o,hy,hz,tl,-28*S3(q,.5,1))
    for s in('Left','Right'):
        g_=1 if s=='Left' else -1; f=S3(q,.62,.90) if s=='Left' else S3(q,.72,1); w=S3(q,.05,.42); a=J[s+'UpLeg']; hip=(mv@np.r_[a,1])[:3]; an=J[s+'Foot']; ank=np.array([an[0]+g_*(.045*w+.03*f),an[1]+.015*f+.05*np.sin(np.pi*f),an[2]+(hz+.425-an[2])*f]); leg(o,mv,s,hip,ank,g_*(12*w+2*f),70*f)
    r=keys(q,[(0,REST),(.40,(58,22,14,10)),(.50,(48,24,16,10)),(.68,(-34,10,26,0)),(.84,(-26,14,24,0)),(1,(24,26,16,12))]); l=keys(q,[(0,REST),(.40,(58,22,14,10)),(.52,(52,26,14,10)),(.74,(38,34,14,14)),(1,(24,26,16,12))]); return o,arms2(o,r,l)
SEAT=next((float(x[5:]) for x in sys.argv if x.startswith('SEAT=')),.26)   # высота сиденья в долях модели: у лавочки 29,5 точки мира при росте 118 → .478; гость крупнее — меньше
def bench(q):   # 0 — стоит спиной к лавочке, 1 — сидит: наклон вперёд, таз назад и вниз, сел — выпрямился, руки на колени. Ступни на месте; не достают до земли — висят
    up=max(0,SEAT+.085-.43); hy=keys(q,[(0,(.549,)),(.22,(.53,)),(.68,(SEAT+.072,)),(.80,(SEAT+.088,)),(1,(SEAT+.085,))])[0]; h1=.065-np.sqrt(max(.239**2-(SEAT+.085-.315)**2,.02)); hz=keys(q,[(0,(.03,)),(.50,(h1+.02,)),(.68,(h1-.01,)),(1,(h1,))])[0]; tl=keys(q,[(0,(0,)),(.42,(32,)),(.66,(26,)),(1,(-3,))])[0]
    o=dict(ID); mv=low(o,hy,hz,tl,-34*S3(q,.45,.95))
    for s in('Left','Right'):
        g_=1 if s=='Left' else -1; w=S3(q,.1,.7); a=J[s+'UpLeg']; hip=(mv@np.r_[a,1])[:3]; an=J[s+'Foot']; leg(o,mv,s,hip,np.array([an[0]+g_*.02*w,an[1]+up*w,an[2]+.05*w]),g_*6*w,0)
    r=keys(q,[(0,REST),(.40,(34,20,14,8)),(.66,(22,26,16,8)),(1,(15,31,12,13))]); return o,arms2(o,r,r)
N={'c':8,'s':12,'t':8,'z':14,'b':12}; FN={'c':lambda i:take(i/7),'s':lambda i:carry(i/12),'t':lambda i:throw(i/8),'z':lambda i:sit(i/13),'b':lambda i:bench(i/11)}
if __name__=='__main__':
    from PIL import Image; idm=np.asarray(Image.open('v2/tx/id.png'))[...,0]//20; tv=np.clip((g.U*2048).astype(int),0,2047); cv=idm[tv[:,1],tv[:,0]]; sl=(A_>.8)&(cv==5); Q0=np.where(lft[:,None],g.P*FL,g.P); sc=float(np.percentile(((Q0-E)@u2)[sl],99)); LF=float(np.linalg.norm(H-E))
    hd=W[:,I['Head']]>.5; F=g.F; F=F[~hd[F].all(1)]; info=json.load(open('v2/info.json')); info={k:v for k,v in info.items() if k[0] not in N}
    for k in N:
        for i in range(N[k]):
            B,A=FN[k](i); p,n=make(B,A); dy=0
            if k in 'zb': dy=-min(p[:,1].min(),0)   # не ниже земли
            p[:,1]+=dy; np.concatenate([p[F].reshape(-1),n[F].reshape(-1)]).astype('f4').tofile(f'v2/{k}{i}.bin'); h=B['Head']; up=np.array([0,dy,0]); arm_={sd:[((A[sd][1]@np.r_[(E+u2*t)*(FL if sd=='Left' else 1),1])[:3]+up).round(4).tolist() for t in(sc-.012,LF+.10)] for sd in('Right','Left')}
            info[f'{k}{i}']={'neck':((h@np.r_[0,1.11,.03,1])[:3]+up).tolist(),'top':((h@np.r_[0,1.75,.03,1])[:3]+up).tolist(),'arm':arm_,'miny':float(p[:,1].min())}
            if k in 'st': info[f'{k}{i}']['bag']=(np.array(arm_['Left'][1])*[.7,1,1]+[.0,.075,.01]).round(4).tolist()
            if i in(0,3,7): print(k,i,'низ',round(float(p[:,1].min()),3),'кисть П',arm_['Right'][1],'Л',arm_['Left'][1])
    json.dump(info,open('v2/info.json','w'))
