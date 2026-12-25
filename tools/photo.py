"""Собирает data/photo.js и data/photo-s.js из свободных фотосканов (список источников в README.md, «Откуда фотографии»).
   python3 photo.py <папка env> <папка mav> <папка ez> <куда>"""
import sys, io, base64, json, math, random
import numpy as np
from PIL import Image
ENV, MAV, EZ, OUT = sys.argv[1:5]
A = ENV + '/asset/'; PH = MAV + '/Textures/PolyHaven/'; AC = MAV + '/Textures/ambientCG/'
ph = lambda n: (f'{PH}{n}/{n}_diff_1k.jpg', f'{PH}{n}/{n}_nor_gl_1k.jpg', (f'{PH}{n}/{n}_mask_1k.png', 2))
ac = lambda n: (f'{AC}{n}/{n}_1K-JPG_Color.jpg', f'{AC}{n}/{n}_1K-JPG_NormalGL.jpg', None)
ev = lambda n, h: (f'{A}{n}_2k_jpg/{n}_diff_2k.jpg', f'{A}{n}_2k_jpg/{n}_nor_2k.jpg', (f'{A}{n}_2k_jpg/{n}_{h}_2k.jpg', 0) if h else None)
# имя, файлы, 1 — цвет как на фото, 0 — только рисунок (цвет дают вершины)
L = [('grass', ph('leafy_grass'), 1), ('green', ph('forrest_ground_01'), 1), ('needle', ev('forrest_ground_03', 'AO'), 1), ('gravel', ph('rocky_trail'), 1), ('rock', ph('mossy_rock'), 1), ('asphalt', (ph('clean_asphalt')[0], ph('clean_asphalt')[1], None), 1), ('sand', ph('coast_sand_01'), 1), ('snow', ph('snow_02'), 1), ('mud', ph('brown_mud_leaves_01'), 1),
     ('siding', ev('brown_planks_04', 'ao'), 0), ('wood', ac('PaintedWood009C'), 0), ('brick', ac('Bricks051'), 0), ('plaster', (ph('plaster_grey_04')[0], ph('plaster_grey_04')[1], None), 0), ('conc', ac('Concrete034'), 0), ('metal', ac('Metal041A'), 0), ('cloth', ac('Fabric031'), 0), ('pave', (ph('concrete_pavement_02')[0], ph('concrete_pavement_02')[1], None), 0), ('floor', (A + 'WoodFloor041_2K-JPG/WoodFloor041_2K_Color.jpg', A + 'WoodFloor041_2K-JPG/WoodFloor041_2K_Normal.jpg', (A + 'WoodFloor041_2K-JPG/WoodFloor041_2K_AmbientOcclusion.jpg', 0)), 0), ('rust', ev('rock_05', 'disp'), 1)]
lin = lambda a: (a / 255.) ** 2.2
def load(f, s): return np.asarray(Image.open(f).convert('RGB').resize((s, s), Image.LANCZOS)).astype(np.float32)
def webp(im, q, **k): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, **k); return base64.b64encode(b.getvalue()).decode()
def layer(d, s):
    n, (c, nr, h), real = d; C = load(c, s); N = load(nr, s)
    lum = lin(C) @ np.array([.2126, .7152, .0722])
    if h: H = np.asarray(Image.open(h[0]).convert('RGBA').resize((s, s), Image.LANCZOS)).astype(np.float32)[..., h[1]]
    else: H = lum ** .45 * 255
    H = np.clip((H - H.mean()) / (H.std() + 1e-3) * 42 + 128, 0, 255)
    if not real:  # отношение к среднему цвету, корень, половина шкалы = «как есть»; часть оттенка остаётся
        r = lin(C) / np.maximum(lin(C).mean((0, 1)), 1e-3); g = (lum / lum.mean())[..., None]; r = g + (r - g) * .55; C = np.sqrt(np.clip(r, 0, 4) / 4) * 255
    N = np.dstack([N[..., 0] - N[..., 0].mean() + 128, N[..., 1] - N[..., 1].mean() + 128, H])
    I = lambda a: Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); return I(C), I(N)
