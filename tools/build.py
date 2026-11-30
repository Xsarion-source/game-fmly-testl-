# сборка артефакта: <title>…</head> + тело; ссылки на файлы приложения (иконки, манифест) артефакту не нужны
# запуск из корня репозитория: python3 tools/build.py → dist/farm.html
import os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(root, 'index.html')).read()
head = s[s.index('<title>'):s.index('</head>')]
head = '\n'.join(l for l in head.split('\n') if not re.search(r'manifest|apple-touch-icon|rel="icon"|экране «Домой»', l))
body = s[s.index('<body>') + 6:s.index('</body>')]
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
open(os.path.join(root, 'dist', 'farm.html'), 'w').write(head + body)
print('built', len(head + body))
