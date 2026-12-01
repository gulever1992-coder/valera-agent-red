# Таракан ур.3, покадровый (Cuphead-стиль): все кадры — Flow-правки master2_0.jpg (1376x768, пурпур), выровнены по мастеру.
# Отстрел рук: маска руки = разница master2_0 / noarm_0; в игре на кадр поверх маски (минус «движущаяся» часть кадра) кладётся noarm.
# Выход: assets/l3/roach_f/*.png + js/roach_frames.js.   py tools/p3b/build_frames4.py
import json, os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'art_src', 'l3boss'); OUT = os.path.join(ROOT, 'assets', 'l3', 'roach_f')
SC = 0.6
MASTER, NOARM = 'master2_0.jpg', 'noarm_0.jpg'
# кадр: исходник. Группы: sg — обрез (верх-лев), sp — дихлофос (верх-прав), pp — газета (низ-лев), sm — сигарета (низ-прав)
FR = {
    'base': MASTER,
    'sg1': 'sg_L1_b.jpg', 'sg2': 'sg_L1_a.jpg', 'sg3': 'sg_L2_a.jpg',
    'sp1': 'sp_R2_a.jpg', 'sp2': 'sp_R1_a.jpg', 'sp3': 'sp_C_b.jpg', 'sp4': 'sp_L2_a.jpg', 'sp5': 'sp_L1x_a.jpg', 'sg4': 'sg_R1_a.jpg', 'sg5': 'sg_R2_b.jpg', 'ppR2': 'pp_Rp_b.jpg', 'ppR3': 'pp_Rp2_d.jpg', 'ppU2': 'pp_Up_b.jpg',
    'ppU': 'pp_up_a.jpg', 'pp1': 'pp_L1_a.jpg', 'pp2': 'pp_L2_a.jpg', 'pp3': 'pp_L2_b.jpg',
    'smD': 'sm_drag_a.jpg', 'smD2': 'sm_drag_b.jpg', 'smB': 'sm_blow_b.jpg',
    'fAng': 'face_angry_0.jpg', 'fAng2': 'face_angry_1.jpg',
    'fLau': 'face_laugh_a.jpg', 'fLau2': 'face_laugh_b.jpg', 'fPai': 'face_pain_a.jpg', 'fSca': 'face_scared_a.jpg',
    'stU': 'stomp_up_a.jpg', 'stD': 'stomp_dn_a.jpg',
    'noarm': NOARM, 'acC': 'acid_ch_a.jpg', 'acS': 'acid_sp_a.jpg', 'acS2': 'acid_sp_b.jpg',
}
ITEM = {'sg': 'uL', 'sp': 'uR', 'pp': 'lL', 'sm': 'lR'}

def load(n): return np.asarray(Image.open(os.path.join(SRC, n)).convert('RGB').resize((1376, 768), Image.LANCZOS)).astype(np.float32)

def key(a):
    R, Gc, B = a[..., 0], a[..., 1], a[..., 2]
    al = 1 - np.clip((np.minimum(R, B) - Gc) / 235.0, 0, 1)
    al[(R > 200) & (B > 200) & (Gc < 90)] = 0
    mag = np.array([255, 0, 255], np.float32)
    fg = np.clip((a - (1 - al[..., None]) * mag) / np.maximum(al[..., None], 1e-3), 0, 255)
    return np.dstack([fg, al * 255]).astype(np.uint8)

def dmask(a, b, thr=60, grow=7):
    d = np.abs(a - b).sum(2) > thr
    m = Image.fromarray((d * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(grow))
    return np.asarray(m) > 127

def comps(m):  # связные компоненты (4-связность), простая заливка
    lab = np.zeros(m.shape, np.int32); n = 0; H, W = m.shape
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]: continue
        n += 1; st = [(y0, x0)]; lab[y0, x0] = n
        while st:
            y, x = st.pop()
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; st.append((yy, xx))
    return lab, n

