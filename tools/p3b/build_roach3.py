# Риг таракана ур.3 в формате редактора финального босса (L10.Sem3Core).
# Источник: art_src/l3boss/body_v4_1_cut.png (1188x763). Руки — жёсткие сегменты плечо/предплечье/кисть
# (локтевой и кистевой шар у нижнего сегмента, чтобы сгиб не рвался); тело, ноги, усы — сетки (skin).
# Выход: assets/l3/roach3/*.png (+ копии в art_src/l3boss/roach3/src/) и js/roach3_data.js (window.ROACH3).
# Дальше правится в редакторе tools/p3b/editor.html. Запуск: py tools/p3b/build_roach3.py [--keep-clips]
import sys, os, json, math
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC = 'art_src/l3boss/body_v4_1_cut.png'
OUT = 'assets/l3/roach3/'; SRCD = 'art_src/l3boss/roach3/src/'
os.makedirs(OUT, exist_ok=True); os.makedirs(SRCD, exist_ok=True)
RGBA = np.asarray(Image.open(SRC).convert('RGBA'))
H, W = RGBA.shape[:2]
A0 = RGBA[..., 3] / 255.0
yy, xx = np.mgrid[0:H, 0:W]
CX = 595
J = dict(root=(CX, 740), torso=(CX, 520), belly=(CX, 560), neck=(CX, 285), headT=(CX, 150),
         aL=(540, 118), aL2=(420, 40), aR=(650, 118), aR2=(770, 40),
         hipL=(430, 470), kneeL=(305, 445), ankL=(300, 650), footL=(265, 735),
         uLs=(415, 258), uLe=(300, 260), uLw=(140, 262), uLt=(10, 258),
         lLs=(405, 345), lLe=(295, 345), lLw=(135, 350), lLt=(10, 350))
def mir(p): return (2 * CX - p[0], p[1])
for a, b in [('hipL', 'hipR'), ('kneeL', 'kneeR'), ('ankL', 'ankR'), ('footL', 'footR')]: J[b] = mir(J[a])
for s in 'uL', 'lL':
    for c in 'sewt': J[s[0] + 'R' + c] = mir(J[s + c])
J['uRs'] = (775, 258); J['lRs'] = (785, 345)
ARMS = ['uL', 'uR', 'lL', 'lR']

def seg_d(a, b):
    ax, ay = a; bx, by = b; dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy or 1
    t = np.clip(((xx - ax) * dx + (yy - ay) * dy) / L2, 0, 1)
    return np.hypot(xx - ax - t * dx, yy - ay - t * dy)
def ell(c, rx, ry): return ((xx - c[0]) / rx) ** 2 + ((yy - c[1]) / ry) ** 2 <= 1
def disc(c, r): return np.hypot(xx - c[0], yy - c[1]) <= r

M = A0 > 0.02
# руки: полосы снаружи от линии отреза, перекрытие полос делим по ближайшей ломаной
cand = {}
for a in ARMS:
    s = J[a + 's']; band = (yy >= s[1] - 50) & (yy <= s[1] + 52)
    cand[a] = M & band & ((xx < s[0]) if a[1] == 'L' else (xx > s[0]))
poly = {a: np.minimum(np.minimum(seg_d(J[a + 's'], J[a + 'e']), seg_d(J[a + 'e'], J[a + 'w'])), seg_d(J[a + 'w'], J[a + 't'])) for a in ARMS}
arm_m = {}
for a in ARMS:
    other = [b for b in ARMS if b != a and b[1] == a[1]][0]
    arm_m[a] = cand[a] & ~(cand[other] & (poly[other] < poly[a]))
HEAD = ell((CX, 205), 100, 95)
ant_m = {'L': M & (yy < 175) & ~HEAD & (xx < CX), 'R': M & (yy < 175) & ~HEAD & (xx >= CX)}
used = np.zeros_like(M)
for m in list(arm_m.values()) + list(ant_m.values()): used |= m
BODY = M & ~used
SHELL = ell((CX, 470), 205, 250) & ~HEAD
leg_m = {}
for s in 'LR':
    side = (xx < CX) if s == 'L' else (xx >= CX)
    leg_m[s] = BODY & ~SHELL & ~HEAD & side & (yy > 380)
TRUNK = BODY & ~leg_m['L'] & ~leg_m['R']

