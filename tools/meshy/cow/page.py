from PIL import Image; import base64,io,json
def b64(o,q): b=io.BytesIO(); o.save(b,'WEBP',quality=q,method=5); return base64.b64encode(b.getvalue()).decode()
R=lambda a,b:list(range(a,b)); D={}
for who,d in(('o','oldCow'),('n','packCow')):
    M=json.load(open(d+'/cow.json'))
    for k in M: D[who+k]=dict(M[k],src=base64.b64encode(open(f'{d}/p_cow_{k}.webp','rb').read()).decode())
br=[f for f in range(12) for _ in range(3)]; ch=[f for f in R(10,20) for _ in(0,1)]; dn=[int(i*10/14) for i in range(14)]; turn=lambda a:R(a,a+8)+[a+7]*18+R(a,a+8)[::-1]
A=[('look','Стоит',R(0,40),br+turn(24)+br+R(12,24)+br+turn(32)),('graze','Щиплет траву',R(0,6)+R(6,16)*4+R(0,6)[::-1],dn+ch*4+dn[::-1]),('walk','Идёт',R(0,12),R(0,12)),('lie','Ложится и спит',[i*9//13 for i in range(13)]+[9]*30,[i*9//13 for i in range(13)]+[9]*30)]
h=''; V=[]
for k,t,o,n in A:
    for w,q,l in(('o',o,'сейчас в игре'),('n',n,'новая')): h+=f'<figure><figcaption>{t} — {l}</figcaption><canvas class="s" width="1240" height="300" role="img" aria-label="Корова: {t.lower()}, {l}"></canvas></figure>\n'; V.append([w+k,q])
fr=lambda i:Image.open(f'filmCow/{i:03}.jpg').crop((0,126,1560,816)).resize((720,318),1); F=[]
for a in range(4):
    g=Image.new('RGB',(3600,2544)); [g.paste(fr(a*40+i),(i%5*720,i//5*318)) for i in range(40)]; F.append(b64(g,80))
open('cow_page.html','w').write('''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Коровы в движении</title><meta name="claude:search" content="Показ новой раскраски и спокойных движений коровы для игры-фермы: загон из игры и движения с четырёх сторон рядом с прежним видом."><style>
:root{color-scheme:light}body{margin:0;background:#E9D9B4;color:#3d2a1a;font:600 17px/1.35 system-ui,sans-serif}main{max-width:840px;margin:0 auto;padding:16px}h1{font-size:24px;margin:4px 0 12px}figure{margin:0 0 14px}figcaption{margin-bottom:4px}canvas{display:block;width:100%;border-radius:10px;background:#7FA43D}#y{aspect-ratio:720/318;background:#7FA43D url(data:image/webp;base64,'''+b64(fr(0),85)+''') 0 0/100% 100%}.s{aspect-ratio:1240/300}
</style></head><body><main><h1>Коровы в движении</h1>
<figure><figcaption>Загон в игре — новые раскраска и движения</figcaption><canvas id="y" width="720" height="318" role="img" aria-label="Коровы в загоне"></canvas></figure>
'''+h+'''</main><script>
const film='''+json.dumps(F)+''',D='''+json.dumps(D)+''',V='''+json.dumps(V)+''';
const load=s=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>ok(m);m.onerror=no;m.src='data:image/webp;base64,'+s});
const loop=(n,f)=>{let l=-1;const go=t=>{const i=Math.floor(t/100)%n;if(i!==l){l=i;f(i)}requestAnimationFrame(go)};requestAnimationFrame(go)};
Promise.all(film.map(load)).then(im=>{const x=document.getElementById('y').getContext('2d');loop(160,i=>{const k=i%40;x.drawImage(im[Math.floor(i/40)],k%5*720,Math.floor(k/5)*318,720,318,0,0,720,318)})});
document.querySelectorAll('.s').forEach((c,j)=>{const[k,q]=V[j],m=D[k],x=c.getContext('2d');x.imageSmoothingQuality='high';load(m.src).then(im=>loop(q.length,i=>{const f=q[i],s=1.25;x.clearRect(0,0,1240,300);[7,1,3,5].forEach((d,a)=>x.drawImage(im,f%m.c*m.w,((m.four?d>>1:d)*m.rows+Math.floor(f/m.c))*m.h,m.w,m.h,155+a*310-m.ax*s,238-m.ay*s,m.w*s,m.h*s))}))});
</script></body></html>''')
