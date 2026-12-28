// постройка на всех уровнях, склейкой: node levels.js [house stall …] → tests/out/s3_<группа>.jpg (уровни меняются на ходу, как при покупке)
const srv = require('./_srv.js'), fs = require('fs'), { execFileSync } = require('child_process'), G = {   // группа: улучшение, уровни, блок карты, масштаб, размер кадра
  bakery: ['bakery', [0, 1], 'Пекарня', 1, 480, 440], house: ['house', [0, 1, 2], 'Дом', .7, 430, 430], stall: ['sign', [0, 1, 2, 3, 4, 5], 'Лавка', 1.3, 330, 330], slots: ['slots', [0, 1, 2, 3, 4, 5], 'Лавка', 1.3, 330, 330], yard: ['yard', [0, 1, 2], 'Загон кур', 1, 480, 400],
  ads: ['ads', [0, 1, 2, 3, 4], 'Рекламный щит', 1, 330, 330], fert: ['fert', [0, 1, 2, 3, 4, 5], 'Бак удобрений', 1.4, 240, 240], cozy: ['cozy', [0, 1, 2], 'Дом', .6, 480, 430], coop: ['coop', [0, 1, 4], 'Курятник', 1, 480, 400],
  pasture: ['pasture', [0, 1, 2, 3], 'Пастбище', 1, 500, 440], butcher: ['butcher', [0, 1], 'Коровник', 1, 480, 440], dhouse: ['dhouse', [0, 1], 'Молочный дом', 1, 480, 440], greenhouse: ['greenhouse', [1, 2, 3, 4], 'Теплица', 1, 500, 440],
  orchard: ['orchard', [0, 1, 2], 'Деревья', .5, 560, 440], grove: ['grove', [0, 1, 2, 3], 'Цветник 1', .42, 800, 500], hive: ['hive', [0, 1, 2, 3, 4], 'Ульи', .8, 480, 400], press: ['press', [0, 1, 3], 'Пресс', 1, 480, 440], floral: ['floral', [0, 1, 3], 'Букеты', 1, 480, 440],
  fold: ['fold', [0, 1, 2, 3], 'Загон овец', .9, 520, 440], east: ['east', [0, 1, 2, 3], 'Поле: полоса 2', .42, 840, 500] };
const D = 'tests/out/s3'; fs.mkdirSync(D, { recursive: true }); const W = process.argv.slice(2), exit = process.exit;
process.exit = c => { for (const k of W.length ? W : Object.keys(G)) execFileSync('python3', ['-c', `import sys
from PIL import Image
I=[Image.open(f).convert('RGB') for f in sys.argv[2:]];c=min(4,len(I));w,h=I[0].size;o=Image.new('RGB',(c*w,-(-len(I)//c)*h))
for i,m in enumerate(I):o.paste(m,(i%c*w,i//c*h))
o.save(sys.argv[1],quality=88)`, `tests/out/s3_${k}.jpg`, ...G[k][1].map(v => `${D}/${k}_${v}.png`)]); exit(c); };
srv((W.length ? W : Object.keys(G)).map(k => 'lv7&g=' + k), async (n, { p, ev, open }) => {
  await open(n); const k = n.split('g=')[1], [key, ls, it, z, w, h] = G[k]; await p.addStyleTag({ content: 'body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
  await ev('{closeNight();step=()=>{};updateCam=()=>{};clampCam=()=>{};camFree=true}');
  for (const v of ls) {
    await ev(`{S.up.${key}=${v};if('${k}'==='grove')syncFl();if('${k}'==='fold')updateSheep(.01);if('${k}'==='hive'){S.up.grove=1;S.night=false}if('${k}'==='yard')S.coop.extra=${2 * v};if('${k}'==='pasture')S.up.barn=${3 + 2 * v};syncHens();if('${k}'==='greenhouse'){S.gh=[];syncGh();S.gh.forEach((p,i)=>{p.crop=GH_CROPS[i%4];p.prog=[1,.8,.5,.1][(i+${v})%4]});if(${v}===4)S.gh[1].crop=null}freshWorld();cowsState.length=0;syncCows();const r=R(itemOf('${it}'+(${v}>2&&'${k}'==='greenhouse'?' 2':''))),a=iso((r[0]+r[2])/2,(r[1]+r[3])/2);zoom=${z};cam.x=a.x;cam.y=a.y-30;lastDraw=-1e9;drawSig=NaN}`);
    await p.waitForTimeout(900); await ev('{lastDraw=-1e9;drawSig=NaN}'); await p.waitForTimeout(250); await p.screenshot({ path: `${D}/${k}_${v}.png`, clip: { x: 422 - w / 2, y: 260 - h / 2, width: w, height: h } }); }
  return 'снято ' + ls.length; });