# ---------- ветки: клетки 4×4, основание слева посередине ----------
R = random.Random(5)
def cut(im, box=None):
    if box: im = im.crop(box)
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
def put(cell, sp, x, y, a, l, by=.5, flip=0):
    """sp лежит основанием влево; ставим основание в (x,y), длина l, угол a"""
    k = l / sp.width; q = sp.resize((max(1, int(l)), max(1, int(sp.height * k))), Image.LANCZOS)
    if flip: q = q.transpose(Image.FLIP_TOP_BOTTOM); by = 1 - by
    m = int(math.hypot(*q.size) + 8); c = Image.new('RGBA', (m * 2, m * 2)); c.paste(q, (m, int(m - q.height * by))); c = c.rotate(-math.degrees(a), Image.BICUBIC); cell.alpha_composite(c, (0, 0)) if False else over(cell, c, int(x - m), int(y - m))
def over(cell, c, x, y): t = Image.new('RGBA', cell.size); t.paste(c, (x, y)); cell.alpha_composite(t)
def shade(sp, k): a = np.asarray(sp).astype(np.float32); a[..., :3] *= k; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def leaves(S):
    C = 1024; T = Image.new('RGBA', (C * 4, C * 4)); lf = EZ + '/src/lib/assets/leaves/'
    up = lambda n: cut(Image.open(lf + n).convert('RGBA').rotate(-90, expand=True)); asp, ash = up('aspen_color.png'), up('ash_color.png')
    pn = Image.open(MAV + '/Plants/Pine/T_Pine-Needles_Color.png').convert('RGBA'); K = 1536 / 800
    def wipe(im, *r):
        im = im.copy()
        for x0, y0, x1, y1 in r: im.paste((0, 0, 0, 0), bx(x0, y0, x1, y1))
        return im
    bx = lambda x0, y0, x1, y1: tuple(int(v * K) for v in (x0, y0 - 800, x1, y1 - 800))
    branch = cut(wipe(pn, (472, 800, 800, 945), (560, 945, 800, 1095), (520, 1300, 800, 1600), (0, 1490, 800, 1600)), bx(0, 815, 612, 1492)); t1 = cut(pn, bx(462, 815, 800, 955)).transpose(Image.FLIP_LEFT_RIGHT); t2 = cut(pn, bx(565, 960, 800, 1092)).transpose(Image.FLIP_LEFT_RIGHT); t3 = cut(pn, bx(655, 1080, 775, 1280)).rotate(75, expand=True, resample=Image.BICUBIC).transpose(Image.FLIP_LEFT_RIGHT); dry = cut(wipe(pn, (300, 1200, 448, 1415), (448, 1200, 560, 1372)), bx(330, 1300, 775, 1600)).transpose(Image.FLIP_LEFT_RIGHT)
    def twig(d, pts, w0, w1, c):
        for i in range(len(pts) - 1): d.line([pts[i], pts[i + 1]], fill=c, width=max(2, int(w0 + (w1 - w0) * i / len(pts))))
    from PIL import ImageDraw
    def cell(i, f): c = Image.new('RGBA', (C, C)); f(c); m = Image.new('RGBA', (C, C)); m.paste(c.crop((8, 8, C - 8, C - 8)), (8, 8)); T.paste(m, (i % 4 * C, i // 4 * C))
    def birch(c):
        d = ImageDraw.Draw(c); y = 512; pts = [(6, 512)]; a = R.uniform(-.06, .06)
        for x in range(60, 900, 70): y += math.sin(a) * 60; a += R.uniform(-.09, .09) - (y - 512) * .0006; pts.append((x, y))
        J = []
        for j, (x, y) in enumerate(pts[2:]):
            t = j / (len(pts) - 2)
            for s in (-1, 1): J.append((x + R.uniform(-15, 15), y, s * R.uniform(.55, 1.05), (1 - t * .45) * R.uniform(330, 420)))
        R.shuffle(J); J = J[:11]; twig(d, pts, 13, 4, (96, 74, 60, 255))
        for x, y, a, l in J: put(c, shade(asp, R.uniform(.72, 1.06)), x, y, a, l, flip=R.random() < .5)
        put(c, asp, pts[-1][0] - 60, pts[-1][1], a * .3, 300)
    for i in (0, 1): cell(i, birch)
    def aspen(c):
        for x, a, l in ((150, -.8, 430), (110, .78, 450), (400, .62, 380), (430, -.6, 360)): put(c, shade(asp, R.uniform(.72, .95)), x, 512, a, l, flip=R.random() < .5)
        put(c, asp, 4, 512, R.uniform(-.04, .04), 900)
    for i in (2, 3): cell(i, aspen)
    def spruce(c):
        d = ImageDraw.Draw(c); n = 11; B = []
        for j in range(n):
            t = j / n
            for s in (-1, 1): B.append((40 + t * 800, s * R.uniform(.72, .95), (1 - t) ** .75 * 470 * (.55 + min(1, t * 4) * .45) + 90))
        for x, a, l in B: put(c, shade(R.choice([t1, t2, t2]), R.uniform(.75, 1.05)), x, 512, a, min(l, 640), .5, a < 0)
        twig(d, [(4, 512), (400, 512), (800, 512)], 14, 5, (92, 66, 46, 255)); put(c, t2, 720, 512, 0, 290)
    for i in (4, 5): cell(i, spruce)
    cell(6, lambda c: put(c, branch, 2, 512, 0, 1010, (653 - 38) / 1290))
    cell(11, lambda c: [put(c, shade(ash, k), x, 512, a, l) for x, a, l, k in ((90, -.8, 520, .8), (90, .8, 520, .85), (300, -.6, 480, .9), (320, .62, 480, .95))] + [put(c, ash, 4, 512, 0, 1000)])
    cell(12, lambda c: put(c, dry, 2, 560, 0, 1000, .72))
    bk = EZ + '/src/lib/assets/bark/'
    for i, f in ((13, 'oak'), (14, 'birch'), (15, 'pine')): b = Image.open(f'{bk}{f}_color_1k.jpg').convert('RGBA').resize((C, C), Image.LANCZOS); T.paste(b, (i % 4 * C, i // 4 * C))
    return bleed(T.resize((S, S), Image.LANCZOS))
def bleed(im):
    """у прозрачных точек цвет соседей, иначе по краям листьев тёмная кайма"""
    a = np.asarray(im).astype(np.float32); al = a[..., 3:] / 255; out = a[..., :3].copy(); acc = a[..., :3] * al; w = al.copy(); h = im.height
    for k in (2, 4, 8, 16, 32, 64, 128, 256):
        s = h // k; f = lambda z, c: np.asarray(Image.fromarray(z.squeeze().astype(np.float32)).resize((im.width // k, s), Image.BOX).resize(im.size, Image.BILINEAR))
        W = f(w, 0)[..., None]; col = np.dstack([f(acc[..., i], 0) for i in range(3)]) / np.maximum(W, 1e-4); m = (w < .02) & (W > .004); out = np.where(m, col, out); acc = np.where(m, col, acc); w = np.where(m, 1, w)
    return Image.fromarray(np.dstack([np.clip(out, 0, 255), a[..., 3]]).astype(np.uint8), 'RGBA')
def grass(S):
    """8 клеток 4×2: сверху высокая, снизу низкая; корни внизу"""
    C = 512; T = Image.new('RGBA', (C * 4, C * 2)); g = Image.open(MAV + '/Plants/Grass/T_Grass_Color.png').convert('RGBA'); h = Image.open(MAV + '/Plants/Grass/T_Grass-Tall_Color.png').convert('RGBA'); q = 1024 / 800
    G = lambda *b: cut(g, tuple(int(v * q) for v in b)); H = lambda x0, y0, x1, y1: cut(h, tuple(int(v * q) for v in (x0 - 800, y0, x1 - 800, y1)))
    gr = [G(20, 598, 225, 780), G(295, 600, 495, 780), G(590, 610, 790, 780)]; mx = [G(20, 402, 228, 550), G(320, 450, 500, 550), G(595, 420, 770, 550)]; dr = [G(45, 208, 220, 322), G(312, 220, 475, 322), G(610, 208, 765, 322)]; tl = [H(842, 18, 1155, 397), H(1242, 28, 1578, 397), H(852, 410, 1150, 797), H(1305, 425, 1550, 797)]
    def st(c, s, x, w, f=0):
        k = w / s.width; s = s.resize((int(w), int(s.height * k)), Image.LANCZOS); s = s.transpose(Image.FLIP_LEFT_RIGHT) if f else s; over(c, s, int(x - w / 2), C - s.height)
    def low(L, w):
        c = Image.new('RGBA', (C, C)); xs = [90, 170, 256, 340, 420, 130, 300, 380, 215]
        for x in xs: st(c, shade(R.choice(L), R.uniform(.75, 1.08)), x + R.uniform(-14, 14), min(R.uniform(.75, 1.1) * w, 2 * min(x, C - x) - 4 if x < 110 or x > 400 else 999), R.random() < .5)
        return c
    for i in range(4): c = low(mx, 150); st(c, tl[i], 256, tl[i].width / tl[i].height * 500); T.paste(c, (i * C, 0))
    for i, (L, w) in enumerate(((gr, 330), (gr + mx, 320), (mx, 330), (dr, 360))): T.paste(low(L, w), (i * C, C))
    return bleed(T.resize((S, S // 2), Image.LANCZOS))
def clouds():
    """облака из панорамы неба: R — плотность, G — яркость; верхняя половина"""
    sys.path.insert(0, '.'); b = open(MAV + '/HDRIs/kloofendal_48d_partly_cloudy_puresky_2k.hdr', 'rb').read(); a = hdr(b)[:512]
    s = 1 - a[..., 0] / np.maximum(a[..., 2], 1e-4); clear = np.percentile(s, 80, axis=1)[:, None]; clear = np.maximum(clear, .42); al = np.clip((clear * .9 - s) / (clear * .42), 0, 1); al = al * al * (3 - 2 * al)
    l = a @ np.array([.3, .6, .1]); l = np.clip(np.log2(np.maximum(l, .05)) + 1.6, 0, 4.2) / 4.2
    return Image.fromarray(np.dstack([al * 255, l * 255, al * 0]).astype(np.uint8))
def hdr(b):
    i = b.index(b'\n\n') + 2; j = b.index(b'\n', i); s = b[i:j].split(); h, w = int(s[1]), int(s[3]); p = j + 1; a = np.frombuffer(b, np.uint8); out = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        p += 4
        for c in range(4):
            x = 0; r = out[y, :, c]
            while x < w:
                n = int(a[p]); p += 1
                if n > 128: r[x:x + n - 128] = a[p]; x += n - 128; p += 1
                else: r[x:x + n] = a[p:p + n]; x += n; p += n
    return out[..., :3] * np.exp2(out[..., 3:4].astype(np.float32) - 136)
lv, gs, cl = leaves(2048), grass(2048), clouds()
for f, s, q in (('photo.js', 1024, 80), ('photo-s.js', 512, 74)):
    o = {'n': [d[0] for d in L], 's': s, 'c': [], 'b': [], 'm': []}
    for d in L: C, N = layer(d, s); o['c'].append(webp(C, q)); o['b'].append(webp(N, q - 6)); o['m'].append([round(float(v), 4) for v in lin(np.asarray(C).astype(np.float32)).mean((0, 1))])
    k = 1 if s > 600 else 2; o['leaf'] = webp(bleed(lv.resize((1024, 1024), Image.LANCZOS)) if k > 1 else lv, 84, exact=True); o['grass'] = webp(bleed(gs.resize((1024, 512), Image.LANCZOS)) if k > 1 else gs, 86, exact=True); o['sky'] = webp(cl.resize((2048 // k, 512 // k), Image.LANCZOS), 88)
    t = ('const PHOTOB = ' if f == 'photo.js' else 'const PHOTOD = ') + json.dumps(o, separators=(',', ':')) + ';'; open(f'{OUT}/{f}', 'w').write(t); print(f, len(t) >> 10, 'КБ', {a: sum(map(len, o[a])) >> 10 if isinstance(o[a], list) else len(o[a]) >> 10 for a in ('c', 'b', 'leaf', 'grass', 'sky')})
if len(sys.argv) > 5: lv.save(sys.argv[5] + '/leaf.png'); gs.save(sys.argv[5] + '/grass.png'); cl.save(sys.argv[5] + '/sky.png')
