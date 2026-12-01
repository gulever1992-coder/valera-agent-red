# Доля зелёных/фиолетовых пикселей по краю (2.5 px) во всех PNG
import sys, numpy as np, os
from PIL import Image
from scipy import ndimage as nd
rows = []
for p in open('tools/fringe/all.txt').read().split():
    try: a = np.asarray(Image.open(p).convert('RGBA')).astype(int)
    except Exception: continue
    vis = a[..., 3] > 16
    if vis.all() or not vis.any(): continue
    dd = nd.distance_transform_edt(vis); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    e = vis & (dd <= 2.5); n = max(1, e.sum())
    rows.append((p, (e & (np.minimum(r, b) > g + 6)).sum() / n, (e & (g > np.maximum(r, b) + 6)).sum() / n))
rows.sort(key=lambda x: -max(x[1], x[2]))
for p, pu, gr in rows[:int(sys.argv[1]) if len(sys.argv) > 1 else 40]: print(f'{p:45s} purple {pu*100:5.1f}%  green {gr*100:5.1f}%')
