# Набор песчаных дюн ур.6 (Flow, зелёный фон): art_src/l6/hd/st_dnT1..T4.png, по две дюны на листе.
# Выход: assets/spr/dune6.png + js/l6_dunes.js (кадры листа и площадки [доля высоты до поверхности, доля ширины]).
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HD = os.path.join(R, 'art_src', 'l6', 'hd')
K = 0.85                      # пикселей холста на пиксель исходника (запас резкости до масштаба ~1.6)
ims = []
for t in range(1, 5):
    a = np.asarray(Image.open(os.path.join(HD, 'st_dnT%d.png' % t)).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = g - np.maximum(r, b)
    al = np.clip(1 - (d - 14) / 70, 0, 1)
    al = np.clip((al - 0.12) / 0.8, 0, 1)
    g2 = np.minimum(g, np.maximum(r, b) + 2)                       # зелёный ореол; трава оливковая: r > g
    A = np.dstack([r, np.minimum(np.where(d > 0, g2, g), np.maximum(r, (r + b) / 2)), b, al * 255])   # и бирюзу в тени, и зелень в траве — в тёплые тона
    # кромка: цвет берём из глубины спрайта, чтобы не осталось зелени
    solid = al > 0.97
    idx = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    edge = (al > 0) & ~solid
    A[edge, :3] = A[idx[0][edge], idx[1][edge], :3]
    lab, n = ndimage.label(ndimage.binary_dilation(al > 0.3, iterations=4))
    sz = ndimage.sum(al > 0.3, lab, range(1, n + 1))
    ids = [int(i) + 1 for i in np.argsort(-sz)[:2]]
    ob = ndimage.find_objects(lab)
    for i in sorted(ids, key=lambda i: ob[i - 1][0].start):
        B = A.copy(); B[lab != i] = 0
        ys, xs = np.where(B[..., 3] > 40)
        B = B[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        w, h = round(B.shape[1] * K), round(B.shape[0] * K)
        pm = B.copy(); pm[..., :3] *= B[..., 3:] / 255               # премультипликация, чтобы не было каймы
        pm = np.dstack([np.asarray(Image.fromarray(pm[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)])
        q = np.maximum(pm[..., 3:], 1) / 255
        B = np.dstack([pm[..., :3] / q, pm[..., 3]]).clip(0, 255)
        if len(ims) == 0:                                           # S-дюна: нейтрально-серая тень -> тёплая
            sat = B[..., :3].max(2) - B[..., :3].min(2)
            k = np.clip(1 - (sat - 6) / 22, 0, 1)[..., None] * (B[..., :3].max(2) < 125)[..., None]
            B[..., :3] = B[..., :3] * (1 - k) + (B[..., :3] * np.array([1.16, 1.0, 1.04])) * k
        B[-16:, :, 3] *= np.linspace(1, 0, 16)[:, None]              # подошва растворяется в песке
        ims.append(B)

fr, pl, x, H = [], [], 1, max(b.shape[0] for b in ims); XM = 0
for n_, B in enumerate(ims):
    if n_ == 4: x = 1                                                # два ряда: лист не шире 4096
    h, w = B.shape[:2]
    sand = ndimage.binary_opening(B[..., 3] > 150, structure=np.ones((28, 28)))    # без травинок
    top = np.where(sand.any(0), np.argmax(sand, 0), h)
    need = 0.34 * w                                                 # площадка — там, где силуэт не уже трети
    for y in range(int(top.min()), h):
        xs = np.where(top <= y)[0]
        if len(xs) >= need: break
    y = min(y, int(top.min()) + int(h * 0.34))
    xs = np.where(top <= y)[0]
    c0 = (xs[0] + xs[-1]) / 2
    fr.append([x, 1 + (n_ // 4) * (H + 3), w, h, round(c0), h, round(c0), 0]); pl.append([round(y / h, 3), round((xs[-1] - xs[0]) / w * 0.96, 3)])
    x += w + 3; XM = max(XM, x)
S = np.zeros((2 * H + 5, XM, 4), np.float32)
for B, f in zip(ims, fr): S[f[1]:f[1] + f[3], f[0]:f[0] + f[2]] = B
Image.fromarray(S.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(R, 'assets', 'spr', 'dune6.png'), optimize=True)
with open(os.path.join(R, 'js', 'l6_dunes.js'), 'w', encoding='utf8') as f:
    f.write("'use strict';\n// Набор дюн ур.6 (tools/p6/build_dune6.py): лист dune6 и площадки dn1..dn8.\n")
    f.write('window.SPRITES && (window.SPRITES.dune6 = ' + json.dumps({'img': 'assets/spr/dune6.png', 'f': fr}) + ');\n')
    f.write('window.L6DUNES = ' + json.dumps(pl) + ';\n')
print(S.shape, [(f[2], f[3]) for f in fr], pl)
