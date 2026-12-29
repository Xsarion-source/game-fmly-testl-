#!/bin/bash
# регрессии: запускать из корня репозитория — bash tests/run.sh; скриншоты падают в tests/out/
cd "$(dirname "$0")/out" 2>/dev/null || { mkdir -p "$(dirname "$0")/out"; cd "$(dirname "$0")/out"; }
fail=0
for t in tday t4bugs tstall tfair2 tprod mig wn2 tut2 teast toil tpig tflow tstage tstorecap tseason tkitchen tresto tresto2 tseam tstation twagon tstshop tspc twine tfish tpal tshadow tsprite tland tguest tseeds tstart tboot; do
  out=$(timeout 600 node ../$t.js 2>&1); code=$?
  last=$(echo "$out" | tail -1)
  if [ $code -ne 0 ] || ! echo "$last" | grep -qE '\[\]$'; then echo "✗ $t"; echo "$out" | tail -5; fail=1; else echo "✓ $t"; fi
done
exit $fail
