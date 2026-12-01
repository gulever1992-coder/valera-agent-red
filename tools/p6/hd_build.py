# Ур.6 HD (2026-12): весь арт нарисован заново во Flow в стиле новых дюн (art_src/l6/hd/st_*.png).
# Собирает слои, землю, листы объектов, деревья-ворота, арену, струю бобра. Оригиналы до перерисовки: art_src/l6/hd/orig.
# Опорные площадки объектов и прочие числа -> js/l6_hd_data.js. Запуск: py tools/p6/hd_build.py [layers ground obj trees arena jet]
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HD = os.path.join(R, 'art_src', 'l6', 'hd')


def rd(n): return np.asarray(Image.open(os.path.join(HD, 'st_%s.png' % n)).convert('RGB')).astype(float)
def P(*a): return os.path.join(R, 'assets', *a)
def save(arr, path): Image.fromarray(arr.clip(0, 255).astype(np.uint8), 'RGBA').save(path, optimize=True)


def key(a, soft=None, holeY=None, shadow=False, pale=False, solid=None):
    """Голубой фон -> прозрачность. soft=(lo,hi): дымка становится полупрозрачной. holeY: ниже этой строки просветы не ищем."""
    H, W = a.shape[:2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = np.median(a[3:14].reshape(-1, 3), axis=0)
    bd = bg[2] - bg[0]
    sky0 = np.abs(a - bg).max(2) < 34                # фон Flow чуть градиентный: оценка по строкам
    rowbg = np.full((H, 3), np.nan)
    for y in range(H):
        if sky0[y].sum() > 40: rowbg[y] = np.median(a[y][sky0[y]], axis=0)
    for c in range(3):
        v = rowbg[:, c]; ok = ~np.isnan(v)
        rowbg[:, c] = np.interp(np.arange(H), np.where(ok)[0], v[ok])
    BG = ndimage.gaussian_filter1d(rowbg, 8, axis=0)[:, None, :]
    dist = np.sqrt(((a - BG) ** 2).sum(2)); d = b - r
    m = (dist < 40) | ((d > bd * 0.72) & (b > 150) & (dist < 75))
    if shadow: m |= (d > 48) & (np.abs(g - (r + b) / 2) < 26) & (b > 90) & (dist < 150)     # голубая тень на фоне
    if shadow: m |= (d > 60) & (dist < 95) & (b > 140)
    if pale: m |= (r > 165) & (b > 215) & (d > 15)
    lab, n = ndimage.label(m)
    edges = [lab[0], lab[:, 0], lab[:, -1]]
    if holeY is None and soft is None: edges.append(lab[-1])
    border = set(np.unique(np.concatenate(edges))) - {0}
    Y = np.arange(H)[:, None] * np.ones((1, W)); rng = range(1, n + 1)
    my = ndimage.maximum(Y, lab, rng); sz = ndimage.sum(m, lab, rng); dm = ndimage.mean(dist, lab, rng)
    big = np.zeros(n + 1, bool)
    for q in rng: big[q] = q in border or ((holeY is None or my[q - 1] < holeY) and sz[q - 1] > 3 and dm[q - 1] < 42)
    sky = big[lab]; near = ndimage.binary_dilation(sky, iterations=3) & ~sky
    al = np.where(sky, 0.0, np.where(near, np.clip(1 - (d - 22) / max(bd - 34, 1), 0, 1), 1.0))

    def un(A, lo): return np.clip((a - BG * (1 - A[..., None])) / np.maximum(A[..., None], lo), 0, 255)
    rgb = np.where((near & (al < 1))[..., None], un(al, 0.3), a)
    sp = near & (rgb[..., 2] > np.maximum(rgb[..., 0], rgb[..., 1]))
    rgb[..., 2] = np.where(sp, np.maximum(rgb[..., 0], rgb[..., 1]) * 0.97, rgb[..., 2])
    al = np.where(near, np.clip((al - 0.3) / 0.5, 0, 1), al)
    if soft:
        lo, hi = soft
        haze = np.clip((dist - lo) / (hi - lo), 0, 1)
        zone, _n = ndimage.label(dist < hi)
        top = list(set(np.unique(zone[0])) - {0})
        z = np.isin(zone, top) & ((Y < holeY) if holeY else True)
        A = np.where(z, haze, al)
        rgb = np.where(z[..., None], un(A, 0.35), rgb); al = A
    if solid is not None:                             # ниже первой плотной точки столбца (и ниже строки solid) — всё непрозрачно, исходный цвет
        so = ndimage.binary_opening(al > 0.8, iterations=4); first = np.where(so.any(0), np.argmax(so, 0), H); first = ndimage.maximum_filter1d(ndimage.median_filter(first, 9), 5); fill = (Y > np.maximum(first[None, :], solid))
        rgb = np.where((fill & (al < 0.98))[..., None], a, rgb); al = np.where(fill, 1.0, al)
    return np.dstack([rgb, al * 255]).clip(0, 255)


def join(Pn, Qn, E, tag=''):
    """Стык двух перекрытий шириной E по линии наименьшей разницы."""
    pa, qa = Pn[..., 3:] / 255, Qn[..., 3:] / 255
    d = np.abs(Pn[..., :3] * pa - Qn[..., :3] * qa).sum(2) + np.abs(pa - qa)[..., 0] * 300
    d = ndimage.gaussian_filter(d, 1.2)
    c = d.copy(); H = c.shape[0]
    for y in range(1, H):
        p = np.pad(c[y - 1], 2, constant_values=1e12)
        c[y] += np.min([p[i:i + E] for i in range(5)], axis=0)
    x = int(c[-1].argmin()); out = Qn.copy(); tot = 0; S = np.zeros(H, int)
    for y in range(H - 1, -1, -1):
        S[y] = x; tot += d[y, x]
        if y:
            lo = max(0, x - 2); x = lo + int(c[y - 1, lo:x + 3].argmin())
    F = 7
    for y in range(H):
        t = np.clip((np.arange(E) - S[y] + F) / (2 * F), 0, 1)[:, None]
        out[y] = Pn[y] * (1 - t) + Qn[y] * t
    print('  стык', tag, round(tot / H, 1)); return out


def scale(A, k):
    al = A[..., 3] / 255; w, h = max(1, round(A.shape[1] * k)), max(1, round(A.shape[0] * k))
    def rs(x): return np.array(Image.fromarray(x.astype(np.float32)).resize((w, h), Image.LANCZOS))
    a2 = rs(al)
    return np.dstack([rs(A[..., c] * al) / np.maximum(a2, 0.02) for c in range(3)] + [a2 * 255]).clip(0, 255)


what = set(sys.argv[1:]) or {'layers', 'ground', 'obj', 'trees', 'arena', 'jet'}
DATA = {}

if 'layers' in what:
    for n, A, B, E, top, bot, k in [('forest', 'forest3', 'forest5', 290, 104, 846, 0.88), ('bog', 'bog3', 'bog5', 290, 30, 846, 0.82)]:
        soft = (22, 62) if n == 'forest' else (26, 92)
        a, b = key(rd(A), soft, 700), key(rd(B), soft, 700); W = a.shape[1]
        out = np.concatenate([a[:, E:W - E], join(a[:, W - E:], b[:, :E], E, n), b[:, E:W - E], join(b[:, W - E:], a[:, :E], E, n)], axis=1)[top:bot]
        out = scale(out, k); out[-4:, :, 3] = 255; save(out, P('l6', n + '.png')); print(n, out.shape)
    # дали: вырезка по линии горизонта (цвета дымки близки к фону, проедать нельзя): небо = связное с верхом и почти цвета верха / бледной полосы
    for n, top, E, k in [('far', 350, 260, 0.92), ('city', 240, 240, 0.78)]:
        q = rd(n); H, W = q.shape[:2]; bg = np.median(q[4:200].reshape(-1, 3), axis=0)
        sky = np.sqrt(((q - bg) ** 2).sum(2)) < (24 if n == 'far' else 20)
        if n == 'far': sky |= (q[..., 0] > 160) & (q[..., 2] > 205) & (np.arange(H)[:, None] < 520)
        lab, _n = ndimage.label(sky); sky = np.isin(lab, list(set(np.unique(lab[0])) - {0}))
        if n == 'far':
            lim = np.array([np.argmax(~sky[:, c]) if (~sky[:, c]).any() else H for c in range(W)]); sky = np.arange(H)[:, None] < lim[None, :]
        A = np.clip(ndimage.gaussian_filter((~sky).astype(float), 0.7) * 1.6 - 0.45, 0, 1); A[sky] = np.minimum(A[sky], 0.0)
        a = np.dstack([q, A * 255]); ed = (~sky) & ndimage.binary_dilation(sky, iterations=2)
        for c in range(3): a[..., c] = np.where(ed, ndimage.minimum_filter(q[..., c], 3), q[..., c])          # светлая кромка не светится
        out = np.concatenate([a[:, E:W - E], join(a[:, W - E:], a[:, :E], E, n)], axis=1)[top:]
        out = scale(out, k); out[-4:, :, 3] = 255; save(out, P('l6', n + '.png')); print(n, out.shape)
    im = rd('sky'); yk = np.linspace(0, 1, im.shape[0])[:, None, None]             # верх неба спокойнее: без кислотного индиго
    soft_ = np.array([84, 122, 176.]) * (1 - yk) + np.array([196, 205, 190.]) * yk
    cl = np.clip((im[..., 0] - im[..., 2] + 110) / 90, 0, 1)[..., None]                # облака почти не трогаем
    w = 0.62 * (1 - cl * 0.85); im = im * (1 - w) + soft_ * w
    Image.fromarray(im.clip(0, 255).astype(np.uint8)).save(P('l6', 'sky.jpg'), quality=94)

    d = np.asarray(Image.open(P('l6', 'dunes.png')))[..., 3] / 255.; hgt = d.sum(0); W = len(hgt); kw = np.ones(161) / 161
    sm = np.convolve(np.concatenate([hgt[-80:], hgt, hgt[:80]]), kw, 'valid'); DATA['dunesLow'] = int(sm.argmin()) / 2; print('низкое место дюн', DATA['dunesLow'])

if 'ground' in what:
    a = key(rd('ground')); frac = (a[..., 3] > 128).mean(1)
    lab, n = ndimage.label(frac > 0.5)
    seg = [s for s in (np.where(lab == i + 1)[0] for i in range(n)) if len(s) > 60]
    assert len(seg) == 3, [len(s) for s in seg]
    for n, s in zip(('gr_forest', 'gr_bog', 'gr_sand'), seg):
        y1 = s[-1] - 3; surf = next(y for y in range(s[0] - 5, y1) if frac[y] > 0.93); y0 = max(surf - 46, 0)
        st = a[y0:y1].copy(); st[surf - y0 + 14:, :, 3] = 255
        E = 170; W = st.shape[1]
        out = np.concatenate([st[:, E:W - E], join(st[:, W - E:], st[:, :E], E, n)], axis=1)
        if n == 'gr_sand':                          # сухие травинки: серое -> соломенное
            up = (np.arange(out.shape[0])[:, None] < surf - y0 + 10); sat = out[..., :3].max(2) - out[..., :3].min(2); t = up & (sat < 45) & (out[..., 0] > 60)
            for c, kf in enumerate((1.02, 0.9, 0.62)): out[..., c] = np.where(t, out[..., c] * kf, out[..., c])
        save(out, P('l6', n + '.png')); DATA[n] = {'surf': (surf - y0) / 2}; print(n, out.shape, 'поверхность', surf - y0)

SDP = os.path.join(R, 'js', 'sprites_data.js')
sd = open(SDP, encoding='utf8').read()


def frames(n):
    i = sd.find('"%s": {' % n); j = sd.find(']]', i)
    return json.loads(sd[i + len(n) + 4:j + 2] + '}')['f'], i, j


OF = os.path.join(HD, 'orig_frames.json')
if not os.path.isfile(OF): json.dump({n: frames(n)[0] for n in ('plat6', 'deco6', 'lm6', 'fg6')}, open(OF, 'w'))
ORIG = json.load(open(OF))


def parts(sheet, rows, dil=5, merge=None):
    """Объекты листа построчно; rows — сколько объектов в каждом ряду."""
    a = key(rd(sheet), shadow=True)
    m = ndimage.binary_opening(a[..., 3] > 60, iterations=1)
    lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=dil))
    sz = ndimage.sum(m, lab, range(1, n + 1)); ids = [int(i) + 1 for i in np.argsort(-sz)[:sum(rows)]]
    bx = ndimage.find_objects(lab); it = sorted([(i, bx[i - 1]) for i in ids], key=lambda t: t[1][0].stop)
    out, p = [], 0
    for c in rows:
        out += sorted(it[p:p + c], key=lambda t: t[1][1].start); p += c
    res = []
    for k_, (i, _b) in enumerate(out):
        if merge and k_ == merge[1]: continue
        own = (lab == i) | (lab == out[merge[1]][0] if merge and k_ == merge[0] else False)
        A = a.copy(); A[~own] = 0
        ys, xs = np.where(A[..., 3] > 40)
        res.append(A[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return res


if 'obj' in what:
    S = {'plat6': {}, 'deco6': {}, 'lm6': {}, 'fg6': {}}
    def put(n, idx, lst, modes):
        for q, x in zip(idx, lst):
            if q is not None: S[n][q] = (x, modes(q))
    put('plat6', (0, 1, 2, 3, 4, 5), parts('plA2', [3, 3]), lambda q: 'w')
    put('plat6', (6, None, 7, 8, 9, 10), parts('plB2', [2, 2, 2]), lambda q: 'w')
    put('deco6', range(8), parts('de', [4, 1, 4], 5, (5, 4)), lambda q: 'h')
    put('lm6', (0, 1, 2, 3), parts('lmA', [4]), lambda q: 'h')
    put('lm6', (4, 5, 11, 7, 12), parts('lmB', [3, 2]), lambda q: 'w')
    put('lm6', (6, 10, 8, 9), parts('lmC', [4]), lambda q: 'h')
    put('lm6', (13, 14, 15, 16, 17), parts('lmD', [3, 2]), lambda q: 'h' if q in (14, 15) else 'w')
    put('fg6', (0, 1, 2, 4, 5, 6), parts('fgA', [3, 3]), lambda q: 'h')
    put('fg6', (3, 7, 8, 10), parts('fgB', [2, 2]), lambda q: 'h')
    put('fg6', (9, 11, 12, 13), parts('fgC', [1, 3]), lambda q: 'w' if q in (9, 13) else 'h')
    TW = {('lm6', 4): 400, ('lm6', 17): 400, ('lm6', 13): 420, ('lm6', 16): 420, ('lm6', 5): 340, ('lm6', 11): 300, ('lm6', 7): 340, ('lm6', 12): 380, ('plat6', 6): 420, ('plat6', 5): 196}
    TH = {('deco6', 0): 112, ('deco6', 4): 96, ('deco6', 6): 70, ('lm6', 10): 246, ('lm6', 8): 210}
    for n, it in S.items():
        of = ORIG[n]; assert sorted(it) == list(range(len(of))), (n, sorted(it))
        ims, fr, x, H = [], [], 1, 0
        for q in range(len(of)):
            A, mode = it[q]
            k = TW.get((n, q), of[q][2]) / A.shape[1] if mode == 'w' else TH.get((n, q), of[q][3]) / A.shape[0]
            B = scale(A, k)
            if (n, q) == ('plat6', 6): w0, h0 = B.shape[1], round(B.shape[0] * 1.42); B = np.array(Image.fromarray(B.astype(np.uint8), 'RGBA').resize((w0, h0), Image.LANCZOS)).astype(float)      # высота дюны как раньше: многоуровневый бой на арене
            h, w = B.shape[:2]; ims.append(B)
            if (n, q) in (('plat6', 6), ('lm6', 13), ('lm6', 16), ('lm6', 17), ('lm6', 15)): B[-14:, :, 3] *= np.linspace(1, 0, 14)[:, None]        # песчаное основание растворяется в песке
            if (n, q) == ('lm6', 15): t = B[..., 2] > B[..., 0] * 1.05; B[..., 2] = np.where(t, B[..., 2] * 0.62, B[..., 2]); B[..., 1] = np.where(t, B[..., 1] * 1.12, B[..., 1])   # синяя хвоя -> зелёная
            fr.append([x, 1, w, h, round(w / 2), h, round(w / 2), 0]); x += w + 3; H = max(H, h)
        sh = np.zeros((H + 2, x, 4))
        for B, f in zip(ims, fr): sh[1:1 + f[3], f[0]:f[0] + f[2]] = B
        save(sh, P('spr', n + '.png'))
        _fs, i, j = frames(n); seg = sd[i:j + 2]; p = seg.index('"f"')
        sd = sd[:i] + seg[:p] + '"f": ' + json.dumps(fr) + sd[j + 2:]
        print(n, sh.shape, [(f[2], f[3]) for f in fr])
        if n in ('plat6', 'lm6'):
            D = {}
            for q, B in enumerate(ims):
                m = B[..., 3] > 120; h, w = m.shape
                cols = np.array([np.argmax(m[:, c]) if m[:, c].any() else h for c in range(w)])
                top = float(np.median(cols[int(w * .22):int(w * .78)])); xs = np.where(cols < top + h * 0.12)[0]
                D[q] = [round(top / h, 3), round(min(0.94, (xs[-1] - xs[0] + 1) / w), 3)]
            if n == 'lm6': D[16] = [0.42, 0.6]; D[13] = [0.1, 0.42]; D[4] = [0.33, 0.42]
            DATA[n] = D
    open(SDP, 'w', encoding='utf8').write(sd)

if 'trees' in what:
    for n, ow in [('tree', 629), ('wall', 643)]:
        a = key(rd(n + '2')); k = 1024 / 1120; A = a[:, round(8 * k):round((8 + ow) * k)]
        save(A, P('spr', n + '_tall.png')); print(n, A.shape)

if 'arena' in what:
    Image.open(os.path.join(HD, 'st_arena2.png')).convert('RGB').resize((1280, 720), Image.LANCZOS).save(P('l6', 'arena.jpg'), quality=95)

if 'jet' in what:
    a = rd('jet'); r, g, b = a[..., 0], a[..., 1], a[..., 2]; d = g - np.maximum(r, b)
    A = np.dstack([r, np.where(d > 0, np.maximum(r, b), g), b, np.clip(1 - (d - 20) / 70, 0, 1) * 255])
    H, W = d.shape; out, fr = [], []
    for y0, y1 in ((0, H // 2), (H // 2, H)):
        for x0, x1 in ((0, W // 2), (W // 2, W)):
            C = A[y0:y1, x0:x1]; ys, xs = np.where(C[..., 3] > 90)
            B = scale(C[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 0.46)
            ys, xs = np.where(B[:, :14, 3] > 120); out.append(B)
            fr.append([0, 1, B.shape[1], B.shape[0], int(xs.mean()), int(ys.max())])       # ..., точка выхода струи
    x = 1; sh = np.zeros((max(B.shape[0] for B in out) + 2, sum(B.shape[1] + 3 for B in out) + 2, 4))
    for B, f in zip(out, fr):
        f[0] = x; sh[1:1 + B.shape[0], x:x + B.shape[1]] = B; x += B.shape[1] + 3
    save(sh, P('l6_jet.png')); DATA['jet'] = fr; print('jet', sh.shape, fr)

f = os.path.join(R, 'js', 'l6_hd_data.js'); old = {}
if os.path.isfile(f): old = json.loads(open(f, encoding='utf8').read().split('window.L6HD = ', 1)[1].rstrip().rstrip(';'))
old.update(json.loads(json.dumps(DATA)))
open(f, 'w', encoding='utf8').write('// HD-арт ур.6 (tools/p6/hd_build.py): опорные площадки [доля высоты сверху, доля ширины], поверхность земли, кадры струи бобра\nwindow.L6HD = ' + json.dumps(old) + ';\n')
