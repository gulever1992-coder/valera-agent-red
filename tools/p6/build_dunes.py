# Ур.6: средний план дюн из Flow (art_src/l6/new/dunes_b.png, пурпурный фон) -> assets/l6/dunes.png (бесшовный тайл).
# Низ картинки (рябь песка в перспективе) отрезается: его закрывает земля уровня. Края сводятся плавным переходом по песку.
import os, shutil
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(ROOT, 'art_src', 'l6', 'new', 'dunes_b.png'); DST = os.path.join(ROOT, 'assets', 'l6', 'dunes.png')
OLD = os.path.join(ROOT, 'art_src', 'l6', 'dunes_old.png')
if not os.path.isfile(OLD): shutil.copy(DST, OLD)
CUT = 0.70      # доля высоты, ниже которой — равнина в перспективе
FADE = 48      # ширина перехода на стыке, px
a = np.asarray(Image.open(SRC).convert('RGB')).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
# «размешивание»: цвет = c*a + пурпур*(1-a); у песка/хвои/стволов min(r,b) <= g почти всегда, поэтому избыток = доля фона
mag = np.clip(np.minimum(r, b) - g, 0, 255)
al = np.clip(1 - mag / 215, 0, 1)
bg = np.array([a[4:20, 4:200, c].mean() for c in range(3)])
rgb = np.clip((a - bg * (1 - al[..., None])) / np.maximum(al[..., None], 0.12), 0, 255)
ex = np.clip(np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1], 0, 255)      # остаток пурпура
rgb[..., 0] -= ex; rgb[..., 2] -= ex
pur = (rgb[..., 2] > rgb[..., 1] * 1.0) & (mag > 12)                           # сиреневый край -> нейтральный тёплый тон той же яркости
Lm = rgb @ [0.299, 0.587, 0.114]
for c, kf in enumerate((1.10, 0.98, 0.72)): rgb[..., c] = np.where(pur, Lm * kf, rgb[..., c])
pk = (rgb[..., 2] > rgb[..., 1] - 14) & (rgb[..., 0] > rgb[..., 1] + 22) | (mag > 20) & (rgb[..., 2] > rgb[..., 1] - 10) & (Lm > 110)   # розовая трава -> сухая соломенная
pk &= np.arange(a.shape[0])[:, None] > a.shape[0] * 0.42
Lm = rgb @ [0.299, 0.587, 0.114]
for c, kf in enumerate((1.12, 0.98, 0.66)): rgb[..., c] = np.where(pk, np.minimum(Lm * kf, 255), rgb[..., c])
al = np.clip((al - 0.18) / 0.72, 0, 1)
img = np.dstack([rgb, al * 255])
H, W = img.shape[:2]
img = img[:int(H * CUT)]
# бесшовность: наложение края на край по альфе (не растворение): правая часть перекрывает левую, песок сводится, полупрозрачных «призраков» нет
best = None
for x0 in range(0, 300, 2):
    for x1 in range(W - 420, W - 8, 2):
        A, B = img[:, x0:x0 + 8], img[:, x1:x1 + 8]
        d = np.abs(A[..., 3] - B[..., 3]).mean() * 2 + (np.abs(A[..., :3] - B[..., :3]) * (np.minimum(A[..., 3:], B[..., 3:]) / 255)).mean()
        d += (A[:int(H * 0.40), :, 3].mean() + B[:int(H * 0.40), :, 3].mean()) * 0.5     # не резать по кронам
        if best is None or d < best[0]: best = (d, x0, x1)
_, x0, x1 = best
print('стык', x0, x1, round(best[0], 1))
out = img[:, x0:x1].copy()
F = 40      # на последних F px у песка (непрозрачен с обеих сторон) мягко сводим цвет к началу тайла
for q in range(F):
    t = (q + 1) / F; e, n = out[:, -F + q], img[:, max(0, x0 - F + q)]
    both = (e[:, 3] > 250) & (n[:, 3] > 250) if x0 >= F else np.zeros(H * 0 + e.shape[0], bool)
    e[both, :3] = e[both, :3] * (1 - t) + n[both, :3] * t
# низ — сплошной песок (альфа 1), чтобы под слоем не просвечивало
out[-6:, :, 3] = 255
Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGBA').save(DST, optimize=True)
print('dunes.png', out.shape[1], 'x', out.shape[0])
