"""Собирает data/furn.js и data/furn-s.js: мебель из фотосканов (Poly Haven, CC0, набор fitout-assets). Сначала tools/furn.mjs.
   python3 furn.py <папка после furn.mjs> <куда>"""
import sys, io, json, base64
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1:3]
# имя: (модель, брать полную, что оставить)
M = {'chair': ('chair.dining', 0), 'school': ('chair.shell-stacking', 0), 'arm': ('chair.arm-classic', 1), 'sofa': ('sofa.two-seat', 1), 'sofa3': ('sofa.three-seat', 0), 'side': ('cabinet.wood-modern', 0),
     'bench': ('bench.painted', 1), 'otto': ('ottoman.round', 0), 'books': ('decor.books', 0), 'pillow': ('decor.pillows', 0), 'vase': ('decor.vase-ceramic', 0), 'jug': ('decor.vase-brass', 0),
     'pic1': ('art.frame-landscape', 0), 'pic2': ('art.frame-small', 0), 'plant1': ('plant.floor-tall', 0), 'plant2': ('plant.floor-02', 0), 'plant3': ('plant.table', 0), 'crate': ('planter.box-low', 0),
     'lampI': ('light.pendant-industrial', 0), 'lampM': ('light.pendant-modern', 0), 'rack': ('shelf.steel-frame', 1), 'oak': ('shelf.display-oak', 1), 'stool': ('stool.bar-metal', 0), 'cafe': ('table.cafe-round', 0),
     'round': ('table.coffee-round', 0), 'low': ('table.side-low', 1), 'tall': ('table.side-tall', 0), 'coffee': ('table.coffee-rect', 0)}
F = [('oak', 'floor.oak'), ('parq', 'floor.oak-herringbone'), ('tile', 'floor.tile'), ('terr', 'floor.terrazzo'), ('ven', 'wall.walnut'), ('plaid', 'fabric.boucle'), ('velvet', 'fabric.velvet'), ('linen', 'fabric.linen'), ('wool', 'floor.carpet-wool')]
def webp(im, q): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return base64.b64encode(b.getvalue()).decode()
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def build(S, lite, out, qc, qn):
    C, N, keys = [], [], {}
    def layer(id, m):
        k = (id, m.get('c'), m.get('bn'))
        if k in keys: return keys[k]
        op = lambda i, md: Image.open(f'{SRC}/{id}_{i}.webp').convert(md).resize((S, S), Image.LANCZOS)
        if m.get('c') is None: f = [int(255 * max(0, v) ** (1 / 2.2)) for v in (m.get('bc') or [.8, .8, .8])[:3]]; c = Image.new('RGBA', (S, S), (*f, 255))
        else:
            c = op(m.get('c'), 'RGBA')
            if m.get('al') != 'MASK': c.putalpha(255)
        n = np.asarray(op(m.get('bn'), 'RGB')).copy() if m.get('bn') is not None else np.full((S, S, 3), 128, np.uint8)
        o = np.asarray(op(m.get('r'), 'RGB')) if m.get('r') is not None else np.full((S, S, 3), (0, 180, 0), np.uint8)
        # рельеф xy, третий канал: шероховатость (младшая половина) и металл (старшая)
        met = o[..., 2] > 127; n[..., 2] = np.where(met, 128 + o[..., 1] // 2, o[..., 1] // 2)
        keys[k] = len(C); C.append(c); N.append(Image.fromarray(n)); return keys[k]
    G = {}
    for name, (id, full) in M.items():
        src = id if full and not lite else id + '-lite'; J = json.load(open(f'{SRC}/{src}.json')); P, Q, U, L, I, k = [], [], [], [], [], 0
        parts = J['P'][2:10] if name == 'books' else J['P']
        for p in parts:
            m = J['ms'][p['m']]
            if m.get('al') == 'BLEND' and name.startswith('pic'): continue
            v = np.array(p['p'], np.float32).reshape(-1, 3); l = layer(src if lite else id, m)
            P.append(v); Q.append(np.array(p['n'], np.float32).reshape(-1, 3)); U.append(np.array(p['u'], np.float32).reshape(-1, 2)); L.append(np.full(len(v), l, np.uint8)); I.append(np.array(p['i'], np.uint32) + k); k += len(v)
        P, Q, U, L, I = map(np.concatenate, (P, Q, U, L, I)); lo, hi = P.min(0), P.max(0); ext = np.maximum(hi - lo, 1e-4); U = np.clip(U, -7.9, 7.9)
        assert k < 65536
        G[name] = dict(lo=[round(float(v), 4) for v in lo], e=[round(float(v), 4) for v in ext], p=b64(((P - lo) / ext * 65535).round().astype('<u2')), n=b64((Q * 127).round().astype('i1')), u=b64((U * 4096).round().astype('<i2')), l=b64(L), i=b64(I.astype('<u2')))
        print(name, len(I) // 3, k, [round(float(v), 2) for v in ext], end='; ')
    fl = {}
    if not lite:
        for n, id in F:
            m = json.load(open(f'{SRC}/{id}.json'))['ms'][0]; fl[n] = layer(id, m)
    D = dict(s=S, g=G, f=fl, c=[webp(c if c.getchannel('A').getextrema()[0] < 255 else c.convert('RGB'), qc) for c in C], b=[webp(n, qn) for n in N]); s = 'const FURND=' + json.dumps(D, separators=(',', ':')) + ';'
    open(f'{OUT}/{out}', 'w').write(s); print('\n', out, len(C), 'слоёв', len(s) >> 10, 'КБ')
build(1024 if 0 else 512, 0, 'furn.js', 82, 80); build(256, 1, 'furn-s.js', 76, 72)
