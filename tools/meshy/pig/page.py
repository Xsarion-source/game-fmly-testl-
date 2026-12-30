# страница показа: python3 tests/out/pigm/page.py (из корня)
from PIL import Image; import base64,io,json,glob
def b64(o,q): b=io.BytesIO(); o.save(b,'WEBP',quality=q,method=5); return base64.b64encode(b.getvalue()).decode()
d='tools/blockout'; M=json.load(open(d+'/pig.json')); D={k:dict(v,src=base64.b64encode(open(f'{d}/p_pig_{k}.webp','rb').read()).decode()) for k,v in M.items()}
R=lambda a,b:list(range(a,b)); br=[f for f in range(12) for _ in range(3)]; turn=lambda a:R(a,a+8)+[a+7]*18+R(a,a+8)[::-1]
st=[['look',f] for f in br+turn(24)+R(12,24)+turn(32)]; w=[['walk',f] for f in R(0,12)]*8
eat=[['look',0]]*6+[['graze',i*10//13] for i in range(13)]+[['graze',f] for f in R(10,20) for _ in(0,1)]*3+[['graze',9-i*10//12] for i in range(12)]
dn=[['lie',i*9//13] for i in range(13)]; mu=[['look',0,0]]*8+[[k,f,max(0,(i-6)/6)] for i,(k,f) in enumerate(dn)]+[['mud',i*2//3%24,1] for i in range(72)]+[[k,f,1] for k,f in dn[::-1]]+[['look',f,1] for f in br[:20]]+[['walk',i%12,1] for i in range(24)]+[['walk',i%12,1-i/84] for i in range(84)]+[['walk',i%12,0] for i in range(12)]
sl=[['look',0]]*8+dn+[['lie',9]]*40
V=[('Идёт',[(x,w) for x in(7,0,1,3)]),('Стоит, оглядывается',[(x,st) for x in(7,1,3,5)]),('Ест из кормушки',[(x,eat) for x in(7,1,3,5)]),('Ложится в лужу, катается, встаёт грязной — грязь сходит (здесь ускорено, в игре полторы минуты)',[(x,mu) for x in(7,1)]),('Ложится спать',[(x,sl) for x in(7,1,3,5)])]
h=''.join(f'<figure><figcaption>{t}</figcaption><canvas class="s" width="1240" height="300" role="img" aria-label="{t}"></canvas></figure>\n' for t,_ in V)
f=sorted(glob.glob('tests/out/filmPig/*.jpg')); N=len(f)//40*40; fr=lambda i:Image.open(f[i]).resize((720,311),1); F=[]
for a in range(N//40): g=Image.new('RGB',(3600,311*8)); [g.paste(fr(a*40+i),(i%5*720,i//5*311)) for i in range(40)]; F.append(b64(g,78))
open('tests/out/pigm/page.html','w').write('''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Свиньи в движении</title><meta name="claude:search" content="Показ новых свиней для игры-фермы: загон из игры с лужей и кормушкой и отдельные движения одной стоящей модели."><style>
:root{color-scheme:light}body{margin:0;background:#E9D9B4;color:#3d2a1a;font:600 17px/1.35 system-ui,sans-serif}main{max-width:840px;margin:0 auto;padding:16px}h1{font-size:24px;margin:4px 0 12px}figure{margin:0 0 14px}figcaption{margin-bottom:4px}canvas{display:block;width:100%;border-radius:10px;background:#7FA43D}#y{aspect-ratio:720/311;background:#7FA43D url(data:image/webp;base64,'''+b64(fr(0),85)+''') 0 0/100% 100%}.s{aspect-ratio:1240/300}
</style></head><body><main><h1>Свиньи в движении</h1>
<figure><figcaption>Загон в игре</figcaption><canvas id="y" width="720" height="311" role="img" aria-label="Свиньи в загоне"></canvas></figure>
'''+h+'''</main><script>
const film='''+json.dumps(F)+''',D='''+json.dumps(D)+''',V='''+json.dumps([c for _,c in V])+''';
const load=s=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>ok(m);m.onerror=no;m.src='data:image/webp;base64,'+s});
const loop=(n,f)=>{let l=-1;const go=t=>{const i=Math.floor(t/100)%n;if(i!==l){l=i;f(i)}requestAnimationFrame(go)};requestAnimationFrame(go)};
Promise.all(film.map(load)).then(im=>{const x=document.getElementById('y').getContext('2d');loop(im.length*40,i=>{const k=i%40;x.drawImage(im[Math.floor(i/40)],k%5*720,Math.floor(k/5)*311,720,311,0,0,720,311)})});
const ks=Object.keys(D);Promise.all(ks.map(k=>load(D[k].src))).then(a=>{const I={};ks.forEach((k,i)=>I[k]=a[i]);document.querySelectorAll('.s').forEach((c,j)=>{const x=c.getContext('2d'),n=V[j].length;x.imageSmoothingQuality='high';loop(V[j][0][1].length,i=>{x.clearRect(0,0,1240,300);V[j].forEach(([d,q],a)=>{const [k,f,mud]=q[i],s=1.7;for(const [e,al] of [[k,1],['m_'+k,mud||0]]){if(!al)continue;const m=D[e],r=m.dirs===8?d:m.dirs===4?d>>1:d===7?1:0;x.globalAlpha=al;x.drawImage(I[e],f%m.c*m.w,(r*m.rows+Math.floor(f/m.c))*m.h,m.w,m.h,1240/n*(a+.5)-m.ax*s,215-m.ay*s,m.w*s,m.h*s)}x.globalAlpha=1})})})});
</script></body></html>''')
print(N)
