'use strict';
/* Руки от первого лица: плечо, локоть, кисть и пальцы из модели человека.
   Кисть тянется к цели (рукоять, стена, взмах), локоть считается сам, вес дают пружины.
   Всё в системе камеры: x вправо, y вверх, z назад */
const GRIP = {
  // p — середина кулака на предмете, U — куда смотрит большой палец, E — куда уходит предплечье, c — сгиб суставов пальцев, i — указательный, t — большой
  pistol: { at: [.09, -.115, -.4], R: { p: [0, -.05, .016], U: [0, .97, -.25], E: [.1, -.22, 1], c: [.15, .95, .7], i: [-.1, .75, .4], t: [.35, .2] }, L: { p: [-.012, -.062, -.004], U: [.12, .95, -.2], E: [-.5, -.3, .8], c: [.1, .75, .6], t: [.3, .1] } },
  shot: { at: [.13, -.175, -.34], R: { p: [0, -.022, .115], U: [-.1, .5, -.87], E: [.45, -.5, .7], c: [.1, .8, .6], i: [-.15, .5, .4], t: [.5, .3] }, L: { p: [0, .0, -.24], U: [.05, .1, -1], E: [-.5, -.82, .35], c: [-.1, .6, .55], t: [.15, .1] } },
  rifle: { at: [.13, -.185, -.34], R: { p: [0, -.022, .13], U: [-.1, .5, -.87], E: [.45, -.5, .7], c: [.1, .8, .6], i: [-.15, .5, .4], t: [.5, .3] }, L: { p: [0, -.008, -.24], U: [.05, .1, -1], E: [-.5, -.82, .35], c: [-.1, .6, .55], t: [.15, .1] } },
  auto: { at: [.13, -.175, -.34], R: { p: [0, -.058, .064], U: [0, .95, -.3], E: [.35, -.35, .9], c: [.15, .95, .7], i: [-.1, .75, .4], t: [.4, .25] }, L: { p: [0, .004, -.23], U: [.05, .1, -1], E: [-.5, -.82, .35], c: [-.1, .6, .55], t: [.15, .1] } },
  knife: { at: [.19, -.2, -.42], R: { p: [0, 0, .045], U: [0, .12, -1], E: [.35, -.85, .4], c: [.3, 1.05, .8], t: [.7, .5] } },
  axe: { at: [.17, -.24, -.4], two: 1, R: { p: [0, 0, -.09], U: [0, 0, -1], E: [.4, -.8, .4], c: [.25, .95, .75], t: [.6, .45] }, L: { p: [0, 0, .055], U: [0, 0, -1], E: [-.5, -.75, .4], c: [.25, .95, .75], t: [.6, .45] } }
};
GRIP.bat = GRIP.bar2 = GRIP.bar = GRIP.axe;
const gun_ = id => id in GUNN;
const HANDS = {
  root: null, kick: { x: 0, z: 0, r: 0 }, kv: { z: 0, r: 0 }, swing: 0, reach: 0, rest: 0,
  init() {
    this.root = new THREE.Group(); cam.add(this.root); this.root.scale.setScalar(.55); this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; this.root.add(this.g); BODY.init(); this.mat = HUM.M.clone();
    this.sp = { p: V3(), v: V3(), r: V3(), w: V3() }; this.R = this.mk(1); this.L = this.mk(-1); this.dress(); this.item = null; this.fl = new THREE.PointLight(0xffc070, 0, 14, 2); this.fl.position.set(0, 0, -1.2); cam.add(this.fl);
    const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(.35, '#ffb347'); gr.addColorStop(1, '#ff6a0000'); q.fillStyle = gr; for (let i = 0; i < 7; i++) { q.save(); q.translate(32, 32); q.rotate(i * .9); q.fillRect(-4 - i, -30, 8 + i, 60); q.restore(); }
    this.fm = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); this.fm.visible = false; this.g.add(this.fm); this.spot = new THREE.SpotLight(0xfff0d0, 0, 46, .5, .55, 1.2); this.spot.position.set(.15, -.1, 0); this.spot.target.position.set(0, -.05, -10); cam.add(this.spot, this.spot.target); this.set(null);
  },
  /* ----- сетка и кости. Начало координат в локте, рука висит вниз, большой палец по +z, ладонь по +x·s ----- */
  UP: .254, WR: [0, -.283, .012], FC: [.047, -.345, .012], FZ: [.037, .008, -.018, -.037], FJ: [[.012, -.372], [.042, -.388], [.068, -.392]], TJ: [[.028, -.318, .046], [.066, -.331, .05]],
  mk(s) {
    const B = [], add = (p, x, y, z) => { const b = new THREE.Bone(), q = p < 0 ? [0, 0, 0] : B[p].at; b.at = [x, y, z]; b.position.set(x - q[0], y - q[1], z - q[2]); B.push(b); if (p >= 0) B[p].add(b); return B.length - 1; };
    add(-1, 0, this.UP, 0); add(-1, 0, 0, 0); add(-1, ...this.WR); for (const z of this.FZ) { let p = 2; for (const [x, y] of this.FJ) p = add(p, x * s, y, z); } let p = 2; for (const [x, y, z] of this.TJ) p = add(p, x * s, y, z);
    const m = new THREE.SkinnedMesh(new THREE.BufferGeometry(), this.mat); m.geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); m.geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute([1, 0, 0, 0], 4)); m.geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute([0, 0, 0, 0], 4)); for (let i = 0; i < 3; i++) m.add(B[i]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(B), new THREE.Matrix4()); m.frustumCulled = false; this.root.add(m);
    return { s, m, B, p: V3(s * .25, -.6, -.2), v: V3(), q: new THREE.Quaternion(), f: 0, fv: 0, c: new Float32Array(14) };
  },
  geo(s) {
    const g = HUM.geo(BODY.look()), b = s > 0 ? 6 : 4, J = g.J[b], A = g.attributes, I = A.skinIndex.array, W_ = A.skinWeight.array, n = A.position.count, id = g.index.array, ok = new Uint8Array(n), map = {}, P_ = [], N_ = [], C_ = [], V_ = [], SI = [], SW = [], ix = [];
    for (let i = 0; i < n; i++) { let w = 0; for (let k = 0; k < 4; k++) if (I[i * 4 + k] === b || I[i * 4 + k] === b - 1) w += W_[i * 4 + k]; ok[i] = w > .55; }
    const wt = (x, y, z) => {
      if (y > -.26) { const k = smooth(-.055, .055, y); return [1, 1 - k, 0, k]; } const h = smooth(-.268, -.3, y); if (h < 1) return [1, 1 - h, 2, h];
      if (z > .022 && x > .022 && y > -.357) { const a = smooth(.022, .046, x), c = smooth(.056, .076, x); return c > 0 ? [15, 1 - c, 16, c] : [2, 1 - a, 15, a]; } // большой палец
      const f = z > .0225 ? 0 : z > -.005 ? 1 : z > -.0275 ? 2 : 3, q = x + (-.36 - y) * .5, j = 3 + f * 3, a = smooth(.016, .036, q), c = smooth(.05, .068, q), d = smooth(.077, .092, q); if (y > -.352) return [2, 1, 0, 0]; return d > 0 ? [j + 1, 1 - d, j + 2, d] : c > 0 ? [j, 1 - c, j + 1, c] : [2, 1 - a, j, a];
    };
    for (let i = 0; i < id.length; i += 3) if (ok[id[i]] && ok[id[i + 1]] && ok[id[i + 2]]) for (let k = 0; k < 3; k++) { const q = id[i + k]; if (map[q] === undefined) { map[q] = P_.length / 3; const x = A.position.getX(q) - J[0], y = A.position.getY(q) - J[1], z = A.position.getZ(q) - J[2], w = wt(x * s, y, z); P_.push(x, y, z); N_.push(A.normal.getX(q), A.normal.getY(q), A.normal.getZ(q)); C_.push(A.color.getX(q), A.color.getY(q), A.color.getZ(q)); V_.push(A.uv.getX(q), A.uv.getY(q)); SI.push(w[0], w[2], 0, 0); SW.push(w[1], w[3], 0, 0); } ix.push(map[q]); }
    const r = new THREE.BufferGeometry(), F = (k, a, c) => r.setAttribute(k, new THREE.Float32BufferAttribute(a, c)); F('position', P_, 3); F('normal', N_, 3); F('color', C_, 3); F('uv', V_, 2); F('skinWeight', SW, 4); r.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); r.setIndex(ix); return r;
  },
  dress() { const k = JSON.stringify(BODY.look()); if (k === this.sc) return; this.sc = k; for (const a of [this.R, this.L]) { a.m.geometry.dispose(); a.m.geometry = this.geo(a.s); } BODY.dress(); },
  set(it) { if (!this.root) return; if (this.item) this.g.remove(this.item); this.item = null; this.dress(); this.id = it ? it.id : null; this.fm.visible = false; this.G = it ? GRIP[it.id] || GRIP.axe : null; this.rest = 0; if (it) { this.item = ATT.mesh(it); this.sy = ATT.sight(it); this.g.add(this.item); } },
  // еда, вода и бинты видны в руке, пока герой ими занят
  hold(id) { if (this.food) { this.food.arm.B[2].remove(this.food.m); this.food = null; } if (!MODEL.geo || !IT[id]) return; const arm = P.hand ? this.L : this.R, s = arm.s, m = new THREE.Mesh(MODEL.geo(id), MATI), g = m.geometry; g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(V3()), z = b.getSize(V3()), k = Math.min(1, .17 / Math.max(z.x, z.y, z.z)), F = this.FC, W0 = this.WR, h = new THREE.Group(); m.position.copy(c).multiplyScalar(-k); m.scale.setScalar(k); h.add(m); h.position.set((F[0] + .012 + Math.min(z.x, z.z) * k * .3) * s - W0[0], F[1] - W0[1] + .01, F[2] - W0[2]); h.rotation.x = z.y >= Math.max(z.x, z.z) * .8 ? Math.PI / 2 : 0; h.visible = false; arm.B[2].add(h); this.food = { arm, m: h }; },
  bump(k) { this.sp.v.z += .9 * k; this.sp.w.x += 5 * k; this.sp.w.y += rnd(-2, 2) * k; this.R.v.z += .8 * k; }, // удар обо что-то твёрдое
  /* ----- математика ----- */
  // k = 0: точно держит направление большого пальца (рукояти), k = 1: запястье прямое
  quat(U, E, out, k = 1) { const e0 = _h3.copy(E).normalize(); _h2.copy(U).normalize(); _h2.addScaledVector(e0, -_h2.dot(e0) * k).normalize(); const e = _h1.copy(E).addScaledVector(_h2, -E.dot(_h2)).normalize(); const x = _h3.copy(e).cross(_h2); return out.setFromRotationMatrix(_hm.makeBasis(x, e, _h2)); },
  // цель: середина кулака p и поворот q; отсюда запястье, локоть и плечо
  solve(a, p, q) {
    const s = a.s, B = a.B, F = this.FC, W0 = this.WR, w = V3(F[0] * s - W0[0], F[1] - W0[1], F[2] - W0[2]).applyQuaternion(q).multiplyScalar(-1).add(p), l1 = this.UP, l2 = Math.hypot(W0[1], W0[2]), S = V3(s * .19, -.25, .07), d = w.clone().sub(S); let L = d.length(); const mx_ = (l1 + l2) * .965; if (L > mx_) { S.addScaledVector(d, (L - mx_) / L); L = mx_; } else if (L < .16) L = .16; d.normalize(); // плечо подаётся вперёд, если рука тянется далеко
    const c = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), pole = V3(s * .55, -1, .25); pole.addScaledVector(d, -pole.dot(d)).normalize(); const E = S.clone().addScaledVector(d, l1 * c).addScaledVector(pole, l1 * Math.sqrt(1 - c * c)), u = E.clone().sub(S).normalize(), f = w.clone().sub(E).normalize(), h = f.clone().cross(u); if (h.lengthSq() < 1e-6) h.set(-1, 0, 0); h.normalize();
    const put = (b, pos, dir, x) => { const y = dir.clone().multiplyScalar(-1), X = x.clone().addScaledVector(y, -x.dot(y)).normalize(); b.position.copy(pos); b.quaternion.setFromRotationMatrix(_hm.makeBasis(X, y, X.clone().cross(y))); }; const hx = V3(1, 0, 0).applyQuaternion(q);
    put(B[0], S, u, h); put(B[1], E, f, h.clone().multiplyScalar(.55).add(hx)); B[2].position.copy(w); B[2].quaternion.copy(q); a.E = E; a.W = w;
  },
  // сгиб пальцев: c — три сустава, i — указательный, t — большой; k — доводка к нужному сгибу
  curl(a, g, dt, k = 16) { const s = a.s, T = a.c; for (let f = 0; f < 4; f++) for (let j = 0; j < 3; j++) { const n = f * 3 + j, c = f === 0 && g.i ? g.i[j] : g.c[j] * (1 + f * .05); T[n] = damp(T[n], c + a.f * (.5 + f * .12), k - f * 1.5, dt); a.B[3 + n].rotation.z = T[n] * s; } T[12] = damp(T[12], g.t[0], k, dt); T[13] = damp(T[13], g.t[1], k, dt); a.B[15].rotation.set(0, T[12] * s * .7, -T[12] * s * .6); a.B[16].rotation.set(0, T[13] * s * .5, -T[13] * s * .7); },
  /* ----- каждый кадр ----- */
  step(dt) {
    dt = Math.min(dt, .05); if (P.eq && (P.eq.body !== this.eb || P.eq.legs !== this.el || P.eq.vest !== this.ev)) { this.eb = P.eq.body; this.el = P.eq.legs; this.ev = P.eq.vest; this.dress(); }
    const k = this.kick, kv = this.kv, w = P.hand && GST(P.hand), gun = !!w && w.k === 'gun', melee = !!w && !gun, T = G.time, Gp = this.G, S = this.sp; k.x = damp(k.x, 0, 8, dt); for (let n = 0; n < 2; n++) { const h = dt / 2; kv.z += (-190 * k.z - 19 * kv.z) * h; k.z += kv.z * h; kv.r += (-150 * k.r - 15 * kv.r) * h; k.r += kv.r * h; }
    this.a = damp(this.a || 0, P.aiming ? 1 : 0, 13, dt); this.fl.intensity = damp(this.fl.intensity, 0, 26, dt); this.fT = (this.fT || 0) - dt; if (this.fT < 0) this.fm.visible = false; if (this.swing > (this.sl || 0)) { this.pn = -(this.pn || -1); this.rest = 0; } this.swing = Math.max(0, this.swing - dt * (w ? 1 / (w.rate * .95) : 2.1)); this.sl = this.swing; this.reach = Math.max(0, this.reach - dt * 2.6);
    this.root.visible = !(w && w.zoom && this.a > .8) && !P.dead && !(P.swim && this.item) && !G.won && !CAR.on; const gl = P.torch && ATT.has(P.hand, 'glight'); this.spot.intensity = P.torch ? (gl ? 2.5 : 1.6) * (DEEP.on ? 1.15 : 2.3) * clamp(P.bat / 12, .35, 1) : 0; if (DEEP.on && P.torch) { this.xw = damp(this.xw || 1, clamp(rayWorld(P.eye(), P.dir(), 9).d / 9, .22, 1), 7, dt); this.spot.intensity *= .3 + .7 * this.xw; } this.spot.distance = gl ? 74 : 46; this.spot.angle = gl ? .42 : .5; if (this.item) { if (this.item.lens) this.item.lens.visible = !!gl; if (this.item.red) this.item.red.visible = this.a > .55; }
    // силы: поворот головы, разгон, прыжок, приземление, каждый шаг
    const dy = clamp(angDiff(this.ly ?? P.yaw, P.yaw), -.3, .3), dp = clamp(P.pitch - (this.lp ?? P.pitch), -.3, .3); this.ly = P.yaw; this.lp = P.pitch; const sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), vf = -(P.vx || 0) * sn - (P.vz || 0) * cs, vr = (P.vx || 0) * cs - (P.vz || 0) * sn, df = clamp(vf - (this.vf || 0), -1, 1), dr = clamp(vr - (this.vr || 0), -1, 1), dv = clamp(P.vy - (this.vy || 0), -6, 6); this.vf = vf; this.vr = vr; this.vy = P.vy; const st = Math.floor(P.bob) !== this.lb ? 1 : 0; this.lb = Math.floor(P.bob); if (P.spd > .4 || P.act || this.reach) this.rest = 0; else this.rest += dt;
    const am = 1 - this.a * .82, rn = this.rn = damp(this.rn || 0, P.running ? 1 : 0, 7, dt), v = clamp(P.spd / 5.5, 0, 1), F = V3(dy * 1.9 - dr * .16, -dp * 1.7 - dv * .2 - st * (.09 + rn * .22) * (P.spd > .6), df * .2), h = dt / 2;
    S.v.addScaledVector(F, am); S.w.x += (dp * 9 - dv * .5 + st * (.3 + rn * .7) * (P.spd > .6)) * am; S.w.y += (-dy * 11 + dr * .5) * am; S.w.z += (-dy * 7 - dr * 1.2 + st * (this.lb % 2 ? 1 : -1) * .5 * v) * am;
    for (let n = 0; n < 2; n++) { S.v.addScaledVector(S.p, -150 * h).multiplyScalar(1 - 15 * h); S.p.addScaledVector(S.v, h); S.w.addScaledVector(S.r, -120 * h).multiplyScalar(1 - 13 * h); S.r.addScaledVector(S.w, h); } S.p.clampLength(0, .12); S.r.clampLength(0, .45);
    // стена перед лицом: ствол убирается, пустые ладони упираются
    this.wT = (this.wT || 0) - dt; if (this.wT < 0) { this.wT = .07; this.wd = rayWorld(cam.getWorldPosition(V3()), P.dir(), 1.3).d; } const near = this.nr = damp(this.nr || 0, smooth(w ? w.sh ? .75 : 1.05 : .8, .4, this.wd ?? 9), 9, dt), ac = this.fa = damp(this.fa || 0, P.act ? 1 : 0, 7, dt), rq = P.rel > 0 ? 1 - clamp(P.rel / (w?.rel || 1), 0, 1) : 1, rl = this.rl = damp(this.rl || 0, P.rel > 0 ? 1 : 0, 9, dt), b = P.bob * Math.PI;
    // взмах: замах назад, резкий удар, возврат
    const t = 1 - this.swing, sw = this.swing <= 0 ? 0 : t < .2 ? -.38 * Math.sin(t / .2 * Math.PI / 2) : t < .42 ? lerp(-.38, 1, 1 - (1 - (t - .2) / .22) ** 2) : 1 - smooth(.46, 1, t);
    if (Gp) {
      const g = this.g, p = Gp.at, ay = -(this.sy || 0), A = this.a, bx = Math.sin(b) * .011 * v * am * (1 + rn), by = -Math.abs(Math.cos(b)) * .012 * v * am * (1 + rn), br = Math.sin(T * 1.5) * .0025 * (1 - A * .6);
      g.position.set(lerp(p[0], 0, A) + bx + S.p.x, lerp(p[1], ay, A) + by + br + S.p.y - P.sw * .34 - rn * .035 - ac * .16 - near * .03, lerp(p[2], p[2] - .03, A) + k.z + S.p.z + near * (gun ? .13 : .05));
      if (gun) g.rotation.set(k.r + S.r.x - rl * .12 - rn * .3 - ac * .5 + near * .55 - P.sw * .5, S.r.y + rn * .5 + near * .15 + rl * .1, S.r.z + rl * .38 + rn * .12);
      else if (Gp.two) { g.position.x += -sw * .16 - .02; g.position.y += (sw < 0 ? -sw * .32 : sw * .12); g.position.z += sw < 0 ? 0 : -sw * .16; g.rotation.set(.95 + S.r.x - sw * 1.25 - rn * .2 - P.sw * .6, .22 + S.r.y + sw * .45, -.12 + S.r.z + sw * .3); }
      else if (w && w.k === 'thr') { g.position.y += sw < 0 ? -sw * .5 : sw * .12; g.position.z += sw < 0 ? -sw * .5 : -sw * .3; g.rotation.set(S.r.x - sw * .9 - P.sw * .6, S.r.y, S.r.z); if (WEAP.th <= 0 && this.swing > .02) this.item.visible = false; else this.item.visible = true; }
      else { g.position.x += -sw * .15; g.position.y += sw * .06; g.position.z += -sw * .2; g.rotation.set(.35 + S.r.x - sw * .45 - rn * .3 - P.sw * .6, .2 + S.r.y + sw * .5, .1 + S.r.z - sw * .5); }
      BASH.hands(g); ARMS.pose(g, dt); if (P.climb) { g.position.y -= .3; g.rotation.x -= .5; } g.updateMatrix();
    }
    for (const a of [this.R, this.L]) this.arm(a, dt, { w, gun, melee, sw, rn, v, am, near, ac, rq, rl, b, T, F, Gp }); BODY.step(dt);
  },
  arm(a, dt, o) {
    const s = a.s, { w, sw, rn, v, near, ac, rq, rl, b, T, F, Gp } = o, gr = Gp && (s > 0 ? Gp.R : Gp.L), c = Math.cos(b) * s;
    /* свободная рука: считаем от тела, потом учитываем наклон головы */
    const rs = smooth(2.5, 4.5, this.rest), wk = clamp(P.spd / 2.6, 0, 1), dn = smooth(.35, 1, -P.pitch), p = V3(s * .225, -.355, -.47), U = V3(-s * .8, .6, -.2), E = V3(s * .16, -.55, .8); a.uk = 1; let cu = { c: [-.12, .12, .1], t: [0, 0] }; const mix = (x, y, z, k) => { p.x = lerp(p.x, x, k); p.y = lerp(p.y, y, k); p.z = lerp(p.z, z, k); }, dirs = (u, e, k) => { U.lerp(V3(...u), k); E.lerp(V3(...e), k); }, cur = (q, k) => { cu = { c: cu.c.map((x, i) => lerp(x, q[i], k)), t: [lerp(cu.t[0], q[3] || 0, k), lerp(cu.t[1], q[4] || 0, k)] }; };
    mix(s * .25, -.62, -.2, dn * .9); dirs([-s * .45, .3, -.85], [s * .05, .95, .35], dn * .8);
    mix(s * .27, -.72, -.17, rs); dirs([-s * .25, .25, -1], [0, 1, .18], rs); p.y += Math.sin(T * 1.5 + s * .4) * .004;
    p.z -= c * .13 * wk * (1 - rn); p.y += (c * .055 + .035) * wk * (1 - rn); p.x -= s * c * .03 * wk; // ходьба
    if (!Gp) p.y -= .1 * (1 - rn); // пустые руки висят, а не торчат перед лицом
    if (rn > .01) { mix(s * (.2 - .065 * c), -.31 + .1 * c, -.33 - .17 * c, rn); dirs([-s * .5, .85, .1 - c * .3], [s * .2, -.45 - c * .25, .8], rn); cur([.45, 1.15, .85, .8, .6], rn); }
    { const cp = Math.cos(-P.pitch * .85), sp = Math.sin(-P.pitch * .85), R = q => { const y = q.y, z = q.z; q.y = y * cp - z * sp; q.z = y * sp + z * cp; }; R(p); R(U); R(E); }
    if (P.swim || a.sw > .01) { a.sw = damp(a.sw || 0, P.swim ? 1 : 0, 5, dt); const q = T * 2.2 % TAU, x = q < 2.2 ? smooth(0, 2.2, q) : 1 - smooth(2.2, TAU, q), pull = q < 2.2 ? 1 : 0; mix(s * lerp(.09, .5, x), -.2 - Math.sin(q) * .04, lerp(-.6, -.36, x), a.sw); dirs([-s * .9, pull ? -.25 : .1, -.35], [s * .5, -.3, .8], a.sw); cur([.05, .08, .05, .1, 0], a.sw); }
    const ph = !w && !P.swim ? near * clamp((P.spd < 2.6 ? 1 : 0) * (inp.y > .1 ? 1 : 0), 0, 1) : 0; a.ph = damp(a.ph || 0, ph, 7, dt); if (a.ph > .01) { mix(s * .19, -.2, -clamp((this.wd ?? 1) - .03, .3, .56), a.ph); dirs([-s * .9, .5, 0], [s * .12, -.9, .45], a.ph); cur([-.5, -.25, -.15, -.2, 0], a.ph); }
    if (!w && this.swing > 0) { const me = (this.pn || 1) === s, k = me ? sw : 0; cur([.45, 1.15, .85, .8, .6], clamp(this.swing * 6, 0, 1)); if (k > 0) { mix(s * .015, -.13, -.62, k); dirs([-s * .9, .3, -.1], [s * .4, -.35, .85], k); } else { mix(s * .17, -.22, me ? -.26 : -.4, me ? -k * 2.4 : clamp(this.swing * 3, 0, 1)); } }
    if (ac > .01) { const eat = /^(Ем|Пью)/.test(P.act?.n || this.an || ''); if (P.act) this.an = P.act.n; if (eat) { a.uk = 1 - ac * .6; const m = s > 0 && !Gp || s < 0 && Gp ? smooth(-.1, .7, Math.sin(T * 3.1)) : 0; mix(s * lerp(.1, .035, m), lerp(-.23, -.12, m), lerp(-.42, -.25, m), ac); dirs([-s * lerp(.15, .1, m), 1, lerp(-.15, .75, m)], [s * .6, -.5, .6], ac); cur([.15, .7, .5, .5, .3], ac); } else { mix(s * .05 + (s > 0 ? Math.cos(T * 6) * .035 : -.03), -.25 + (s > 0 ? Math.sin(T * 6) * .03 : 0), -.36, ac); dirs(s > 0 ? [-.6, .7, -.3] : [.2, .4, -.9], s > 0 ? [.6, -.6, .5] : [-.7, -.6, .35], ac); cur(s > 0 ? [.3, .75, .5, .6, .4] : [.2, .4, .3, .2, .1], ac); } }
    if (P.climb) { const t = P.climb.t, u = smooth(0, .16, t) * (1 - smooth(.72, .95, t)), y = lerp(P.climb.top - P.y - P.h + .05, -.5, smooth(.4, .7, t)); mix(s * .2, clamp(y / .55 * .55, -.55, .2), -.4, u); dirs([-s * .55, .25, -.8], [s * .35, -.8, .35], u); cur([-.1, .75, .45, .2, .1], u); }
    if (!w && BASH.t > 0) { const t = 1 - BASH.t, k = t < .4 ? smooth(.12, .4, t) : 1 - smooth(.5, 1, t); mix(s * .1, -.12, -.62, k); dirs([-s * .8, .6, .1], [s * .35, -.6, .75], k); cur([-.5, -.2, -.1, -.1, 0], k); }
    const rc = s === (Gp ? -1 : 1) ? Math.sin(clamp(this.reach, 0, 1) * Math.PI) : 0; if (rc > .01) { mix(s * .06, -.17, -.6, rc); dirs([-s * .7, .6, 0], [s * .35, -.55, .75], rc); const q = smooth(.6, .35, this.reach); cur([lerp(-.3, .3, q), lerp(-.1, .9, q), lerp(0, .6, q), lerp(-.2, .5, q), 0], rc); }
    // инерция: кисть догоняет цель на пружине, пальцы и запястье отстают
    const hs = !w && this.swing > 0 ? 3.5 : 1, K = (s > 0 ? 210 : 185) * hs, C = (s > 0 ? 21 : 18.5) * (hs > 1 ? 1.8 : 1), h = dt / 2; if (!a.on || !this.root.visible) { a.p.copy(p); a.v.set(0, 0, 0); a.on = this.root.visible; } a.v.addScaledVector(F, 1.25); for (let n = 0; n < 2; n++) { a.v.x += ((p.x - a.p.x) * K - a.v.x * C) * h; a.v.y += ((p.y - a.p.y) * K - a.v.y * C) * h; a.v.z += ((p.z - a.p.z) * K - a.v.z * C) * h; a.p.addScaledVector(a.v, h); }
    a.fv += (-a.f * 130 - a.fv * 11 + clamp(a.v.y * 14 + a.v.z * 5, -22, 22)) * dt; a.f = clamp(a.f + a.fv * dt, -.3, .3);
    const el = a.E ? V3().subVectors(a.E, a.W).normalize() : E, e2 = E.normalize().lerp(el, .55), q = this.quat(U, e2, new THREE.Quaternion(), a.uk); q.premultiply(_hq.setFromEuler(_he.set(clamp(-a.v.y * .22, -.3, .3), clamp(a.v.x * .2, -.3, .3), 0))); if (!a.q0) a.q0 = q.clone(); a.q0.slerp(q, 1 - Math.exp(-18 * dt)); const pos = a.p.clone(), Q = a.q0.clone(); let cl = cu, ck = 14;
    /* рука на предмете */
    if (gr) {
      let k = P.climb ? (s < 0 || !gun_(this.id) ? 0 : 1) : 1; const M = this.g, gp = V3(...gr.p).applyMatrix4(M.matrix), gq = this.quat(V3(...gr.U).applyQuaternion(M.quaternion), V3(...gr.E), new THREE.Quaternion(), IT[this.id].sh ? 1 : 0); cl = gr; ck = 22;
      if (s < 0) { k = P.climb ? 0 : 1 - Math.max(ac, rc); if (ARMS.hk > .01) { gp.lerp(V3(...IT[this.id].mg || { pistol: [0, -.12, 0], shot: [0, .05, .02], rifle: [.03, .06, .02], auto: [0, -.14, -.09] }[this.id]).applyMatrix4(M.matrix), ARMS.hk); } if (rl > .01 && P.rel > 0) { const mg = V3(...{ pistol: [0, -.12, 0], shot: [0, .05, .02], rifle: [.03, .06, .02], auto: [0, -.14, -.09] }[this.id] || IT[this.id].mg || [0, 0, 0]).applyMatrix4(M.matrix), dw = V3(-.16, -.52, -.24), x = rq, A = x < .18 ? [gp, mg, smooth(0, .18, x)] : x < .4 ? [mg, dw, smooth(.18, .4, x)] : x < .66 ? [dw, mg, smooth(.4, .66, x)] : x < .8 ? [mg, mg, 0] : [mg, gp, smooth(.8, 1, x)]; gp.copy(A[0]).lerp(A[1], A[2]); if (x > .66 && x < .8) gp.y += Math.sin((x - .66) / .14 * Math.PI) * .025; if (x > .1 && x < .9) { cl = { c: [.1, .6, .4], t: [.3, .2] }; gq.slerp(this.quat(V3(.5, .3, -.8), V3(-.5, -.75, .4), new THREE.Quaternion()), .7); } } }
      a.k = damp(a.k ?? 1, k, 14, dt); if (k > .98 && a.k > .97) a.k = 1; pos.lerp(gp, a.k); Q.slerp(gq, a.k); if (a.k < .5) cl = cu; if (a.k > .5) { a.p.copy(pos); a.q0.copy(Q); a.f *= .2; }
    }
    this.solve(a, pos, Q); this.curl(a, cl, dt, ck); if (this.food && this.food.arm === a) this.food.m.visible = !!P.act && ac > .4;
  }
};
const _h1 = V3(), _h2 = V3(), _h3 = V3(), _hm = new THREE.Matrix4(), _hq = new THREE.Quaternion(), _he = new THREE.Euler();
