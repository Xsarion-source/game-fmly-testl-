#!/bin/bash
# Быстрая проверка мелкого фикса: bash tools/quick.sh tguest shop — сборка, названные тесты (из tests/ и tools/blockout/tests/), старое сохранение (mig) и готовая сборка (release).
# Когда можно, а когда нужна полная — CLAUDE.md, «Деплой». Код выхода 0 — всё прошло.
cd "$(dirname "$0")/.."; [ $# -eq 0 ] && { echo "назови тесты по теме: bash tools/quick.sh tguest shop"; exit 2; }
a=mig; b=""; bad=0
for t in "$@"; do if [ -f tests/$t.js ]; then [ $t = mig ] || a="$a $t"; elif grep -qw -- "$t" tools/blockout/tests/run.sh; then b="$b $t"; else echo "нет теста $t"; exit 2; fi; done
s=$SECONDS
for c in build.js core.js build.js "build.js game"; do o=$(node tools/blockout/$c 2>&1) || { echo "✗ сборка: $c"; echo "$o" | tail -5 | cut -c1-300; exit 1; }; done; echo "сборка $((SECONDS-s))с"
bash tests/run.sh $a || bad=1
[ -z "$b" ] || bash tools/blockout/tests/run.sh $b || bad=1
o=$(node tools/blockout/tests/bootwait.js 2>&1) && echo "✓ bootwait" || { echo "✗ bootwait"; echo "$o" | tail -8 | cut -c1-300; bad=1; }   # медленная сеть: ферма не мелькает перед перезапуском
o=$(node tools/blockout/tests/release.js 2>&1) && echo "✓ release" || { echo "✗ release"; echo "$o" | tail -8 | cut -c1-300; bad=1; }
[ $bad = 0 ] && echo "ВСЁ ПРОШЛО за $((SECONDS-s))с" || echo "ЕСТЬ УПАВШИЕ ($((SECONDS-s))с)"; exit $bad
