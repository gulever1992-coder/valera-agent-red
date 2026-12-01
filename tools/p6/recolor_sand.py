# Ур.6: рыжий песок ориентиров lm6 (кадры 13, 15, 16, 17) -> цвет основного песка дюн (assets/l6/gr_sand.jpg).
# Перекраска по яркости: оранжевые/сиреневые пиксели песка получают цвет песка той же яркости. Оригинал: art_src/l6/lm6_orig.png
import os, json, shutil, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
P = os.path.join(ROOT, 'assets', 'spr', 'lm6.png'); BAK = os.path.join(ROOT, 'art_src', 'l6', 'lm6_orig.png')
if not os.path.isfile(BAK): shutil.copy(P, BAK)
s = open(os.path.join(ROOT, 'js', 'sprites_data.js'), encoding='utf8').read()
i = s.find('"lm6"'); j = s.find(']]', i); F = json.loads(s[i + 6:j + 2] + '}')['f']
# палитра песка: средний цвет по 32 ступеням яркости (+ более светлые дюны plat6 кадр 6)
g = np.asarray(Image.open(os.path.join(ROOT, 'assets', 'l6', 'gr_sand.jpg')).convert('RGB')).reshape(-1, 3).astype(float)
pl = np.asarray(Image.open(os.path.join(ROOT, 'assets', 'spr', 'plat6.png')).convert('RGBA')).astype(float)
f6 = json.loads(s[s.find('"plat6"') + 8:s.find(']]', s.find('"plat6"')) + 2] + '}')['f'][6]
d6 = pl[f6[1]:f6[1] + f6[3], f6[0]:f6[0] + f6[2]].reshape(-1, 4); d6 = d6[d6[:, 3] > 200][:, :3]
src = np.vstack([g, d6])
L = src @ [0.299, 0.587, 0.114]
lut = np.zeros((256, 3))
order = np.argsort(L); Ls = L[order]; Cs = src[order]
for v in range(256):
    k = np.searchsorted(Ls, v); a, b = max(0, k - 400), min(len(Ls), k + 400)
    lut[v] = Cs[a:b].mean(0)
im = np.asarray(Image.open(BAK).convert('RGBA')).astype(float)
out = im.copy()
Lmin, Lmax = Ls[len(Ls) // 50], Ls[-len(Ls) // 50]
for k in (13, 15, 16, 17):
    x, y, w, h = F[k][:4]
    reg = im[y:y + h, x:x + w]
    r, gg, b, a = reg[..., 0] / 255, reg[..., 1] / 255, reg[..., 2] / 255, reg[..., 3]
    mx, mn = np.maximum(np.maximum(r, gg), b), np.minimum(np.minimum(r, gg), b)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    hue = np.zeros_like(mx); d = np.maximum(mx - mn, 1e-6)
    hue = np.where(mx == r, ((gg - b) / d) % 6, np.where(mx == gg, (b - r) / d + 2, (r - gg) / d + 4)) * 60
    # песок = крупные связные пятна рыжего/сиреневого: размыкание убирает ствол, камыш, ржавчину; у сосны и корабля — только низ
    yy = np.arange(h)[:, None] / h * np.ones((1, w))
    cand = (a > 0) & (((hue >= 8) & (hue <= 42) & (sat > 0.40) & (mx > 0.40)) | (((hue >= 240) | (hue < 12)) & (sat > 0.15) & (mx > 0.18) & (mx < 0.80)))
    if k == 15: cand &= (yy > 0.78) & ~((mx < 0.52) & (hue >= 8) & (hue <= 42))
    if k == 17: cand &= (yy > 0.79) & ~((sat < 0.45) & (mx < 0.45))
    xx = np.arange(w)[None, :] / w * np.ones((h, 1))
    if k == 15: cand &= ~((np.abs(xx - 0.48) < 0.12) & (yy < 0.87))        # комель и корни сосны
    if k == 17: cand |= (a > 0) & (xx > 0.82) & (yy > 0.70) & (hue >= 0) & (hue <= 42) & (sat > 0.40)
    if k == 17: cand &= ~((yy < np.where(xx < 0.6, 0.87, 0.87 - (xx - 0.6) * 0.45)) & (xx > 0.1) & (xx < 0.82) & ((mx < 0.62) | (sat < 0.5)))   # тёмное днище
    if k == 13: cand &= yy > 0.12
    if k == 16: cand &= yy > 0.20
    n = 2 if k in (15, 17) else 4
    core = ndimage.binary_opening(cand, iterations=n)
    lab, q = ndimage.label(core)
    if q: sz = ndimage.sum(core, lab, range(1, q + 1)); core = np.isin(lab, [t + 1 for t in range(q) if sz[t] > (120 if n == 2 else 900)])
    m = ndimage.binary_dilation(core, iterations=n + 2) & cand
    holes = ndimage.binary_closing(m, iterations=3) & (a > 0) & (hue >= 220) & (mx < 0.45) & (sat > 0.2)   # тёмные крапины теней внутри песка
    if k in (13,): m |= holes
    lum = reg[..., :3] @ [0.299, 0.587, 0.114]
    # растягиваем яркость рыжего песка на диапазон светлого песка
    lo, hi = np.percentile(lum[m], 2), np.percentile(lum[m], 98)
    t = np.clip((lum - lo) / max(hi - lo, 1), 0, 1)
    nv = (Lmin + t * (Lmax - Lmin)).astype(int).clip(0, 255)
    col = lut[nv]
    reg2 = out[y:y + h, x:x + w]
    reg2[..., :3] = np.where(m[..., None], col, reg2[..., :3])
    print(k, 'перекрашено пикселей', int(m.sum()))
Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGBA').save(P)