def main():
    os.makedirs(OUT, exist_ok=True)
    M = load(MASTER); N = load(NOARM)
    have = {k: v for k, v in FR.items() if os.path.exists(os.path.join(SRC, v))}
    miss = [v for k, v in FR.items() if k not in have]
    if miss: print('нет исходников:', miss)
    src = {k: load(v) for k, v in have.items()}
    keyed = {k: key(a) for k, a in src.items()}
    # общий кадр по объединению альф
    U = np.zeros(M.shape[:2], bool)
    for k in keyed: U |= keyed[k][..., 3] > 40
    ys, xs = np.nonzero(U); x0, y0, x1, y1 = xs.min() - 6, ys.min() - 6, xs.max() + 7, ys.max() + 7
    W, H = round((x1 - x0) * SC), round((y1 - y0) * SC)
    T = lambda x, y: [round(float(x - x0) * SC, 1), round(float(y - y0) * SC, 1)]
    def save(name, rgba):
        im = Image.fromarray(rgba).crop((x0, y0, x1, y1)).resize((W, H), Image.LANCZOS); im.save(os.path.join(OUT, name + '.png'))
    def savem(name, m):
        a = np.zeros(m.shape + (4,), np.uint8); a[..., :3] = 255; a[..., 3] = m * 255; save(name, a)
    # тело / ноги для якоря
    bal = keyed['noarm'][..., 3] > 128; by, bx = np.nonzero(bal); foot = by.max(); top = by.min()
    mid = bal[int(top + (foot - top) * .4):int(top + (foot - top) * .7)]; cols = mid.sum(0).astype(float)
    cx = float(np.average(np.arange(len(cols)), weights=cols ** 3 + 1e-9))
    # маски рук: компоненты разницы мастер/noarm, раскладываем по четвертям относительно центра тела
    am = dmask(M, N, 60, 9) & (keyed['base'][..., 3] > 40)
    lab, n = comps(am[::2, ::2]); lab = np.kron(lab, np.ones((2, 2), np.int32))[:M.shape[0], :M.shape[1]]
    yc = top + (foot - top) * 0.47
    arms = {a: np.zeros(M.shape[:2], bool) for a in ('uL', 'uR', 'lL', 'lR')}
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 1500: continue
        yy, xx = np.nonzero(m); mx, my = xx.mean(), yy.mean()
        arms[('u' if my < yc else 'l') + ('L' if mx < cx else 'R')] |= m
    meta = {'W': W, 'H': H, 'ax': round((cx - x0) * SC, 1), 'ay': round((foot - y0) * SC, 1), 'h': round((foot - top) * SC, 1),
            'fr': {}, 'arm': {}}
    for a, m in arms.items():
        m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 127
        savem('arm_' + a, m); yy, xx = np.nonzero(m)
        # плечо — точка маски, ближайшая к центру тела; бокс для хитбокса
        d = (xx - cx) ** 2 + (yy - yc) ** 2; j = d.argmin()
        meta['arm'][a] = {'sh': T(xx[j], yy[j]), 'box': T(xx.min(), yy.min()) + [round((xx.max() - xx.min()) * SC), round((yy.max() - yy.min()) * SC)],
                          'c': T(xx.mean(), yy.mean())}
        print('arm', a, int(m.sum()))
    save('noarm', keyed['noarm'])
    for k, rgba in keyed.items():
        if k == 'noarm': continue
        save('f_' + k, rgba); info = {}
        if k != 'base' and not k.startswith('ac'):
            mv = dmask(src[k], M, 70, 11)
            lab2, n2 = comps(mv[::2, ::2]); keep = np.zeros_like(mv)
            if n2:
                lab2 = np.kron(lab2, np.ones((2, 2), np.int32))[:mv.shape[0], :mv.shape[1]]
                sz = np.bincount(lab2.ravel())[1:]
                for i, s in enumerate(sz):
                    if s > 600: keep |= lab2 == i + 1
            mv = keep
            g0 = k[:2]
            if g0 in ITEM:  # сдвиг чужих рук Flow — не «движение»: иначе при их отстреле остаются обломки
                oth = np.zeros_like(mv)
                for a2, m2 in arms.items():
                    if a2 != ITEM[g0]: oth |= m2
                oth = np.asarray(Image.fromarray((oth * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(21))) > 127
                mv = mv & ~oth
            if mv.any(): savem('mv_' + k, mv); info['mv'] = 1
            g = k[:2]
            if g in ITEM and mv.any():  # кончик предмета: точка движущейся части, дальняя от плеча
                sh = meta['arm'][ITEM[g]]['sh']; shx, shy = sh[0] / SC + x0, sh[1] / SC + y0
                tm = mv & (keyed[k][..., 3] > 128) & ~arms[ITEM[g]]  # только новое положение предмета, не «след» мастера
                if g == 'sm': tm = mv & (keyed[k][..., 3] > 128) & (np.arange(M.shape[0])[:, None] < yc)  # рот/кольцо
                yy, xx = np.nonzero(tm if tm.any() else mv)
                if g == 'sm': j = None; info['tip'] = T(float(xx.mean()), float(yy.mean()))
                elif k.startswith('ppU'): j = None; b = yy < yy.min() + 25; info['tip'] = T(float(xx[b].mean()), float(yy.min()))
                elif g == 'pp': j = None; b = yy > yy.max() - 25; info['tip'] = T(float(xx[b].mean()), float(yy.max()))
                else: j = ((xx - shx) ** 2 + (yy - shy) ** 2).argmax()
                if j is not None: info['tip'] = T(xx[j], yy[j])
        meta['fr'][k] = info
        print(k, info)
    # кончики предметов в базовом кадре: дальние точки масок рук
    for g, a in ITEM.items():
        m = arms[a]; yy, xx = np.nonzero(m); sh = meta['arm'][a]['sh']; shx, shy = sh[0] / SC + x0, sh[1] / SC + y0
        j = ((xx - shx) ** 2 + (yy - shy) ** 2).argmax(); meta['arm'][a]['tip'] = T(xx[j], yy[j])
    open(os.path.join(ROOT, 'js', 'roach_frames.js'), 'w', encoding='utf-8').write(
        '// Кадры таракана ур.3 (tools/p3b/build_frames4.py): f_* — целые рисунки, arm_* — маски рук, mv_* — движущаяся часть кадра.\n'
        'window.ROACH_F = ' + json.dumps(meta, separators=(',', ':'), ensure_ascii=False) + ';\n')
    print('W,H', W, H, 'ax', meta['ax'], 'ay', meta['ay'], 'h', meta['h'])

main()
