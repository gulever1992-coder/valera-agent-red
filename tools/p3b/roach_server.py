# Сервер «Редактора таракана» (tools/p3b/editor.html). Порт 18804. Запуск из корня игры: py tools/p3b/roach_server.py
# POST /save  {data, images: {имя: dataURL}} -> js/roach3_data.js, assets/l3/roach3/<имя>.png (+ копия в art_src/l3boss/roach3/src)
# POST /shot  {name, url} -> art_src/l3boss/roach3/_shots/<name>
# POST /build -> optimize_assets.py + поднять G.VER и ?v=; ответ {ok, log, ver}
import base64, json, os, re, subprocess, http.server

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
IMG = os.path.join(ROOT, 'assets', 'l3', 'roach3'); SRC = os.path.join(ROOT, 'art_src', 'l3boss', 'roach3', 'src')
HEAD = ('// Риг таракана ур.3. Пишет редактор tools/p3b/editor.html (сервер tools/p3b/roach_server.py); первичная сборка — tools/p3b/build_roach3.py.\n'
        '// Части — assets/l3/roach3/<img>.png; кости в координатах исходника (1188x763); анимации: k{кость:[[t,угол,dx,dy,масштаб]]}.\n')
NAME = re.compile(r'[A-Za-z0-9_-]+')


def dataurl(u): return base64.b64decode(u.split(',', 1)[1])


def bump():
    eng = os.path.join(ROOT, 'js', 'engine.js'); idx = os.path.join(ROOT, 'index.html')
    s = open(eng, encoding='utf-8').read(); m = re.search(r"VER: '(\d+)'", s); old = m.group(1); new = str(int(old) + 1)
    open(eng, 'w', encoding='utf-8').write(s.replace("VER: '%s'" % old, "VER: '%s'" % new, 1))
    h = open(idx, encoding='utf-8').read(); open(idx, 'w', encoding='utf-8').write(h.replace('?v=' + old, '?v=' + new))
    return new


class H(http.server.BaseHTTPRequestHandler):
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*'); self.send_header('Access-Control-Allow-Headers', 'Content-Type'); self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def reply(self, obj):
        b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(200); self.cors(); self.send_header('Content-Type', 'application/json; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def do_POST(self):
        body = self.rfile.read(int(self.headers.get('Content-Length', 0)) or 0)
        try:
            d = json.loads(body.decode('utf-8') or '{}')
            if self.path.startswith('/save'):
                os.makedirs(IMG, exist_ok=True); os.makedirs(SRC, exist_ok=True)
                for name, url in (d.get('images') or {}).items():
                    if not NAME.fullmatch(name): continue
                    raw = dataurl(url); open(os.path.join(IMG, name + '.png'), 'wb').write(raw); open(os.path.join(SRC, name + '.png'), 'wb').write(raw)
                if d.get('data'):
                    open(os.path.join(ROOT, 'js', 'roach3_data.js'), 'w', encoding='utf-8').write(HEAD + 'window.ROACH3 = ' + json.dumps(d['data'], ensure_ascii=False, separators=(',', ':')) + ';\n')
                return self.reply({'ok': True})
            if self.path.startswith('/shot'):
                out = os.path.join(os.path.dirname(SRC), '_shots'); os.makedirs(out, exist_ok=True)
                open(os.path.join(out, os.path.basename(d['name'])), 'wb').write(dataurl(d['url']))
                return self.reply({'ok': True})
            if self.path.startswith('/build'):
                r = subprocess.run(['py', 'tools/optimize_assets.py'], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace')
                log = r.stdout[-800:] + r.stderr[-2000:]
                if r.returncode: return self.reply({'ok': False, 'log': log})
                return self.reply({'ok': True, 'log': log, 'ver': bump()})
            self.reply({'ok': False, 'log': 'unknown path'})
        except Exception as e:
            self.reply({'ok': False, 'log': repr(e)})

    def log_message(self, *a): pass


print('roach editor server on http://localhost:18804', flush=True)
http.server.ThreadingHTTPServer(('127.0.0.1', 18804), H).serve_forever()
