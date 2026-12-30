# все кадры всех стадий: bash all.sh → w<стадия>/sp
export PYTHONDONTWRITEBYTECODE=1 OPENBLAS_NUM_THREADS=1
n=0; for K in 0 .2 .52 1; do bash one.sh $K w$n; n=$((n+1)); done; rm -rf w?/sp
n=0; for K in 0 .2 .52 1; do for d in 0 1 2 3 4 5 6 7; do echo $K w$n walk $d 0 12; done; for d in 1 3 5 7; do for f in 0 10 20 30; do echo $K w$n look $d $f 10; done; for f in 0 10; do echo $K w$n graze $d $f 10; done; echo $K w$n lie $d 0 10; done; n=$((n+1)); done | xargs -P4 -L1 sh -c 'cd $1; WOOL=$0 timeout 200 python3 -W ignore sprites.py $2 $3 $4 $5 sp 130'
ls w?/sp | grep -c png
