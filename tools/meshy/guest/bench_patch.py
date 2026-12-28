# посадка мальчика (acts.py) → для гостя: только лавочка, руки почти прямые, точки рукава и воротника для comp.py
s=open('v2/acts.py').read()
def R(a,b):
    global s; assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
R("N={'c':8,'s':12,'t':8,'z':14,'b':12}","N={'b':12}")
R("REST=(-9,18,17,4)","REST=(-9,9,17,4)")
R("sc=float(np.percentile(((Q0-E)@u2)[sl],99))","sc=-.016")
R("info[f'{k}{i}']={'neck'","""arm_|={sd+n_:((A[sd][0]@np.r_[(S+u1*t_)*(FL if sd=='Left' else 1),1])[:3]+up).round(4).tolist() for sd in('Right','Left') for n_,t_ in(('Up',.12),('Sh',.0),('He',.205))}
            info[f'{k}{i}']={'chest':[((B['Spine2']@np.r_[0,y_,.05,1])[:3]+up).tolist() for y_ in(.80,1.04)],'neck'""")
open('v2/acts.py','w').write(s)
