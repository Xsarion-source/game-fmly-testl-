import json,subprocess,sys; from poses import *; from rig import K
open('w.json','w').write(json.dumps([(run if K=='chick' else walk)(i/16) for i in range(16)]))
s=open('foot.js').read(); r=[json.loads(l) for l in subprocess.run(['node','foot.js'],capture_output=True,text=True).stdout.splitlines() if l[0]=='{'][1:]
print(K,' '.join(''.join(k if q[k][1]<.04 else '-' for k in 'LR') for q in r),'| обе в воздухе:',sum(min(q['L'][1],q['R'][1])>.04 for q in r),'| подъём',max(q['L'][1] for q in r),max(q['R'][1] for q in r))
