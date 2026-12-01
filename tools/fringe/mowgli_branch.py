# Убирает ветку из рук маугли (mowgli2 кадры 9, 11; mowgli кадр 4): выше линии Y остаются только рамки кистей.
import json, os, shutil
import numpy as np
from PIL import Image
t = open('js/sprites_data.js', encoding='utf-8').read(); d, _ = json.JSONDecoder().raw_decode(t[t.index('{'):])
# кадр: (Y, [(x0, y0, x1, y1) рамки кистей в координатах кадра])
JOBS = {'mowgli2': {9: (45, [(26, 18, 44, 45)]), 11: (46, [(56, 19, 77, 46), (95, 14, 116, 46)])},
        'mowgli': {4: (45, [(33, 16, 52, 45)])}}
for sh, frames in JOBS.items():
    p = d[sh]['img']; bk = 'art_src/mowgli_branch_backup/' + os.path.basename(p)
    os.makedirs(os.path.dirname(bk), exist_ok=True)
    if not os.path.exists(bk): shutil.copy2(p, bk)
    a = np.asarray(Image.open(p).convert('RGBA')).copy()
    for i, (Y, boxes) in frames.items():
        x, y, w, h = d[sh]['f'][i][:4]
        keep = np.zeros((Y, w), bool)
        for x0, y0, x1, y1 in boxes: keep[y0:y1, x0:x1] = True
        reg = a[y:y + Y, x:x + w]; reg[~keep] = 0
    Image.fromarray(a, 'RGBA').save(p)
print('ok')
