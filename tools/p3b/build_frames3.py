# Покадровая анимация таракана ур.3 (Cuphead-стиль): целые рисунки из Flow-правок одного мастер-кадра, без стыков.
# Вход: art_src/l3boss/<src> (1376x768 на пурпуре). Выход: assets/l3/roach_f/<clip>_<i>.png + js/roach_frames.js
# py tools/p3b/build_frames3.py
import json, os
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'art_src', 'l3boss'); OUT = os.path.join(ROOT, 'assets', 'l3', 'roach_f')
SC = 0.7   # масштаб к исходнику 1376x768; в игре кадр рисуется так, чтобы рост совпал с ригом
CLIPS = {  # клип: (fps, [исходники по порядку])
    'idle': (9, ['idle_master.png', 'idle_squash_0.jpg', 'idle_squash_1.jpg', 'idle_squash_0.jpg', 'idle_master.png',
                 'idle_stretch_0.jpg', 'idle_stretch_1.jpg', 'idle_stretch_0.jpg']),
}

def key(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    R, Gc, B = a[..., 0], a[..., 1], a[..., 2]
    al = 1 - np.clip((np.minimum(R, B) - Gc) / 235.0, 0, 1)
    al[(R > 200) & (B > 200) & (Gc < 90)] = 0
    mag = np.array([255, 0, 255], np.float32)
    fg = np.clip((a - (1 - al[..., None]) * mag) / np.maximum(al[..., None], 1e-3), 0, 255)
    return np.dstack([fg, al * 255]).astype(np.uint8)

def anchor(rgba):
    a = rgba[..., 3] > 128; ys, xs = np.nonzero(a); top, foot = ys.min(), ys.max()
    mid = a[int(top + (foot - top) * .35):int(top + (foot - top) * .65)]
    cols = mid.sum(0).astype(np.float64); cx = float(np.average(np.arange(len(cols)), weights=cols ** 3 + 1e-9))
    return cx, float(foot), float(foot - top)

def main():
    os.makedirs(OUT, exist_ok=True); meta = {}; cache = {}
    for clip, (fps, srcs) in CLIPS.items():
        fr = []
        for s in srcs:
            if s not in cache:
                rgba = key(os.path.join(SRC, s)); cx, fy, h = anchor(rgba); cache[s] = (rgba, cx, fy, h)
            fr.append(cache[s])
        # общий холст: все кадры ставим так, чтобы (cx, foot) совпали
        L = max(f[1] for f in fr); T = max(f[2] for f in fr)
        Rr = max(f[0].shape[1] - f[1] for f in fr); Bb = max(f[0].shape[0] - f[2] for f in fr)
        W, H = int(L + Rr) + 2, int(T + Bb) + 2; ax, ay = int(L), int(T)
        imgs = []
        for i, (rgba, cx, fy, h) in enumerate(fr):
            can = Image.new('RGBA', (W, H)); can.alpha_composite(Image.fromarray(rgba), (int(round(ax - cx)), int(round(ay - fy)))); imgs.append(can)
        # обрезка по общему bbox
        bb = None
        for im in imgs:
            b = im.getbbox(); bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
        bb = (bb[0] - 4, bb[1] - 4, bb[2] + 4, bb[3] + 4)
        names = []
        for i, im in enumerate(imgs):
            im = im.crop(bb); im = im.resize((round(im.width * SC), round(im.height * SC)), Image.LANCZOS)
            n = '%s_%d' % (clip, i); im.save(os.path.join(OUT, n + '.png')); names.append(n)
        meta[clip] = {'fps': fps, 'frames': names, 'ax': round((ax - bb[0]) * SC, 1), 'ay': round((ay - bb[1]) * SC, 1),
                      'h': round(max(f[3] for f in fr) * SC, 1), 'w': round((bb[2] - bb[0]) * SC)}
        print(clip, len(names), meta[clip])
    open(os.path.join(ROOT, 'js', 'roach_frames.js'), 'w', encoding='utf-8').write(
        '// Покадровые клипы таракана ур.3 (tools/p3b/build_frames3.py). ax/ay — точка стоп в кадре, h — рост.\n'
        'window.ROACH_F = ' + json.dumps(meta, separators=(',', ':')) + ';\n')

main()