parts = []
def cut(name, m, pad=1):
    al = (A0 * nd.binary_dilation(m, iterations=pad)).clip(0, 1)
    ys, xs = np.nonzero(al > 0.01); x0, y0, x1, y1 = max(0, xs.min() - 2), max(0, ys.min() - 2), min(W, xs.max() + 3), min(H, ys.max() + 3)
    im = np.dstack([RGBA[..., :3], (al * 255).astype('uint8')])[y0:y1, x0:x1]
    img = Image.fromarray(im.astype('uint8')); img.save(OUT + name + '.png'); img.save(SRCD + name + '.png')
    w, h = img.size
    return dict(id=name, img=name, w=int(w), h=int(h), x=round(x0 + w / 2, 1), y=round(y0 + h / 2, 1), r=0, sx=1, sy=1)

# сегменты рук: X1 без локтевого шара, X2 = предплечье + шар локтя без кистевого, X3 = кисть + шар запястья
arm_parts = {}
for a in ARMS:
    s, e, w, t = (J[a + c] for c in 'sewt')
    D = np.stack([seg_d(s, e), seg_d(e, w), seg_d(w, t)]); k = D.argmin(0); m = arm_m[a]
    E = disc(e, 26) & m; Wc = disc(w, 17) & m
    m1 = m & (k == 0) & ~E
    m2 = ((m & (k == 1)) | E) & ~Wc
    m3 = (m & (k == 2)) | Wc
    arm_parts[a] = []
    for i, mm in enumerate([m1, m2, m3]):
        p = cut(a + str(i + 1), mm); p['bone'] = a + str(i + 1); arm_parts[a].append(p)

def skin(name, m, bones, grid, soft, tag=None):
    p = cut(name, m); p.update(mode='skin', skin=bones, grid=grid, soft=soft)
    if tag: p['tag'] = tag
    return p
body = skin('body', TRUNK, ['root', 'torso', 'belly', 'head'], 16, 40)
legs = {s: skin('leg' + s, leg_m[s], ['th' + s, 'sh' + s, 'ft' + s], 16, 14, 'leg' + s) for s in 'LR'}
ants = {s: skin('ant' + s, ant_m[s], ['a%s1' % s, 'a%s2' % s], 12, 10) for s in 'LR'}

# порядок: верхние руки и плечи нижних — за телом; предплечья нижних (газета, сигарета) — спереди
parts = arm_parts['uL'] + arm_parts['uR'] + [arm_parts['lL'][0], arm_parts['lR'][0], legs['L'], legs['R'], body, ants['L'], ants['R']] + \
        arm_parts['lL'][1:] + arm_parts['lR'][1:]

def lerp(a, b, u): return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)
bones = [dict(id='root', p=None, x=CX, y=740, tx=CX, ty=600),
         dict(id='torso', p='root', x=CX, y=520, tx=CX, ty=300),
         dict(id='belly', p='torso', x=CX, y=560, tx=CX, ty=700),
         dict(id='head', p='torso', x=CX, y=285, tx=CX, ty=150)]
for s in 'LR':
    a0, a2 = J['a' + s], J['a%s2' % s]; m = lerp(a0, a2, 0.45)
    bones += [dict(id='a%s1' % s, p='head', x=a0[0], y=a0[1], tx=m[0], ty=m[1]), dict(id='a%s2' % s, p='a%s1' % s, x=m[0], y=m[1], tx=a2[0], ty=a2[1])]
for s in 'LR':
    bones += [dict(id='th' + s, p='root', x=J['hip' + s][0], y=J['hip' + s][1], tx=J['knee' + s][0], ty=J['knee' + s][1]),
              dict(id='sh' + s, p='th' + s, x=J['knee' + s][0], y=J['knee' + s][1], tx=J['ank' + s][0], ty=J['ank' + s][1]),
              dict(id='ft' + s, p='sh' + s, x=J['ank' + s][0], y=J['ank' + s][1], tx=J['foot' + s][0], ty=J['foot' + s][1])]
for a in ARMS:
    s, e, w, t = (J[a + c] for c in 'sewt')
    bones += [dict(id=a + '1', p='torso', x=s[0], y=s[1], tx=e[0], ty=e[1]),
              dict(id=a + '2', p=a + '1', x=e[0], y=e[1], tx=w[0], ty=w[1]),
              dict(id=a + '3', p=a + '2', x=w[0], y=w[1], tx=t[0], ty=t[1])]
for b in bones:
    for k in 'x', 'y', 'tx', 'ty': b[k] = round(float(b[k]), 1)

