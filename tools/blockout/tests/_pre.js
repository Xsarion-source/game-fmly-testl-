// NODE_OPTIONS="-r .../_pre.js": картинки болванки лежат файлами рядом — с file:// хрому нужно разрешение
const pw=require('/home/user/game-fmly-testl-/node_modules/playwright'.replace(/.*/,m=>{try{require.resolve(m);return m}catch{return 'playwright'}})),l=pw.chromium.launch.bind(pw.chromium);pw.chromium.launch=(o={})=>l({...o,args:[...(o.args||[]),'--allow-file-access-from-files']});
