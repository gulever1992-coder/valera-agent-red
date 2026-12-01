# Сканер PNG: зелёный/розовый кант по краю и полупрозрачность внутри силуэта.
import os, sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def analyze(path):
    im = Image.open(path)
    if im.mode != 'RGBA':
        if 'transparency' not in im.info and im.mode not in ('LA', 'PA', 'P'): return None
        im = im.convert('RGBA')
    a = np.asarray(im).astype(np.int16)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    vis = al > 16
    if vis.all() or not vis.any(): return None
    dist = nd.distance_transform_edt(vis)          # расстояние до прозрачного
    edge = vis & (dist <= 2.5)
    core = (al >= 235) & (dist >= 4)
    if not core.any(): core = al >= 200
    if not core.any(): return {'vis': int(vis.sum()), 'semi': 1.0, 'green': 0, 'pink': 0}
    _, (iy, ix) = nd.distance_transform_edt(~core, return_indices=True)
    rr, rg, rb = r[iy, ix], g[iy, ix], b[iy, ix]
    gk = (g - np.maximum(r, b) > 30) & ~(rg - np.maximum(rr, rb) > 12)
    pk = (r - g > 45) & (b - g > 25) & ~((rr - rg > 30) & (rb - rg > 15))
    green = int((edge & gk).sum()); pink = int((edge & pk).sum())
    inner = vis & (dist > 3)
    semi = float(((al < 235) & inner).sum()) / max(1, inner.sum())
    return {'vis': int(vis.sum()), 'edge': int(edge.sum()), 'green': green, 'pink': pink, 'semi': round(semi, 3)}

if __name__ == '__main__':
    out = {}
    for dp, dn, fn in os.walk(os.path.join(ROOT, 'assets')):
        for f in fn:
            if f.lower().endswith('.png'):
                p = os.path.join(dp, f)
                try: res = analyze(p)
                except Exception as e: res = {'err': str(e)}
                if res: out[os.path.relpath(p, ROOT).replace(os.sep, '/')] = res
    json.dump(out, open(os.path.join(ROOT, 'tools/fringe/scan.json'), 'w'), indent=0)
    rows = [(k, v) for k, v in out.items() if 'edge' in v]
    rows.sort(key=lambda kv: -(kv[1]['green'] + kv[1]['pink']) / max(1, kv[1]['edge']))
    print('files', len(out))
    for k, v in rows[:70]:
        e = max(1, v['edge'])
        print(f"{k:45s} g{100*v['green']/e:5.1f}% p{100*v['pink']/e:5.1f}% semi{100*v['semi']:5.1f}%")
    print('--- semi')
    rows.sort(key=lambda kv: -kv[1]['semi'])
    for k, v in rows[:40]: print(f"{k:45s} semi{100*v['semi']:5.1f}%")
