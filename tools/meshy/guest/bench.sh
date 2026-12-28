#!/bin/bash
# Гость садится на лавочку (12 кадров, встаёт — те же назад). После build.sh с теми же обликами.
# bash tools/meshy/guest/bench.sh <файл обликов> [высота сиденья в долях модели] [кадры]   → tests/out/guest/v2/s_<облик>/b<кадр>_<сторона>.png
set -e; T=$(cd "$(dirname "$0")" && pwd); L=$(realpath "$1"); cd $T/../../../tests/out/guest; unset NODE_OPTIONS; cp $T/../boy/acts.py v2/acts.py
python3 $T/bench_patch.py; python3 v2/acts.py SEAT=${2:-.42} > v2/acts.log; P=${3:-b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,b10,b11}; Y=(0 -32 -68 -148 180 148 68 32); J=v2/bjobs.txt; : > $J
while read -r n sk hr tp pt sh ht c1 c2 ds; do for d in ${ds//,/ }; do echo "node v2/snap.js $P ${Y[$d]} 10 v2/sl_$n $n/" >> $J; done; done < $L
xargs -P4 -d '\n' -n1 bash -c < $J
while read -r n sk hr tp pt sh ht c1 c2 ds; do LOOK=v2/$n python3 v2/comp.py v2/sl_$n $P $ds v2/s_$n; done < $L
