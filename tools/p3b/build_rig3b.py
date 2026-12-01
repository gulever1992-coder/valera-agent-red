# Риг босса ур.3 — огромный таракан (art_src/l3boss/body_v4_1_cut.png, 1188x763, T-поза).
# По образцу tools/p10/rig/build_rig3.py: тело+ноги — одна сетка с весами костей; каждая из 4 рук — свой слой
# (плечо/предплечье/кисть), чтобы отстреливаться; усы — свои слои. Культя (плечевой шар) остаётся на теле.
# Правки из редактора: art_src/l3boss/rig/overrides.json (J — суставы, cut — x-линии отреза рук).
# Выход: assets/l3/roach_rig.png + js/roach_rig_data.js (L3.RIGD). Запуск: py tools/p3b/build_rig3b.py [--debug]
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

DBG = '--debug' in sys.argv
SRC = 'art_src/l3boss/body_v4_1_cut.png'
EDIT = 'art_src/l3boss/rig/'; os.makedirs(EDIT, exist_ok=True)
RGBA = np.asarray(Image.open(SRC).convert('RGBA')).astype(float)
H, W = RGBA.shape[:2]
A0 = RGBA[..., 3] / 255.0
yy, xx = np.mgrid[0:H, 0:W]
OV = json.load(open(EDIT + 'overrides.json', encoding='utf-8')) if os.path.exists(EDIT + 'overrides.json') else {}

CX = 595
J = dict(root=(CX, 740), torso=(CX, 520), chest=(CX, 360), belly=(CX, 560), neck=(CX, 285), head=(CX, 200),
         aL=(540, 118), aL2=(420, 40), aR=(650, 118), aR2=(770, 40),
         hipL=(430, 470), kneeL=(305, 445), ankL=(300, 650), footL=(265, 735),
         # руки: s — отрез у тела, e — локоть, w — запястье, t — кончик
         uLs=(415, 258), uLe=(300, 260), uLw=(140, 262), uLt=(10, 258),
         lLs=(405, 345), lLe=(295, 345), lLw=(135, 350), lLt=(10, 350))
def mir(p): return (2 * CX - p[0], p[1])
for a, b in [('hipL', 'hipR'), ('kneeL', 'kneeR'), ('ankL', 'ankR'), ('footL', 'footR')]: J[b] = mir(J[a])
for s in 'uL', 'lL':
    for c in 'sewt': J[s[0] + 'R' + c] = mir(J[s + c])
J['uRs'] = (775, 258); J['lRs'] = (785, 345)
J.update({k: tuple(v) for k, v in OV.get('J', {}).items()})

ARMS = ['uL', 'uR', 'lL', 'lR']     # верх-лев (газета не тут), верх-прав, низ-лев (газета), низ-прав (сигарета)
BONES = ['id', 'root', 'torso', 'belly', 'head', 'aL1', 'aL2', 'aR1', 'aR2', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR'] + \
        [a + c for a in ARMS for c in '123']
BI = {b: i for i, b in enumerate(BONES)}

def seg_d(p, a, b):
    ax, ay = a; bx, by = b; dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy or 1
    t = np.clip(((p[0] - ax) * dx + (p[1] - ay) * dy) / L2, 0, 1)
    return np.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy)

def ell(c, rx, ry): return ((xx - c[0]) / rx) ** 2 + ((yy - c[1]) / ry) ** 2 <= 1

M = A0 > 0.02
# руки: прямоугольные полосы снаружи от линии отреза
arm_m = {}
for a in ARMS:
    s = J[a + 's']; y0, y1 = s[1] - 50, s[1] + 52
    band = (yy >= y0) & (yy <= y1)
    arm_m[a] = M & band & ((xx < s[0]) if a[1] == 'L' else (xx > s[0]))
HEAD = ell((CX, 205), 100, 95)
ant_m = {'L': M & (yy < 175) & ~HEAD & (xx < CX), 'R': M & (yy < 175) & ~HEAD & (xx >= CX)}
used = np.zeros_like(M)
for m in list(arm_m.values()) + list(ant_m.values()): used |= m
BODY = M & ~used

# метки костей тела: голова / грудь / брюхо / ноги по ближайшему отрезку
SHELL = ell((CX, 470), 205, 250) & ~HEAD
lab = np.full((H, W), BI['torso'])
lab[HEAD & (yy < 290)] = BI['head']
lab[SHELL & (yy > 540)] = BI['belly']
for s in 'LR':
    side = (xx < CX) if s == 'L' else (xx >= CX)
    leg = BODY & ~SHELL & ~HEAD & side & (yy > 380)
    segs = [('th' + s, J['hip' + s], J['knee' + s]), ('sh' + s, J['knee' + s], J['ank' + s]), ('ft' + s, J['ank' + s], J['foot' + s])]
    D = np.stack([seg_d((xx, yy), a, b) for _, a, b in segs])
    k = D.argmin(0)
    for i, (n, _, _) in enumerate(segs): lab[leg & (k == i)] = BI[n]
lab[ant_m['L']] = BI['aL1']; lab[ant_m['R']] = BI['aR1']

