"""Keep the approved cast and AI artwork after legacy asset rebuilds."""
from pathlib import Path
import json
import shutil

def apply(root):
    root = Path(root)
    for name, folder in [('cabin', 'l7v4'), ('van_big', 'l7v4'), ('mega8', 'l8'), ('van8', 'l8'), ('van7', 'spr'), ('stasPipe8', 'l8')]:
        src = root / 'tools/no_passenger_art' / (name + '.png')
        dst = root / 'assets' / folder / src.name
        if src.exists() and (not dst.exists() or src.read_bytes() != dst.read_bytes()):
            shutil.copyfile(src, dst)
    for filename in ['js/sprites_data.js', 'js/l8_data.js']:
        p = root / filename
        s = p.read_text(encoding='utf-8')
        a = s.index('{')
        data, end = json.JSONDecoder().raw_decode(s[a:])
        for key in ['max7', 'maxt7', 'max8']:
            data.pop(key, None)
        if 'van7' in data:
            data['van7']['f'][2] = data['van7']['f'][0][:]
        if 'dazed8' in data:
            data['dazed8']['f'] = data['dazed8']['f'][:2]
            data['dazed8']['n'] = data['dazed8']['n'][:2]
        if filename == 'js/l8_data.js':
            stas_data = root / 'tools/no_passenger_art/stasPipe8.json'
            if stas_data.exists():
                data['stasPipe8'] = json.loads(stas_data.read_text(encoding='utf-8'))
        out = s[:a] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + s[a + end:]
        if out != s:
            p.write_text(out, encoding='utf-8')

if __name__ == '__main__':
    apply(Path(__file__).resolve().parents[1])
