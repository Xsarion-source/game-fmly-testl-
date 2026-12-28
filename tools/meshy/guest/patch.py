# добавки к сборке кадра (comp.py) для гостя: линия рукава до подмышки, ворот с рисунка
s=open('v2/comp.py').read()
def R(a,b):
    global s; assert s.count(a)==1,a; s=s.replace(a,b)
R("    # тень от головы на шею","    kc=Image.open(f'v2/collar_{k}.png'); kc=np.asarray(kc).astype(np.float32)/255; kc[...,:3]*=kc[...,3:]\n    b0,b1=np.array(I0['chest']),np.array(I1['chest']); u0,u1=proj(b0[0],yaw),proj(b1[0],yaw); v0,v1=proj(b0[1],yaw),proj(b1[1],yaw); r2=an(v1-u1)-an(v0-u0); c2,s2_=np.cos(r2),np.sin(r2); m2=(np.array([[c2,-s2_,v1[0]-c2*v0[0]+s2_*v0[1]],[s2_,c2,v1[1]-s2_*v0[0]-c2*v0[1]],[0,0,1]])@fl@np.array([[SC,0,(6 if k==0 else 0)*SC-OFF[str(k)][0]],[0,SC,70*SC-OFF[str(k)][1]],[0,0,1.]]))[:2]; KC=cv2.warpAffine(kc,m2,(960,1440),flags=cv2.INTER_CUBIC).clip(0,1)\n    # тень от головы на шею")
R("    a_=ha[...,None]; k2","    qa=KC[...,3:]; c=(c*alpha[...,None]*(1-qa)+KC[...,:3]*255); alpha=alpha*(1-qa[...,0])+qa[...,0]; c=c/np.maximum(alpha,1e-3)[...,None]\n    a_=ha[...,None]; k2")
R('G(l*m,6)/np.maximum(G(m,6)','G(l*m,14)/np.maximum(G(m,14)')
R("d0,d1=dproj(c3,yaw),dproj(w3,yaw); return l[...,:3]*255,l[...,3],","""d0,d1=dproj(c3,yaw),dproj(w3,yaw); up=INFO[pose]['arm'][sd+'Up']; Pu=proj(up,yaw); du=dproj(up,yaw)   # плечо под рукавом: круглый локоть вместо среза
    row=q[int(j['C'][1])+2,:,3]>.5; rad=row.sum()*SC/2; X_,Y_=X-Pu[0],Y-Pu[1]; b_=P0-Pu; h_=np.clip((X_*b_[0]+Y_*b_[1])/max(b_@b_,1),0,1); ds=np.hypot(X_-b_[0]*h_,Y_-b_[1]*h_); K_=np.clip(rad-ds+.5,0,1); hm=l[...,3]>.5; core=cv2.erode(hm.astype(np.uint8),np.ones((9,9),np.uint8))>0; un=hm|(K_>.5); di=DT(un); m_=q[...,3]>.9; lum=(q[...,:3]@np.array([.3,.59,.11])); skc=np.median(q[m_&(lum>np.percentile(lum[m_],55))][:,:3],0)
    ink_=np.clip(6.2-di+.5,0,1)[...,None]; kc=(skc*(1-ink_)+INK/255*ink_); inn=(ds<rad-6)&(l[...,3]>0); dark=(l[...,:3]@np.array([.3,.59,.11]))<.62*(skc@np.array([.3,.59,.11])); wipe=inn&dark&(((X-P0[0])*np.cos(an)+(Y-P0[1])*np.sin(an))<rad*.9); hv=(l[...,3]*(~wipe))[...,None]; col=l[...,:3]*(~wipe)[...,None]; ka=K_[...,None]; col=col+kc*ka*(1-hv); al_=hv+ka*(1-hv); only=(hv[...,0]<.5)&(K_>0); t2=((X-P0[0])*np.cos(an)+(Y-P0[1])*np.sin(an))/max(f*L0,1); dd=np.where(only,du+(d0-du)*h_,d0+(d1-d0)*np.clip(t2,-.3,2))-.02
    Ps,Ph=[proj(INFO[pose]['arm'][sd+z_],yaw)+SX*k_ for z_,k_ in(('Sh',.5),('He',1.))]; a0_,a1_=[dproj(INFO[pose]['arm'][sd+z_],yaw) for z_ in('Sh','He')]; r0_=INFO['i0']['arm']; far=dproj(r0_[sd+'Sh'],yaw)-dproj(r0_[('Left' if sd=='Right' else 'Right')+'Sh'],yaw)>.06; sc_,sa,sq,sd_=SL.sleeve(Ps,Ph,(a0_-a1_)/.205,PX,SL.H(open(f'{LK}/top.txt').read()),yaw in(0,180))
    sm=sa>.5; tk=np.float32([[1,0,(Ph-Ps)[0]/max(np.hypot(*(Ph-Ps)),1)*17],[0,1,(Ph-Ps)[1]/max(np.hypot(*(Ph-Ps)),1)*17]]); sw=G(cv2.warpAffine(sa.astype(np.float32),tk,(960,1440)),2.5)[...,None]; col=col*(1-sw)+col*np.array([.95,.80,.76])*sw
    if a0_-a1_>0: vis=np.where((sq>1)&(al_[...,0]>.5),0,sa)   # отверстие к нам: рука выходит поверх изнанки
    else: vis=sa
    SLV[sd]=(sc_,sa,sq,sd_,far,Ps,Ph); vis=vis[...,None]; al0=al_; col=col*(1-vis)+sc_/255*vis; al_=al0*(1-vis)+vis; dd=np.where(vis[...,0]>.5,9. if far else 0.,dd if far else dd-.05); ot=~(TORSO['m'])
    # контур: по краю фигуры — весь, на груди — только от подмышки вниз, к плечу сходит на нет
    lw_=(np.where(cv2.dilate(ot.astype(np.uint8),np.ones((5,5),np.uint8))>0,6.6,4.2) if yaw in(0,180) else 6.6)*np.where(cv2.dilate(ot.astype(np.uint8),np.ones((13,13),np.uint8))>0,1.,np.clip((sq-(.42 if yaw in(0,180) else .18))/.30,0,1)); ek=(np.clip(lw_-sd_+.5,0,1)*(lw_>.6))[...,None]*vis; col=col*(1-ek)+INK/255*ek
    return col*255,al_[...,0],dd,np.where(only,.02,.02*(1-np.clip(t2/.22,0,1))),(1 if sd=='Right' else 2); return l[...,:3]*255,l[...,3],""")