STEP = 12
def mesh(mask, labels, sigma=14):
    g = nd.binary_dilation(mask, iterations=STEP)
    gx = np.arange(0, W + STEP, STEP); gy = np.arange(0, H + STEP, STEP); nx, ny = len(gx), len(gy)
    maps = {int(b): nd.gaussian_filter(((labels == b) & mask).astype(float), sigma) for b in np.unique(labels[mask])}
    vid = -np.ones((ny, nx), int); V = []; T = []
    def vert(i, j):
        if vid[j, i] >= 0: return vid[j, i]
        x, y = float(gx[i]), float(gy[j]); xi, yi = min(int(x), W - 1), min(int(y), H - 1)
        ws = {b: m[yi, xi] for b, m in maps.items()}
        if sum(ws.values()) < 1e-4:     # вне маски — ближайшая метка
            d = nd.distance_transform_edt(~mask, return_distances=False, return_indices=True) if False else None
            ws = {int(labels[yi, xi]): 1.0}
        top = sorted(ws.items(), key=lambda kv: -kv[1])[:3]; s = sum(w for _, w in top) or 1
        top = [(b, w / s) for b, w in top] + [(0, 0.0)] * (3 - len(top))
        vid[j, i] = len(V); V.append([x, y] + [int(b) for b, _ in top] + [round(float(top[0][1]), 3), round(float(top[1][1]), 3)]); return vid[j, i]
    for j in range(ny - 1):
        for i in range(nx - 1):
            x0, y0 = gx[i], gy[j]
            if g[min(y0 + STEP // 2, H - 1), min(x0 + STEP // 2, W - 1)] or g[min(y0, H - 1), min(x0, W - 1)]:
                a, b, c, d = vert(i, j), vert(i + 1, j), vert(i + 1, j + 1), vert(i, j + 1); T += [a, b, c, a, c, d]
    return V, T

layers = {}; imgs = {}
def layer(name, m, labels):
    # метки вне маски — от ближайшего пикселя маски (чтобы кромка сетки не цепляла чужие кости)
    idx = nd.distance_transform_edt(~m, return_distances=False, return_indices=True)
    labels = labels[idx[0], idx[1]]
    al = (A0 * nd.binary_dilation(m, iterations=1)).clip(0, 1)
    ys, xs = np.nonzero(al > 0.01); x0, y0, x1, y1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3
    imgs[name] = Image.fromarray(np.dstack([RGBA[..., :3], al * 255])[y0:y1, x0:x1].clip(0, 255).astype('uint8'))
    V, T = mesh(m, labels); layers[name] = {'o': [int(x0), int(y0)], 'V': V, 'T': T}

# усы: два отрезка
for s in 'LR':
    L = np.full((H, W), BI['a%s1' % s])
    d1 = seg_d((xx, yy), J['a' + s], J['a%s2' % s]); far = np.hypot(xx - J['a' + s][0], yy - J['a' + s][1]) > np.hypot(*np.subtract(J['a%s2' % s], J['a' + s])) * 0.45
    L[far] = BI['a%s2' % s]
    layer('ant' + s, ant_m[s], L)
layer('body', BODY, lab)
for a in ARMS:
    s, e, w, t = (J[a + c] for c in 'sewt')
    D = np.stack([seg_d((xx, yy), s, e), seg_d((xx, yy), e, w), seg_d((xx, yy), w, t)])
    L = np.array([BI[a + '1'], BI[a + '2'], BI[a + '3']])[D.argmin(0)]
    layer('arm_' + a, arm_m[a], L)

AW = 2048; x = y = rowh = 0; place = {}
for k in sorted(imgs, key=lambda k: -imgs[k].size[1]):
    w, h = imgs[k].size
    if x + w > AW: x = 0; y += rowh + 2; rowh = 0
    place[k] = (int(x), int(y), int(w), int(h)); x += w + 2; rowh = max(rowh, h)
AH = y + rowh
atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
for k, (x, y, w, h) in place.items(): atlas.paste(imgs[k], (x, y))
os.makedirs('assets/l3', exist_ok=True); atlas.save('assets/l3/roach_rig.png', optimize=True)
out = {}
for k, L in layers.items():
    px, py = place[k][0] - L['o'][0], place[k][1] - L['o'][1]
    out[k] = {'v': [c for v in L['V'] for c in (v[0], v[1], round((v[0] + px) / AW, 5), round((v[1] + py) / AH, 5), v[2], v[3], v[4], v[5], v[6])], 't': [int(i) for i in L['T']]}
data = {'aw': AW, 'ah': AH, 'size': [W, H], 'bones': BONES, 'J': {k: list(v) for k, v in J.items()}, 'layers': out, 'rect': {k: list(v) for k, v in place.items()}}
open('js/roach_rig_data.js', 'w', encoding='utf-8').write('// собрано tools/p3b/build_rig3b.py\nwindow.L3RIG = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print('atlas', atlas.size, {k: (len(v['V']), len(v['T']) // 3) for k, v in layers.items()})
if DBG:
    col = np.random.RandomState(3).randint(40, 255, (len(BONES), 3)); col[BI['torso']] = (150, 150, 150)
    vis = (RGBA[..., :3] * 0.45 + col[lab] * 0.55)
    for a in ARMS:
        s, e, w, t = (J[a + c] for c in 'sewt')
        D = np.stack([seg_d((xx, yy), s, e), seg_d((xx, yy), e, w), seg_d((xx, yy), w, t)])
        L = np.array([BI[a + '1'], BI[a + '2'], BI[a + '3']])[D.argmin(0)]
        vis[arm_m[a]] = (RGBA[..., :3] * 0.45 + col[L] * 0.55)[arm_m[a]]
    vis[~M] = 255
    v = Image.fromarray(vis.astype('uint8')); d = ImageDraw.Draw(v)
    for k, p in J.items(): d.ellipse([p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5], outline=(255, 0, 0), width=2); d.text((p[0] + 6, p[1] - 6), k, fill=(200, 0, 0))
    v.save(EDIT + 'regions.png')
