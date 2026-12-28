from PIL import Image
g=Image.open('../../../tools/blockout/g_grass.webp').convert('RGB').crop((0,0,680,580)); F=[]
for i in range(60):
  o=g.copy()
  for n,(x,y) in dict(a=(0,0),b=(340,0),c=(0,290),d=(340,290)).items(): m=Image.open(f'fr/{n}_{i%15 if n in "ab" else i:02d}.png');o.paste(m,(x,y),m)
  F.append(o)
hx=['FCFBF8', '575254', '4E4A4D', 'F5A6A8', 'F7ACAE', 'A96E72', '4B2A1C', 'EFDDB8', 'B4733F', 'F8C840', 'D6D8DF', '4A474C', '424045', 'D08F97', 'D2949D', '905F67', 'CBBEA6', '996339', 'D3AC3A', '502D23']; C=[tuple(int(h[i:i+2],16) for i in(0,2,4)) for h in hx]; ink=C[-1]
C+=[tuple(round(a*(1-t)+b*t) for a,b in zip(c,ink)) for c in C[:-1] for t in(.33,.66)]
gp=g.quantize(256-len(C)-12); pal=gp.getpalette()[:3*(256-len(C)-12)]; grass=(110,160,55); C+=[tuple(round(a*(1-t)+b*t) for a,b in zip(grass,ink)) for t in[i/13 for i in range(1,13)]]
P=Image.new('P',(1,1)); P.putpalette(pal+[v for c in C for v in c]); q=[f.quantize(palette=P,dither=0) for f in F]; q[0].save('cow_move.gif',save_all=True,append_images=q[1:],duration=80,loop=0,optimize=False)
i=Image.open('cow_move.gif'); i.seek(20); i.convert('RGB').save('k.png')
