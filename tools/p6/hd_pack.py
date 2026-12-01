# Ур.6 HD: заготовки для Flow. Объекты листов раскладываются на голубом фоне 1376x768 (ряды), слои — отдельными картинками. Раскладка -> art_src/l6/hd/layout.json
import json, os
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); HD = os.path.join(R, 'art_src', 'l6', 'hd'); O = os.path.join(HD, 'orig'); OUT = os.path.join(HD, 'ref')
BG = (134, 180, 230); W, H = 1376, 768
s = open(os.path.join(R, 'js', 'sprites_data.js'), encoding='utf8').read()
def frames(n): i = s.find('"%s"' % n); j = s.find(']]', i); return json.loads(s[i + len(n) + 3:j + 2] + '}')['f']
LAY = {}
def sheet(tag, n, rows, k):
    F = frames(n); sh = Image.open(os.path.join(O, n + '.png')).convert('RGBA'); im = Image.new('RGB', (W, H), BG); it = {}
    hs = [max(F[q][3] for q in r) * k for r in rows]; gap = (H - sum(hs)) / (len(rows) + 1); y = gap
    for r, h in zip(rows, hs):
        tw = sum(F[q][2] for q in r) * k; gx = (W - tw) / (len(r) + 1); x = gx; assert gx > 12, (tag, r, gx)
        for q in r:
            f = F[q]; w, hh = round(f[2] * k), round(f[3] * k); sp = sh.crop((f[0], f[1], f[0] + f[2], f[1] + f[3])).resize((w, hh), Image.LANCZOS)
            px, py = round(x), round(y + h - hh); im.paste(sp, (px, py), sp); it[q] = [px, py, w, hh]; x += w + gx
        y += h + gap
    assert gap > 8, (tag, gap); im.save(os.path.join(OUT, tag + '.png')); LAY[tag] = {'sheet': n, 'k': k, 'items': it}
sheet('plA', 'plat6', [[0, 1, 2], [3, 4, 5]], 1.25)
sheet('plB', 'plat6', [[6, 7, 8], [9, 10]], 1.15)
sheet('de', 'deco6', [[0, 1, 2, 3], [4, 5, 6, 7]], 1.5)
sheet('lmA', 'lm6', [[0, 1, 2, 3]], 1.12)
sheet('lmB', 'lm6', [[4, 5, 11], [7, 12]], 1.2)
sheet('lmC', 'lm6', [[6, 10, 8, 9]], 1.1)
sheet('lmD', 'lm6', [[13, 14, 15], [16, 17]], 1.2)
sheet('fgA', 'fg6', [[0, 1, 2], [4, 5, 6]], 0.98)
sheet('fgB', 'fg6', [[3, 7, 8, 12]], 0.94) if False else sheet('fgB', 'fg6', [[3, 7], [8, 10]], 0.9)
sheet('fgC', 'fg6', [[9], [11, 12, 13]], 1.0)
def layer(tag, f, crop=None, size=None):
    im = Image.open(os.path.join(O, f)).convert('RGBA')
    if crop: im = im.crop(crop)
    bg = Image.new('RGBA', im.size, BG + (255,)); bg.alpha_composite(im); bg = bg.convert('RGB')
    if size: bg = bg.resize(size, Image.LANCZOS)
    bg.save(os.path.join(OUT, tag + '.png'))
layer('arena', 'arena.jpg'); layer('sky', 'sky.jpg')
layer('forestA', 'forest.png', (0, 0, 1208, 680)); layer('bogA', 'bog.png', (0, 0, 1173, 660))
layer('far', 'far.png'); layer('city', 'city.png', (0, 0, 1225, 380)); layer('tree', 'tree_tall.png'); layer('wall', 'wall_tall.png')
g = Image.new('RGB', (1280, 720), BG); y = 40
for f in ('gr_forest.jpg', 'gr_bog.jpg', 'gr_sand.jpg'):
    im = Image.open(os.path.join(O, f)).convert('RGB').resize((1280, 180)); g.paste(im, (0, y)); y += 230
g.save(os.path.join(OUT, 'ground.png'))
json.dump(LAY, open(os.path.join(HD, 'layout.json'), 'w'))
print(len(os.listdir(OUT)), 'заготовок')
