# Прозрачным пикселям (alpha=0) даём цвет ближайшего видимого — иначе остаток хромакея
# в RGB прозрачной зоны размазывается сжатием webp на край спрайта (зелёный/фиолетовый кант).
import os, sys, shutil, time
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
n = 0
for f in sys.argv[1:]:
    try:
        im = Image.open(f)
        if im.mode != 'RGBA': im = im.convert('RGBA')
        a = np.asarray(im).copy()
        al = a[..., 3]; inv = al == 0; vis = al > 0
        if not inv.any() or not vis.any(): continue
        _, (iy, ix) = nd.distance_transform_edt(inv, return_indices=True)
        new = a[iy, ix, :3]
        if np.array_equal(new[inv], a[..., :3][inv]): continue
        a[..., :3][inv] = new[inv]
        rel = os.path.relpath(f, ROOT); bk = os.path.join(ROOT, 'art_src', 'fringe_backup', rel)
        if not os.path.exists(bk): os.makedirs(os.path.dirname(bk), exist_ok=True); shutil.copy2(f, bk)
        for k in range(4):
            try: Image.fromarray(a, 'RGBA').save(f); break
            except OSError: time.sleep(0.5)
        n += 1
    except Exception as e: print('ERR', f, e)
print('bled', n)
