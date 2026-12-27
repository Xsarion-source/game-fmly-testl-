# Собирает данные для схемы открытий: из игры (dump.js → game.json) и карты улучшений (tools/upmap, D: дни бота, события уровней)
import json, re, sys
G = json.load(open(sys.argv[1]))
up = open('tools/upmap/index.html', encoding='utf-8').read()
D = json.loads(re.search(r'const D = (\{.*?\});\n', up, re.S).group(1))
src = open('src/index.html', encoding='utf-8').read()
UP_LVL = {k: int(v) for k, v in re.findall(r'(\w+): (\d+)', re.search(r'const UP_LVL = \{([^}]*)\}', src).group(1))}
UP_LVLS = {k: json.loads(v) for k, v in re.findall(r'(\w+): (\[[^\]]*\])', re.search(r'const UP_LVLS = \{(.*?)\};', src).group(1))}
SIM = {u['k']: u['sim'] for u in D['ups']}
NMAX = {'coop': 8, 'barn': 9, 'cozy': 5}
ups = {}
for k, u in G['ups'].items():
    n = NMAX.get(k) or next((x['n'] for x in D['ups'] if x['k'] == k), len(u['t']))
    if k in ('store', 'giftwrap', 'truffle'): n = 1
    if k in ('fert', 'bench'): n = 5
    if k == 'land': n = 4
    lv = UP_LVLS.get(k) or [UP_LVL.get(k, 1)] + [None] * (n - 1)
    sim = SIM.get(k, [])
    ups[k] = {'name': u['name'], 'ico': u['ico'], 'need': u['needText'],
              't': [{'c': t['c'], 'd': t['d'], 'L': lv[i] if i < len(lv) else None, 'sim': sim[i] if i < len(sim) else None} for i, t in enumerate(u['t'][:n])]}
ups['oilpress']['ico'] = '🫗'
out = {'ups': ups, 'crops': G['crops'], 'rec': G['rec'], 'xp': G['lvlxp'], 'levels': [{'L': l['L'], 'day': l['day'], 'ev': l['ev']} for l in D['levels']]}
print(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
