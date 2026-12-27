#!/bin/bash
# Ходьба фермера из листа docs/sprites/farmer_turn.webp: вырезки + суставы шага → tools/blockout/p_man_boy.webp, man.json
cd "$(dirname "$0")" && node pose3d.js 12 && python3 crops.py || exit 1
for v in f0 f45 f135 f180; do python3 view.py $v 0,1,2,3,4,5,6,7,8,9,10,11 & done; wait
python3 side.py 12 0,1,2,3,4,5 & python3 side.py 12 6,7,8,9,10,11 & wait
python3 pack.py
