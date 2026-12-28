#!/bin/bash
# Действия фермера: сбор рукой, посев с мешочком, посадка на землю. bash tools/meshy/boy/acts.sh boy|girl   — после build.sh этого фермера (нужна папка tests/out/<кто> с моделью); ≈2 мин. Мешочек — tools/meshy/boy/bag.png. На лавочку (для гостей): acts.sh <кто> bench [высота сиденья в долях модели, .26] → v2/ob, листа в игре пока нет
set -e; T=$(cd "$(dirname "$0")" && pwd); W=$T/../../../tests/out/$1; cd $W; unset NODE_OPTIONS; cp $T/{acts,comp,pack}.py $T/bag.png v2/
[ "$2" = bench ] && { python3 v2/acts.py SEAT=${3:-.26} $([ $1 != boy ] && echo CUFF=.020) > v2/acts.log; rm -rf v2/tb v2/ob; B=$(echo b{0..11} | tr ' ' ,); node v2/snap.js $B 32,68 10 v2/tb tx/; python3 v2/comp.py v2/tb $B 7,6 v2/ob; rm -rf v2/tb; echo ГОТОВО; exit; }
python3 v2/acts.py $([ $1 != boy ] && echo CUFF=.020) > v2/acts.log; rm -rf v2/ta v2/oa; mkdir -p v2/ta v2/oa
S=$(echo s{0..11} | tr ' ' ,); C=$(echo c{1..6} t{0..7} | tr ' ' ,); Z=$(echo z{0..13} | tr ' ' ,)
(node v2/snap.js $C 0,-32,-68,-148 10 v2/ta tx/ & node v2/snap.js $C 180,32,68,148 10 v2/ta tx/ & node v2/snap.js $S 0,-32,-68,-148 10 v2/ta tx/ & (node v2/snap.js $S 180,32,68,148 10 v2/ta tx/; node v2/snap.js $Z -32,32 10 v2/ta tx/) & wait)
python3 v2/comp.py v2/ta $Z 1,7 v2/oa; python3 v2/comp.py v2/ta $C,$S 0,1,2,3,4,5,6,7 v2/oa; python3 v2/pack.py $T/../../blockout $1 $(cat $T/height.txt) acts; rm -rf v2/ta; echo ГОТОВО
