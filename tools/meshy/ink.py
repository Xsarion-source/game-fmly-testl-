import numpy as np; from PIL import Image; from scipy import ndimage as nd
INK=np.array([74,44,29.])
def fig(f,y,lw=3.4):   # рисунок с контуром: снаружи толще, внутри — по перепадам глубины и изломам
    a=np.asarray(Image.open(f'sh/{f}_{y}_0.png').convert('RGBA')).astype(float); b=np.asarray(Image.open(f'sh/{f}_{y}_1.png').convert('RGBA')).astype(float); al=a[...,3]>127; c=a[...,:3]
    dep=np.where(al,b[...,2]/255*2.4,9); n=b[...,:2]/255*2-1; e=np.zeros(al.shape,bool)
    for ax in(0,1):
        for s in(1,-1): q=np.roll(dep,s,ax); e|=al&(q-dep>.045)&(q<8)
    lab,k=nd.label(e,np.ones((3,3))); sz=nd.sum(e,lab,range(1,k+1)); e=np.isin(lab,1+np.where(sz>40)[0]); di=nd.distance_transform_edt(~e); inner=np.clip(1.5-di+.5,0,1)
    do=nd.distance_transform_edt(~al); outer=np.clip(lw+.5-do,0,1); A=np.maximum(al.astype(float),outer); ix=nd.distance_transform_edt(~al,return_distances=False,return_indices=True); c=c[ix[0],ix[1]]; w=np.maximum(inner*al,(~al).astype(float))[...,None]; c=c*(1-w)+INK*w
    return Image.fromarray(np.dstack([np.clip(c,0,255),A*255]).astype('uint8'))

if __name__=='__main__':
    import sys
    for f in sys.argv[1].split(','):
        for y in (0,45,90,135,180,225,270,315): fig(f,y).save(f'out/{f}_{y}.png')
