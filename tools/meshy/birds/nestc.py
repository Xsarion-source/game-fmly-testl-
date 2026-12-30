from PIL import Image,ImageDraw,ImageFilter
import numpy as np
N0=Image.open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.realpath(__file__)),'../hen/nest.webp')).convert('RGBA'); K_=N0.width/1932
E_=[(0,900),(560,930),(650,985),(760,1000),(820,1035),(890,1029),(940,1050),(960,1058),(1040,1045),(1110,1021),(1160,1026),(1230,985),(1300,945),(1932,900),(1932,1932),(0,1932)]
mk=Image.new('L',N0.size,0); ImageDraw.Draw(mk).polygon([(a*K_,b*K_) for a,b in E_],fill=255); F0=N0.copy(); F0.putalpha(Image.fromarray(np.minimum(np.asarray(N0)[...,3],np.asarray(mk.filter(ImageFilter.GaussianBlur(1.5))))))
def nest(U,wid=.70):   # задняя и передняя часть, точка посадки (960,985)
    k=wid*U/1270; S=round(1932*k); return N0.resize((S,S),Image.LANCZOS),F0.resize((S,S),Image.LANCZOS),960*k,985*k
