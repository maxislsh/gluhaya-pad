'use strict';
/* Бой: следы пуль и крови (DEC), раны на теле и точное попадание в сетку (FLESH), гильзы (SHELLS),
   падение тел по физике (RAG), отдача, дым и попадания в разные материалы (FIGHT) */
/* ---------- наклейки: дыры, брызги, лужи, копоть. Одна сетка на всё ---------- */
const DEC = {
  i: 0, n: 0, grow: [],
  // листок 4×4: 0–1 дерево, 2–3 камень, 4–5 металл, 6 стекло, 7 ткань, 8–10 брызги, 11 капли, 12–13 лужа, 14 копоть, 15 рана
  atlas() {
    const S = TOUCH ? 512 : 1024, c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), R = seeded(77), C = S / 4, r = (a, b) => a + R() * (b - a);
    const cell = (i, f) => { q.save(); q.beginPath(); q.rect((i % 4) * C, (i >> 2) * C, C, C); q.clip(); q.translate((i % 4 + .5) * C, ((i >> 2) + .5) * C); q.scale(C / 2, C / 2); f(); q.restore(); };
    const blot = (x, y, a, col, jag = .3, n = 22) => { q.fillStyle = col; q.beginPath(); const p = []; for (let i = 0; i < n; i++) { const t = i / n * TAU, k = a * (1 + r(-jag, jag)); p.push([x + Math.cos(t) * k, y + Math.sin(t) * k]); } q.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) { const b = p[(i + 1) % n]; q.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + b[0]) / 2, (p[i][1] + b[1]) / 2); } q.fill(); };
    const soft = (a, b, col, al) => { const g = q.createRadialGradient(0, 0, a, 0, 0, b); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`); q.fillStyle = g; q.fillRect(-1, -1, 2, 2); };
    for (const i of [0, 1]) cell(i, () => { soft(.1, .7, '40,26,14', .4); q.lineCap = 'round'; for (let k = 0; k < 26; k++) { const s = R() < .5 ? -1 : 1, x = r(-.2, .2), l = r(.25, .8); q.strokeStyle = R() < .6 ? `rgba(214,178,124,${r(.5, .95)})` : 'rgba(70,46,26,.8)'; q.lineWidth = r(.02, .06); q.beginPath(); q.moveTo(x, s * .12); q.lineTo(x + r(-.07, .07), s * l); q.stroke(); } blot(0, 0, .26, '#1a100a', .3); blot(0, 0, .17, '#050302', .2); });
    for (const i of [2, 3]) cell(i, () => { soft(.2, .95, '70,64,58', .35); blot(0, 0, .62, '#b9afa2', .32, 17); blot(.03, .04, .5, '#8d8377', .3, 15); q.strokeStyle = 'rgba(40,36,32,.55)'; for (let k = 0; k < 7; k++) { let a = r(0, TAU), x = 0, y = 0; q.lineWidth = r(.012, .028); q.beginPath(); q.moveTo(0, 0); for (let j = 0; j < 5; j++) { a += r(-.4, .4); x += Math.cos(a) * .18; y += Math.sin(a) * .18; q.lineTo(x, y); } q.stroke(); } blot(0, 0, .28, '#3a342e', .3); blot(0, 0, .17, '#0b0a09', .22); });
    for (const i of [4, 5]) cell(i, () => { soft(.2, .8, '20,18,16', .55); blot(0, 0, .42, '#6d6a66', .12); blot(.02, .03, .34, '#d6d3cc', .14); blot(0, 0, .24, '#060606', .1); });
    cell(6, () => { q.strokeStyle = 'rgba(240,250,255,.85)'; for (let k = 0; k < 17; k++) { const a = k / 17 * TAU + r(-.1, .1), l = r(.45, .97); q.lineWidth = r(.008, .02); q.beginPath(); q.moveTo(Math.cos(a) * .1, Math.sin(a) * .1); q.lineTo(Math.cos(a + r(-.1, .1)) * l, Math.sin(a + r(-.1, .1)) * l); q.stroke(); } for (const a of [.3, .5]) { q.lineWidth = .012; q.beginPath(); for (let j = 0; j <= 17; j++) { const t = j / 17 * TAU, k = a * r(.85, 1.15); q[j ? 'lineTo' : 'moveTo'](Math.cos(t) * k, Math.sin(t) * k); } q.stroke(); } blot(0, 0, .14, '#05080a', .3); });
    cell(7, () => { soft(.15, .6, '20,16,12', .5); blot(0, 0, .22, '#0a0806', .35); });
    // брызги рисуются светлыми, цвет крови даёт краска штуки
    const W1 = 'rgba(255,255,255,1)'; for (const i of [8, 9, 10]) cell(i, () => { blot(0, 0, r(.22, .32), W1, .3, 26); for (let k = 0; k < 90; k++) { const a = r(0, TAU), d = Math.pow(R(), .7) * .9, s = r(.008, .05) * (1.15 - d); q.save(); q.translate(Math.cos(a) * d, Math.sin(a) * d); q.rotate(a); q.scale(r(1, 3.2), 1); blot(0, 0, s, `rgba(255,255,255,${r(.7, 1)})`, .15, 8); q.restore(); } for (let k = 0; k < 12; k++) { const a = r(0, TAU), l = r(.35, .75); q.strokeStyle = W1; q.lineWidth = r(.015, .05); q.lineCap = 'round'; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(a) * l, Math.sin(a) * l); q.stroke(); } });
    cell(11, () => { for (let k = 0; k < 9; k++) blot(r(-.7, .7), r(-.7, .7), r(.04, .13), W1, .2, 12); }); for (const i of [12, 13]) cell(i, () => { blot(0, 0, .74, W1, .17, 15); for (let k = 0; k < 7; k++) { const a = r(0, TAU); blot(Math.cos(a) * .66, Math.sin(a) * .66, r(.08, .2), W1, .2, 12); } });
    cell(14, () => { soft(.05, .98, '8,7,6', .95); for (let k = 0; k < 60; k++) { const a = r(0, TAU), l = r(.4, .98); q.strokeStyle = `rgba(14,12,10,${r(.1, .5)})`; q.lineWidth = r(.02, .07); q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(a) * l, Math.sin(a) * l); q.stroke(); } });
    cell(15, () => { soft(.05, .8, '60,4,2', .75); for (let k = 0; k < 9; k++) blot(r(-.35, .35), r(-.5, .25), r(.08, .24), '#4a0603', .3, 12); blot(0, 0, .24, '#1a0100', .25); }); return c;
  },
  init() {
    if (this.m) return; const N = this.N = TOUCH ? 90 : 240, t = this.t = new THREE.CanvasTexture(this.atlas()); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; const g = new THREE.PlaneGeometry(1, 1), mt = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), a = this.a = new THREE.InstancedBufferAttribute(new Float32Array(N), 1); g.setAttribute('ao', a);
    mt.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao;varying float vAo;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvAo=ao;vUv=(vec2(mod(ao,4.),3.-floor(ao/4.+.01))+.5+(uv-.5)*.97)/4.;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vAo>7.5&&vAo<13.5?.3:roughness;'); }; mt.customProgramCacheKey = () => 'dec';
    const m = this.m = new THREE.InstancedMesh(g, mt, N); m.setColorAt(0, col('#fff')); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 1; scene.add(m); this.M4 = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.z = V3(0, 0, 1); this.sc = V3();
  },
  put(p, n, cell, w, c = '#ffffff', h = w, roll = rnd(TAU)) {
    this.init(); const i = this.i++ % this.N; this.grow = this.grow.filter(g => g.i !== i); this.set(i, p, n, w, h, roll); this.a.setX(i, cell); this.a.needsUpdate = true; this.m.setColorAt(i, typeof c === 'string' ? col(c) : c); this.m.instanceColor.needsUpdate = true; this.m.count = this.n = Math.max(this.n, i + 1); return i;
  },
  set(i, p, n, w, h, roll) { const Q = this.Q.setFromUnitVectors(this.z, n); Q.multiply((this.q2 || (this.q2 = new THREE.Quaternion())).setFromAxisAngle(this.z, roll)); this.M4.compose((this.pp || (this.pp = V3())).copy(p).addScaledVector(n, .004), Q, this.sc.set(w, h, 1)); this.m.setMatrixAt(i, this.M4); this.m.instanceMatrix.needsUpdate = true; },
  // лужа: медленно растёт под телом
  pool(x, y, z, k = 1) { const n = this.gn(x, y, z), p = V3(x, y + .008, z), roll = rnd(TAU), i = this.put(p, n, 12 + Math.floor(rnd(2)), .08, '#3a0503', .08, roll); this.grow.push({ i, p, n, roll, t: 0, w: rnd(.5, .85) * k, q: rnd(.7, 1) }); },
  gn(x, y, z) { const e = .25, h = hAt(x, z); if (y - h > .06) return V3(0, 1, 0); return V3(hAt(x - e, z) - hAt(x + e, z), 2 * e, hAt(x, z - e) - hAt(x, z + e)).normalize(); },
  upd(dt) { if (!this.grow.length) return; for (const g of this.grow) { g.t += dt; const k = 1 - Math.exp(-g.t / 4.5); this.set(g.i, g.p, g.n, Math.max(.08, g.w * k), Math.max(.08, g.w * g.q * k), g.roll); } this.grow = this.grow.filter(g => g.t < 18); }
};
/* ---------- точная поверхность: треугольники домов разложены по клеткам, материал берётся из краски стены ---------- */
const SURF = {
  T: -9, L: [], a: V3(), b: V3(), c: V3(), i4: new THREE.Matrix4(),
  list() { if (G.time - this.T < 4 && G.time >= this.T) return this.L; this.T = G.time; const L = []; scene.traverse(m => { if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && m.geometry.index && m.geometry.attributes.ku && !(m.geometry.boundingSphere && m.geometry.boundingSphere.radius > 400)) L.push(m); }); return this.L = L; },
  grid(g) {
    if (g.sgr) return g.sgr; const M = g.sgr = new Map(), P_ = g.attributes.position.array, I = g.index.array; M.big = []; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, f = k => [Math.floor(Math.min(P_[a + k], P_[b + k], P_[c + k]) - .02), Math.floor(Math.max(P_[a + k], P_[b + k], P_[c + k]) + .02)], [x0, x1] = f(0), [y0, y1] = f(1), [z0, z1] = f(2); if ((x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1) > 300) { M.big.push(i); continue; } for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) { const k = this.key(x, y, z); let q = M.get(k); if (!q) M.set(k, q = []); q.push(i); } } return M;
  },
  key: (x, y, z) => ((x + 2048) & 4095) * 16777216 + ((y + 512) & 1023) * 4096 + ((z + 2048) & 4095),
  // луч из o по d, ищем треугольник не дальше tol от расстояния t0
  hit(o, d, t0, tol = .5) {
    const q = this.q || (this.q = V3()); q.copy(o).addScaledVector(d, t0); let best = null, bt = tol; const O = this.O || (this.O = V3()), D = this.D || (this.D = V3()), Q = this.Q || (this.Q = V3());
    for (const m of this.list()) {
      const s = m.geometry.boundingSphere; if (!s || !m.visible || !m.parent || !m.parent.visible) continue; const e = m.matrixWorld.elements, id = e[12] === 0 && e[13] === 0 && e[14] === 0 && e[0] === 1; Q.copy(s.center); if (!id) Q.applyMatrix4(m.matrixWorld); if (Q.distanceToSquared(q) > (s.radius * 1.05 + tol) ** 2) continue;
      if (id) { O.copy(o); D.copy(d); Q.copy(q); } else { this.i4.copy(m.matrixWorld).invert(); O.copy(o).applyMatrix4(this.i4); Q.copy(q).applyMatrix4(this.i4); D.copy(Q).sub(O).divideScalar(t0 || 1e-6); }
      const g = m.geometry, G_ = this.grid(g), P_ = g.attributes.position.array, I = g.index.array, sn = new Set(); const test = i => {
        const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ex = P_[b] - P_[a], ey = P_[b + 1] - P_[a + 1], ez = P_[b + 2] - P_[a + 2], fx = P_[c] - P_[a], fy = P_[c + 1] - P_[a + 1], fz = P_[c + 2] - P_[a + 2], px = D.y * fz - D.z * fy, py = D.z * fx - D.x * fz, pz = D.x * fy - D.y * fx, det = ex * px + ey * py + ez * pz; if (Math.abs(det) < 1e-9) return; const iv = 1 / det, tx = O.x - P_[a], ty = O.y - P_[a + 1], tz = O.z - P_[a + 2], u = (tx * px + ty * py + tz * pz) * iv; if (u < -1e-4 || u > 1.0001) return; const qx = ty * ez - tz * ey, qy = tz * ex - tx * ez, qz = tx * ey - ty * ex, v = (D.x * qx + D.y * qy + D.z * qz) * iv; if (v < -1e-4 || u + v > 1.0001) return; const t = (fx * qx + fy * qy + fz * qz) * iv, dd = Math.abs(t - t0); if (t < .02 || dd >= bt) return;
        bt = dd; const n = V3(ey * fz - ez * fy, ez * fx - ex * fz, ex * fy - ey * fx).normalize(); if (!id) n.transformDirection(m.matrixWorld); if (n.dot(d) > 0) n.negate(); const C = g.attributes.color; best = { t, n, k: Math.round(g.attributes.ku.getZ(I[i])), c: C ? new THREE.Color(C.getX(I[i]), C.getY(I[i]), C.getZ(I[i])) : null, id, m };
      }; for (const s of [-.35, 0, .35]) { const l = G_.get(this.key(Math.floor(Q.x + D.x * s), Math.floor(Q.y + D.y * s), Math.floor(Q.z + D.z * s))); if (l) for (const i of l) if (!sn.has(i)) { sn.add(i); test(i); } } for (const i of G_.big) test(i);
    }
    if (best) best.p = o.clone().addScaledVector(d, best.t); return best;
  },
  // клетки для ближних домов готовятся заранее, по одной сетке, чтобы первый выстрел не дёргал кадр
  warm(dt) { this.wT = (this.wT || 0) - dt; if (this.wT > 0 || !P.hand) return; this.wT = .35; const d = GST(P.hand); if (!d || d.k !== 'gun') return; let b = null, bd = 34; for (const m of this.list()) { const g = m.geometry, s = g.boundingSphere; if (g.sgr || !s) continue; const c = this.Q || (this.Q = V3()); c.copy(s.center).applyMatrix4(m.matrixWorld); const D = c.distanceTo(cam.position) - s.radius; if (D < bd) { bd = D; b = m; } } if (b) this.grid(b.geometry); else this.wT = 2; },
  // лежит ли в точке та же плоскость
  flat(p, n) { const o = (this.fo || (this.fo = V3())).copy(p).addScaledVector(n, .3), d = (this.fd || (this.fd = V3())).copy(n).negate(), h = this.hit(o, d, .3, .08); return !!h && h.n.dot(n) > .85; },
  kind: k => k === 6 ? 'met' : [1, 2, 5, 21, 22].includes(k) ? 'wood' : k === 9 ? 'glass' : k === 8 || k >= 25 && k <= 29 ? 'cloth' : [0, 10, 20].includes(k) ? 'plas' : 'stone'
};
/* ---------- тело: точное место попадания и рана на нём ---------- */
const FLESH = {
  N: ['root', 'torso', 'head', 'aL', 'fL', 'aR', 'fR', 'lL', 'sL', 'lR', 'sR'], m4: new THREE.Matrix4(), O: V3(), D: V3(),
  tris(g) { if (g.btr) return g.btr; const L = g.btr = this.N.map(() => []), I = g.index ? g.index.array : null, S = g.attributes.skinIndex, n = I ? I.length : S.count; for (let i = 0; i < n; i += 3) { let b = S.getX(I ? I[i] : i); if (b > 10) b = 2; L[b].push(I ? I[i] : i, I ? I[i + 1] : i + 1, I ? I[i + 2] : i + 2); } return L; },
  ray(m, o, d) {
    const r = m.root, g = r.geometry; if (!r.skeleton || !g.attributes.skinIndex) return null; const L = this.tris(g), P_ = g.attributes.position.array, O = this.O, D = this.D; let best = null, bt = 1e9;
    for (let b = 0; b < 11; b++) { const l = L[b]; if (!l.length) continue; this.m4.multiplyMatrices(r.skeleton.bones[b].matrixWorld, r.skeleton.boneInverses[b]).invert(); O.copy(o).applyMatrix4(this.m4); D.copy(o).add(d).applyMatrix4(this.m4).sub(O);
      for (let i = 0; i < l.length; i += 3) { const a = l[i] * 3, e = l[i + 1] * 3, c = l[i + 2] * 3, ex = P_[e] - P_[a], ey = P_[e + 1] - P_[a + 1], ez = P_[e + 2] - P_[a + 2], fx = P_[c] - P_[a], fy = P_[c + 1] - P_[a + 1], fz = P_[c + 2] - P_[a + 2], px = D.y * fz - D.z * fy, py = D.z * fx - D.x * fz, pz = D.x * fy - D.y * fx, det = ex * px + ey * py + ez * pz; if (det < 1e-10) continue; const iv = 1 / det, tx = O.x - P_[a], ty = O.y - P_[a + 1], tz = O.z - P_[a + 2], u = (tx * px + ty * py + tz * pz) * iv; if (u < 0 || u > 1) continue; const qx = ty * ez - tz * ey, qy = tz * ex - tx * ez, qz = tx * ey - ty * ex, v = (D.x * qx + D.y * qy + D.z * qz) * iv; if (v < 0 || u + v > 1) continue; const t = (fx * qx + fy * qy + fz * qz) * iv; if (t > .02 && t < bt) { bt = t; best = { t, b, n: V3(ey * fz - ez * fy, ez * fx - ex * fz, ex * fy - ey * fx).normalize(), q: V3(O.x + D.x * t, O.y + D.y * t, O.z + D.z * t) }; } } }
    if (best) best.p = o.clone().addScaledVector(d, bt); return best;
  },
  wound(z, h, big) {
    if (TOUCH || !h) return; const L = z.wn || (z.wn = []), r = z.m.root, b = r.skeleton.bones[h.b]; DEC.init(); if (!this.mt) { this.mt = DEC.m.material.clone(); this.mt = new THREE.MeshStandardMaterial({ map: DEC.t, transparent: true, depthWrite: false, roughness: .7, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }); const g = this.g = new THREE.PlaneGeometry(1, 1), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, .75 + u.getX(i) * .25, u.getY(i) * .25); }
    let m; if (L.length > 7) { m = L.shift(); m.parent && m.parent.remove(m); } else m = new THREE.Mesh(this.g, this.mt); L.push(m); m.position.copy(h.q).applyMatrix4(r.skeleton.boneInverses[h.b]).addScaledVector(h.n, .005); m.quaternion.setFromUnitVectors(V3(0, 0, 1), h.n).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), rnd(-.4, .4))); const s = rnd(.07, .11) * (big ? .75 : 1) * ([4, 6].includes(h.b) ? .7 : 1); m.scale.set(s, s * rnd(1.1, 1.5), 1); m.renderOrder = 1; b.add(m);
  }
};
/* ---------- гильзы ---------- */
const SHELLS = {
  i: 0, A: [], q: new THREE.Quaternion(), m4: new THREE.Matrix4(),
  init() { if (this.m) return; const N = this.N = TOUCH ? 40 : 130, g = new THREE.CylinderGeometry(1, 1, 1, 8), m = this.m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ metalness: .85, roughness: .32 }), N); m.setColorAt(0, col('#fff')); m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); this.br = col('#c79a4a'); this.rd = col('#8a1f16'); },
  // k: вид ствола; p, v: откуда и куда
  add(k, p, v) { this.init(); const i = this.i++ % this.N, pl = ['shot', 'pump', 'obr'].includes(k), S = pl ? [.0105, .062] : ['pistol', 'smg', 'rev'].includes(k) ? [.0055, .021] : ['rifle', 'svd'].includes(k) ? [.007, .058] : [.0062, .042], o = { i, p: p.clone(), v: v.clone(), r: new THREE.Euler(rnd(TAU), rnd(TAU), rnd(TAU)), w: [rnd(-22, 22), rnd(-16, 16), rnd(-22, 22)], S, n: 0 }; this.A = this.A.filter(a => a.i !== i); this.A.push(o); this.m.setColorAt(i, pl ? this.rd : this.br); this.m.instanceColor.needsUpdate = true; this.m.count = Math.max(this.m.count, i + 1); this.set(o); },
  set(o) { this.m4.compose(o.p, this.q.setFromEuler(o.r), (this.sc || (this.sc = V3())).set(o.S[0] * 1.15, o.S[1] * 1.15, o.S[0] * 1.15)); this.m.setMatrixAt(o.i, this.m4); this.m.instanceMatrix.needsUpdate = true; },
  upd(dt) {
    if (!this.A.length) return; for (const o of this.A) { o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); o.r.x += o.w[0] * dt; o.r.y += o.w[1] * dt; o.r.z += o.w[2] * dt; const h = groundAt(o.p.x, o.p.z, o.p.y + .15) + o.S[0]; if (o.p.y < h) { o.p.y = h; o.n++; const hard = h - hAt(o.p.x, o.p.z) > .05 || roadD(o.p.x, o.p.z) < 4; if (o.n > (hard ? 4 : 1) || Math.abs(o.v.y) < .35) { o.end = 1; o.r.set(Math.PI / 2, rnd(TAU), 0, 'YXZ'); } else { o.v.y *= -(hard ? .42 : .15); o.v.x *= .6; o.v.z *= .6; o.w = o.w.map(w => w * .6 + rnd(-6, 6)); } } this.set(o); } this.A = this.A.filter(o => !o.end);
  }
};
/* ---------- тело падает: тринадцать точек со связями, кости идут за точками ---------- */
const RAG = {
  L: [], // точки: 0,1 таз л/п; 2,3 плечи; 4 голова; 5 локоть 6 кисть (л); 7, 8 (п); 9 колено 10 стопа (л); 11, 12 (п)
  R: [.1, .1, .09, .09, .1, .05, .04, .05, .04, .065, .05, .065, .05], IM: [.6, .6, .7, .7, 1, 1.3, 1.6, 1.3, 1.6, 1, 1.4, 1, 1.4],
  C: [[0, 1, 1], [2, 3, 1], [0, 2, .8], [1, 3, .8], [0, 3, .45], [1, 2, .45], [4, 2, .7], [4, 3, .7], [2, 5, 1], [5, 6, 1], [3, 7, 1], [7, 8, 1], [0, 9, 1], [9, 10, 1], [1, 11, 1], [11, 12, 1]],
  max: () => TOUCH ? 3 : 8, t: [...Array(10)].map(() => V3()), qa: [...Array(6)].map(() => new THREE.Quaternion()), m4: new THREE.Matrix4(),
  start(e, v, d, h, hp) {
    const b = e.m && e.m.b, r = e.m && e.m.root; if (!b || !b.hand_ && !b.fL || !r.visible || !r.skeleton || Math.hypot(e.x - P.x, e.z - P.z) > 60 || this.L.filter(q => !q.zz && q.e.m.root.parent).length >= this.max()) return; r.updateMatrixWorld(true);
    const s = e.s || 1, W_ = (n, x = 0, y = 0, z = 0) => b[n].localToWorld(V3(x, y, z)), shin = Math.max(.25, (b.k || .92) * .96 + b.lL.position.y + b.sL.position.y - .07), p = [W_('lL'), W_('lR'), W_('aL'), W_('aR'), W_('head', 0, .11, .02), W_('fL'), W_('fL', 0, -.28, .02), W_('fR'), W_('fR', 0, -.28, .02), W_('sL'), W_('sL', 0, -shin, 0), W_('sR'), W_('sR', 0, -shin, 0)];
    if (p.some(q => !isFinite(q.x + q.y + q.z))) return; const mv = (e.v || 0) * .9, vx = Math.sin(e.mw !== undefined && e.gun ? e.mw : e.yaw) * mv, vz = Math.cos(e.mw !== undefined && e.gun ? e.mw : e.yaw) * mv, g = { e, p, o: p.map(q => q.clone()), s, l: this.C.map(([i, j]) => p[i].distanceTo(p[j])), t: 0, ac: 0, still: 0, big: e.K && e.K.push ? 2 : 1, leg: [p[0].distanceTo(p[10]), p[1].distanceTo(p[12]), p[4].distanceTo(p[0].clone().add(p[1]).multiplyScalar(.5))], head: !!(h && h.head), y0: e.y };
    for (let i = 0; i < 13; i++) { const q = g.o[i]; q.x -= vx / 60; q.z -= vz / 60; } const B = this.basis(p[0], p[1], p[2], p[3], 0, new THREE.Quaternion()).clone(), T = this.basis(p[2], p[3], p[0], p[1], 1, new THREE.Quaternion()).clone(), rq = b.root.getWorldQuaternion(new THREE.Quaternion()), tq = b.torso.getWorldQuaternion(new THREE.Quaternion()), iB = B.clone().invert();
    g.rb = iB.clone().multiply(rq); g.tb = T.clone().invert().multiply(tq); g.ro = b.root.getWorldPosition(V3()).sub(p[0].clone().add(p[1]).multiplyScalar(.5)).applyQuaternion(iB); g.sg = null;
    e.rag = g; this.L.push(g); if (v) this.push(g, hp || p[h && h.head ? 4 : h && h.leg ? (h.side > 0 ? 9 : 11) : 2], v, d); if (this.L.length > 40) this.L = this.L.filter(q => q.e.m.root.parent);
    return g;
  },
  // ось x — от правого к левому, y — вдоль спины
  basis(a, b, c, d, up, out) { const X = this.bx || (this.bx = V3()), Y = this.by || (this.by = V3()), Z = this.bz || (this.bz = V3()); X.copy(a).sub(b).normalize(); Y.set((c.x + d.x - a.x - b.x) / 2, (c.y + d.y - a.y - b.y) / 2, (c.z + d.z - a.z - b.z) / 2); if (up) Y.negate(); Y.addScaledVector(X, -Y.dot(X)); if (Y.lengthSq() < 1e-6) Y.set(0, 1, 0); Y.normalize(); Z.crossVectors(X, Y); return out.setFromRotationMatrix(this.m4.makeBasis(X, Y, Z)); },
  push(g, q, v, d) { const k = clamp(d / 50, .3, 1.7) / g.big; g.zz = 0; g.still = 0; g.t = Math.min(g.t, 6); for (let i = 0; i < 13; i++) { const D = g.p[i].distanceTo(q), f = k * (2.6 * Math.exp(-D * D * 9) + .55) / 60; g.o[i].x -= v.x * f; g.o[i].y -= (v.y * .6 + .12) * f; g.o[i].z -= v.z * f; } },
  blast(x, y, z, k) { const R = 9 * Math.sqrt(k); for (const g of this.L) { if (!g.e.m.root.parent) continue; const c = g.p[0], D = Math.hypot(c.x - x, c.y - y, c.z - z); if (D > R) continue; const f = Math.pow(1 - D / R, 1.2) * 4.5 * Math.sqrt(k) / g.big; g.zz = 0; g.still = 0; g.t = Math.min(g.t, 5); for (let i = 0; i < 13; i++) { const q = g.p[i], dx = q.x - x, dz = q.z - z, l = Math.max(.3, Math.hypot(dx, dz)), w = f * rnd(.7, 1.3) / 60; g.o[i].x -= dx / l * w; g.o[i].z -= dz / l * w; g.o[i].y -= w * .75; } } },
  solids(g) { const c = g.p[0], L = [], sn = new Set(), S = 1.4; for (const x of [c.x - S, c.x + S]) for (const z of [c.z - S, c.z + S]) { const k = skey(Math.floor(x / SC), Math.floor(z / SC)); if (sn.has(k)) continue; sn.add(k); for (const o of SG.get(k) || NONE) { if (o.t === 2 || o.off || sn.has(o)) continue; sn.add(o); const r = (o.t === 1 ? o.r : Math.hypot(o.hw, o.hd)) + 1.8; if ((o.x - c.x) ** 2 + (o.z - c.z) ** 2 < r * r && o.y1 > g.e.y - 2 && o.y0 < g.e.y + 3) L.push(o); } } g.so = L; },
  // столкновение только выталкивает: скорость от него не растёт, на крышку ложится лишь то, что было выше неё
  hitS(p, q, r, L) {
    for (const o of L) {
      if (o.off || p.y - r > o.y1 || p.y + r < o.y0) continue; const dx = p.x - o.x, dz = p.z - o.z, x0 = p.x, y0 = p.y, z0 = p.z, top = q.y >= o.y1 - .02 && o.y1 + r - p.y < .3;
      if (o.t === 1) { const D = Math.hypot(dx, dz), R = o.r + r; if (D >= R || D < 1e-5) continue; if (top) p.y = o.y1 + r; else { p.x = o.x + dx / D * R; p.z = o.z + dz / D * R; } }
      else {
        const lx = o.c * dx - o.s * dz, lz = o.s * dx + o.c * dz, ax = o.hw + r - Math.abs(lx), az = o.hd + r - Math.abs(lz); if (ax <= 0 || az <= 0) continue;
        if (top) p.y = o.y1 + r; else { let nx = lx, nz = lz; const ox = o.c * (q.x - o.x) - o.s * (q.z - o.z), oz = o.s * (q.x - o.x) + o.c * (q.z - o.z), wx = Math.abs(ox) >= o.hw, wz = Math.abs(oz) >= o.hd; if (wx !== wz ? wx : ax < az) nx = Math.sign(wx ? ox : lx || 1) * (o.hw + r); else nz = Math.sign(wz ? oz : lz || 1) * (o.hd + r); if (Math.abs(nx - lx) + Math.abs(nz - lz) > .45) continue; p.x = o.x + o.c * nx + o.s * nz; p.z = o.z - o.s * nx + o.c * nz; }
      }
      q.x += p.x - x0; q.y += p.y - y0; q.z += p.z - z0; if (top) { q.x = lerp(q.x, p.x, .4); q.z = lerp(q.z, p.z, .4); }
    }
  },
  sub(g) {
    const p = g.p, o = g.o, s = g.s, h = 1 / 60, T = this.t, d = T[0]; let mv = 0; for (let i = 0; i < 13; i++) { const a = p[i], q = o[i]; let vx = clamp((a.x - q.x) * .992, -.16, .16), vy = clamp((a.y - q.y) * .992 - 9.8 * h * h, -.2, .16), vz = clamp((a.z - q.z) * .992, -.16, .16); q.copy(a); a.x += vx; a.y += vy; a.z += vz; if (i < 5) mv = Math.max(mv, Math.abs(vx) + Math.abs(vy + 9.8 * h * h) + Math.abs(vz)); }
    const mus = g.head ? Math.max(0, .18 - g.t) : Math.max(0, .42 - g.t); // мышцы отпускают не сразу
    for (let n = 0; n < 7; n++) {
      this.C.forEach(([i, j, k], c) => { const a = p[i], b = p[j]; d.subVectors(b, a); const l = d.length() || 1e-6, w = this.IM[i] / (this.IM[i] + this.IM[j]), f = (l - g.l[c]) / l * k; a.addScaledVector(d, f * w); b.addScaledVector(d, -f * (1 - w)); });
      const mn = (i, j, l, k = .5) => { const a = p[i], b = p[j]; d.subVectors(b, a); const D = d.length() || 1e-6; if (D < l) { const f = (D - l) / D * k; a.addScaledVector(d, f * .5); b.addScaledVector(d, -f * .5); } };
      const mx = (i, j, l) => { const a = p[i], b = p[j]; d.subVectors(b, a); const D = d.length(); if (D > l) { const f = (D - l) / D * .4; a.addScaledVector(d, f * .5); b.addScaledVector(d, -f * .5); } };
      mn(0, 10, Math.max(.42 * s, g.leg[0] * mus * 2.2)); mn(1, 12, Math.max(.42 * s, g.leg[1] * mus * 2.2)); mn(2, 6, .2 * s); mn(3, 8, .2 * s); mn(9, 11, .15 * s); mn(10, 12, .13 * s); mn(4, 0, .68 * s); mn(4, 1, .68 * s); mx(9, 11, .52 * s); mx(10, 12, .85 * s); mn(4, 6, .17 * s); mn(4, 8, .17 * s); mn(9, 2, .42 * s); mn(11, 3, .42 * s);
      // кисти и локти не проходят сквозь грудь
      const m = T[1].copy(p[0]).add(p[1]).add(p[2]).add(p[3]).multiplyScalar(.25); for (const i of [5, 6, 7, 8]) { d.subVectors(p[i], m); const D = d.length() || 1e-6, l = .21 * s; if (D < l) p[i].addScaledVector(d, (l - D) / D * .6); }
      // колени гнутся только вперёд, бёдра не уходят за спину
      const X = T[2].subVectors(p[0], p[1]).normalize(), U = T[3].set(p[2].x + p[3].x - p[0].x - p[1].x, p[2].y + p[3].y - p[0].y - p[1].y, p[2].z + p[3].z - p[0].z - p[1].z).normalize(), F = T[4].crossVectors(X, U).normalize();
      for (const [hi, kn, ft, sg] of [[0, 9, 10, 1], [1, 11, 12, -1]]) { d.subVectors(p[kn], p[hi]); let q = d.dot(F) + .2 * s; if (q < 0) p[kn].addScaledVector(F, -q * .5); q = d.dot(X) * sg + .1 * s; if (q < 0) p[kn].addScaledVector(X, -q * sg * .5); const M = T[5].addVectors(p[hi], p[ft]).multiplyScalar(.5), W_ = T[6].subVectors(p[ft], p[hi]).normalize(), N = T[7].copy(F).addScaledVector(W_, -F.dot(W_)); if (N.lengthSq() < .05) N.copy(U).addScaledVector(W_, -U.dot(W_)); N.normalize(); q = d.subVectors(p[kn], M).dot(N) - .012 * s; if (q < 0) { p[kn].addScaledVector(N, -q * .7); p[ft].addScaledVector(N, q * .35); p[hi].addScaledVector(N, q * .15); } }
      if (n % 3 === 0 || n === 6) for (let i = 0; i < 13; i++) { const a = p[i], r = this.R[i] * s; this.hitS(a, o[i], r, g.so); const y = groundAt(a.x, a.z, Math.max(a.y, o[i].y) - .4) + r; if (a.y < y) { const fall = o[i].y - a.y; a.y = y; o[i].x = lerp(o[i].x, a.x, .5); o[i].z = lerp(o[i].z, a.z, .5); o[i].y = y; if (i < 5 && fall > .035 && !g.th) { g.th = 1; if (Math.hypot(P.x - a.x, P.z - a.z) < 25) SND.at('thud', a.x, a.z); FIGHT.dust(a, .5); } } }
    } return mv;
  },
  step(g, dt) {
    if (g.zz) return; g.ac = Math.min(g.ac + dt, .05); let mv = 0, n = 0; g.sT = (g.sT || 0) - dt; if (g.sT <= 0 || !g.so) { g.sT = .25; this.solids(g); } while (g.ac >= 1 / 60 - 1e-6) { g.ac -= 1 / 60; g.t += 1 / 60; mv = Math.max(mv, this.sub(g)); n++; } { const c = g.p[0], y = groundAt(c.x, c.z, c.y - .35); if (g.t > 3 && c.y - y > 3 || !isFinite(c.x + c.y + c.z)) { g.e.rag = null; g.zz = 1; this.L = this.L.filter(q => q !== g); g.e.fa = 1.52; g.e.t = 2; return; } } if (!n) return; g.still = mv < .006 ? g.still + n : 0; if (g.t > .5 && !g.pl && (g.still > 16 || g.t > 3)) { g.pl = 1; const c = g.p[2].clone().add(g.p[3]).multiplyScalar(.5), y = groundAt(c.x, c.z, c.y - .35); if (c.y - y < .6 && !(waterD(c.x, c.z) < 0)) DEC.pool(c.x, y, c.z, g.s); } if (g.still > 26 || g.t > 3.5 && mv < .02 || g.t > 6) g.zz = 1; this.bones(g);
  },
  bones(g) {
    const e = g.e, b = e.m.b, r = e.m.root, p = g.p, [q, q2, wr, wt, tmp] = this.qa, [v, w] = this.t; const c = v.addVectors(p[0], p[1]).multiplyScalar(.5); e.x = c.x; e.z = c.z; e.y = groundAt(c.x, c.z, c.y - .35); r.position.set(e.x, e.y, e.z); r.rotation.set(0, 0, 0); r.position.y = Math.min(e.y, c.y);
    this.basis(p[0], p[1], p[2], p[3], 0, q); b.root.position.copy(w.copy(g.ro).applyQuaternion(q).add(c).sub(r.position).divideScalar(g.s)); wr.copy(q).multiply(g.rb); b.root.quaternion.copy(wr); this.basis(p[2], p[3], p[0], p[1], 1, q); wt.copy(q).multiply(g.tb); b.torso.quaternion.copy(q2.copy(wr).invert()).multiply(wt);
    // конечность: доворот от прежнего направления к новому, без скачков
    const limb = (bn, pq, rest, a, z, out) => { out.copy(pq).multiply(bn.quaternion); const cur = this.t[8].copy(rest).normalize().applyQuaternion(out), to = this.t[9].subVectors(z, a).normalize(); tmp.setFromUnitVectors(cur, to); out.premultiply(tmp); bn.quaternion.copy(q2.copy(pq).invert()).multiply(out).normalize(); return out; };
    const H = this.hr || (this.hr = V3(0, -.28, .02)), F = this.fr || (this.fr = V3(0, -1, 0)), U = this.ur || (this.ur = V3(0, .11, .02)), n = this.t[7].addVectors(p[2], p[3]).multiplyScalar(.5); b.head.getWorldPosition(n); limb(b.head, wt, U, n, p[4], q); limb(b.aL, wt, b.fL.position, p[2], p[5], q); limb(b.fL, q, H, p[5], p[6], this.qa[5]); limb(b.aR, wt, b.fR.position, p[3], p[7], q); limb(b.fR, q, H, p[7], p[8], this.qa[5]); limb(b.lL, wr, b.sL.position, p[0], p[9], q); limb(b.sL, q, F, p[9], p[10], this.qa[5]); limb(b.lR, wr, b.sR.position, p[1], p[11], q); limb(b.sR, q, F, p[11], p[12], this.qa[5]);
  },
  // пуля попала в лежащего
  ray(o, d, max) { let b = null; for (const g of this.L) { const e = g.e; if (e.m.root.parent !== scene || !e.m.root.visible) continue; const v = this.t[0].copy(g.p[0]).sub(o), t = v.dot(d); if (t < 0 || t > max + 1 || v.lengthSq() - t * t > 1.6) continue; const h = FLESH.ray(e.m, o, d); if (h && h.t < max && (!b || h.t < b.t)) b = Object.assign(h, { g }); } return b; }
};
{
  // смерть: запоминаем последний удар и отпускаем тело
  const last = C => { const h = C.prototype.hit; C.prototype.hit = function (d, v, q) { if (this.st !== 'dead') this.lh = { d, v: v && v.clone ? v.clone() : v, h: q === true ? { head: 1 } : q || {} }; return h.apply(this, arguments); }; }; last(Sick); last(Man); { const s = Man.prototype.shot; if (s) Man.prototype.shot = function (d, v) { if (this.st !== 'dead') this.lh = { d, v: v && v.clone(), h: {} }; return s.apply(this, arguments); }; }
  const die = C => { const d0 = C.prototype.die; C.prototype.die = function () { const was = this.st === 'dead', r = d0.apply(this, arguments); if (!was && this.st === 'dead' && !this.rag && !this.held) { const l = this.lh || {}; RAG.start(this, l.v, l.d || 20, l.h, FIGHT.hp && FIGHT.hz === this ? FIGHT.hp : null); if (this.gm && this.side === 'raid') this.gm.visible = false; } return r; }; }; die(Sick); die(Man);
  const pose = (C, f) => { const p0 = C.prototype.pose; C.prototype.pose = function (dt) { const g = this.rag; if (!g) return p0.call(this, dt); if (this.st !== 'dead') { this.rag = null; RAG.L = RAG.L.filter(q => q !== g); return p0.call(this, dt); } if (g.zz) return; RAG.step(g, dt); if (g.t < 1.6) f(this, dt); }; }; pose(Sick, (e, dt) => FACE.sick(e, dt)); pose(Man, (e, dt) => FACE.man(e, dt));
  const tm = Sick.prototype.tumble; Sick.prototype.tumble = function (dt) { if (!this.rag) tm.call(this, dt); };
}
/* ---------- отдача, дым, попадания ---------- */
const FIGHT = {
  n: 0, lT: -9, up: 0, side: 0, roll: 0, rv: 0, sh: 0, heat: 0, Q: [], hp: null, hz: null,
  lum() { return DEEP.on ? .3 : lerp(1, .1, W.night) * (P.roof ? .6 : 1); }, c(h, k = 1) { const c = col(h), l = this.lum() * k; return new THREE.Color(c.r * l, c.g * l, c.b * l); },
  shake(k) { this.sh = Math.min(1.2, this.sh + k); this.rv += rnd(-1, 1) * k * 1.6; },
  dust(p, k = 1) { if (W.snow > .3 && !P.roof) return this.cloud(p, '#dfe6ee', 7 * k, .5); this.cloud(p, '#6d5f4a', 6 * k, .4); },
  cloud(p, h, n, a = .4, s = 1) { const c = this.c(h); for (let i = 0; i < n; i++) FX.add(p.x + rnd(-.1, .1), p.y + rnd(-.05, .1), p.z + rnd(-.1, .1), rnd(-.5, .5) * s, rnd(.1, .7) * s, rnd(-.5, .5) * s, rnd(.6, 1.4), rnd(.1, .25) * s, c, { gr: .55 * s, a }); },
  chips(p, n, h, k, v = 2.4, s = [.012, .035]) { const c = this.c(h); for (let i = 0; i < k; i++) FX.add(p.x, p.y, p.z, n.x * rnd(.4, v) + rnd(-1, 1), n.y * rnd(.4, v) + rnd(-.2, 1.6), n.z * rnd(.4, v) + rnd(-1, 1), rnd(.35, .8), rnd(...s), c, { g: 9, a: .95 }); },
  jet(p, n, h, k, a = .45) { const c = this.c(h); for (let i = 0; i < k; i++) { const u = rnd(.3, 2.2); FX.add(p.x, p.y, p.z, n.x * u + rnd(-.25, .25), n.y * u + rnd(-.1, .45), n.z * u + rnd(-.25, .25), rnd(.4, 1.1), rnd(.05, .12), c, { gr: .6, a }); } },
  sparks(p, n, k = 9) { const c = this.sc || (this.sc = new THREE.Color(2.6, 1.5, .5)); for (let i = 0; i < k; i++) FX.add(p.x, p.y, p.z, n.x * rnd(1, 5) + rnd(-2.4, 2.4), n.y * rnd(1, 5) + rnd(-1, 3), n.z * rnd(1, 5) + rnd(-2.4, 2.4), rnd(.08, .3), rnd(.012, .03), c, { g: 7, a: 1 }); FX.add(p.x, p.y, p.z, 0, 0, 0, .05, .16, c, { a: .8 }); },
  // пуля пришла в стену или землю. w — ответ rayWorld из точки o
  imp(o, v, w, pel) {
    const p = o.clone().addScaledVector(v, w.d), far = p.distanceTo(cam.position); if (w.o === 'ground') {
      const n = DEC.gn(p.x, p.y, p.z); if (waterD(p.x, p.z) < 0 && p.y < RIV(p.x) - .05) { this.chips(V3(p.x, RIV(p.x) - .3, p.z), V3(0, 1, 0), '#cfdde0', pel ? 5 : 14, 4, [.02, .06]); return; } const sn = W.snow > .3, k = pel ? .4 : 1; if (roadD(p.x, p.z) < 2.6 && !sn) { this.jet(p, n, '#8b867e', 9 * k, .5); this.chips(p, n, '#4a4744', 8 * k, 3.4); if (far < 40) DEC.put(p, n, 2 + Math.floor(rnd(2)), rnd(.09, .14), '#8a8680'); return; } this.jet(p, n, sn ? '#e9eef4' : '#5d4e39', 8 * k, .5); this.chips(p, n, sn ? '#e9eef4' : '#3d3122', 9 * k, 3.4); if (far < 40) DEC.put(p, n, 7, rnd(.09, .15), sn ? '#8f97a3' : '#5a4630'); return; }
    const s = far < 60 ? SURF.hit(o, v, w.d, w.o.door || w.o.t === 1 ? .7 : .5) : null; let k = s ? SURF.kind(s.k) : w.o.door || w.o.t === 1 && w.o.y1 - w.o.y0 > 3 ? 'wood' : 'stone', q = s ? s.p : p, n = s ? s.n : v.clone().negate(), m = pel ? .35 : 1; if (w.o.car) k = 'met'; this.last = { k, s: !!s, far };
    const base = s && s.c ? '#' + s.c.clone().lerp(col('#a89b86'), .45).getHexString() : '#a89b86';
    if (k === 'met') { this.sparks(q, n, pel ? 4 : 12); this.jet(q, n, '#55514b', 2, .25); if (!pel || chance(.2)) SND.at('click', q.x, q.z); } else if (k === 'wood') { this.chips(q, n, '#c79f68', 12 * m, 3, [.014, .04]); this.jet(q, n, '#8a7458', 6 * m, .35); } else if (k === 'glass') { this.chips(q, n, '#cfe0e4', 14 * m, 3, [.01, .03]); } else if (k === 'cloth') this.jet(q, n, '#8d8578', 6 * m, .35); else { this.jet(q, n, base, 12 * m, .55); this.chips(q, n, base, 9 * m, 3.4, [.012, .035]); if (chance(.25)) this.sparks(q, n, 3); }
    if (s && s.id && !w.o.door && far < 50) DEC.put(q, n, { wood: 0, met: 4, stone: 2, plas: 2 }[k] !== undefined ? { wood: 0, met: 4, stone: 2, plas: 2 }[k] + Math.floor(rnd(2)) : k === 'glass' ? 6 : 7, (k === 'glass' ? rnd(.2, .34) : k === 'met' ? rnd(.05, .07) : k === 'wood' ? rnd(.07, .11) : rnd(.09, .16)) * (pel ? .6 : 1), '#ffffff', undefined, k === 'wood' ? s.k === 2 || s.k === 5 ? Math.PI / 2 : 0 : rnd(TAU));
  },
  // кровь за спиной раненого: на стену или на пол
  splat(q, v, big = 1) {
    if (TOUCH && chance(.6)) return; for (let i = 0; i < (big > 1 ? 2 : 1); i++) { const d = V3(v.x + rnd(-.25, .25), v.y + rnd(-.35, .05), v.z + rnd(-.25, .25)).normalize(), o = q.clone().addScaledVector(d, .25), w = rayWorld(o, d, 3.2); let p, n, c = pick(['#4a0805', '#3d0503', '#560b06']), s = rnd(.4, .8) * big; if (w.o && w.o !== 'ground') { const h = SURF.hit(o, d, w.d, .4); if (!h || !h.id || w.o.door) continue; p = h.p; n = h.n; const u = V3(0, 1, 0).cross(n); if (u.lengthSq() < .1) u.set(1, 0, 0); u.normalize(); const t = n.clone().cross(u); for (let k = 0; k < 3; k++) { if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => SURF.flat(p.clone().addScaledVector(u, a * s * .42).addScaledVector(t, b * s * .42), n))) break; s *= .5; } } else { const x = q.x + v.x * rnd(.4, 1.4), z = q.z + v.z * rnd(.4, 1.4), y = groundAt(x, z, q.y + .1); if (q.y - y > 2.5 || waterD(x, z) < 0) continue; p = V3(x, y, z); n = DEC.gn(x, y, z); s = Math.min(s, .4); } if (this.clk(p)) DEC.put(p, n, 8 + Math.floor(rnd(4)), s, c, s * rnd(.8, 1.1)); }
  },
  clk(p) { return p.distanceTo(cam.position) < 45; },
  // пуля вошла в тело: точная точка, рана, брызги. Возвращает точку
  flesh(e, o, v, d) { const z = e.z; if (!z.m || !z.m.root.skeleton || e.d > 60) { this.hz = null; return null; } const h = FLESH.ray(z.m, o, v); this.hz = z; this.hp = h ? h.p : o.clone().addScaledVector(v, e.d); if (h) FLESH.wound(z, h, d.pel); if (!d.pel || chance(.35)) this.splat(this.hp, v, d.dmg > 80 ? 1.5 : 1); return this.hp; },
  corpse(o, v, max, d) { const h = RAG.ray(o, v, max); if (!h) return 0; RAG.push(h.g, h.p, v, d.dmg * (d.pel ? 1.3 : 1)); FLESH.wound(h.g.e, h, d.pel); FX.blood(h.p, v); if (!d.pel) this.splat(h.p, v); return h.t; },
  muzzle(sil) { const p = HANDS.fm.getWorldPosition(V3()), d = P.dir(), c = this.c('#b9b4ab', .8), n = sil ? 3 : 5; for (let i = 0; i < n; i++) FX.add(p.x, p.y, p.z, d.x * rnd(.4, 2.6) + rnd(-.18, .18), d.y * rnd(.4, 2.6) + rnd(0, .4), d.z * rnd(.4, 2.6) + rnd(-.18, .18), rnd(.35, .9), rnd(.04, .09), c, { gr: .5, a: P.aiming ? .1 : .17 }); },
  eject(k, n = 1, up = 1) { const r = V3(1, 0, 0).applyQuaternion(cam.quaternion), f = P.dir(), o = cam.position; for (let i = 0; i < n; i++) SHELLS.add(k, V3(o.x + r.x * .17 + f.x * .5, o.y - .13 + f.y * .5, o.z + r.z * .17 + f.z * .5), V3(r.x * rnd(1.3, 2.2) + (P.vx || 0) + rnd(-.3, .3), rnd(1.1, 2) * up, r.z * rnd(1.3, 2.2) + (P.vz || 0) + rnd(-.3, .3))); },
  shot(d, dp) {
    const now = G.time; if (now - this.lT > .28) { this.n = 0; this.ph = rnd(-.4, .4); } this.lT = now; const n = this.n++, K = d.kick * (P.aiming ? 1 : 1.15) * (P.cr ? .75 : 1); this.up += dp; // очередь ведёт ствол вверх, потом змейкой в стороны
    if (d.auto) { const s = Math.sin(n * .52 + this.ph) * smooth(2, 7, n) * K * .55; P.yaw += s; this.side += s; } this.rv += (chance(.5) ? 1 : -1) * K * 9; this.sh = Math.min(1, this.sh + K * 4); this.heat = Math.min(1, this.heat + (d.auto ? .05 : .1)); this.muzzle(d.sil);
    if (['obr', 'rev'].includes(d.id)) this.sp = (this.sp || 0) + 1; else if (d.rate > .5) this.Q.push({ t: d.id === 'pump' ? .34 : .5, f: () => this.eject(d.id) }); else this.eject(d.id);
  },
  upd(dt) {
    for (const q of this.Q) if ((q.t -= dt) <= 0) q.f(); this.Q = this.Q.filter(q => q.t > 0); DEC.upd(dt); SHELLS.upd(dt); SURF.warm(dt);
    // после стрельбы ствол сам возвращается на две трети, если игрок не удержал его мышью
    const m = P.pitch - (this.lp ?? P.pitch); if (m < 0) this.up = Math.max(0, this.up + m); if (G.time - this.lT > .13 && (this.up > 1e-5 || Math.abs(this.side) > 1e-5)) { const k = 1 - Math.exp(-7 * dt), a = this.up * k, s = this.side * k; P.pitch -= a * .66; P.yaw -= s * .6; this.up -= a; this.side -= s; } this.lp = P.pitch;
    this.rv += (-210 * this.roll - 17 * this.rv) * Math.min(dt, .03); this.roll = clamp(this.roll + this.rv * Math.min(dt, .03), -.12, .12); this.sh = damp(this.sh, 0, 9, dt); this.heat = Math.max(0, this.heat - dt * .13);
    if (this.heat > .35 && G.time - this.lT < 5 && G.time - this.lT > .15 && P.hand && HANDS.root.visible) { this.hT = (this.hT || 0) - dt; if (this.hT < 0) { this.hT = .06; const p = HANDS.fm.getWorldPosition(V3()); FX.add(p.x, p.y, p.z, rnd(-.03, .03), rnd(.18, .34), rnd(-.03, .03), rnd(.7, 1.3), .015, this.c('#c4c0b8', .8), { gr: .07, a: .13 * this.heat }); } }
  }
};
{
  const sh = WEAP.shoot; WEAP.shoot = function (d) { const p = P.pitch; sh.call(this, d); FIGHT.shot(d, Math.max(0, P.pitch - p)); FIGHT.lp = P.pitch; };
  const rl = WEAP.reload; WEAP.reload = function () { const a = P.rel; rl.call(this); if (!(a > 0) && P.rel > 0 && FIGHT.sp && P.hand && ['obr', 'rev'].includes(P.hand.id)) { const n = Math.min(FIGHT.sp, 7), k = P.hand.id; FIGHT.sp = 0; FIGHT.Q.push({ t: .45, f: () => FIGHT.eject(k, n, .2) }); } };
  const cm = P.cam; P.cam = function (dt) { cm.call(this, dt); if (CAR.on) return; const s = FIGHT.sh * .006 * OPT.bob, t = G.time; cam.rotation.z += FIGHT.roll * .35 * (OPT.bob ? 1 : .3); cam.rotation.x += Math.sin(t * 71) * s; cam.rotation.y += Math.sin(t * 57 + 1) * s; };
  const hu = P.hurt; P.hurt = function (d, o = {}) { const h = this.hp; const r = hu.call(this, d, o); if (!o.raw && this.hp < h) FIGHT.shake(clamp((h - this.hp) / 22, .15, 1)); return r; };
  const bl = FX.blood; FX.blood = function (p, v) { bl.call(this, p, v); const c = this.bc || (this.bc = new THREE.Color()); const l = FIGHT.lum(); c.setRGB(.13 * l, .008 * l, .005 * l); for (let i = 0; i < 5; i++) this.add(p.x, p.y, p.z, v.x * rnd(.3, 1.6) + rnd(-.3, .3), rnd(-.1, .5), v.z * rnd(.3, 1.6) + rnd(-.3, .3), rnd(.25, .55), rnd(.05, .1), c, { gr: .5, a: .4 }); };
  // чужая пуля: след, где она остановилась; гильза и дым у ствола
  const tr = FX.trace; FX.trace = function (a, b) { tr.call(this, a, b); if (a.distanceTo(cam.position) > 70) return; const d = b.clone().sub(a).normalize(); if (b.distanceTo(cam.position) > .75) { const w = rayWorld(a, d, 120); if (w.o && w.d > a.distanceTo(b) - .8) FIGHT.imp(a, d, w); } FIGHT.jet(a, d, '#a8a39a', 4, .2); if (!TOUCH) SHELLS.add('auto', a, V3(-d.z * 1.6 + rnd(-.3, .3), 1.5, d.x * 1.6 + rnd(-.3, .3))); };
  const bm = NADE.boom; NADE.boom = function (x, y, z, k = 1, by) { const r = bm.call(this, x, y, z, k, by); RAG.blast(x, y, z, k); const g = groundAt(x, z, y + .5); if (y - g < 1.5 && waterD(x, z) > 0) DEC.put(V3(x, g + .01, z), DEC.gn(x, g, z), 14, 3.4 * Math.sqrt(k), '#ffffff'); const D = Math.hypot(P.x - x, P.z - z); FIGHT.shake(clamp(1.4 - D / 26, 0, 1.2) * Math.sqrt(k)); const n = V3(0, 1, 0), p = V3(x, g + .1, z); FIGHT.jet(p, n, W.snow > .3 ? '#dfe6ee' : '#4c3f2e', 16, .55); FIGHT.sparks(p, n, 22); return r; };
  const up = FX.upd; FX.upd = function (dt) { FIGHT.upd(dt); up.call(this, dt); };
}
