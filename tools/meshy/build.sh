#!/bin/bash
# Объёмная модель (GLB из Meshy) → лист фермера для болванки: 8 сторон × 12 фаз шага и стойка, с контуром.
# bash tools/meshy/build.sh <файл.glb> <имя> <длина шага в ростах>   — потом собрать болванку
set -e; T=$(cd "$(dirname "$0")" && pwd); W=$T/../../tests/out/meshy; mkdir -p $W/sh $W/out $W/npm; cd $W; unset NODE_OPTIONS
cp "$1" m.glb; chmod u+w m.glb; cp $T/walk.html .; [ -d npm/node_modules/three ] || (cd npm && npm init -y >/dev/null && npm i three >/dev/null)
python3 -I $T/load.py; python3 $T/rig.py | cut -c1-120; Y=0,315,270,225,180,135,90,45
(node $T/walk.js s,0,1,2,3 $Y 14 & node $T/walk.js 4,5,6,7 $Y 14 & node $T/walk.js 8,9,10,11 $Y 14 & wait)
(for f in s,0,1,2 3,4,5 6,7,8 9,10,11; do python3 $T/ink.py $f & done; wait)
python3 $T/pack.py "$2" "$3" $T/../blockout
