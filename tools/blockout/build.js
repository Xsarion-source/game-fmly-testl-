// node tools/blockout/build.js → dist/blockout.html (копия игры в одном состоянии; здания — блоки по docs/map/layout.js)
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
let s = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const L = require(path.join(root, 'docs/map/layout.js'));
const save = JSON.parse(fs.readFileSync(path.join(root, 'tests/fixtures/stages/lv31.json'), 'utf8'));
save.tut = { done: 1 }; save.seenBuild = (s.match(/const BUILD = '([^']+)'/) || [])[1]; save.started = true; save.night = false; save.t = 40;
const rep = (a, b) => { if (!s.includes(a)) throw new Error('нет: ' + a); s = s.split(a).join(b); };
rep('const walkable = (x, y) =>', 'let walkable = (x, y) =>');
rep('function findPath(', 'var findPath = function findPath0(');
rep("farm-save-v1", "farm-blockout-v1");
const inj = fs.readFileSync(path.join(__dirname, 'inject.js'), 'utf8').replace('/*LAYOUT*/{}', JSON.stringify(L));
const pre = `<script>try{localStorage.setItem('farm-blockout-v1',${JSON.stringify(JSON.stringify(save))})}catch(e){}</script>`;
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>' + inj + '</script>' + s.slice(i);
const b = s.indexOf('<body>') + 6; s = s.slice(0, b) + pre + s.slice(b);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/blockout.html'), s);
console.log('built', s.length);
