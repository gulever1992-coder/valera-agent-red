# Арт Flow на зелёном фоне: пентаграммы Ванделорда (penta6), сцена «спецназ в вертолёте» (ур.6), вывеска «Сортировочный цех» (ур.7).
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HD = os.path.join(R, 'art_src', 'l6', 'hd')


def rd(n): return np.asarray(Image.open(os.path.join(HD, 'st_%s.png' % n)).convert('RGB')).astype(np.float32)


def key(a, lo=22, hi=95):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = np.maximum(r, b); d = g - mx
    al = np.clip(1 - (d - lo) / (hi - lo), 0, 1)
    al = np.clip((al - 0.1) / 0.85, 0, 1)
    out = np.dstack([r, np.where(d > 0, mx + np.minimum(d, 6), g), b, al * 255])
    solid = al > 0.97                                           # кромка — цветом из глубины, без зелени
    edge = (al > 0) & ~solid & (ndimage.distance_transform_edt(~solid) < 3)
    i = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    out[edge, :3] = out[i[0][edge], i[1][edge], :3]
    return out


def rs(A, k):
    w, h = round(A.shape[1] * k), round(A.shape[0] * k)
    p = A.astype(np.float32).copy(); p[..., :3] *= p[..., 3:] / 255
    p = np.dstack([np.asarray(Image.fromarray(p[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)])
    return np.dstack([p[..., :3] / (np.maximum(p[..., 3:], 1) / 255), p[..., 3]]).clip(0, 255)


def save(A, *p): Image.fromarray(A.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(R, 'assets', *p), optimize=True)


# --- пентаграммы ---
P = key(rd('penta')); _m = P[..., :3].max(2) < 110; P[..., 1] = np.where(_m, np.minimum(P[..., 1], (P[..., 0] + P[..., 2]) / 2), P[..., 1]); H, W = P.shape[:2]; K = 0.42
fr, ims, x = [], [], 1
for row in range(3):
    for col in range(2):
        C = P[row * H // 3:(row + 1) * H // 3, col * W // 2:(col + 1) * W // 2]
        xs = np.where((C[..., 3] > 120).sum(0) > 2)[0]; x0, x1 = xs[0], xs[-1]
        ya = np.where(C[:, x0:x0 + 8, 3].max(1) > 120)[0]; yb = np.where(C[:, x1 - 8:x1, 3].max(1) > 120)[0]
        cx, cy = (x0 + x1) / 2, (np.median(ya) + np.median(yb)) / 2
        if row == 2: cy = None
        ims.append((C, cx, cy, x1 - x0))
ref = [c[2] for c in ims if c[2]]
out = []
for C, cx, cy, w in ims:
    if cy is None:                                              # пламя закрывает крайние точки: центр — от нижнего края кольца
        ys = np.where(C[:, int(cx) - 20:int(cx) + 20, 3].max(1) > 200)[0]; cy = ys[-1] - (w * 0.175)
    out.append((rs(C, K), cx * K, cy * K, w))
HH = max(o[0].shape[0] for o in out)
for B, cx, cy, w in out:
    h, ww = B.shape[:2]; fr.append([x, 1, ww, h, round(cx), round(cy), round(cx), 0]); x += ww + 2
S = np.zeros((HH + 2, x, 4), np.float32)
for (B, *_), f in zip(out, fr): S[1:1 + f[3], f[0]:f[0] + f[2]] = B
save(S, 'spr', 'penta6.png')
with open(os.path.join(R, 'js', 'l6_penta.js'), 'w', encoding='utf8') as f:
    f.write("'use strict';\n// Пентаграммы Ванделорда (tools/p6/build_heli.py): кадры 0–2 появление, 3 раскрытие, 4–5 бездна.\nwindow.SPRITES && (window.SPRITES.penta6 = " + json.dumps({'img': 'assets/spr/penta6.png', 'f': fr}) + ');\n')
print('penta', S.shape, [(f[4], f[5]) for f in fr], [o[3] for o in out])

# --- вертолёт ---
k = 1280 / 1376
Image.fromarray(rd('heliSky').astype(np.uint8)).resize((1280, 714), Image.LANCZOS).save(os.path.join(R, 'assets', 'l6', 'heli_sky.jpg'), quality=94)
F = key(rd('heliForest'), 14, 70); near = ndimage.distance_transform_edt(F[..., 3] > 200) < 7; F[..., 3] = np.where(near, ndimage.grey_erosion(F[..., 3], size=(3, 3)), F[..., 3]); F[..., 1] = np.where(near, np.minimum(F[..., 1], F[..., 0] * .62 + F[..., 2] * .38), F[..., 1]); A = rs(F, k); ys = np.where(A[..., 3].max(1) > 60)[0]; save(A[ys[0]:], 'l6', 'heli_forest.png'); print('forest', A[ys[0]:].shape)
def keyM(a):   # зелёные блики на стёклах кабины справа
    o = key(a); e = ndimage.distance_transform_edt(o[..., 3] > 150) < 4; o[e, 1] = np.minimum(o[e, 1], o[e, 0] * .68 + o[e, 2] * .32); w = int(o.shape[1] * .78); o[:, w:, 1] = np.minimum(o[:, w:, 1], o[:, w:, 0] * .75 + o[:, w:, 2] * .25); return o


save(rs(keyM(rd('heliF')), k), 'l6', 'heli_w.png')
M = rd('heliM2'); save(rs(keyM(M), k), 'l6', 'heli_m.png')
for n, box in (('a', (735, 190, 1010, 440)), ('b', (395, 190, 660, 440))):   # говорит/смеётся: берём только голову, остальное — из основного кадра
    Q = rd('heliM' + n); x0, y0, x1, y1 = box
    best = (1e9, 0, 0)
    ring = np.zeros(M.shape[:2], bool); ring[y0 - 30:y1 + 60, x0 - 30:x1 + 30] = True; ring[y0:y1, x0:x1] = False
    for dy in range(-4, 5):
        for dx in range(-4, 5):
            e = np.abs(np.roll(Q, (dy, dx), (0, 1))[ring] - M[ring]).mean()
            if e < best[0]: best = (e, dy, dx)
    Q = np.roll(Q, best[1:], (0, 1))
    m = np.zeros(M.shape[:2], np.float32); m[y0:y1, x0:x1] = 1; m = ndimage.gaussian_filter(m, 7)[..., None]
    save(rs(keyM(M * (1 - m) + Q * m), k), 'l6', 'heli_m%s.png' % n); print('head', n, best)
B = rs(key(rd('rotor')), k); hh = 148; S = np.zeros((hh * 4, 1280, 4), np.float32)
for i, cy in enumerate((112, 274, 453, 645)):
    c = round(cy * k); S[i * hh:(i + 1) * hh] = B[c - hh // 2:c + hh // 2, :1280]
    S[i * hh:i * hh + 2] = 0
save(S, 'l6', 'heli_rotor.png')

# --- вывеска ---
A = key(rd('sign')); ys, xs = np.where(A[..., 3] > 60); A = A[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
A = rs(A, 300 / A.shape[1]); save(A, 'l7v4', 'sign_sort.png'); print('sign', A.shape)
