const path=require('path'),fs=require('fs');
const GAME='file://'+path.resolve(process.argv[2]);
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto(GAME);await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const out={ups:{},crops:[],rec:{},lvlxp:[]};
 const up0=JSON.parse(JSON.stringify(S.up));
 Object.assign(S.up,{coop:5,barn:3,clear:2,mill:1,dairy:1,dhouse:1,store:1,land:4,grove:1,east:1,fold:1,sty:1,slots:3,bakery:1,floral:1,nests:1,milker:1,house:1});
 for(const k in UPGRADES){const u=UPGRADES[k];const n=Math.max(1,u.max||1);const t=[];
  for(let l=0;l<12;l++){const sv=S.up[k];S.up[k]=l;let d='',c=null;try{d=u.desc(l)}catch(e){d=''}try{c=u.cost(l)}catch(e){}S.up[k]=sv;if(c==null||isNaN(c))break;t.push({c,d});}
  out.ups[k]={name:u.name,ico:u.ico,needText:u.needText||'',t};}
 for(const c of CROPS)out.crops.push({id:c.id,name:c.name,e:c.e,lvl:c.lvl,unlock:c.unlockCost,seed:c.seed,price:c.price,grow:c.grow});
 for(const k in RECIPE_LV)out.rec[k]=Object.entries(RECIPE_LV[k]).map(([r,l])=>({l,e:GOODS[r].e,name:GOODS[r].name,price:GOODS[r].price}));
 for(let L=1;L<=35;L++)out.lvlxp.push(LVL_XP(L));
 out.FUTURE=FUTURE.map(z=>({name:z.name,key:z.key||null}));
 return out;});
fs.writeFileSync(process.argv[3],JSON.stringify(r));await b.close();})();
