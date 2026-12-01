# Финал ур.3: покадровый провал таракана в унитаз и смыв (кадры Flow на зелёном фоне).
# Исходники art_src/l3/sink/fr1..fr8.png (без лап: руки отстрелены, ноги в чаше) (1376x768, унитаз в одном месте во всех кадрах).
# Выход: assets/l3/sink/sN.png (вырезка в пикселях холста 1280x720) + js/l3sink_data.js (смещения в логических px 640x360).
import os, json
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(ROOT, 'art_src', 'l3', 'sink')
OUT = os.path.join(ROOT, 'assets', 'l3', 'sink')
os.makedirs(OUT, exist_ok=True)
# опоры: низ подножия унитаза Flow (x 689.5, y 678) -> игровой унитаз на холсте (x 637.5, y 635), масштаб по высоте унитаза
S = 0.963
SX, SY, DX, DY = 689.5, 678, 637.5, 635

data = {}
for i in range(1, 9):
    im = Image.open(os.path.join(SRC, f'fr{i}.png')).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = g - np.maximum(r, b)                       # «зелёность» пикселя
    al = np.clip(1 - (d - 25) / 55, 0, 1)          # мягкий край
    g2 = np.where(d > 0, np.maximum(r, b) + d * 0.15, g)   # убираем зелёный ореол
    if i == 3:                                      # Flow оставил по бокам два оторванных обрубка лап — стираем эти коричневые компоненты
        from scipy import ndimage
        blue = b > r + 8
        lab, n = ndimage.label(ndimage.binary_opening((al > 0.6) & ~blue, iterations=3))
        for q in range(1, n + 1):
            m = lab == q
            if 150 < m.sum() < 6000: al[ndimage.binary_dilation(m, iterations=8) & ~blue & ((lab == q) | (lab == 0))] = 0; print('стёрт обрубок', int(m.sum()))
    rgba = np.dstack([r, g2, b, al * 255]).clip(0, 255).astype(np.uint8)
    img = Image.fromarray(rgba, 'RGBA')
    W, H = img.size
    img = img.resize((round(W * S), round(H * S)), Image.LANCZOS)
    ox, oy = DX - SX * S, DY - SY * S               # положение левого верха на холсте
    bb = img.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    img = img.crop(bb)
    img.save(os.path.join(OUT, f's{i}.png'), optimize=True)
    data[f's{i}'] = [round((ox + bb[0]) / 2, 2), round((oy + bb[1]) / 2, 2), img.size[0] / 2, img.size[1] / 2]
    print(f's{i}', img.size, data[f's{i}'])

with open(os.path.join(ROOT, 'js', 'l3sink_data.js'), 'w', encoding='utf8') as f:
    f.write('// Кадры финала ур.3 (tools/p3b/build_sink.py): [x, y, w, h] в логических px; рисовать картинку assets/l3/sink/<имя>.png в этот прямоугольник.\n')
    f.write('window.L3SINK = ' + json.dumps(data) + ';\n')
