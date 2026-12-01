# Спрайты эффектов боя ур.3 из Flow (пурпурный фон): кольца дыма ring_0..3, дробь shot_0..3.
# py tools/p3b/build_fx.py  -> assets/l3/roach_f/ring_*.png, shot_*.png
import os, numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'art_src', 'l3boss'); OUT = os.path.join(ROOT, 'assets', 'l3', 'roach_f')
def key(a):
    R, Gc, B = a[..., 0], a[..., 1], a[..., 2]
    al = 1 - np.clip((np.minimum(R, B) - Gc) / 235.0, 0, 1); al[(R > 200) & (B > 200) & (Gc < 90)] = 0
    mag = np.array([255, 0, 255], np.float32)
    fg = np.clip((a - (1 - al[..., None]) * mag) / np.maximum(al[..., None], 1e-3), 0, 255)
    return np.dstack([fg, al * 255]).astype(np.uint8)
def split(src, name, n=4, H=96):
    a = np.asarray(Image.open(os.path.join(SRC, src)).convert('RGB')).astype(np.float32); k = key(a)
    col = (k[..., 3] > 60).sum(0) > 0; segs = []; x = 0; W = len(col)
    while x < W:
        if col[x]:
            s = x
            while x < W and col[x]: x += 1
            segs.append([s, x])
        else: x += 1
    # склеиваем мелкие куски с ближайшими, пока не останется n
    while len(segs) > n:
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]; i = int(np.argmin(gaps))
        segs[i] = [segs[i][0], segs[i + 1][1]]; del segs[i + 1]
    for i, (x0, x1) in enumerate(segs):
        sub = k[:, x0:x1]; ys = np.nonzero((sub[..., 3] > 60).any(1))[0]
        im = Image.fromarray(sub[ys.min():ys.max() + 1]); sc = H / max(im.size)
        im = im.resize((max(1, round(im.size[0] * sc)), max(1, round(im.size[1] * sc))), Image.LANCZOS)
        im.save(os.path.join(OUT, f'{name}_{i}.png')); print(name, i, x1 - x0, im.size)
split('ring_a.jpg', 'ring'); split('shot_a.jpg', 'shot')
