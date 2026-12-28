#!/bin/bash
# Гость 1 (кудрявый) на модели мальчика: одежда красится на модели (paint.py), голова и руки до локтя — с листа docs/sprites/guest1_turn.webp.
# bash tools/meshy/guest/build.sh <файл.glb мальчика> [позы] [файл обликов, полный путь]   → tests/out/guest/v2/o_<облик>/<поза>_<сторона>.png
set -e; T=$(cd "$(dirname "$0")" && pwd); B=$T/../boy; R=$T/../../..; W=$R/tests/out/guest; mkdir -p $W/v2/tx $W/npm; [ "$1" -ef $W/m.glb ] || cp -f "$1" $W/m.glb; chmod u+w $W/m.glb; cp $B/paint.py $W/; cp $B/*.py $B/snap.js $B/r.html $B/off.json $W/v2/; rm $W/v2/paint.py; cp $T/paint.py $W/v2/guest.py; cp $T/sheet.py $T/head.py $T/shape.py $T/patch.py $T/look.py $T/smooth.py $T/sleeve.py $W/v2/; cd $W; unset NODE_OPTIONS
python3 v2/sheet.py $R/docs/sprites/guest1_turn.webp
S="Image.open('v2/sheet.png')"; sed -i "s#Image.open('/home/user/game-fmly-testl-/docs/sprites/farmer_turn.webp')#$S#" v2/hand.py
sed -i "s/),682,728)/),641,728)/; s/),684,728)/),641,728)/; s/),676,728)/),641,728)/; s/),686,742)/),641,742)/; s/),690,742)/),641,742)/; s/),682,730)/),641,730)/; s/,650,/,616,/g; s/UP=34/UP=10/; s/(88,616,176,822)/(88,616,184,822)/" v2/hand.py   # руки — от локтя: рукав короткий
sed -i "s/sc=float(np.percentile(((Q0-E)@u2)\[sl\],99))/sc=-.016/" v2/pose.py
sed -i "s/^CF=float.*/exec(open('v2\/shape.py').read()); CF=0/" v2/pose.py; sed -i "s/under=lw_&((cl==5)|(cl==6))/under=lw_\&((cl==5)|(cl==6)|(cl==2))/" v2/comp.py
sed -i "s/if q\/\/16==9: continue/if q\/\/16 in(9,): continue/; s/9 if q\/\/16 in(5,6) else 6.5/9 if q\/\/16 in(5,6) else 3 if q\/\/16 in(2,3,8) else 6.5/" v2/comp.py
sed -i "s/vec3(.60,.20,.17)/vec3(.96,.74,.61)/g" v2/r.html   # изнанка рукава — ткань в тени
python3 v2/patch.py
[ -d npm/node_modules/three ] || (cd npm && npm init -y >/dev/null && npm i three >/dev/null)
[ -f base.png ] || python3 - <<'P'
import sys; sys.path.insert(0,'v2'); from glb import G; g=G('m.glb'); j=g.j; m=j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']; b=j['bufferViews'][j['images'][j['textures'][m]['source']]['bufferView']]; import io; from PIL import Image; o=b.get('byteOffset',0); Image.open(io.BytesIO(g.B[o:o+b['byteLength']])).convert('RGB').save('base.png')
P
python3 v2/head.py > v2/head.log & python3 v2/hand.py > v2/hand.log & wait
sed -i "s/exec(open('paint.py').read())/import sys; sys.argv=sys.argv[:1]; exec(open('paint.py').read())/" v2/paint2.py
rm -f v2/smooth.npz; python3 v2/smooth.py > v2/smooth.log; echo "
_i=G.__init__
def _n(s,fn): _i(s,fn); q=np.load('v2/smooth.npz'); s.P,s.N=q['P'],q['N']
G.__init__=_n" >> v2/glb.py
sed -i 's/(20+12\*c,20-12\*c),11/(9+5*c,9-5*c),11/; s/(18,18),17/(9,9),17/' v2/pose.py; python3 v2/pose.py > v2/pose.log
# облики: имя кожа волосы верх штаны обувь шляпа цвет1 цвет2 стороны; без файла — кудрявый как на листе
P=${2:-i0}; if [ -n "$3" ]; then cp "$3" v2/looks.txt; else echo "look FDD1AF 7E4A2F 3FA66B 4170B4 6E7B88 - - - 0,1,2,3,4" > v2/looks.txt; fi; Y=(0 -32 -68 -148 180 148 68 32); J=v2/jobs.txt; : > $J
while read -r n sk hr tp pt sh ht c1 c2 ds; do h=""; [ "$ht" = - ] || h="$ht $c1 $c2"; echo "python3 v2/guest.py $tp $pt $sh v2/$n $sk > v2/$n.log && python3 v2/look.py v2/$n $sk $hr $h" >> $J; done < v2/looks.txt
xargs -P4 -d '\n' -n1 bash -c < $J; : > $J
while read -r n sk hr tp pt sh ht c1 c2 ds; do for d in ${ds//,/ }; do echo "node v2/snap.js $P ${Y[$d]} 10 v2/al_$n $n/" >> $J; done; done < v2/looks.txt
xargs -P4 -d '\n' -n1 bash -c < $J
while read -r n sk hr tp pt sh ht c1 c2 ds; do LOOK=v2/$n python3 v2/comp.py v2/al_$n $P $ds v2/o_$n; done < v2/looks.txt