# ---- позы рук через IK: запястье в точку (координаты тела в покое), кисть под углом, локоть к подсказке
def ang(p, q): return math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]))
def wrapd(a): return (a + 180) % 360 - 180
def arm(a, wrist, hand, elbow):
    s, e, w, t = (J[a + c] for c in 'sewt')
    L1, L2 = math.dist(s, e), math.dist(e, w)
    d = min(max(math.dist(s, wrist), abs(L1 - L2) + 1), L1 + L2 - 0.5)
    base = math.atan2(wrist[1] - s[1], wrist[0] - s[0])
    al = math.acos(max(-1, min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))))
    best = None
    for sg in (1, -1):
        d1 = base + sg * al; el = (s[0] + L1 * math.cos(d1), s[1] + L1 * math.sin(d1))
        sc = math.dist(el, elbow)
        if best is None or sc < best[0]: best = (sc, math.degrees(d1), el)
    _, d1, el = best; w2 = (el[0] + L2 * math.cos(math.radians(ang(el, wrist))), 0)
    d2 = ang(el, wrist)
    r1 = wrapd(d1 - ang(s, e)); r2 = wrapd(d2 - d1 - (ang(e, w) - ang(s, e))); r3 = wrapd(hand - d2 - (ang(w, t) - ang(e, w)))
    return {a + '1': r1, a + '2': r2, a + '3': r3}
def mx(p): return (2 * CX - p[0], p[1])
def armR(a, wrist, hand, elbow):     # правая — зеркалом левой позы
    return arm(a, mx(wrist), wrapd(180 - hand), mx(elbow))

POSE = {}
POSE['hipL'] = arm('uL', (372, 452), 32, (255, 330))                # кулак на бедре, локоть наружу
POSE['hipR'] = armR('uR', (372, 452), 32, (255, 330))
POSE['paperL'] = arm('lL', (318, 292), -88, (300, 450))             # газету держит у груди
POSE['cigR'] = armR('lR', (330, 330), -70, (300, 450))              # сигарета чуть в стороне
POSE['cigMouth'] = armR('lR', (490, 318), -38, (330, 450))          # сигарета у рта
POSE['paperUp'] = arm('lL', (330, 120), -115, (240, 260))           # замах газетой над головой
POSE['paperHit'] = arm('lL', (190, 525), 150, (250, 330))           # хлоп газетой вниз-влево
POSE['upL'] = arm('uL', (300, 95), -95, (230, 230))                 # руки вверх
POSE['upR'] = armR('uR', (300, 95), -95, (230, 230))
POSE['fistL'] = arm('uL', (290, 120), -80, (230, 290))              # грозит кулаком
POSE['fistR'] = armR('uR', (290, 120), -80, (230, 290))
POSE['bellyL'] = arm('lL', (470, 520), 20, (330, 470))              # держится за пузо
POSE['bellyR'] = armR('lR', (470, 520), 20, (330, 470))
POSE['punchBackR'] = armR('uR', (300, 130), -60, (360, 330))        # замах кулаком
POSE['punchHitR'] = armR('uR', (310, 500), 120, (330, 330))         # кулак вниз-вперёд
POSE['punchBackL'] = arm('uL', (300, 130), -60, (360, 330))
POSE['punchHitL'] = arm('uL', (310, 500), 120, (330, 330))
POSE['flailL'] = arm('uL', (210, 160), -150, (300, 330)); POSE['flailR'] = armR('uR', (210, 160), -150, (300, 330))
POSE['flailL2'] = arm('lL', (200, 240), -160, (300, 420)); POSE['flailR2'] = armR('lR', (200, 240), -160, (300, 420))

def K(*frames):      # frames: (t, {bone: r | [r,dx,dy,s]}) -> k
    k = {}
    for t, d in frames:
        for b, v in d.items():
            v = v if isinstance(v, (list, tuple)) else [v]
            row = [round(t, 3)] + [round(float(x), 2) for x in v]
            k.setdefault(b, []).append(row)
    return k
def P(*names, **extra):
    o = {}
    for n in names: o.update(POSE[n])
    o.update(extra); return o
IDLE_ARMS = ('hipL', 'hipR', 'paperL', 'cigR')
clips = {}
clips['idle'] = dict(len=4, loop=1, fade=0.3, k=K(
    (0, P(*IDLE_ARMS, torso=[0, 0, 0, 1], head=0, aL1=0, aL2=0, aR1=0, aR2=0, belly=[0, 0, 0, 1])),
    (1.0, P('hipL', 'hipR', 'paperL', 'cigR', torso=[0.6, 0, -2, 1.012], head=2, aL1=-6, aL2=-8, aR1=5, aR2=6, belly=[0, 0, 0, 1.02])),
    (1.7, P('hipL', 'hipR', 'paperL', 'cigMouth', head=4)),
    (2.3, P('hipL', 'hipR', 'paperL', 'cigMouth', head=-2)),
    (3.0, P(*IDLE_ARMS, torso=[-0.6, 0, -1, 1.008], head=-2, aL1=4, aL2=6, aR1=-6, aR2=-8, belly=[0, 0, 0, 1.01])),
))
for b in list(clips['idle']['k']):     # замкнуть цикл на t=4
    clips['idle']['k'][b].append([4] + clips['idle']['k'][b][0][1:])
