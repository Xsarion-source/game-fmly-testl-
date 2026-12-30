# родная текстура Meshy (детали) + наша палитра с листа: orig.png → tint.png. Класс — по родному цвету, спина — по нашей разметке
import numpy as np; from PIL import Image; from scipy import ndimage as nd
z=np.load('texel.npz'); ok,p,c=z['ok'],z['p'],z['c']; T=ok.shape[0]
im=np.asarray(Image.open('orig.png').convert('RGB').resize((T,T),Image.LANCZOS)).astype(float); o=im[ok]
M=np.array([[238,40,50],[30,86,86],[244,150,66],[180,94,38],[254,244,224],[250,180,70],[18,14,12]],float)   # как у Meshy
A=np.array([[226,84,76],[62,130,106],[232,150,72],[178,96,50],[253,244,228],[243,184,80],[74,44,30]],float)  # как на листе
foot=np.isin(c,(3,4)); d=((o[:,None]-M[None])**2).sum(2); d[foot,2]=1e9; d[~foot,5]=1e9; w=np.exp(-(d-d.min(1,keepdims=True))/500); w/=w.sum(1,keepdims=True)
n=w@A+(o-w@M)*np.array([.9,.9,.9])
back=np.zeros(T*T,bool).reshape(T,T); back[ok]=(c==8)
b=nd.gaussian_filter(back.astype(float),1.5)[ok]*(1-w[:,1])*(1-w[:,0])*(1-w[:,3]); br=np.array([184,102,56.]); lum=(o@[.3,.59,.11]-215)/60; n=n*(1-b[:,None])+(br+np.clip(lum,-1,1)[:,None]*np.array([16,14,10]))*b[:,None]
idx=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); v=np.zeros((T,T,3)); v[ok]=n; v=v[tuple(idx)]; Image.fromarray(v.clip(0,255).round().astype('uint8')).save('tint.png')
