// node v2/snap.js <позы i0,w0…> <углы> <высота> <папка> [папка текстур]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),D=process.cwd();
const s=http.createServer((q,r)=>{const f=path.join(D,decodeURI(q.url.split('?')[0]));if(!f.startsWith(D)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',String(e).slice(0,300)));p.on('console',e=>e.type()=='error'&&console.log(e.text().slice(0,300)));
const [F,Y,EL,O,TX]=process.argv.slice(2);await p.goto(`http://127.0.0.1:${s.address().port}/v2/r.html${TX?'?t='+TX:''}`);await p.waitForFunction('window.ready',null,{timeout:60000});
fs.mkdirSync(O,{recursive:true});
for(const f of F.split(',')){await p.evaluate(f=>load(f),f);for(const y of Y.split(',').map(Number))for(const m of [0,1,2,3]){const d=await p.evaluate(([y,e,m])=>shot(y,e,m),[y,+EL,m]);fs.writeFileSync(`${O}/${f}_${y}_${m}.png`,Buffer.from(d.split(',')[1],'base64'))}}
await b.close();s.close()});
