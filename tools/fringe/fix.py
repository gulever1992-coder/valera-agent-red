# Чистит зелёный/пурпурный кант от хромакея по краю силуэта (адаптивно к цвету соседнего «нутра»).
# py tools/fringe/fix.py [--dry] [--magenta-inner] файлы...   Бэкап оригинала: art_src/fringe_backup/<путь>
import os, sys, shutil
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SKIP = ('fx', 'gas', 'smoke', 'glow', 'puff', 'boom', 'cloud', 'acid', 'flame', 'fire', 'spark', 'light', 'shadow', 'beam', 'ray')
T = 22

def fix(path, magenta_inner=False, dry=False):
    im = Image.open(path)
    if im.mode != 'RGBA': im = im.convert('RGBA')
    a = np.asarray(im).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3]
    vis = al > 16
    if vis.all() or not vis.any(): return 0
    dist = nd.distance_transform_edt(vis)
    band = vis & (dist <= 3.5)
    core = (al >= 235) & (dist >= 4.5)
    if core.sum() < 50: core = (al >= 200) & (dist >= 2.5)
    if core.sum() < 20: return 0
    _, (iy, ix) = nd.distance_transform_edt(~core, return_indices=True)
    ref = rgb[iy, ix]
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    sg = g - (r + b) / 2; sm = (r + b) / 2 - g - np.abs(r - b) * 0.5      # зелёный / пурпурный перекос
    rg_ = ref[..., 1] - (ref[..., 0] + ref[..., 2]) / 2
    rm_ = (ref[..., 0] + ref[..., 2]) / 2 - ref[..., 1] - np.abs(ref[..., 0] - ref[..., 2]) * 0.5
    deep = (vis & (dist > 2.5)).astype(np.float32)
    den = nd.uniform_filter(deep, 7); num = nd.uniform_filter(deep * (sg > 12), 7)
    notleaf = (den > 0.08) & (num < den * 0.15)        # внутри рядом нет зелени — значит, это кант, а не листва
    mk = (r + b) / 2 - g
    pnum = nd.uniform_filter(deep * (mk > 12), 7)
    notpurple = (den > 0.08) & (pnum < den * 0.15)
    sp = r - (g + b) / 2 - np.abs(g - b)                                    # розово-красный (g≈b)
    rp_ = ref[..., 0] - (ref[..., 1] + ref[..., 2]) / 2 - np.abs(ref[..., 1] - ref[..., 2])
    bad = band & ((((sg > 6) & (sg - np.maximum(rg_, 0) > T)) | ((sg > 7) & (g > np.maximum(r, b) + 4) & (rg_ < 3))) & ((sg < 40) | ((g > 200) & (r < 80) & (b < 80)) | notleaf) | ((sm > 6) & (sm - np.maximum(rm_, 0) > T)) | ((mk > 8) & (np.minimum(r, b) > g + 4) & (rm_ < 3) & notpurple)
                  | ((sp > 20) & (sp - np.maximum(rp_, 0) > T + 8)))
    if magenta_inner:   # пурпурные «дыры» хромакея внутри (фоны ур.6)
        hsv = np.asarray(Image.fromarray(rgb.astype(np.uint8)).convert('HSV')).astype(np.float32)
        h = hsv[..., 0] * 360 / 255
        bad |= vis & (h >= 285) & (h <= 356) & (hsv[..., 1] > 45) & (hsv[..., 2] > 40)
        # фон: розовый ореол хромакея глубже края (до 9 px), g≈b
        pinkK = (r > 150) & (r - g > 40) & (b >= g - 45) & (b > 85)
        okc = vis & ~pinkK & (al >= 235)
        _, (qy, qx) = nd.distance_transform_edt(~okc, return_indices=True)
        q = rgb[qy, qx]; qp = q[..., 0] - (q[..., 1] + q[..., 2]) / 2 - np.abs(q[..., 1] - q[..., 2])
        bad |= vis & (dist <= 9) & pinkK
    n = int(bad.sum())
    if not n or dry: return n
    lum = rgb @ np.array([0.3, 0.59, 0.11], np.float32)
    good = vis & ~bad & (al >= 200)
    _, (gy, gx) = nd.distance_transform_edt(~good, return_indices=True)
    src = rgb[gy, gx]; lsrc = src @ np.array([0.3, 0.59, 0.11], np.float32)
    k = np.clip(lum / np.maximum(lsrc, 1), 0.3, 1.6)[..., None]
    rep = np.clip(src * k, 0, 255)
    dark = (lum < 45)[..., None]                 # тёмная обводка: просто убрать оттенок
    neu = np.repeat(lum[..., None], 3, -1)
    new = np.where(dark, neu, rep)
    out = a.copy(); out[..., :3] = np.where(bad[..., None], new, rgb)
    rel = os.path.relpath(path, ROOT)
    bk = os.path.join(ROOT, 'art_src', 'fringe_backup', rel)
    if not rel.startswith('..') and not os.path.exists(bk): os.makedirs(os.path.dirname(bk), exist_ok=True); shutil.copy2(path, bk)
    Image.fromarray(out.round().astype(np.uint8), 'RGBA').save(path, optimize=False)
    return n

if __name__ == '__main__':
    args = sys.argv[1:]; dry = '--dry' in args; mi = '--magenta-inner' in args
    files = [f for f in args if not f.startswith('--')]
    tot = 0
    for f in files:
        base = os.path.basename(f).lower()
        if any(s in base for s in SKIP) and not mi: continue
        try: n = fix(f, mi, dry)
        except Exception as e: print('ERR', f, e); continue
        if n: tot += 1; print(n, f)
    print('files changed:', tot)
