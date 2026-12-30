# все кадры трёх птиц (~5 мин): bash all.sh <папка с henm roosterm chickm>
cd $1; export PYTHONPATH=. PYTHONDONTWRITEBYTECODE=1 OPENBLAS_NUM_THREADS=1; D8="0 1 2 3 4 5 6 7"; D4="1 3 5 7"
{ for d in $D8; do echo henm walk $d 0 16; echo roosterm walk $d 0 16; echo chickm run $d 0 12; done
for d in $D4; do for b in henm roosterm chickm; do echo $b peck $d 0 20; echo $b look $d 0 20; echo $b look $d 20 20; echo $b lie $d 0 10; done; echo roosterm crow $d 0 30; done
for d in 1 7; do echo henm nest $d 0 20; echo henm nest $d 20 20; done; } | xargs -P4 -L1 sh -c 'cd $0 && timeout 400 python3 -W ignore sprites.py $1 $2 $3 $4'
for b in henm roosterm chickm; do echo $b $(ls $b/spC | wc -l); done
