import sys, json
from PIL import Image
sys.path.insert(0, 'tools/fringe')
sheet, idx, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
txt = open('js/sprites_data.js', encoding='utf-8').read()
d, _ = json.JSONDecoder().raw_decode(txt[txt.index('{'):])
s = d[sheet]
fr = s['f'][idx]
x, y, w, h = fr[:4]
src = 'assets/spr/' + s['img'] if '/' not in s['img'] else s['img']
im = Image.open(src).convert('RGBA').crop((x, y, x + w, y + h))
bg = Image.new('RGBA', im.size, (40, 40, 40, 255)); bg.alpha_composite(im)
bg.resize((w * 3, h * 3), Image.NEAREST).save(out)
print(src, fr)