LEG0 = dict(thL=0, shL=0, ftL=0, thR=0, shR=0, ftR=0)
clips['stomp'] = dict(len=2.2, loop=0, fade=0.15, k=K(
    (0, P(*IDLE_ARMS, root=[0, 0, 0], torso=0, **LEG0)),
    (0.5, P('upL', 'upR', 'paperL', 'cigR', root=[0, 0, -10], torso=-4, thL=38, shL=-22, ftL=-10)),
    (0.74, P('hipL', 'hipR', 'paperL', 'cigR', root=[0, 0, 8], torso=0, thL=-4, shL=4, ftL=0)),
    (1.1, P(*IDLE_ARMS, root=[0, 0, 0], **LEG0)),
    (1.6, P('upL', 'upR', 'paperL', 'cigR', root=[0, 0, -10], torso=4, thR=-38, shR=22, ftR=10)),
    (1.84, P('hipL', 'hipR', 'paperL', 'cigR', root=[0, 0, 8], torso=0, thR=4, shR=-4, ftR=0)),
    (2.2, P(*IDLE_ARMS, root=[0, 0, 0], **LEG0)),
))
clips['paper'] = dict(len=1.2, loop=0, fade=0.12, k=K(
    (0, P('paperL', torso=0, head=0)),
    (0.45, P('paperUp', torso=4, head=-4)),
    (0.66, P('paperHit', torso=-7, head=6)),
    (0.86, P('paperHit', torso=-6, head=4)),
    (1.2, P('paperL', torso=0, head=0)),
))
clips['smoke'] = dict(len=2.4, loop=0, fade=0.15, k=K(
    (0, P('cigR', head=[0, 0, 0, 1], torso=[0, 0, 0, 1])),
    (0.35, P('cigMouth', head=[3, 0, 0, 1])),
    (0.9, P('cigMouth', head=[-6, 0, -4, 1.02], torso=[0, 0, -3, 1.03])),
    (1.3, P('cigR', head=[-8, 0, -6, 1.03], torso=[0, 0, -3, 1.035])),
    (1.6, P('cigR', head=[4, 0, 4, 0.99], torso=[0, 0, 0, 1])),
    (1.75, P('cigR', head=[-2, 0, 0, 1.01])),
    (1.9, P('cigR', head=[5, 0, 4, 0.99])),
    (2.4, P('cigR', head=[0, 0, 0, 1], torso=[0, 0, 0, 1])),
))
lk = []
for i in range(15):
    t = i * 0.1; q = 1 if i % 2 else -1; e = 0 if i in (0, 14) else 1
    lk.append((t, P('upL', 'upR', 'bellyL', 'bellyR', head=[-10 * e + 4 * q * e, 0, -4 * e, 1], torso=[q * 1.5 * e, 0, -3 * e * (i % 2), 1 + 0.03 * e * (i % 2)],
                    belly=[0, 0, 0, 1 + 0.05 * e * (i % 2)], aL1=8 * q * e, aR1=-8 * q * e, root=[0, 0, -4 * e * (i % 2)])))
lk[0] = (0, P(*IDLE_ARMS, head=[0, 0, 0, 1], torso=[0, 0, 0, 1], belly=[0, 0, 0, 1], aL1=0, aR1=0, root=[0, 0, 0]))
lk[-1] = (1.4, lk[0][1])
clips['laugh'] = dict(len=1.4, loop=0, fade=0.15, k=K(*lk))
ak = []
for i in range(9):
    q = 1 if i % 2 else -1
    ak.append((i * 0.1, P('fistL', 'fistR', 'paperL', 'cigR', head=[q * 3, 0, 6, 1.03], torso=[q * 1, 0, 0, 1.02], root=[q * 2, 0, 0], aL1=-20, aR1=20,
                          uL2=POSE['fistL']['uL2'] + q * 6, uR2=POSE['fistR']['uR2'] - q * 6)))
