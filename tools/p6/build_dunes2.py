# Ур.6: средний план дюн, версия 2 (Flow): панель A = dunes_cb.png, мост B = dunes_fb.png (левый край = конец A, правый = начало A) -> assets/l6/dunes.png
# Стыки — по линии наименьшей разницы в перекрытии 330 px. Фон голубой (#86B4E6): пурпурный давал розовый кант.
import os
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
N = os.path.join(ROOT, 'art_src', 'l6', 'new')
E, BOT = 330, 680
def key(name):
    a = np.asarray(Image.open(os.path.join(N, name)).convert('RGB')).astype(float)[:BOT]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    Y = np.arange(BOT)[:, None] * np.ones((1, a.shape[1]))
    bg = np.median(a[6:60, 350:720].reshape(-1, 3), axis=0); bd = bg[2] - bg[0]
    dist = np.sqrt(((a - bg) ** 2).sum(2)); d = b - r
    lab, n = ndimage.label((dist < 46) | ((d > bd * 0.72) & (b > 150)))
    top = set(np.unique(lab[0])) - {0}; mxY = ndimage.maximum(Y, lab, range(1, n + 1))
    ok = np.zeros(n + 1, bool)
    for q in range(1, n + 1): ok[q] = q in top or mxY[q - 1] < 470      # небо и просветы в кронах
    sky = ok[lab]
    near = ndimage.binary_dilation(sky, iterations=3) & ~sky
    al = np.where(sky, 0, np.where(near, np.clip(1 - (d - 22) / max(bd - 34, 1), 0, 1), 1.0))
    rgb = np.where((near & (al < 1))[..., None], np.clip((a - bg * (1 - al[..., None])) / np.maximum(al[..., None], 0.3), 0, 255), a)
    sp = near & (rgb[..., 2] > np.maximum(rgb[..., 0], rgb[..., 1]))
    rgb[..., 2] = np.where(sp, np.maximum(rgb[..., 0], rgb[..., 1]) * 0.96, rgb[..., 2])      # голубой налёт кромки
    al = np.where(near, np.clip((al - 0.3) / 0.5, 0, 1), al)
    # песок ближе к основному (gr_sand)
    gs = np.asarray(Image.open(os.path.join(ROOT, 'assets', 'l6', 'gr_sand.jpg')).convert('RGB')).reshape(-1, 3).astype(float).mean(0)
    L = rgb @ [0.299, 0.587, 0.114]
    s = (rgb[..., 0] - rgb[..., 2]) / np.maximum(rgb[..., 0], 1)
    w = np.clip((L - 95) / 60, 0, 1) * np.clip((s - 0.2) / 0.2, 0, 1) * (np.arange(BOT)[:, None] > 360) * 0.5
    tgt = gs / (gs @ [0.299, 0.587, 0.114]) * np.minimum(L * 1.08, 245)[..., None]
    rgb = rgb * (1 - w[..., None]) + tgt * w[..., None]
    return np.dstack([rgb, al * 255]).clip(0, 255)
A, B = key('dunes_cb.png'), key('dunes_fb.png'); W = A.shape[1]
def join(P, Q):      # P, Q — перекрытие E px: слева P, справа Q
    pa, qa = P[..., 3:] / 255, Q[..., 3:] / 255
    d = np.abs(P[..., :3] * pa - Q[..., :3] * qa).sum(2) + np.abs(pa - qa)[..., 0] * 300
    d = ndimage.gaussian_filter(d, 1.2)
    c = d.copy(); H = c.shape[0]
    for y in range(1, H):
        p = np.pad(c[y - 1], 2, constant_values=1e12); c[y] += np.min([p[i:i + E] for i in range(5)], axis=0)
    x = int(c[-1].argmin()); out = Q.copy(); tot = 0
    for y in range(H - 1, -1, -1):
        tot += d[y, x]; out[y, :x] = P[y, :x]
        if y: lo = max(0, x - 2); x = lo + int(c[y - 1, lo:x + 3].argmin())
    print('стык, средняя разница', round(tot / H, 1)); return out
out = np.concatenate([A[:, E:W - E], join(A[:, W - E:], B[:, :E]), B[:, E:W - E], join(B[:, W - E:], A[:, :E])], axis=1)
Image.fromarray(out.astype(np.uint8), 'RGBA').save(os.path.join(ROOT, 'assets', 'l6', 'dunes.png'), optimize=True)
print('dunes.png', out.shape[1], 'x', out.shape[0])
