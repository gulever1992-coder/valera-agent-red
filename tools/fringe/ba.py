# До (бэкап) / после: py ba.py out.png width файл...
import sys, os
from PIL import Image
out, W = sys.argv[1], int(sys.argv[2]); rows = []
for f in sys.argv[3:]:
    pair = []
    for p in ('art_src/fringe_backup/' + f, f):
        im = Image.open(p).convert('RGBA'); bg = Image.new('RGBA', im.size, (60, 110, 170, 255)); bg.alpha_composite(im)
        sc = W / im.size[0]; pair.append(bg.resize((W, max(1, int(im.size[1] * sc))), Image.LANCZOS).convert('RGB'))
    rows.append(pair)
o = Image.new('RGB', (W * 2 + 6, sum(p[0].size[1] + 6 for p in rows)), (0, 0, 0)); y = 0
for a, b in rows: o.paste(a, (0, y)); o.paste(b, (W + 6, y)); y += a.size[1] + 6
o.save(out)
