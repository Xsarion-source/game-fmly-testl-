#!/bin/bash
# Девочка: тело и движение — с модели мальчика (та же GLB, новой не нужно), голова с косичками, кисти и цвета — с docs/sprites/girl_turn.webp (сзади вполоборота — girl_back_r, girl_back_l) → p_man_girl.webp, p_man_girlrun.webp, man.json.
# bash tools/meshy/girl/build.sh <файл.glb мальчика>   — потом собрать болванку. Общие шаги — tools/meshy/boy; своё здесь: paint.py (цвета, подвороты), head.py (голова), off.json (место головы).
set -e; T=$(cd "$(dirname "$0")" && pwd); B=$T/../boy; W=$T/../../../tests/out/girl; rm -rf $W/v2; mkdir -p $W/v2/tx $W/npm; cp "$1" $W/m.glb.new; mv $W/m.glb.new $W/m.glb; chmod u+w $W/m.glb; cp $B/paint.py $W/; cp $B/*.py $B/snap.js $B/r.html $W/v2/; cp $T/head.py $T/off.json $W/v2/; rm $W/v2/paint.py; cp $T/paint.py $W/v2/girl.py; cd $W; unset NODE_OPTIONS
sed -i 's/farmer_turn/girl_turn/' v2/paint2.py v2/hand.py; sed -i 's/(900,650,994,822)/(900,650,1006,822)/' v2/hand.py   # левая кисть вполоборота чуть шире
sed -i 's/(A\[...,2\]<120)/(A[...,2]<150)\&(A[...,0]-A[...,2]>75)/; s/aw\[470:640,:\]=1/aw[560:620,:]=1/' v2/paint2.py   # пряжки светлее, ищем только у нагрудника
[ -d npm/node_modules/three ] || (cd npm && npm init -y >/dev/null && npm i three >/dev/null)
python3 - <<'P'
import sys; sys.path.insert(0,'v2'); from glb import G; g=G('m.glb'); j=g.j; m=j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']; b=j['bufferViews'][j['images'][j['textures'][m]['source']]['bufferView']]; import io; from PIL import Image; o=b.get('byteOffset',0); Image.open(io.BytesIO(g.B[o:o+b['byteLength']])).convert('RGB').save('base.png')
P
for s in head hand girl; do python3 v2/$s.py > v2/$s.log; done; python3 v2/pose.py CUFF=.020 > v2/pose.log
P1=i0,w0,w1,w2,w3,w4,w5,w6,w7,w8,w9,w10,w11; P2=r0,r1,r2,r3,r4,r5,r6,r7,r8,r9,r10,r11; A=0,-32,-68,-148; C=180,32,68,148
(node v2/snap.js $P1 $A 10 v2/al tx/ & node v2/snap.js $P1 $C 10 v2/al tx/ & node v2/snap.js $P2 $A 10 v2/al tx/ & node v2/snap.js $P2 $C 10 v2/al tx/ & wait)
python3 v2/comp.py v2/al $P1,$P2 0,1,2,3,4,5,6,7 v2/o; python3 v2/pack.py $T/../../blockout girl $(cat $B/height.txt)
