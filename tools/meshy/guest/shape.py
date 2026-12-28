# правка формы модели под гостя (выполняется внутри pose.py): воротник рубашки прижат к шее, штанина ровная до отворота, рукав чуть шире
nh=W[:,I['Head']]<.5
q_=nh&(A_<.3)&(P[:,1]>1.0)&(np.abs(P[:,0])<.2); d_=P[q_][:,[0,2]]-[0,.012]; r_=np.linalg.norm(d_,axis=1); P[np.ix_(q_,[0,2])]=np.array([0,.012])+d_*(np.minimum(r_,np.interp(P[q_,1],[1.0,1.034,1.062,1.080],[.25,.186,.100,.068]))/np.maximum(r_,1e-6))[:,None]   # плечи — ровным скатом к шее
for sd_ in(-1,1):
    lg=(np.sign(P[:,0])==sd_)&(P[:,1]<.5)&(A_<.3); c0=np.array([P[lg&(P[:,1]>.28)&(P[:,1]<.36)][:,i].min()+np.ptp(P[lg&(P[:,1]>.28)&(P[:,1]<.36)][:,i])/2 for i in(0,2)])
    ref=lg&(P[:,1]>.27)&(P[:,1]<.38); a_=P[ref][:,[0,2]]-c0; th=np.arctan2(a_[:,1],a_[:,0]); rr_=np.linalg.norm(a_,axis=1); bn=np.linspace(-np.pi,np.pi,25); pr=np.array([np.max(np.r_[rr_[np.abs(np.angle(np.exp(1j*(th-b_))))<.35],0]) for b_ in bn])
    q_=lg&(P[:,1]>.088)&(P[:,1]<.30); a_=P[q_][:,[0,2]]-c0; th=np.arctan2(a_[:,1],a_[:,0]); y_=P[q_,1]; tr=np.interp(th,bn,pr)*(1-.10*ss(.34,.22,y_))+.009*ss(.204,.193,y_); r_=np.linalg.norm(a_,axis=1); k_=ss(.094,.107,y_)*ss(.30,.27,y_); P[np.ix_(q_,[0,2])]=c0+a_*((r_*(1-k_)+tr*k_)/np.maximum(r_,1e-6))[:,None]
A_=np.zeros(len(P)); wU=A_*0; wF=A_*0   # рука модели больше не двигается: она спрятана в плечо
