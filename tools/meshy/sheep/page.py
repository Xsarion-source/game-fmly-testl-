from PIL import Image; import base64,io,json
def b64(o,q): b=io.BytesIO(); o.save(b,'WEBP',quality=q,method=5); return base64.b64encode(b.getvalue()).decode()
R=lambda a,b:list(range(a,b)); D={}
for who,d in(('o','oldSheep'),('n','../../tools/blockout')):
    M=json.load(open(d+'/sheep.json'))
    for k in M:
        if who=='n' or k[:2]=='s3': D[who+k]=dict(M[k],src=base64.b64encode(open(f'{d}/p_sheep_{k}.webp','rb').read()).decode())
br=[f for f in range(12) for _ in range(3)]; ch=[f for f in R(10,20) for _ in(0,1)]; dn=[int(i*10/14) for i in range(14)]; turn=lambda a:R(a,a+8)+[a+7]*18+R(a,a+8)[::-1]
lo=br+turn(24)+br+R(12,24)+br+turn(32); li=[i*9//13 for i in range(13)]+[9]*30; N=[('look','Стоит',lo),('graze','Щиплет траву',dn+ch*4+dn[::-1]),('walk','Идёт',R(0,12)),('lie','Ложится и спит',li)]; O=dict(look=R(0,40),graze=R(0,6)+R(6,16)*4+R(0,6)[::-1],walk=R(0,12),lie=li)
h=''; V=[]
def row(t,cells): global h; h+=f'<figure><figcaption>{t}</figcaption><canvas class="s" width="1240" height="300" role="img" aria-label="{t}"></canvas></figure>\n'; V.append(cells)
for k,t,q in N: row(f'{t} — только постригли, отрастает, почти отросла, пора стричь',[(f'ns{s}_{k}',(1,7,1,7)[s],q) for s in range(4)])
for k,t,q in N: row(f'{t} — сейчас в игре',[(f'os3_{k}',d,O[k]) for d in(7,1,3,5)]); row(f'{t} — новая',[(f'ns3_{k}',d,q) for d in(7,1,3,5)])
fr=lambda i:Image.open(f'filmSheep/{i:03}.jpg').crop((0,126,1560,816)).resize((720,318),1); F=[]
for a in range(4):
    g=Image.new('RGB',(3600,2544)); [g.paste(fr(a*40+i),(i%5*720,i//5*318)) for i in range(40)]; F.append(b64(g,80))
open('sheep_page.html','w').write('''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Овцы в движении</title><meta name="claude:search" content="Показ новой раскраски и спокойных движений овцы для игры-фермы: загон из игры, четыре стадии шерсти и движения рядом с прежним видом."><style>
:root{color-scheme:light}body{margin:0;background:#E9D9B4;color:#3d2a1a;font:600 17px/1.35 system-ui,sans-serif}main{max-width:840px;margin:0 auto;padding:16px}h1{font-size:24px;margin:4px 0 12px}figure{margin:0 0 14px}figcaption{margin-bottom:4px}canvas{display:block;width:100%;border-radius:10px;background:#7FA43D}#y{aspect-ratio:720/318;background:#7FA43D url(data:image/webp;base64,'''+b64(fr(0),85)+''') 0 0/100% 100%}.s{aspect-ratio:1240/300}
</style></head><body><main><h1>Овцы в движении</h1>
<figure><figcaption>Загон в игре — новые раскраска и движения</figcaption><canvas id="y" width="720" height="318" role="img" aria-label="Овцы в загоне"></canvas></figure>
'''+h+'''</main><script>
const film='''+json.dumps(F)+''',D='''+json.dumps(D)+''',V='''+json.dumps(V)+''';
const load=s=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>ok(m);m.onerror=no;m.src='data:image/webp;base64,'+s});
const loop=(n,f)=>{let l=-1;const go=t=>{const i=Math.floor(t/100)%n;if(i!==l){l=i;f(i)}requestAnimationFrame(go)};requestAnimationFrame(go)};
Promise.all(film.map(load)).then(im=>{const x=document.getElementById('y').getContext('2d');loop(160,i=>{const k=i%40;x.drawImage(im[Math.floor(i/40)],k%5*720,Math.floor(k/5)*318,720,318,0,0,720,318)})});
const I={};document.querySelectorAll('.s').forEach((c,j)=>{const x=c.getContext('2d');x.imageSmoothingQuality='high';Promise.all(V[j].map(v=>I[v[0]]??=load(D[v[0]].src))).then(im=>loop(V[j][0][2].length,i=>{x.clearRect(0,0,1240,300);V[j].forEach(([k,d,q],a)=>{const m=D[k],f=q[i],s=1.75;x.drawImage(im[a],f%m.c*m.w,((m.four?d>>1:d)*m.rows+Math.floor(f/m.c))*m.h,m.w,m.h,155+a*310-m.ax*s,230-m.ay*s,m.w*s,m.h*s)})}))});
</script></body></html>''')
