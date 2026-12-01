# Ур.2: цельный забор с колючкой слева от проходной (Flow: art_src/l2/fence_gate_a.png, пурпурный фон) -> assets/b/fence2.png
# Высота подогнана под забор на левом краю assets/b/gate.png (верх столбов y=204, низ y=432 в пикселях gate.png).
import os
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
a = np.asarray(Image.open(os.path.join(ROOT, 'art_src', 'l2', 'fence_gate_a.png')).convert('RGB')).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
mag = np.minimum(r, b) - g
al = np.clip(1 - (mag - 60) / 150, 0, 1)
rgb = a.copy(); rgb[..., 0] = np.where(mag > 0, np.minimum(r, g + 30), r); rgb[..., 2] = np.where(mag > 0, np.minimum(b, g + 30), b)
img = np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8)
im = Image.fromarray(img, 'RGBA')
bb = im.getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox(); im = im.crop(bb)
def make(im, height, tone, top, name):
    k = height / im.height
    P = np.asarray(im).astype(float); A = P[..., 3:4] / 255     # уменьшение с предумноженной альфой
    def rs(x): return np.array(Image.fromarray(x.astype(np.float32)).resize((round(im.width * k), round(im.height * k)), Image.LANCZOS))
    al = rs(A[..., 0]).copy(); rgb = np.dstack([rs(P[..., c] * A[..., 0]) for c in range(3)]) / np.maximum(al, 0.02)[..., None]
    H2 = rgb.shape[0]; wall = rgb[int(H2 * .3):int(H2 * .96)].reshape(-1, 3)
    if tone is not None: rgb = (rgb - wall.mean(0)) * (tone.std(0) / wall.std(0)).clip(0.7, 1.1) + tone.mean(0)
    al[:top] = np.clip(al[:top] * 1.5, 0, 1)                       # тонкая колючка не должна раствориться
    wire = (al[:top] > 0) & (al[:top] < 1); rgb[:top][wire] *= 0.75
    ex = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]; pm = (ex > 4)                # остаток пурпура на проволоке и кромках -> серый
    for c in (0, 2): rgb[..., c] = np.where(pm & ((np.arange(al.shape[0])[:, None] < top + 4) | (al < 0.98)), rgb[..., 1] + 3, rgb[..., c])
    out = Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    out.save(os.path.join(ROOT, 'assets', 'b', name), optimize=True); print(name, out.size)


gate = np.asarray(Image.open(os.path.join(ROOT, 'assets', 'b', 'gate.png')).convert('RGBA')).astype(float)
make(im, 432 - 204, gate[250:420, 0:20, :3].reshape(-1, 3), 30, 'fence2.png')          # слева от проходной
# справа от доски почёта до цеха: верх стены y=222, низ 432 (стена 210 px против 188 слева), тон родной; начинается столбом (48 % ширины), он закрывает стык
part = im.crop((int(im.width * 0.478), 0, im.width, im.height))
make(part, round(228 * 210 / 188), None, 33, 'fence2r.png')
