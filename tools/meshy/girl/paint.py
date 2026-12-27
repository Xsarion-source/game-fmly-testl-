# раскраска девочки на модели мальчика: те же части, её цвета, подвороты на штанах
exec(open('v2/paint2.py').read())
Lb=C@np.array([.3,.59,.11],np.float32); s_=c==SH; edge=s_&(nd.distance_transform_edt(s_|(c==0))<11)
F_=np.asarray(Image.open('/home/user/game-fmly-testl-/docs/sprites/farmers.webp').convert('RGB')).astype(np.float32)[960:1180,1215:1345].reshape(-1,3); F_=F_[(F_[:,0]>215)&(F_[:,2]>=F_[:,1]-6)&(F_[:,1]>120)]; F_=F_[F_[:,1].argsort()]; pc=np.arange(3,99,5); lq=np.percentile(LL[s_&~edge],pc); pk=[(float(l_),np.median(F_[int(len(F_)*max(p_-3,0)/100):int(len(F_)*(p_+3)/100)],0)) for l_,p_ in zip(lq,pc)]   # клетка: светлое → светлое, тёмное → тёмное, цвета с рисунка
q=ramp(LL,pk); C[s_]=q[s_]; bad=edge&(LL<95)&(y<1.1); C[bad]=H('FCA5A8'); D[s_]=C[s_]*(H('E08A92')/H('FCB2B6')).clip(0,.93)
kk=k_*s_[...,None]; C=C*(1-kk)+INK*kk; D=D*(1-kk)+INK*kk
d_=c==DE; C[d_]=ramp(LL[d_],[(36,H('2C4870')),(50,H('355583')),(60,H('4672A2')),(66,H('4C7CB6')),(255,H('4C7CB6'))]); fl_=d_&(Lb>=100); C[fl_]=H('4C7CB6'); D[d_]=C[d_]*(H('3E6292')/H('4C7CB6'))
import sys; print('низ штанин', np.percentile(y[d_&(y<.5)],[0,1,5,20]).round(3),'верх ботинок',np.percentile(y[c==BO],[95,99,100]).round(3))
CUF=4; y1=.300; cu=(d_&(y<y1))|((c==BO)&(y<y1)&(y>.205)); C[cu]=H('AEC8E6'); D[cu]=H('8AABD6'); c[cu]=CUF
Image.fromarray(np.clip(g2(C),0,255).astype('uint8')).save('v2/tx/col.png'); Image.fromarray(np.clip(g2(D),0,255).astype('uint8')).save('v2/tx/shade.png'); Image.fromarray(np.repeat((g2(c)*20)[...,None],3,2)).save('v2/tx/id.png')
