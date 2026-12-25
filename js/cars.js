'use strict';
/* Кузова машин: гладкая оболочка с настоящими арками, гнутыми стёклами, резиной и дисками.
   Размеры, места колёс и препятствия те же, что у прежних угловатых кузовов (places.js) */
const AUTO = {
  // гладкая сетка по функции точки: нормали считаются по соседям и смотрят наружу от ref
  grid(M, f, U, V, c, k, ref, flip = 1) {
    const s = M.P.length / 3, a = V3(), b = V3(), n = V3(), e = 1e-3, pt = (u, v) => f(clamp(u, 0, 1), clamp(v, 0, 1)); let sg = 0;
    for (const u of U) for (const v of V) {
      const p = f(u, v), p1 = pt(u - e, v), p2 = pt(u + e, v), p3 = pt(u, v - e), p4 = pt(u, v + e); a.set(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]); b.set(p4[0] - p3[0], p4[1] - p3[1], p4[2] - p3[2]); n.crossVectors(a, b); if (n.lengthSq() < 1e-16) n.set(p[0] - ref[0], p[1] - ref[1], p[2] - ref[2]); n.normalize();
      const d = (n.x * (p[0] - ref[0]) + n.y * (p[1] - ref[1]) + n.z * (p[2] - ref[2])) * flip; sg += d; if (d < 0) n.negate(); const q = typeof c === 'function' ? c(p) : c; M.vert(p[0], p[1], p[2], n.x, n.y, n.z, q, p[2] + p[0] * .7, p[1], k);
    }
    const W_ = V.length, A = M.P, vx = i => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]], Nn = M.N;
    for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < W_ - 1; j++) for (const t of [[0, W_, W_ + 1], [0, W_ + 1, 1]]) { const [x, y, z] = t.map(q => s + i * W_ + j + q), p = vx(x), q = vx(y), r = vx(z), X = (q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1]), Y = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]), Z = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), g = Math.abs(X) + Math.abs(Y) + Math.abs(Z); if (g < 1e-9) continue; let d = 0; for (const h of [x, y, z]) d += X * Nn[h * 3] + Y * Nn[h * 3 + 1] + Z * Nn[h * 3 + 2]; d > 0 ? M.I.push(x, y, z) : M.I.push(x, z, y); }
  },
  seq: (n, a = 0, b = 1) => [...Array(n + 1)].map((_, i) => a + (b - a) * i / n),
  key(K, z) { if (z <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (z <= K[i][0]) { const t = (z - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return lerp(K[i - 1][1], K[i][1], t * t * (3 - 2 * t)); } return K[K.length - 1][1]; },
  // колесо: покрышка с плечом и канавками, штампованный диск, колпак и болты
  wheel(M, x, y, z, s, r, w = .1) {
    const lo = TOUCH || !OPT.hi, n = lo ? 12 : 18, rub = col('#1b1a19'), rm = col('#9a9d9a'), dk = col('#1d1c1a'), T = [[-1, .6], [-1.08, .74], [-1, .93], [-.8, 1], [.8, 1], [1, .93], [1.08, .74], [1, .6]], D = [[1, .61], [.92, .56], [.55, .52], [.42, .4], [.62, .24], [.78, .2], [.8, 0]];
    const lathe = (Q, c, k) => this.grid(M, (u, v) => { const f = v * (Q.length - 1), i = Math.min(Q.length - 2, f | 0), t = f - i, X = lerp(Q[i][0], Q[i + 1][0], t) * w * s, R_ = lerp(Q[i][1], Q[i + 1][1], t) * r, a = u * TAU; return [x + X, y + Math.cos(a) * R_, z + Math.sin(a) * R_]; }, this.seq(n), this.seq(Q.length - 1), c, k, [x - s * (Q === D ? 9 : 0), y, z]);
    lathe(T, rub, 8); lathe(D, rm, 6); M.cyl([x - s * w * .9, y, z], [x + s * w * .2, y, z], r * .6, r * .6, dk, 8, n);
    if (!lo) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; M.cyl([x + s * w * .55, y + Math.cos(a) * r * .3, z + Math.sin(a) * r * .3], [x + s * w * .74, y + Math.cos(a) * r * .3, z + Math.sin(a) * r * .3], r * .035, r * .03, dk, 6, 6); } for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU; M.cyl([x + s * w * .4, y + Math.cos(a) * r * .455, z + Math.sin(a) * r * .455], [x + s * w * .54, y + Math.cos(a) * r * .455, z + Math.sin(a) * r * .455], r * .045, r * .045, dk, 8, 6); } }
  },
  make(M, x, y, z, a, c, kind, free) {
    M.frame(x, y, z, a); const van = kind === 'van', lo = TOUCH || !OPT.hi, dk = col('#121416'), gl = col('#161d20'), ch = col('#9a9f9d'), seal = col('#0d0e0f'), key = this.key, grid = this.grid.bind(this), seq = this.seq;
    const bz = van ? -2.44 : -2.03, ez = van ? 2.42 : 2, hw = van ? .95 : .82, b0 = van ? .42 : .27, wr = van ? .36 : .31, wz = van ? [-1.45, 1.62] : [-1.22, 1.3], ra = wr + .07;
    const Wk = van ? [[bz, .84], [bz + .14, .935], [bz + .6, .95], [1.7, .95], [2.2, .925], [ez, .8]] : [[bz, .71], [bz + .16, .785], [-1.2, .82], [.8, .82], [1.7, .79], [ez, .69]], Tk = van ? [[bz, 1.18], [ez, 1.18]] : [[bz, .76], [bz + .1, .885], [-1.35, .935], [.55, .945], [1.0, .92], [1.75, .84], [ez, .7]], Bk = [[bz, b0 + .12], [bz + .22, b0], [ez - .24, b0], [ez, b0 + .1]];
    // сечение половины кузова: от порога через выпуклый борт к середине капота
    const S = van ? [[.86, 0], [.965, .07], [.995, .3], [1, .55], [.99, .8], [.985, 1], [.9, 1.005], [0, 1.01]] : [[.84, 0], [.955, .09], [1, .36], [.998, .58], [.978, .7], [.985, .77], [.955, .92], [.86, .985], [.5, 1.02], [0, 1.03]], arch = Z => { let h = -9; for (const p of wz) { const d = Math.abs(Z - p); if (d < ra) h = Math.max(h, wr + .035 + Math.sqrt(ra * ra - d * d)); } return h; };
    const prof = (Z, v) => { const f = v * (S.length - 1), i = Math.min(S.length - 2, f | 0), t = f - i, g = (k, q) => S[clamp(k, 0, S.length - 1)][q], cr = q => { const A = g(i - 1, q), B = g(i, q), C = g(i + 1, q), D = g(i + 2, q); return B + .5 * t * (C - A + t * (2 * A - 5 * B + 4 * C - D + t * (3 * (B - C) + D - A))); }, w = key(Wk, Z), top = key(Tk, Z), bot = key(Bk, Z); return [Math.max(0, cr(0)) * w, lerp(bot, top, cr(1)), Z]; };
    const body = s => (u, v) => { const Z = lerp(bz, ez, u), p = prof(Z, v), h = arch(Z); if (p[1] < h) p[1] = h; p[0] *= s; return p; };
    let Zs = seq(lo ? 10 : 16, bz, ez); for (const p of wz) { Zs = Zs.filter(q => Math.abs(q - p) > ra + .03); for (const k of lo ? [-1.001, -.92, -.6, 0, .6, .92, 1.001] : [-1.001, -.97, -.85, -.6, -.25, .25, .6, .85, .97, 1.001]) Zs.push(p + ra * k); } Zs.push(bz + .02, bz + .06, ez - .02, ez - .06); Zs.sort((p, q) => p - q); const U = Zs.map(q => (q - bz) / (ez - bz)), V = seq(lo ? 9 : 14);
    const grime = p => { const k = .55 * smooth(b0 + .42, b0, p[1]) + .1 * smooth(1.4, .6, p[1]); return { r: lerp(c.r, .1, k), g: lerp(c.g, .082, k), b: lerp(c.b, .06, k) }; };
    for (const s of [-1, 1]) {
      grid(M, body(s), U, V, grime, 6, [0, van ? .8 : .55, 0]);
      for (const [Z, d] of [[bz, -1], [ez, 1]]) grid(M, (u, v) => { const p = prof(Z, v); return [p[0] * s * u, p[1], Z + d * (van ? .03 : .025) * (1 - u * u)]; }, seq(lo ? 2 : 4), V, grime, 6, [0, .6, Z - d]);
      for (const p of wz) { // ниша колеса и отбортовка арки
        const w = key(Wk, p); grid(M, (u, v) => { const t = Math.PI * u, X = lerp(w * .995, w * .5, v); return [s * X, wr + .035 + Math.sin(t) * ra, p + Math.cos(t) * ra]; }, seq(lo ? 8 : 16), [0, 1], dk, 7, [s * w * .7, wr, p], -1); M.cyl([s * w * .3, wr + .035, p], [s * w * .5, wr + .035, p], ra, ra, dk, 7, 12);
        if (!lo) grid(M, (u, v) => { const t = Math.PI * (u * 1.04 - .02), R_ = ra + v * .028, Z = p + Math.cos(t) * R_, Y = wr + .035 + Math.sin(t) * R_; return [s * (sideX(Z, Y) + .007 * Math.sin(v * Math.PI) + .001), Y, Z]; }, seq(14), [0, .5, 1], grime, 6, [0, wr, p]);
        if (!free) this.wheel(M, s * (hw - .1), wr, p, s, wr);
      }
    }
    function sideX(Z, Y) { let l = 0, h = van ? .714 : .78; for (let i = 0; i < 14; i++) { const m = (l + h) / 2; if (prof(Z, m)[1] < Y) l = m; else h = m; } return prof(Z, (l + h) / 2)[0]; }
    M.box(0, b0 + .05, 0, hw * 1.5, .07, (ez - bz) * .93, dk, 7);
    // кабина: в плане скруглённый прямоугольник, кверху сужается и переходит в крышу
    const K = van ? { y0: 1.16, y1: 2.12, b: [bz + .02, ez - .03], t: [bz + .1, 2.06], w0: .95, w1: .84, n: 7 } : { y0: .92, y1: 1.43, b: [-1.36, .86], t: [-.84, .1], w0: .785, w1: .6, n: 7 }, H_ = K.y1 - K.y0, bow = van ? .035 : .028;
    const lev = v => { const t = clamp(v, 0, 1), o = v > .86 ? (v - .86) / .14 : 0, q = 1 - Math.sqrt(Math.max(0, 1 - o * o)); return { y: K.y0 + H_ * (v <= .86 ? v : .86 + .14 * Math.sin(o * Math.PI / 2)), w: lerp(K.w0, K.w1, t) + bow * Math.sin(Math.PI * t) - q * (van ? .2 : .16), z0: lerp(K.b[0], K.t[0], t) - bow * Math.sin(Math.PI * t) + q * (van ? .2 : .2), z1: lerp(K.b[1], K.t[1], t) + bow * Math.sin(Math.PI * t) - q * (van ? .22 : .22) }; };
    const sup = (t, n) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), n)), 1 / n), side = (s, f, v, up = 0) => { const l = lev(v), m = (l.z0 + l.z1) / 2, h = (l.z1 - l.z0) / 2, t = f * 2 - 1; return [s * (l.w * sup(t, K.n) + up), l.y, m + t * h]; }, face = (d, f, v, up = 0) => { const l = lev(v), m = (l.z0 + l.z1) / 2, h = (l.z1 - l.z0) / 2, t = f * 2 - 1; return [t * l.w, l.y + up * .4, m + d * (h * sup(t, K.n) + up)]; };
    const cab = (u, v) => { const l = lev(v), m = (l.z0 + l.z1) / 2, h = (l.z1 - l.z0) / 2, t = u * TAU, cx = Math.cos(t), sn = Math.sin(t), e = 2 / K.n; return [Math.sign(cx) * Math.pow(Math.abs(cx), e) * l.w, l.y, m + Math.sign(sn) * Math.pow(Math.abs(sn), e) * h]; }, cu = []; for (let q = 0; q < 4; q++) for (const t of lo ? [0, .2, .5, .8] : [0, .08, .2, .5, .8, .92]) cu.push((q + t) / 4); cu.push(1);
    grid(M, cab, cu, lo ? [0, .45, .86, .93, 1] : [0, .3, .6, .86, .91, .95, .98, 1], grime, 6, [0, K.y0 + H_ * .4, (K.t[0] + K.t[1]) / 2]);
    { const l = lev(1), m = (l.z0 + l.z1) / 2, h = (l.z1 - l.z0) / 2; grid(M, (u, v) => { const p = cab(u, 1); return [p[0] * v, l.y + (1 - v * v) * .035, m + (p[2] - m) * v]; }, cu, lo ? [0, 1] : [0, .5, 1], grime, 6, [0, 0, m]); }
    // стёкла: резинка чуть шире, стекло внутри неё; углы скруглены
    const pane = (F, f0, f1, v0, v1) => { const n = lo ? 3 : 6, rnd4 = (g, e) => (u, v) => { const U_ = u * 2 - 1, k = .5 + .5 * Math.sign(U_) * Math.min(Math.abs(U_), 1), cv = v * 2 - 1, sq = 1 - (1 - sup(cv, 9)) * .12; return F(lerp(f0 - g, f1 + g, .5 + (k - .5) * sq), lerp(v0 - g * 1.6, v1 + g * 1.6, v), e); }, vv = lo ? [0, .5, 1] : [0, .05, .14, .5, .86, .95, 1]; const ref = [0, K.y0 + H_ * .3, (K.b[0] + K.b[1]) / 2]; grid(M, rnd4(.013, .005), seq(n), vv, seal, 8, ref); grid(M, rnd4(0, .019), seq(n), vv, gl, 9, ref); };
    for (const s of [-1, 1]) { const F = (f, v, e) => side(s, f, v, e); for (const [p, q] of van ? [[.06, .24], [.275, .45], [.485, .66], [.72, .93]] : [[.075, .2], [.245, .535], [.57, .9]]) pane(F, p, q, van ? .2 : .1, van ? .74 : .8); }
    if (van) { pane((f, v, e) => face(1, f, v, e), .075, .485, .18, .76); pane((f, v, e) => face(1, f, v, e), .515, .925, .18, .76); pane((f, v, e) => face(-1, f, v, e), .12, .47, .25, .72); pane((f, v, e) => face(-1, f, v, e), .53, .88, .25, .72); }
    else { pane((f, v, e) => face(1, f, v, e), .085, .915, .08, .83); pane((f, v, e) => face(-1, f, v, e), .1, .9, .1, .82); }
    // щели дверей, молдинг и ручки ложатся на борт
    const strip = (s, z0, z1, y0, y1, up, cc, k) => { const vert = z1 - z0 < .05; grid(M, (u, v) => { const Z = lerp(z0, z1, u), Y = lerp(y0, y1, v); return [s * (sideX(Z, Y) + up), Y, Z]; }, vert ? [0, 1] : seq(lo ? 4 : 12), vert ? seq(lo ? 3 : 7) : [0, .5, 1], cc, k, [0, (y0 + y1) / 2, (z0 + z1) / 2]); };
    for (const s of [-1, 1]) {
      const y1 = K.y0 - .03, sl = b0 + .1; for (const p of van ? [.72, 1.12, -.9, .02] : [-.68, .06, .74]) strip(s, p - .005, p + .005, p > 1 || (!van && p < -.5) ? sl + .32 : sl, y1, .0025, seal, 8); strip(s, van ? .72 : -.68, van ? 1.12 : .74, sl, sl + .009, .0025, seal, 8);
      if (van) strip(s, -2.2, 1.75, 1.1, 1.125, .006, ch, 6); else strip(s, -1.86, 1.78, .575, .6, .008, ch, 6);
      for (const p of van ? [.82, -.1] : [-.56, .18]) { const Y = van ? 1.02 : .8; M.box(s * (sideX(p, Y) + .014), Y, p, .02, .024, .13, ch, 6); M.box(s * (sideX(p, Y) + .004), Y - .004, p, .012, .05, .1, dk, 8); }
      { const Y = K.y0 + (van ? .28 : .1), Z = van ? 1.9 : .52, X = van ? .97 : .76; M.cyl([s * X, Y - .02, Z], [s * (X + .12), Y + .05, Z + .02], .01, .01, dk, 6, 6); M.ell(s * (X + .15), Y + .08, Z, .085, van ? .11 : .06, .035, dk, 6); M.box(s * (X + .15), Y + .08, Z - .034, .13, van ? .17 : .085, .006, ch, 9); }
      // фары с ободком, повторители, задние фонари
      const ly = van ? .86 : .585, lx = van ? .62 : .53, lz = ez + (van ? .012 : .006), R_ = van ? .105 : .085; M.cyl([s * lx, ly, lz - .05], [s * lx, ly, lz + .03], R_ + .02, R_ + .012, ch, 6, lo ? 12 : 22); M.ell(s * lx, ly, lz + .022, R_, R_, .03, col('#d8dcd6'), 9); M.box(s * lx, ly - R_ - .06, lz + .008, .1, .04, .03, col('#a8662a'), 9);
      const tx = van ? .74 : .52, ty = van ? .78 : .62; if (van) { M.cyl([s * tx, ty, bz - .03], [s * tx, ty, bz + .04], .055, .055, col('#6d1a13'), 9, 14); M.cyl([s * tx, ty + .13, bz - .03], [s * tx, ty + .13, bz + .04], .042, .042, col('#a8662a'), 9, 14); } else { M.box(s * tx, ty, bz - .02, .3, .13, .05, col('#6d1a13'), 9); M.box(s * (tx + .1), ty, bz - .024, .09, .13, .05, col('#a8662a'), 9); M.box(s * (tx - .12), ty, bz - .024, .05, .13, .05, col('#c9c9c2'), 9); }
      M.cyl([s * (van ? .3 : .26), K.y0 + (van ? .16 : .035), K.b[1] + (van ? .02 : .02)], [s * (van ? .62 : .6), K.y0 + (van ? .2 : .06), K.b[1] - (van ? .02 : .05)], .008, .005, seal, 8, 5);
    }
    const ly = van ? .86 : .585; if (van) { for (let i = 0; i < 5; i++) M.box(0, .74 + i * .05, ez + .032, .62, .018, .012, dk, 8); M.box(0, 1.06, ez + .03, .2, .05, .012, ch, 6); } else { M.box(0, ly, ez + .014, .84, .15, .02, dk, 6); for (let i = 0; i < 6; i++) M.box(0, ly - .058 + i * .023, ez + .028, .82, .007, .012, ch, 6); }
    // бамперы загнуты к бортам
    for (const [e, d] of [[ez, 1], [bz, -1]]) { const Y = b0 + (van ? .13 : .17); grid(M, (u, v) => { const t = u * 2 - 1, A = v * TAU, X = (hw + .02) * t, Z = e + d * (.085 - .3 * Math.pow(Math.abs(t), 6)); return [X, Y + Math.sin(A) * .065 * (1 - Math.pow(Math.abs(t), 24)), Z + Math.cos(A) * .03 * (1 - Math.pow(Math.abs(t), 24))]; }, (lo ? [0, .06, .3, .7, .94, 1] : [0, .012, .035, .08, .15, .3, .5, .7, .85, .92, .965, .988, 1]), seq(lo ? 5 : 8), ch, 6, [0, Y, e - d * .05]); M.box(0, Y + (d > 0 ? 0 : .14), e + d * (d > 0 ? .122 : .02), .5, .105, .01, col('#c9c9c2'), 8); M.box(0, Y + (d > 0 ? 0 : .14), e + d * (d > 0 ? .126 : .026), .44, .05, .006, dk, 8); }
    M.cyl([-.42, b0 + .02, bz - .1], [-.42, b0 + .02, bz + .5], .026, .026, dk, 6, 8);
    if (free) return; const L = ez - bz; solid(x, z, hw + .05, L / 2 + .08, y - .5, y + (van ? 1.15 : .95), a); { const m = (K.b[0] + K.b[1]) / 2; solid(x + Math.sin(a) * m, z + Math.cos(a) * m, hw - .08, (K.b[1] - K.b[0]) / 2, y, y + K.y1, a); }
  }
};
carMesh = AUTO.make.bind(AUTO);
