# Сжимает картинки assets/ в WebP (q92, альфа без потерь) рядом с оригиналом и пишет список js/webp_list.js.
# Игра (G.loadImage) берёт .webp, если файл в списке, иначе — оригинал. Запускать после любой сборки ассетов.
import os, json, time
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from no_passenger_assets import apply
apply(ROOT)
ok, saved = [], 0
SKIPF = os.path.join(ROOT, 'tools', '.webp_skip.json')     # картинки, где webp не выигрывает: не пересоздаём каждый раз
try: SKIP = json.load(open(SKIPF, encoding='utf-8'))
except Exception: SKIP = {}
for dp, _, fs in os.walk(os.path.join(ROOT, 'assets')):
    for f in fs:
        if not f.lower().endswith(('.png', '.jpg', '.jpeg')): continue
        src = os.path.join(dp, f); rel = os.path.relpath(src, ROOT).replace(os.sep, '/')
        if os.path.getsize(src) < 30000: continue
        dst = os.path.splitext(src)[0] + '.webp'
        if SKIP.get(rel) == os.path.getmtime(src) and not os.path.exists(dst): continue
        if not (os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src)):
            im = Image.open(src); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
            done = False
            for _try in range(5):     # Windows иногда отдаёт Errno 22 на занятый файл — повторяем
                try: im.save(dst, 'WEBP', quality=92, method=4, alpha_quality=100); done = True; break
                except OSError: time.sleep(0.4)
            if not done: print('не записан:', rel); continue
        if os.path.getsize(dst) < os.path.getsize(src) * 0.9:
            ok.append(rel); saved += os.path.getsize(src) - os.path.getsize(dst)
        else:
            SKIP[rel] = os.path.getmtime(src)
            try: os.remove(dst)
            except OSError: pass     # файл занят (его читает сервер/браузер) — не страшно, в список он не попадает
json.dump(SKIP, open(SKIPF, 'w', encoding='utf-8'))
with open(os.path.join(ROOT, 'js', 'webp_list.js'), 'w', encoding='utf-8') as fp:
    fp.write('// автоматически создано tools/optimize_assets.py\nwindow.WEBP_OK = new Set(' + json.dumps(sorted(ok)) + ');\n')
print('webp:', len(ok), 'файлов, экономия', round(saved / 1e6, 1), 'МБ')
