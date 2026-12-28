# раскраска помощника на модели мальчика: части те же, цвета — с его листа (вид спереди лежит на мальчике точка в точку), подвороты на штанах
exec(open('v2/paint2.py').read())
import os; Q=json.load(open('/home/user/game-fmly-testl-/tools/meshy/helper/who.json'))[os.environ['WHO']]; V_=np.asarray(Image.open(f"/home/user/game-fmly-testl-/docs/sprites/helper_{os.environ['WHO']}_turn.webp").convert('RGB')).astype(np.float32)
LV=V_@np.array([.3,.59,.11],np.float32)
def tone(x0,y0,x1,y1,p=60):   # ровный цвет части: точки около нужной доли яркости, без обводки
    q=V_[y0:y1,x0:x1].reshape(-1,3); l=LV[y0:y1,x0:x1].ravel(); q=q[l>55] if (l>55).mean()>.5 else q; l=q@np.array([.3,.59,.11],np.float32); a=np.percentile(l,[p-8,p+8]); return np.median(q[(l>=a[0])&(l<=a[1])],0)
den=tone(200,730,270,770); cuf=tone(195,900,255,915); boot=tone(190,940,250,1000); skin=tone(210,440,330,465,75); print('джинс',den,'подворот',cuf,'ботинки',boot,'кожа',skin)
Lb=C@np.array([.3,.59,.11],np.float32); s_=c==SH; edge=s_&(nd.distance_transform_edt(s_|(c==0))<11)
if Q['shirt']=='check':   # клетка: светлое → светлое, тёмное → тёмное, цвета с рисунка
    F_=np.concatenate([V_[y0:y1,x0:x1].reshape(-1,3) for x0,y0,x1,y1 in((140,520,190,590),(385,520,430,590),(130,625,180,650))]); l=F_@np.array([.3,.59,.11],np.float32); F_=F_[(l>80)&(F_.max(1)-F_.min(1)>38)&(((F_-F_.mean(1,keepdims=True))@(np.median(F_[(F_.max(1)-F_.min(1)>38)&(l>80)],0)-np.median(F_[(F_.max(1)-F_.min(1)>38)&(l>80)],0).mean()))>0)];   # без белого фона и кожи
    F_=F_[(F_@np.array([.3,.59,.11],np.float32)).argsort()]; pc=np.arange(3,99,5); lq=np.percentile(LL[s_&~edge],pc); pk=[(float(l_),np.median(F_[int(len(F_)*max(p_-3,0)/100):int(len(F_)*(p_+3)/100)],0)) for l_,p_ in zip(lq,pc)]
    q=ramp(LL,pk); C[s_]=q[s_]; mid=np.median(F_,0); bad=edge&(LL<95)&(y<1.1); C[bad]=mid
else: mid=tone(140,520,190,590); C[s_]=mid
D[s_]=C[s_]*np.array([.77,.82,.84],np.float32)
kk=k_*s_[...,None]; C=C*(1-kk)+INK*kk; D=D*(1-kk)+INK*kk
d_=c==DE; r_=den/H('4672B5'); C[d_]=C[d_]*r_; D[d_]=D[d_]*r_; b_=c==BO; r_=boot/H('9E633E'); C[b_]=C[b_]*r_; D[b_]=D[b_]*r_
CUF=4; cu=(d_&(y<.300))|((c==BO)&(y<.300)&(y>.205)); C[cu]=cuf; D[cu]=cuf*np.array([.83,.87,.92],np.float32); c[cu]=CUF
Image.fromarray(np.clip(g2(C),0,255).astype('uint8')).save('v2/tx/col.png'); Image.fromarray(np.clip(g2(D),0,255).astype('uint8')).save('v2/tx/shade.png'); Image.fromarray(np.repeat((g2(c)*20)[...,None],3,2)).save('v2/tx/id.png')
