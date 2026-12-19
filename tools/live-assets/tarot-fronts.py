# One printed card image -> colour, relief normal and ORM (R = lime glow mask, G = roughness, B = foil) for the 3D scene.
# usage: python tarot-fronts.py <folder with card_00.png .. card_21.png> <output folder>
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
W, H = 720, 1188
soft = lambda x, c, w: np.clip((x - c) / w + .5, 0, 1)
def normal(h, s):
    gx = nd.sobel(h, 1) / 8; gy = nd.sobel(h, 0) / 8
    n = np.dstack([-gx * s, gy * s, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n * .5 + .5
def save(a, n, q, size=None):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
    if size: im = im.resize(size, Image.LANCZOS)
    im.save(os.path.join(out, n), quality=q, method=6)
for i in range(22):
    p = os.path.join(src, f'card_{i:02d}.png')
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGB')
    f = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    r, g, b = [f[..., k] for k in range(3)]
    lime = soft(np.minimum(g - b, r - b * .7), .16, .12); light = soft(f @ np.array([.3, .5, .2]), .43, .2)
    y, x = np.mgrid[:H, :W]; u = x / W; v = y / H
    frame = 1 - soft(np.minimum(np.minimum(u - .037, .963 - u) * W, np.minimum(v - .092, .895 - v) * H), 0, 4)
    foil = np.clip(light * frame + light * soft(b - r, .03, .05) * .85, 0, 1) * (1 - lime)
    save(f, f'{i:02d}.webp', 86)
    save(normal(nd.gaussian_filter(light * .6 + lime * .6, 1.2), 6), f'{i:02d}-n.webp', 80, (480, 792))
    save(np.dstack([lime * soft(.97 - v, 0, .02), .58 - .34 * foil, foil * .95]), f'{i:02d}-orm.webp', 82, (480, 792))
    im.resize((360, 594), Image.LANCZOS).save(os.path.join(out, f'{i:02d}-s.webp'), quality=80, method=6)
    print(i, end=' ', flush=True)