R("f'v2/head_{k}.png'","f'{LK}/head_{k}.png'"); R("f'v2/low_{k}.png'","f'{LK}/low_{k}.png'"); R("f'v2/hand_{nm}.png'","f'{LK}/hand_{nm}.png'"); R("f'v2/collar_{k}.png'","f'{LK}/collar_{k}.png'"); R("BAG={}","LK=os.environ.get('LOOK','v2/look'); MX,MY=110,150; BAG={}"); R("*SC-dx; y0=70*SC-dy","*SC-dx-MX*SC; y0=(70-MY)*SC-dy")
R("import sys, os, json","import sys, os, json; sys.path.insert(0,'v2'); import sleeve as SL; SLV={}; TORSO={}; SX=0\nimport glob as _g")
R("    # тень: сглаженные нормали","    T_=(cl==5)&al\n    if T_.any():   # полосы на груди — с ровным краем\n        top_=SL.H(open(f'{LK}/top.txt').read()); wh_=SL.H('F8F3E8'); w_=np.clip(((c0[...,:3]-top_)@(wh_-top_))/((wh_-top_)@(wh_-top_)),0,1); ij=near(~T_); w_=w_[ij[0],ij[1]]; w_=st(.32,.68,G(cv2.medianBlur((w_*255).astype(np.uint8),31)/255.,3.2))[...,None]; c0[...,:3]=np.where(T_[...,None],top_*(1-w_)+wh_*w_,c0[...,:3]); c1[...,:3]=np.where(T_[...,None],top_*.80*(1-w_)+SL.H('CFC9C4')*w_,c1[...,:3])\n    # тень: сглаженные нормали")
R("    for col_,a_,dz,pu,sp in sorted(","    TORSO['m']=(cl==5)&al; arms_=[arm_layer(k,mi,yaw,pose,sd) for sd in('Right','Left')]\n    for sd in SLV:\n        if not SLV[sd][4]: r_=SLV[sd][1]; cx_=1 if proj([0,.9,0],yaw)[0]>(X0_:=np.where(r_.any(0))[0].mean()) else -1; q_=G(np.maximum(np.roll(r_,(15,7*cx_),(0,1)),0),3.)[...,None]*(cl==5)[...,None]*(1-ink)*(np.clip((SLV[sd][2]-.45)/.35,0,1)[...,None] if yaw in(0,180) else 1); c=c*(1-q_)+c*np.array([.82,.80,.84])*q_\n    for col_,a_,dz,pu,sp in sorted(")
R("[arm_layer(k,mi,yaw,pose,sd) for sd in('Right','Left')]+","arms_+")
R("    # голова\n","""    for sd in SLV:   # плечо: одна ровная линия по общему краю футболки и рукава
        if yaw in(0,180):   # спереди и сзади: ткань у шва чистая, один тонкий шов от подмышки, снаружи общий контур
            sc_,sa_,q_,di_=SLV[sd][:4]; F_=sa_>.5; tm=TORSO['m']; onb=cv2.morphologyEx((tm|F_).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))>0; dF=DT(~F_); ij=near(~tm); bt=c0[...,:3]*lit[...,None]+c1[...,:3]*(1-lit[...,None]); bt=bt[ij[0],ij[1]]; top_=SL.H(open(f'{LK}/top.txt').read())
            z=onb&(q_<.99)&((dF<16)|F_)&(ha0:=(alpha>.5)); e_=(np.clip(3.4-np.abs(q_-1)*np.hypot(*(SLV[sd][6]-SLV[sd][5]))+.5,0,1))[...,None]; b_=np.where(F_[...,None],sc_,bt); w_=(G(z,1.)*z)[...,None]; c=c*(1-w_)+b_*w_
            sh_=(G(cv2.warpAffine(sa_.astype(np.float32),np.float32([[1,0,6*np.sign(480-SLV[sd][5][0])],[0,1,10]]),(960,1440)),3.)*(tm&~F_)*np.clip((q_-.5)/.3,0,1)*(q_<1.0)*z)[...,None]; c=c*(1-sh_)+c*np.array([.82,.80,.84])*sh_
            hw=2.6*np.clip((q_-.40)/.25,0,1); ln=(np.clip(hw-np.abs(np.where(F_,di_,-dF)-1.5)+.5,0,1)*(hw>.3)*cv2.dilate((tm&~F_).astype(np.uint8),np.ones((9,9),np.uint8))*onb*(q_<1.02))[...,None]; c=c*(1-ln)+INK*ln
            U=G(onb,2.5)>.5; dU=DT(U); f2=(np.clip(7.0-dU+.5,0,1)*(dF<16)*(q_<.99)*(alpha>.5))[...,None]; c=c*(1-f2)+INK*f2; continue
        if SLV[sd][4]:   # дальний рукав: линия туловища поверх него — только тонкий шов от подмышки, у плеча её нет
            sc_,F_,q_=SLV[sd][0],SLV[sd][1]>.5,SLV[sd][2]; tm=TORSO['m']; dT=np.where(tm,-DT(tm),DT(~tm)); nF=DT(~(F_&~tm))<9; onb=tm|F_
            bs=np.where(tm[...,None],c0[...,:3]*lit[...,None]+c1[...,:3]*(1-lit[...,None]),sc_); w_=G((np.abs(dT)<9)&nF&onb&(q_<1.02),1.2)*onb*(q_<1.02); c=c*(1-w_[...,None])+bs*w_[...,None]
            hw=3.0*np.clip((q_-.42)/.22,0,1); ln=(np.clip(hw-np.abs(dT-1)+.5,0,1)*(hw>.4)*nF*onb*(q_<1.02))[...,None]; c=c*(1-ln)+INK*ln
            U=G(onb,2.5)>.5; dU=DT(U); f2=(np.clip(7.0-dU+.5,0,1)*((np.hypot(SL.X-SLV[sd][5][0],SL.Y-SLV[sd][5][1])<SL.W0*PX*1.5)|(DT(~F_)<10))*(q_<.94)*(alpha>.5)*onb)[...,None]; c=c*(1-f2)+INK*f2; continue
        U=G((TORSO['m']|(SLV[sd][1]>.5)),4.)>.5; dU=DT(U); rg=np.clip((SL.W0*PX*1.7-np.hypot(SL.X-SLV[sd][5][0],SL.Y-SLV[sd][5][1]))/12,0,1)*np.clip((.34-SLV[sd][2])/.08,0,1); sh_=((cl==5)&al)|(SLV[sd][1]>.5); tp=SL.H(open(f'{LK}/top.txt').read()); dk=(c@np.array([.3,.59,.11]))<(tp@np.array([.3,.59,.11]))*.72; f1=(G(cv2.dilate((dk&(dU>7)).astype(np.uint8),np.ones((5,5),np.uint8)),1.)*rg*sh_*(dU>7))[...,None].clip(0,1); c=c*(1-f1)+tp*f1; f2=(np.clip(7.4-dU+.5,0,1)*rg*(alpha>.5))[...,None]; c=c*(1-f2)+INK*f2
    # голова
""")
R("P0,P1=proj(c3,yaw),proj(w3,yaw);","SX=np.array([np.sign(proj(INFO['i0']['arm'][sd+'Sh'],yaw)[0]-480)*.022*PX*(yaw in(0,180)),0]); P0,P1=proj(c3,yaw)+SX,proj(w3,yaw)+SX;")   # спереди и сзади руки сдвинуты к бокам
R("Pu=proj(up,yaw);","Pu=proj(up,yaw)+SX;")
open('v2/comp.py','w').write(s)
p=open('v2/pose.py').read(); a="info[f'{k}{i}']={"; assert p.count(a)==1
b="for sd in('Right','Left')},'miny'"; assert p.count(b)==1; p=p.replace(b,"for sd in('Right','Left')}|{sd+n_:(A[sd][0]@np.r_[(S+u1*t_)*(FL if sd=='Left' else 1),1])[:3].round(4).tolist() for sd in('Right','Left') for n_,t_ in(('Up',.12),('Sh',.0),('He',.205))},'miny'")
open('v2/pose.py','w').write(p.replace(a,a+"'chest':[(B['Spine2']@np.r_[0,.80,.05,1])[:3].tolist(),(B['Spine2']@np.r_[0,1.04,.05,1])[:3].tolist()],"))
r=open('v2/r.html').read(); a="gl_FragColor=vec4((c*16.+floor(p+.5))/255."; assert r.count(a)==1   # рука — по раскраске (зелёный канал id.png), а не по треугольникам: шов рукава ровный
r=r.replace('vec3(.96,.74,.61)','vec3(${sk})').replace("const mk=","const sk=await(await fetch(q+'skin.txt')).text(); const mk=")
open('v2/r.html','w').write(r.replace(a,"float g=texture2D(q,u).g,P=p;if(p<2.5||c==5.)P=g>.75?2.:g>.25?1.:0.;gl_FragColor=vec4((c*16.+floor(P+.5))/255."))
