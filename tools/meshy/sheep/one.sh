# стадия в своей папке: bash one.sh <шерсть 0…1> <папка>
mkdir -p $2; cd $2; for f in ../*.py ../sh.html ../snap.js ../m.glb ../part.npy ../node_modules; do ln -sfn $f .; done; WOOL=$1 python3 -W ignore paint.py > paint.log
