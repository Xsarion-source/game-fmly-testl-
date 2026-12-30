export PYTHONDONTWRITEBYTECODE=1 OPENBLAS_NUM_THREADS=1; rm -rf sp
{ for d in 0 1 2 3 4 5 6 7; do echo walk $d 0 12; done; for d in 1 3 5 7; do for f in 0 10 20 30; do echo look $d $f 10; done; echo lie $d 0 10; done; for d in 1 3 5 7; do for f in 0 10; do echo graze $d $f 10; done; done; for d in 1 7; do for f in 0 12; do echo mud $d $f 12; done; done; } | xargs -P4 -L1 timeout 200 python3 -W ignore sprites.py
ls sp | grep -c png
