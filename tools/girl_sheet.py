# Схема для листа поворотов девочки (задача docs/prompts/tasks/girl_turn.md): она с docs/sprites/farmers.webp на месте второй фигуры листа мальчика, в том же масштабе.
# Цвета кожи, шляпы, волос и ботинок — сдвиг, который прошёл мальчик от парного рисунка к своему листу (без лишней желтизны); розовое и красное не трогаем (решение пользователя 27.12). python3 tools/girl_sheet.py → docs/sprite-guides/girl_sheet.png, boy_turn.png
from PIL import Image
import numpy as np
from scipy import ndimage as nd
h=lambda s:[int(s[i:i+2],16) for i in(0,2,4)]
R=[('F24646','E64E48'),('FFA5AB','FCA9AC'),('FFE1E7','FFE5E9')]   # красная лента и розовая рубашка остаются собой
P=[('FED272','FAD286'),('BE7236','B67A46'),('FECEA2','FED2AE'),('3E6EB6','4472B2'),('AA6232','A66A3E'),('FFFFFF','FFFFFF'),('FFFFFF','FFFFFF'),('4A2416','4A2416'),*R]
X=np.array([h(a)+[255] for a,_ in P],float); Y=np.array([h(b) for _,b in P],float); M=np.linalg.lstsq(X,Y,rcond=None)[0]
def boxes(im):
    m=nd.binary_closing(np.asarray(im).min(2)<235,iterations=3); l,_=nd.label(m); return sorted((s[1].start,s[0].start,s[1].stop,s[0].stop) for i,s in enumerate(nd.find_objects(l),1) if (l[s]==i).sum()>20000)
F=Image.open('docs/sprites/farmers.webp').convert('RGB'); T=Image.open('docs/sprites/farmer_turn.webp').convert('RGB')
boy,g=boxes(F)[:2]; b=boxes(T)[1]; k=(b[3]-b[1])/(boy[3]-boy[1]); c=F.crop((g[0]-6,g[1]-6,g[2]+6,g[3]+6)); c=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS)
S=Image.new('RGB',T.size,(255,255,255)); S.paste(c,(round((b[0]+b[2])/2-c.width/2),round(b[3]+6*k-c.height))); a=np.asarray(S).astype(float); o=a.copy()
a=np.clip(np.concatenate([a,np.full(a.shape[:2]+(1,),255.)],2)@M,0,255); pink=nd.gaussian_filter(((o[...,2]>=o[...,1]-8)&(o[...,0]-o[...,1]>10)&(o[...,0]>150)).astype(float),.6)[...,None]; a=a*(1-pink)+o*pink   # рубашка, лента, резинки — ровно как на рисунке пользователя
a[a.min(2)>246]=255; Image.fromarray(a.round().astype('uint8')).save('docs/sprite-guides/girl_sheet.png'); T.save('docs/sprite-guides/boy_turn.png')
