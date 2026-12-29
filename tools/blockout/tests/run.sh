#!/bin/bash
# Все проверки болванки (≈3 мин): bash tools/blockout/tests/run.sh   — сперва собрать dist (build.js → core.js → build.js).
# Хорошо — у каждой строки [0] и пустой массив ошибок [] в конце; err печатает только ошибки, lim — «за черту 0.0, выше неба 0.0», walks — «не прошло: 0». Место, заданное в тесте числами, после новой расстановки проверить: тест может проходить вхолостую.
cd "$(dirname "$0")/../../.."; mkdir -p tests/out/bl; export NODE_OPTIONS="-r $PWD/tools/blockout/tests/_pre.js"; O=tests/out/bl; rm -f $O/*.txt
r() { for t in "$@"; do a=""; f=$t; [ $t = drag ] && a='&still'; case $t in walks?) a=${t#walks}; f=walks;; tutorland) a=land; f=tutor;; lessonsland) a=land; f=lessons;; mangirl) a=girl; f=manrun;; cowpart) a='24 part'; f=cow;; esac; timeout ${L:-100} node tools/blockout/tests/$f.js $a > $O/$t.txt 2>&1; echo "$t [$?]: $(tail -1 $O/$t.txt | cut -c1-150)"; done; }
r lim   # пять экранов сразу — отдельно, рядом с другими не успевает загрузиться
(r err play taps goods brwalk bakery light sway & r stages layers man pinch live manrun mangirl girl acts helper pen yard2 garden shop stallgo pickup route & r walks0 void3 boatchk & r walks1 swalk drag lots river zonewood pathlv cow cowpart cowwind guests & wait)
L=200; (r tutor & r tutorland & wait); (r lessons & r lessonsland & wait)
grep -h '✗\|не прошло: [1-9]' $O/walks?.txt; exit 0
