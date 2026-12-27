#!/bin/bash
# Схема открытий фермы: данные из игры → tests/out/schema.html (публикуется артефактом)
set -e; cd "$(dirname "$0")/../.."; mkdir -p tests/out
node tools/schema/dump.js "$PWD/src/index.html" tests/out/schema-game.json
python3 tools/schema/data.py tests/out/schema-game.json > tests/out/schema-data.json
python3 - <<'PY'
import re
p = open('tools/schema/page.html', encoding='utf-8').read()
b = re.search(r"const BUILD = '([^']+)'", open('src/index.html', encoding='utf-8').read()).group(1)
p = p.replace('__DATA__', open('tests/out/schema-data.json', encoding='utf-8').read().strip()).replace('__BUILD__', b)
open('tests/out/schema.html', 'w', encoding='utf-8').write(p)
PY
echo "tests/out/schema.html"
