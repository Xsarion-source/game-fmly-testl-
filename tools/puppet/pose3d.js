// суставы шага в плоскости (вид сбоку), единицы модели
const fs=require('fs'),vm=require('vm');const c={Math,console,Float32Array};vm.createContext(c);vm.runInContext(fs.readFileSync(''+__dirname+'/../hero/hero.js','utf8')+';this.X={prepare,angles,pose}',c);
const G=JSON.parse(fs.readFileSync(''+__dirname+'/../hero/gait.json'));c.X.prepare(G);const N=+process.argv[2]||8,o=[];
for(let i=0;i<N;i++){const A=c.X.angles('walk',i/N,G),P=c.X.pose(A);o.push({h:P.h,L:P.L.map(v=>[v[0],v[1],v[2]]),legs:A.legs.map(g=>({th:g.th,kn:g.kn,ft:g.ft,to:g.to})),arms:A.arms.map(a=>({a:a.a,e:a.e}))})}
fs.mkdirSync(__dirname+'/../../tests/out/puppet',{recursive:true});fs.writeFileSync(__dirname+'/../../tests/out/puppet/pose3d.json',JSON.stringify({path:G.path,f:o}));
