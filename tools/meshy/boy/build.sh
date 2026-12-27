#!/bin/bash
# Фермер-мальчик: объёмная модель из Meshy (GLB со скелетом Mixamo) + голова, предплечья и кисти с рисунка docs/sprites/farmer_turn.webp → листы шага и бега для болванки.
# bash tools/meshy/boy/build.sh <файл.glb>   — потом собрать болванку. Самой модели в репозитории НЕТ: он открытый, а персонажей не показываем; файл — у пользователя в Meshy.
set -e; T=$(cd "$(dirname "$0")" && pwd); W=$T/../../../tests/out/boy; mkdir -p $W/v2/tx $W/npm; cp "$1" $W/m.glb; chmod u+w $W/m.glb; cp $T/paint.py $W/; cp $T/*.py $T/snap.js $T/r.html $T/off.json $W/v2/; rm $W/v2/paint.py; cd $W; unset NODE_OPTIONS
[ -d npm/node_modules/three ] || (cd npm && npm init -y >/dev/null && npm i three >/dev/null)
python3 - <<'P'
import sys; sys.path.insert(0,'v2'); from glb import G; g=G('m.glb'); j=g.j; m=j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']; b=j['bufferViews'][j['images'][j['textures'][m]['source']]['bufferView']]; import io; from PIL import Image; o=b.get('byteOffset',0); Image.open(io.BytesIO(g.B[o:o+b['byteLength']])).convert('RGB').save('base.png')
P
python3 v2/head.py | tail -1; python3 v2/hand.py | tail -1; python3 v2/paint2.py; python3 v2/pose.py | head -2
P1=i0,w0,w1,w2,w3,w4,w5,w6,w7,w8,w9,w10,w11; P2=r0,r1,r2,r3,r4,r5,r6,r7,r8,r9,r10,r11; A=0,-32,-68,-148; B=180,32,68,148
(node v2/snap.js $P1 $A 10 v2/al tx/ & node v2/snap.js $P1 $B 10 v2/al tx/ & node v2/snap.js $P2 $A 10 v2/al tx/ & node v2/snap.js $P2 $B 10 v2/al tx/ & wait)
python3 v2/comp.py v2/al $P1,$P2 0,1,2,3,4,5,6,7 v2/o; python3 v2/pack.py $T/../../blockout
