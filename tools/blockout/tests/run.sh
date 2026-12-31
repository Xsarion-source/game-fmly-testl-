#!/bin/bash
# Проверки болванки (≈9 мин): bash tools/blockout/tests/run.sh — все; run.sh shop stallgo — только названные; run.sh failed — только упавшие в прошлый раз. Сперва собрать dist (build.js → core.js → build.js).
# Хорошо — у каждой строки ✓; упавший повторяется один раз отдельно (под нагрузкой бывает сбой). Весь вывод теста — tests/out/bl/<имя>.txt. Место, заданное в тесте числами, после новой расстановки проверить: тест может проходить вхолостую.
cd "$(dirname "$0")/../../.."; mkdir -p tests/out/bl; export NODE_OPTIONS="-r $PWD/tools/blockout/tests/_pre.js" O=tests/out/bl
one() { local t=$1 a="" f=$1 s=$SECONDS c l good=1; case $t in drag) a='&still';; walks?) a=${t#walks}; f=walks;; tutorland) a=land; f=tutor;; lessonsland) a=land; f=lessons;; mangirl) a=girl; f=manrun;; cowpart) a='24 part'; f=cow;; esac
  timeout ${L:-100} node tools/blockout/tests/$f.js $a > $O/$t.txt 2>&1; c=$?; l=$(tail -1 $O/$t.txt)
  [ $c = 0 ] || good=0; grep -qE '✗|не прошло: [1-9]' $O/$t.txt && good=0
  case $t in err) [ -z "$l" ] || good=0;; lim) grep -qF 'за черту 0.0, выше неба 0.0' <<< "$l" || good=0;; *) [[ $l == *'[]' ]] || good=0;; esac
  R="$t [$c] $((SECONDS-s))с: ${l:0:150}"; [ $good = 1 ]; }
job() { if one $1; then echo "✓ $R"; else echo $1 >> $O/.again; fi; }
export -f one job; : > $O/.again
q() { n=$1; shift; echo "$@" | tr ' ' '\n' | xargs -P $n -I{} bash -c 'job {}'; }
fin() { local F="" t; for t in $(cat $O/.again); do if one $t; then echo "✓ $R (со второго раза)"; else echo "✗ $R"; grep -E '✗|не прошло|\["' $O/$t.txt | head -5 | cut -c1-300; F="$F $t"; fi; done; echo $F > $O/.failed; [ -z "$F" ]; exit; }
export L=200
if [ $# -gt 0 ]; then l="$*"; [ "$1" = failed ] && l=$(cat $O/.failed 2>/dev/null); [ -z "$l" ] && { echo "упавших нет"; exit 0; }; q 2 $l; fin; fi
q 1 lim smooth   # smooth меряет частоту кадров — тоже без соседей; пять экранов сразу — отдельно, рядом с другими не успевает загрузиться
q 3 err taps walks0 play stages void3 goods layers walks1 brwalk man swalk bakery pinch drag live light manrun lots mangirl sway girl river acts zonewood helper helperpace helperhome seller pathlv pen pigs queue cow yard2 cowpart sheep hen garden cowwind shop guests fair stallgo boatchk pickup route
q 2 tutor tutorland lessons lessonsland
fin
