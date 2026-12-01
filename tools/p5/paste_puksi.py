# Вклейка правки вывески МАКСИ -> ПУКСИ (арт Codex) в исходник l5_land_b.png и ячейку e4 атласа l5_elev.
import os, sys, shutil
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from key_green import key_green

SRC = os.path.join(ROOT, 'art_src', 'l5_land_b.png')
NEW = os.path.join(ROOT, 'art_src', 'l5_puksi_facade.png')
ATL = os.path.join(ROOT, 'assets', 'l5_elev.png')
_v = [int(v) for v in sys.argv[1:]]; BOXES = [tuple(_v[i:i + 4]) for i in range(0, len(_v), 4)]; BOX = BOXES[0]  # x0 y0 x1 y1 (можно несколько рамок подряд) в координатах четверти 768x512

bk = os.path.join(ROOT, 'art_src', 'backup_l5_land_b_maksi.png')
if not os.path.exists(bk): shutil.copy(SRC, bk)
bk2 = os.path.join(ROOT, 'art_src', 'backup_l5_elev_maksi.png')
if not os.path.exists(bk2): shutil.copy(ATL, bk2)

src = Image.open(bk).convert('RGB')
w, h = src.width // 2, src.height // 2
new = Image.open(NEW).convert('RGB').resize((w, h), Image.LANCZOS)
for BX in BOXES: src.paste(new.crop(BX), BX[:2])
src.save(SRC)

cell = src.crop((0, 0, w, h))
a = key_green(cell); a = np.array(a.convert('RGBA')) if hasattr(a, 'convert') else a
al = a[..., 3] > 0
ys = np.where(al.any(axis=1))[0]; xs = np.where(al.any(axis=0))[0]
im = Image.fromarray(a[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1], 'RGBA')
bg = Image.new('RGBA', im.size, (58, 58, 66, 255)); bg.alpha_composite(im)
atl = Image.open(bk2).convert('RGB')
atl.paste(bg.convert('RGB').resize((512, 340), Image.LANCZOS), (0, 340))
atl.save(ATL, optimize=True)
print('ok', BOXES)
