# Контакт-лист листа спрайтов на сером фоне с номерами кадров: py sheet.py name out.png [scale]
import sys, json
from PIL import Image, ImageDraw
name, out = sys.argv[1], sys.argv[2]; sc = float(sys.argv[3]) if len(sys.argv) > 3 else 1
t = open('js/sprites_data.js', encoding='utf-8').read(); d, _ = json.JSONDecoder().raw_decode(t[t.index('{'):])
s = d[name]; img = s['img'] if '/' in s['img'] else 'assets/spr/' + s['img']
im = Image.open(img).convert('RGBA'); fr = s['f']
W = sum(int(f[2] * sc) + 6 for f in fr); H = int(max(f[3] for f in fr) * sc) + 14
o = Image.new('RGBA', (W, H), (90, 90, 90, 255)); dr = ImageDraw.Draw(o); x = 0
for i, f in enumerate(fr):
    c = im.crop((f[0], f[1], f[0] + f[2], f[1] + f[3])).resize((max(1, int(f[2] * sc)), max(1, int(f[3] * sc))), Image.NEAREST)
    o.alpha_composite(c, (x, 12)); dr.text((x, 0), str(i), fill=(255, 255, 0)); x += c.size[0] + 6
o.save(out); print(img, len(fr), o.size)
