from PIL import Image; import base64,io,json
b64=lambda o,q:(lambda b:(o.save(b,'WEBP',quality=q,method=5),base64.b64encode(b.getvalue()).decode())[1])(io.BytesIO())
BG=(183,154,102); CW,CH=170,160; css=h=''
def strip(d,b,k,cls,ms):   # 4 стороны рядом, кадры вниз
    global css
    M=json.load(open(d+'/birds.json'))[f'{b}_{k}']; S=Image.open(f'{d}/p_{b}_{k}.webp').convert('RGBA'); s=(130 if b!='chick' else 100)/M['u']; ds=[7,1,3,5] if M['dirs']==8 else [3,0,1,2] if M['dirs']==4 else [1,0]; n=M['n']; Q=list(range(n))+([n-1]*16 if k=='lie' else []); n=len(Q); H=CH if b!='chick' else 130; o=Image.new('RGB',(CW*4,H*n),BG)
    for i in range(n):
        for q,r in enumerate(ds):
            x,y=Q[i]%M['c']*M['w'],(r*M['rows']+Q[i]//M['c'])*M['h']; f=S.crop((x,y,x+M['w'],y+M['h'])); f=f.resize((round(M['w']*s),round(M['h']*s)),3); cx=(CW*q+CW//2) if len(ds)==4 else CW*(1+2*q); cy=round(H*(.62 if k=='nest' else .86))
            if k=='nest':
                N=json.load(open(d+'/birds.json'))['nest']; g=Image.open(d+'/p_nest.webp').convert('RGBA'); t=.87; g=g.resize((round(g.width*t),round(g.height*t)),3); w=g.width//2; gx,gy=round(cx-N['ax']*t),round(cy-N['ay']*t); A=g.crop((0,0,w,g.height)); B=g.crop((w,0,2*w,g.height)); o.paste(A,(gx,H*i+gy),A)
                z=1.1 if d=='packC' else 1; e=f.resize((round(f.width*z),round(f.height*z)),3); o.paste(e,(round(cx-M['ax']*s*z),H*i+round(cy-M['ay']*s*z+(8 if z>1 else -5))),e); o.paste(B,(gx,H*i+gy),B)
            else: o.paste(f,(round(cx-M['ax']*s),H*i+round(cy-M['ay']*s)),f)
    css+=f".{cls}{{aspect-ratio:{CW*4}/{H};background-image:url(data:image/webp;base64,{b64(o,88)});background-size:100% {n*100}%;animation:roll {n*ms}ms steps({n},jump-none) infinite}}\n"
print(json.load(open('packC/birds.json'))['nest'])
O='../../tools/blockout'; B=(('Курица','hen',(('walk','Идёт',60),('peck','Клюёт',80),('look','Оглядывается',100),('nest','Сидит в гнезде',100),('lie','Спит',130))),('Петух','rooster',(('walk','Идёт',60),('peck','Клюёт',80),('look','Оглядывается',100),('crow','Кукарекает',90),('lie','Спит',130))),('Цыплёнок','chick',(('run','Бежит',30),('peck','Клюёт',80),('look','Оглядывается',100),('lie','Спит',130))))
for T,b,A in B:
    h+=f'<h2>{T}</h2>\n'
    for j,(k,t,ms) in enumerate(A):
        if k=='nest': strip('pack351',b,k,f'o{b[0]}',ms); h+=f'<figure><figcaption>{t} — сейчас в игре</figcaption><div class="s o{b[0]}" role="img" aria-label="{T}, как сейчас"></div></figure>\n'
        strip('packC',b,k,f'{b[0]}{k}',ms); h+=f'<figure><figcaption>{t}{" — исправлено" if k=="nest" else ""}</figcaption><div class="s {b[0]}{k}" role="img" aria-label="{T}: {t.lower()}"></div></figure>\n'
F=[]
for a in range(3):
    g=Image.new('RGB',(720*5,318*8))
    for i in range(40): g.paste(Image.open(f'film/{a*40+i:03}.jpg').crop((0,24,1440,660)).resize((720,318),1),(i%5*720,i//5*318))
    F.append(b64(g,80))
po=b64(Image.open('film/000.jpg').crop((0,24,1440,660)).resize((720,318),1),85)
open('birds_page.html','w').write('''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Куры в движении</title><meta name="claude:search" content="Показ новой раскраски курицы, петуха и цыплёнка в движении: живой дворик из игры и полосы движений с четырёх сторон, рядом с прежним видом. Анимация для игры-фермы."><style>
:root{color-scheme:light}body{margin:0;background:#E9D9B4;color:#3d2a1a;font:600 17px/1.35 system-ui,sans-serif}main{max-width:820px;margin:0 auto;padding:16px}h1{font-size:24px;margin:4px 0 12px}h2{font-size:21px;margin:28px 0 8px}figure{margin:0 0 14px}figcaption{margin-bottom:4px}.s{width:100%;border-radius:10px}canvas{display:block;width:100%;aspect-ratio:720/318;border-radius:10px;background:#B79A66 url(data:image/webp;base64,'''+po+''') 0 0/100% 100%}
@keyframes roll{from{background-position:0 0}to{background-position:0 100%}}
'''+css+'''</style></head><body><main><h1>Куры в движении</h1>
<figure><figcaption>Дворик в игре</figcaption><canvas id="y" width="720" height="318" role="img" aria-label="Куры, петух и цыплята гуляют по дворику"></canvas></figure>
'''+h+'''</main><script>
const src='''+json.dumps(F)+''';const x=document.getElementById('y').getContext('2d');
Promise.all(src.map(s=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>ok(m);m.onerror=no;m.src='data:image/webp;base64,'+s}))).then(im=>{let l=-1;const go=t=>{const i=Math.floor(t/80)%120;if(i!==l){l=i;const k=i%40;x.drawImage(im[Math.floor(i/40)],k%5*720,Math.floor(k/5)*318,720,318,0,0,720,318)}requestAnimationFrame(go)};requestAnimationFrame(go)});
</script></body></html>''')
