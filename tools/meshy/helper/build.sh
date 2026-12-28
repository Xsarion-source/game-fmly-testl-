#!/bin/bash
# Помощник: тело и движение — с модели мальчика (та же GLB), голова, кисти и цвета — с docs/sprites/helper_<кто>_turn.webp (его делает align.py), шапка — с guest_hats1/2, кто в чём — who.json. → p_man_<кто>.webp, man.json. По ферме помощники только ходят (решение пользователя 28.12); бег — про запас, в tools/meshy/helper/run, в игру не идёт: включить — перенести лист в tools/blockout и запись в man.json
# bash tools/meshy/helper/build.sh <файл.glb мальчика> <кто>   (≈2 мин). DRY=1 — только стойка и пара кадров, в болванку не кладёт
set -e; T=$(cd "$(dirname "$0")" && pwd); B=$T/../boy; export WHO=$2; W=$T/../../../tests/out/$WHO; rm -rf $W/v2; mkdir -p $W/v2/tx $W/npm; cp "$1" $W/m.new; mv -f $W/m.new $W/m.glb; chmod u+w $W/m.glb; cp $B/paint.py $W/; cp $B/*.py $B/snap.js $B/r.html $B/off.json $W/v2/; rm $W/v2/paint.py; cp $T/head.py $W/v2/; cp $T/paint.py $W/v2/helper.py; cd $W; unset NODE_OPTIONS
sed -i "s/farmer_turn/helper_${WHO}_turn/" v2/paint2.py v2/hand.py
sed -i 's/(A\[...,2\]<120)/(A[...,2]<150)\&(A[...,0]-A[...,2]>75)/; s/aw\[470:640,:\]=1/aw[560:620,:]=1/' v2/paint2.py   # пряжки светлее, ищем только у нагрудника
[ -d npm/node_modules/three ] || (cd npm && npm init -y >/dev/null && npm i three >/dev/null)
python3 - <<'P'
import sys; sys.path.insert(0,'v2'); from glb import G; g=G('m.glb'); j=g.j; m=j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']; b=j['bufferViews'][j['images'][j['textures'][m]['source']]['bufferView']]; import io; from PIL import Image; o=b.get('byteOffset',0); Image.open(io.BytesIO(g.B[o:o+b['byteLength']])).convert('RGB').save('base.png')
P
(python3 v2/head.py > v2/head.log & python3 v2/hand.py > v2/hand.log & python3 v2/helper.py > v2/helper.log; wait); python3 v2/pose.py CUFF=.020 > v2/pose.log   # поза меряет манжету по раскраске — после неё
P1=i0,w0,w1,w2,w3,w4,w5,w6,w7,w8,w9,w10,w11; P2=r0,r1,r2,r3,r4,r5,r6,r7,r8,r9,r10,r11; A=0,-32,-68,-148; C=180,32,68,148
[ -n "$DRY" ] && { (node v2/snap.js i0 $A 10 v2/al tx/ & node v2/snap.js i0 $C 10 v2/al tx/ & node v2/snap.js w3 $A 10 v2/al tx/ & wait); python3 v2/comp.py v2/al i0 0,1,2,3,4,5,6,7 v2/o; python3 v2/comp.py v2/al w3 0,1,2,3 v2/o; exit; }
(node v2/snap.js $P1 $A 10 v2/al tx/ & node v2/snap.js $P1 $C 10 v2/al tx/ & node v2/snap.js $P2 $A 10 v2/al tx/ & node v2/snap.js $P2 $C 10 v2/al tx/ & wait)
python3 v2/comp.py v2/al $P1,$P2 0,1,2,3,4,5,6,7 v2/o; python3 v2/pack.py $T/../../blockout $WHO $(cat $B/height.txt) walk; mkdir -p $T/run; [ -f $T/run/man.json ] || echo '{}' > $T/run/man.json; python3 v2/pack.py $T/run $WHO $(cat $B/height.txt) run
