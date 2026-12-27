// выбор фермера в профиле настоящим кликом: мальчик → девочка; картинка девочки грузится, только когда её выбрали; после перезагрузки — сразу она, мальчик не грузится; за прилавком — тоже она
require('./_srv.js')(['girl'], async (n, T) => {
  const F = JSON.parse(require('fs').readFileSync('dist/art.json')), f = k => F.find(f => f[3] === `man.${k}.img`)[0], got = new Set(), who = () => T.ev('MAN.who'), until = async w => { for (let i = 0; i < 80 && await who() !== w; i++) await T.p.waitForTimeout(100); return who(); };
  T.p.on('request', r => got.add(r.url().split('/').pop().slice(0, 10))); const has = k => got.has(f(k));
  await T.open('lv31'); T.ok('сначала мальчик: ' + await until('boy'), await who() === 'boy'); T.ok('девочка загрузилась зря', !has('girl') && !has('girlrun'));
  await T.ev('openLook()'); await T.p.waitForTimeout(500); await T.p.locator('.pf-two button', { hasText: 'Девочка' }).click(); T.ok('не сменился на девочку', await until('girl') === 'girl'); await T.p.screenshot({ path: 'tests/out/girl_look.jpg', type: 'jpeg', quality: 85 });
  await T.ev('closeNight();save()'); got.clear(); await T.p.evaluate(() => { location.hash = '#play&keep'; }); await T.p.reload(); await T.p.waitForFunction(() => window.BLK && window.EV, null, { timeout: 45000 }); T.ok('после перезагрузки грузился мальчик', !has('boy') && !has('boyrun')); T.ok('после перезагрузки не девочка', await until('girl') === 'girl');
  await T.ev('openLook()'); await T.p.waitForTimeout(500); await T.p.locator('.pf-two button', { hasText: 'Мальчик' }).click(); T.ok('не вернулся мальчик', await until('boy') === 'boy');
  T.ok('за прилавком не девочка', await T.ev(`(()=>{S.farmer.girl=true;let k;const d=manDraw;manDraw=(im)=>{k=im};const r=manStand({x:0,y:0},7);manDraw=d;return r&&k===MAN.im.girl})()`)); return 'выбор, загрузка, прилавок';
});
