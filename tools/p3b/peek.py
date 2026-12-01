# Контакт-лист: py tools/p3b/peek.py out.png a.jpg b.jpg ... (из art_src/l3boss); вторая строка — разница с master2_0
import sys, numpy as np
from PIL import Image
D = 'C:/Users/gulev/CRM/valera-game/art_src/l3boss/'
out, names = sys.argv[1], sys.argv[2:]
m = Image.open(D + 'master2_0.jpg').convert('RGB')
W, H = 460, 257
S = Image.new('RGB', (W * len(names), H * 2))
for i, n in enumerate(names):
    im = Image.open(D + n).convert('RGB').resize(m.size)
    d = np.abs(np.asarray(m, int) - np.asarray(im, int)).sum(2)
    S.paste(im.resize((W, H)), (i * W, 0))
    S.paste(Image.fromarray(np.clip(d, 0, 255).astype('uint8')).convert('RGB').resize((W, H)), (i * W, H))
S.save(out)
