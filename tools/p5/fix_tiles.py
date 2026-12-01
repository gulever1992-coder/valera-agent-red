# Пересборка assets/l5_tiles.png: в исходнике строки сетки неравные (257/268/262/335 px),
# равномерная нарезка цепляла полосы соседних плиток (окна, песочница, серые полосы).
import os, re
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC, OUT = os.path.join(ROOT, 'art_src'), os.path.join(ROOT, 'assets')

def seamless_tile(t):   # как в build_l5.py
    a = np.array(t).astype(np.float32)
    ro = np.roll(a, (64, 64), axis=(0, 1))
    w1 = 1 - np.abs(np.arange(128) - 64) / 64.0
    w = np.clip(np.outer(w1, w1) * 1.6, 0, 1)[..., None]
    return Image.fromarray((a * w + ro * (1 - w)).clip(0, 255).astype(np.uint8))

def edges(a, axis, n, total):
    d = np.abs(np.diff(a, axis=axis)).mean(axis=(1 - axis, 2))
    out = [0]
    for k in range(1, n):
        g = int(total * k / n); lo, hi = g - 45, g + 45
        out.append(lo + int(np.argmax(d[lo:hi])) + 1)
    return out + [total]

im = Image.open(os.path.join(SRC, 'l5_tiles.png')).convert('RGB')
a = np.asarray(im).astype(np.float32)
ry, cx = [0, 258, 525, 787, 1122], [0, 281, 561, 842, 1122, 1402]  # по картинке (автопоиск путается о полосы зебры)
print('rows', ry, 'cols', cx)
# чистые участки внутри ячейки (доли ячейки): двор без песочницы/классиков
SUB = {10: (0.28, 0.02, 0.62, 0.40)}
atlas = Image.new('RGB', (640, 512))
for i in range(20):
    c, r = i % 5, i // 5
    x0, x1, y0, y1 = cx[c] + 6, cx[c + 1] - 6, ry[r] + 6, ry[r + 1] - 6
    if i in SUB:
        fx0, fy0, fx1, fy1 = SUB[i]; w, h = x1 - x0, y1 - y0
        x0, x1, y0, y1 = x0 + int(w * fx0), x0 + int(w * fx1), y0 + int(h * fy0), y0 + int(h * fy1)
    t = im.crop((x0, y0, x1, y1)).resize((128, 128), Image.LANCZOS)
    if i < 16: t = seamless_tile(t)
    atlas.paste(t, (c * 128, r * 128))
atlas.save(os.path.join(OUT, 'l5_tiles.png'), optimize=True)
print('l5_tiles.png OK')
