# Ур.7: сцена зала крупно (HD, экран-рамка), трибуна, двери лифта, слои между зданиями (Flow). Исходники art_src/l7hall/st_*.png
import os
import numpy as np
from PIL import Image
from scipy import ndimage

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(R, 'art_src', 'l7hall'); OUT = os.path.join(R, 'assets', 'l7v4')


def rd(n): return np.asarray(Image.open(os.path.join(SRC, 'st_%s.png' % n)).convert('RGB')).astype(np.float32)


def key(a, lo=22, hi=95, cap=None):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = np.maximum(r, b); d = g - mx
    al = np.clip((np.clip(1 - (d - lo) / (hi - lo), 0, 1) - 0.1) / 0.85, 0, 1)
    o = np.dstack([r, np.where(d > 0, mx + np.minimum(d, 4), g), b, al * 255])
    solid = al > 0.97; edge = (al > 0) & ~solid & (ndimage.distance_transform_edt(~solid) < 3)
    i = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    o[edge, :3] = o[i[0][edge], i[1][edge], :3]
    near = ndimage.distance_transform_edt(o[..., 3] > 200) < 5
    o[near, 1] = np.minimum(o[near, 1], np.maximum((o[near, 0] + o[near, 2]) / 2, o[near, 0] * 0.8))
    return o


def rs(A, k):
    w, h = round(A.shape[1] * k), round(A.shape[0] * k)
    p = A.astype(np.float32).copy(); p[..., :3] *= p[..., 3:] / 255
    p = np.dstack([np.asarray(Image.fromarray(p[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)])
    return np.dstack([p[..., :3] / (np.maximum(p[..., 3:], 1) / 255), p[..., 3]]).clip(0, 255)


def save(A, n): Image.fromarray(A.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(OUT, n), optimize=True)


def crop(A): ys, xs = np.where(A[..., 3] > 60); return A[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


# сцена: зелёный экран -> чёрный, его прямоугольник — в данные
a = rd('stage'); d = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); m = d > 90
ys = np.where(m.mean(1) > 0.3)[0]; xs = np.where(m.mean(0) > 0.3)[0]
y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
b = a.copy(); z = np.zeros(d.shape, bool); z[y0 - 4:y1 + 4, x0 - 4:x1 + 4] = True
b[z & (d > 12)] = (10, 14, 16)
Image.fromarray(b.astype(np.uint8)).resize((1280, 720), Image.LANCZOS).save(os.path.join(OUT, 'hstage.jpg'), quality=94)
H, W = d.shape
R0 = [float(v) for v in [round(x0 * 640 / W, 2), round(y0 * 360 / H, 2), round((x1 - x0) * 640 / W, 2), round((y1 - y0) * 360 / H, 2)]]
print('экран', R0)
P = crop(key(rd('podium'))); k = 200 / P.shape[0]; P = rs(P, k); save(P, 'hpod.png'); print('трибуна', P.shape)
Image.open(os.path.join(SRC, 'st_lift.png')).convert('RGB').resize((660, 1060), Image.LANCZOS).save(os.path.join(OUT, 'hlift.jpg'), quality=93)
for n, out, k in (('rfMid', 'rf_mid.png', 0.93), ('rfStreet', 'rf_street.png', 0.93), ('rfFence', 'rf_fence.png', 0.93)):
    A = key(rd(n));
    if n == 'rfMid': A[:40, :, 3] = 0                                      # дым у верхнего края листа
    if n == 'rfMid':                                                        # река между складами — вода, а не дырка
        hole = A[..., 3] < 120; hole[:int(H * .55)] = False; A[hole] = (34, 56, 82, 255)
    ys = np.where(A[..., 3].max(1) > 60)[0]; A = rs(A[ys[0]:], k); save(A, out); print(out, A.shape)
open(os.path.join(R, 'js', 'l7_stage_data.js'), 'w', encoding='utf8').write("'use strict';\n// tools/p7v4/build_hall2.py\nwindow.L7STAGE = { scr: %s };\n" % R0)
