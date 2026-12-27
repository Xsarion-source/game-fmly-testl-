// снимок модели с нужных сторон: node walk.js <фазы> <углы> <высота камеры>; m=0 — цвет с мягкой тенью, m=1 — нормали и глубина для контура
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const s=http.createServer((q,r)=>{const f=path.join(process.cwd(),decodeURI(q.url.split('?')[0]));if(!f.startsWith(process.cwd())||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',String(e).slice(0,300)));p.on('console',e=>e.type()=='error'&&console.log(e.text().slice(0,300)));
await p.goto(`http://127.0.0.1:${s.address().port}/walk.html`);await p.waitForFunction('window.ready',null,{timeout:90000});
const F=process.argv[2].split(','),Y=process.argv[3].split(',').map(Number),EL=+(process.argv[4]||12);
for(const f of F){await p.evaluate(f=>load(f),f);for(const y of Y)for(const m of [0,1]){const d=await p.evaluate(([y,e,m])=>shot(y,e,m),[y,EL,m]);fs.writeFileSync(`sh/${f}_${y}_${m}.png`,Buffer.from(d.split(',')[1],'base64'))}}
await b.close();s.close()});
