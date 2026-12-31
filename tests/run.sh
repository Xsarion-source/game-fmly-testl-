#!/bin/bash
# регрессии, из корня репозитория: bash tests/run.sh — все; bash tests/run.sh tguest tstall — только названные;
# bash tests/run.sh failed — только упавшие в прошлый раз. Идут по P=3 сразу; упавший повторяется один раз отдельно (под нагрузкой бывает сбой).
# Скриншоты падают в tests/out/
cd "$(dirname "$0")"; mkdir -p out; cd out
# самые долгие — первыми; tsprite разбит по этапам игры (LVS), они друг от друга не зависят
ALL="tsprite:lv31 tsprite:lv24 tsprite:lv18 tut2 tseam tsprite:lv12 tsprite:lv7 tsprite:lv3 tday t4bugs tstall tdrag tfair2 tprod mig wn2 teast toil tpig tflow tstage tstorecap tseason tkitchen tresto tresto2 tstation twagon tstshop tspc twine tfish tpal tshadow tland tguest tseeds tstart tboot tfeedmill torder"
one() { case $1 in *:*) export LVS=${1#*:};; *) unset LVS;; esac; out=$(timeout 600 node ../${1%%:*}.js 2>&1) && echo "$out" | tail -1 | grep -qE '\[\]$'; }
job() { s=$SECONDS; if one $1; then echo "✓ $1 (${SECONDS}с)"; else echo $1 >> .again; fi; }
export -f one job
list=${*:-$ALL}; [ "$1" = failed ] && { list=$(cat .failed 2>/dev/null); [ -z "$list" ] && { echo "упавших нет"; exit 0; }; }
for t in $list; do [ -f ../${t%%:*}.js ] || { echo "нет теста $t"; exit 2; }; done
: > .again; echo $list | tr ' ' '\n' | xargs -P "${P:-3}" -I{} bash -c 'job {}'
: > .failed
for t in $(cat .again); do if one $t; then echo "✓ $t (со второго раза)"; else echo "✗ $t"; echo "$out" | tail -5 | cut -c1-600; echo $t >> .failed; fi; done
[ ! -s .failed ]
