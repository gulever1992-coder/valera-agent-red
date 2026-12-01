# Сервер редактора уровня 6: раздаёт игру и принимает сохранения.
#   http://localhost:8806/?edit6        — редактор
#   POST /save6   тело: текст js/l6_layout.js        -> пишет js/l6_layout.js (старый -> art_src/l6/_edit/layout_<время>.js)
#   POST /img6    тело: "путь|dataURL png"           -> пишет картинку (оригинал один раз копируется в art_src/l6/_edit/orig/)
#                 после записи пересобирает .webp (tools/optimize_assets.py)
#   GET  /orig6?p=<путь>                              -> оригинал картинки (до первой правки) для кисти «Вернуть»
import base64, json, os, re, shutil, subprocess, sys, time, http.server, urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAK = os.path.join(ROOT, 'art_src', 'l6', '_edit')
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8806

LOCAL = re.compile(r'^https?://(localhost|127\.0\.0\.1)(:\d+)?$')   # писать в игру могут только страницы с этого компьютера


def safe(p):
    p = os.path.normpath(os.path.join(ROOT, p.lstrip('/\\')))
    if not p.startswith(ROOT + os.sep) or not p.startswith(os.path.join(ROOT, 'assets') + os.sep) or not p.lower().endswith(('.png', '.jpg')):
        raise ValueError('bad path')
    return p


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        o = self.headers.get('Origin', '') if getattr(self, 'headers', None) else ''
        if LOCAL.match(o): self.send_header('Access-Control-Allow-Origin', o)
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Access-Control-Allow-Private-Network', 'true')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204); self.end_headers()

    def reply(self, code, text):
        b = text.encode('utf8'); self.send_response(code)
        self.send_header('Content-Type', 'text/plain; charset=utf-8'); self.send_header('Content-Length', str(len(b)))
        self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path == '/orig6':
            try:
                p = safe(urllib.parse.parse_qs(u.query)['p'][0])
                o = os.path.join(BAK, 'orig', os.path.relpath(p, ROOT))
                f = o if os.path.isfile(o) else p
                data = open(f, 'rb').read()
                self.send_response(200); self.send_header('Content-Type', 'image/png'); self.end_headers(); self.wfile.write(data)
            except Exception as e: self.reply(404, str(e))
            return
        if u.path == '/ping6': return self.reply(200, 'ok')
        return super().do_GET()

    def do_POST(self):
        o = self.headers.get('Origin', '')
        if (o and not LOCAL.match(o)) or not LOCAL.match('http://' + self.headers.get('Host', '')): return self.reply(403, 'Чужой сайт: запись запрещена')
        body = self.rfile.read(int(self.headers['Content-Length'])).decode('utf8')
        try:
            os.makedirs(BAK, exist_ok=True)
            if self.path.startswith('/save6'):
                lay = json.loads(body[body.index('window.L6LAYOUT = ') + 18:].rstrip().rstrip(';'))   # принимаем только данные, не код
                body = "'use strict';\n// Раскладка уровня 6 из редактора (?edit6). null — расстановка по умолчанию из L6.build.\nwindow.L6LAYOUT = " + json.dumps(lay, ensure_ascii=False) + ';\n'
                dst = os.path.join(ROOT, 'js', 'l6_layout.js')
                if os.path.isfile(dst): shutil.copy(dst, os.path.join(BAK, time.strftime('layout_%Y%m%d_%H%M%S.js')))
                open(dst, 'w', encoding='utf8').write(body)
                return self.reply(200, 'Раскладка сохранена: js/l6_layout.js')
            if self.path.startswith('/img6'):
                path, data = body.split('|', 1)
                p = safe(path)
                o = os.path.join(BAK, 'orig', os.path.relpath(p, ROOT))
                if not os.path.isfile(o): os.makedirs(os.path.dirname(o), exist_ok=True); shutil.copy(p, o)
                raw = base64.b64decode(data.split(',', 1)[1])
                if p.lower().endswith('.jpg'):   # jpg-слой сохраняем как jpg
                    from io import BytesIO
                    from PIL import Image
                    Image.open(BytesIO(raw)).convert('RGB').save(p, quality=93)
                else: open(p, 'wb').write(raw)
                subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'optimize_assets.py')], cwd=ROOT, capture_output=True)
                return self.reply(200, 'Картинка сохранена: ' + os.path.relpath(p, ROOT))
            self.reply(404, 'нет такого')
        except Exception as e:
            self.reply(500, 'Ошибка: ' + str(e))

    def log_message(self, *a): pass


print(f'Редактор уровня 6: http://localhost:{PORT}/?edit6')
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
