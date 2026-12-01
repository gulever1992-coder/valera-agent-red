# Ур.6: небо зоны дюн из Flow (art_src/l6/new/sky_dunes_a.png) -> assets/l6/sky_dunes.jpg (бесшовный тайл, рисуется 1:1 в пикселях холста).
import os, shutil
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(ROOT, 'art_src', 'l6', 'new', 'sky_dunes_a.png'); DST = os.path.join(ROOT, 'assets', 'l6', 'sky_dunes.jpg')
OLD = os.path.join(ROOT, 'art_src', 'l6', 'sky_dunes_old.jpg')
if os.path.isfile(DST) and not os.path.isfile(OLD): shutil.copy(DST, OLD)
img = np.asarray(Image.open(SRC).convert('RGB')).astype(float)
H, W = img.shape[:2]; F = 120
best = None
for x0 in range(0, 300, 2):
    for x1 in range(W - 300, W - F, 2):
        d = np.abs(img[:, x0:x0 + F:8] - img[:, x1:x1 + F:8]).mean()
        if best is None or d < best[0]: best = (d, x0, x1)
_, x0, x1 = best
t = np.linspace(0, 1, F)[None, :, None]
out = np.concatenate([img[:, x0 + F:x1], img[:, x1:x1 + F] * (1 - t) + img[:, x0:x0 + F] * t], axis=1)
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(DST, quality=94)
print('sky_dunes.jpg', out.shape[1], 'x', out.shape[0], 'стык', x0, x1)