clips['anger'] = dict(len=0.8, loop=1, fade=0.15, k=K(*ak))
def punch(side):
    bk, ht = ('punchBackR', 'punchHitR') if side == 'R' else ('punchBackL', 'punchHitL')
    hip = 'hipR' if side == 'R' else 'hipL'; sg = 1 if side == 'R' else -1
    return dict(len=1.0, loop=0, fade=0.1, k=K(
        (0, P(hip, torso=0, head=0, root=[0, 0, 0])),
        (0.45, P(bk, torso=-6 * sg, head=-4 * sg, root=[-6 * sg, 0, -4])),
        (0.56, P(ht, torso=9 * sg, head=6 * sg, root=[12 * sg, 0, 4])),
        (0.7, P(ht, torso=8 * sg, head=5 * sg, root=[12 * sg, 0, 4])),
        (1.0, P(hip, torso=0, head=0, root=[0, 0, 0])),
    ))
clips['punch'] = punch('R'); clips['punchL'] = punch('L')
def spit(n):
    return dict(len=1.4, loop=0, fade=0.12, k=K(
        (0, dict(head=[0, 0, 0, 1], torso=[0, 0, 0, 1], aL1=0, aR1=0)),
        (0.6, dict(head=[0, 0, -12, 1.05], torso=[0, 0, -4, 1.04], aL1=-14, aR1=14)),
        (0.84, dict(head=[0, 0, 16, 0.97], torso=[0, 0, 4, 0.98], aL1=12, aR1=-12)),
        (1.0, dict(head=[0, 0, 10, 0.98], torso=[0, 0, 2, 0.99])),
        (1.4, dict(head=[0, 0, 0, 1], torso=[0, 0, 0, 1], aL1=0, aR1=0)),
    ))
clips['spit'] = spit(3); clips['fan'] = spit(5)
tk = []
for i in range(20):
    q = 1 if i % 2 else -1; e = 0 if i in (0, 19) else 1
    tk.append((i * 0.1, P('flailL', 'flailR', 'flailL2', 'flailR2', torso=[q * 3 * e, q * 3 * e, 0, 1], head=[q * 6 * e, 0, 0, 1], root=[q * 4 * e, 0, 0])))
tk[0] = (0, P(*IDLE_ARMS, torso=[0, 0, 0, 1], head=[0, 0, 0, 1], root=[0, 0, 0])); tk[-1] = (1.9, P(*IDLE_ARMS, torso=[0, 0, 0, 1], head=[0, 0, 0, 1], root=[0, 0, 0]))
clips['trans'] = dict(len=1.9, loop=0, fade=0.1, k=K(*tk))
sk = []
for i in range(9):
    q = 1 if i % 2 else -1
    sk.append((i * 0.1, P('upL', 'upR', 'flailL2', 'flailR2', head=[q * 6, 0, 0, 1], torso=[q * 2, 0, 0, 1], aL1=q * 15, aR1=-q * 15,
                          uL2=POSE['upL']['uL2'] + q * 15, uR2=POSE['upR']['uR2'] - q * 15)))
clips['sink'] = dict(len=0.8, loop=1, fade=0.2, k=K(*sk))

OLD = 'js/roach3_data.js'
data = dict(use=True, bob=dict(x=0, y=1.5, r=0.3), size=[W, H], cx=CX, water=740, top=20, box=[0, 0, W, H],
            roles=dict(torso='torso', head='head', armL=['lL1', 'lL2', 'lL3'], armR=['lR1', 'lR2', 'lR3'], legs=[['thL', 'shL', 'ftL'], ['thR', 'shR', 'ftR']]),
            pts=dict(m=dict(b='head', x=CX, y=250), e=dict(b='head', x=560, y=190), e2=dict(b='head', x=630, y=190),
                     paper=dict(b='lL3', x=J['lLt'][0] + 40, y=J['lLt'][1]), cig=dict(b='lR3', x=J['lRt'][0] - 40, y=J['lRt'][1])),
            bones=bones, parts=parts, clips=clips)
if '--keep-clips' in sys.argv and os.path.exists(OLD):
    old = json.loads(open(OLD, encoding='utf-8').read().split('=', 1)[1].strip().rstrip(';'))
    data['clips'] = old.get('clips', clips)
open(OLD, 'w', encoding='utf-8').write('// Риг таракана ур.3 (tools/p3b/build_roach3.py, правка — tools/p3b/editor.html)\nwindow.ROACH3 = ' + json.dumps(data, ensure_ascii=False) + ';\n')
print('parts', len(parts), 'bones', len(bones), 'clips', list(clips))
for n in ('hipL', 'paperL', 'cigR', 'cigMouth', 'punchHitR'): print(n, {k: round(v) for k, v in POSE[n].items()})
