# До/после без записи в assets: py cmp.py out.png width файл...
import sys, os, shutil, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fix
from PIL import Image
out, W = sys.argv[1], int(sys.argv[2]); rows = []
td = tempfile.mkdtemp()
for f in sys.argv[3:]:
    t = os.path.join(td, os.path.basename(f)); shutil.copy(f, t); fix.fix(t)
    pair = []
    for p in (f, t):
        im = Image.open(p).convert('RGBA'); bg = Image.new('RGBA', im.size, (60, 110, 170, 255)); bg.alpha_composite(im)
        sc = W / im.size[0]; pair.append(bg.resize((W, max(1, int(im.size[1] * sc))), Image.LANCZOS).convert('RGB'))
    rows.append(pair)
H = sum(p[0].size[1] + 6 for p in rows)
o = Image.new('RGB', (W * 2 + 6, H), (0, 0, 0)); y = 0
for a, b in rows: o.paste(a, (0, y)); o.paste(b, (W + 6, y)); y += a.size[1] + 6
o.save(out)
