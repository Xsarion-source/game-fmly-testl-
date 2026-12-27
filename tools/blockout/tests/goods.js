// картинки товаров в болванке: приходят после запуска, стоят во всех окнах, призовые — не как обычные
const {chromium}=require('playwright');(async()=>{const errs=[],b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));
const ok=(c,m)=>{console.log(c?'✓':'✗',m);if(!c)errs.push(m)};
await p.goto('file://'+require('path').resolve(__dirname,'../../../dist/blockout.html')+'#play&max');await p.waitForFunction(()=>iconVer===1,null,{timeout:70000});
const r=await p.evaluate(async()=>{openStore();await new Promise(f=>setTimeout(f,500));const im=[...document.querySelectorAll('img.ic')].filter(i=>GOODS_E.has(ICON_ALIAS[i.alt]||i.alt)),web=u=>u.startsWith('data:image/webp');
return {n:im.length,old:im.filter(i=>!web(i.src)).map(i=>i.alt),none:Object.keys(GOODS).filter(g=>!web(iconURL(GOODS[g].e))),twin:Object.keys(GOODS).length-new Set(Object.values(GOODS).map(g=>iconURL(g.e))).size,sp:['pumpkin','corn','strawberry','cheese'].filter(k=>SPECIAL[k].e!==GOODS['sp_'+k].e)}});
ok(r.n>20&&!r.old.length,'склад — картинками: '+r.n+' '+r.old);ok(!r.none.length,'картинка есть у каждого товара '+r.none);ok(!r.twin&&!r.sp.length,'все картинки разные, призовые — свои');
await p.screenshot({path:'tests/out/bl/goods.png'});await b.close();console.log(JSON.stringify(errs))})();
