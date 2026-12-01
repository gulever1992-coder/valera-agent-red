# Режет лист Flow 2x2 на кадры, убирает пурпур, выравнивает по линии стоп и центру тела.
# py tools/p3b/cut_sheet.py <sheet.jpg> <out_prefix> [gif]
import sys
from PIL import Image
import numpy as np

def cut(path):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    H, W, _ = im.shape; out = []
    for r in range(2):
        for c in range(2):
            a = im[r*H//2+6:(r+1)*H//2-6, c*W//2+6:(c+1)*W//2-6]
            R, Gc, B = a[..., 0], a[..., 1], a[..., 2]
            k = np.clip((np.minimum(R, B) - Gc) / 235.0, 0, 1)          # «пурпурность»
            al = 1 - k
            al[(R > 200) & (B > 200) & (Gc < 90)] = 0
            # unmix: c = al*fg + (1-al)*mag -> fg
            mag = np.array([255, 0, 255], np.float32)
            fg = (a - (1 - al[..., None]) * mag) / np.maximum(al[..., None], 1e-3)
            fg = np.clip(fg, 0, 255)
            # ряды толщиной <=2 px (линии сетки) убрать
            dark = (a.sum(2) < 120)
            al[:, dark.mean(0) > 0.9] = 0; al[dark.mean(1) > 0.9, :] = 0
            rgba = np.dstack([fg, al * 255]).astype(np.uint8)
            out.append(rgba)
    return out

def align(frames):
    res = []
    for f in frames:
        a = f[..., 3] > 128; ys, xs = np.nonzero(a)
        foot = ys.max()
        body = a[int(ys.min() + (foot - ys.min()) * 0.3):int(ys.min() + (foot - ys.min()) * 0.7)]
        bx = np.nonzero(body.any(0))[0]
        # центр туловища = медиана самого широкого сплошного куска по строкам середины
        cols = body.sum(0); cx = int(np.average(np.arange(len(cols)), weights=cols ** 3 + 1e-6))
        res.append((f, foot, cx))
    S = 760; out = []
    for f, foot, cx in res:
        can = Image.new('RGBA', (S, 420)); can.alpha_composite(Image.fromarray(f), (S // 2 - cx, 400 - foot)); out.append(can)
    return out

if __name__ == '__main__':
    fr = align(cut(sys.argv[1])); pre = sys.argv[2]
    for i, f in enumerate(fr): f.save('%s_%d.png' % (pre, i))
    if len(sys.argv) > 3:
        bg = [Image.alpha_composite(Image.new('RGBA', f.size, (40, 44, 52, 255)), f).convert('RGB') for f in fr]
        bg[0].save(sys.argv[3], save_all=True, append_images=bg[1:], duration=160, loop=0)
