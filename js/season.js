'use strict';
/* Времена года: календарь на 18 дней, разлив реки и ледоход, зелень, утки, детёныши, насекомые, весенняя и летняя еда.
   W.uSea = (зелень, листва на ветках, молодая зелень, цветы), FLD (world.js) — подъём реки. Сохраняется только G.did.ys: какое время года уже объявили. */
Object.assign(IT, {
  sap: { n: 'Берёзовый сок', s: 1, k: 'drink', ic: 'bottle', c: '#d6d2b4', water: 42, food: 5, to: 'empty', d: 'Прохладный и чуть сладкий' },
  cher: { n: 'Черемша', s: 1, k: 'food', ic: 'cherm', c: '#4f7a34', food: 5, water: 3, vit: 1, d: 'Дикий чеснок. Помогает против заразы' },
  zem: { n: 'Земляника', s: 1, k: 'food', ic: 'berry', c: '#c8201c', food: 8, water: 9 }
}); for (const k of ['sap', 'cher', 'zem']) IT[k].id = k;
Object.assign(PRICE, { sap: 5, cher: 4, zem: 5 });
MODEL.cherm = function (M, c) { for (let i = 0; i < 9; i++) { const a = i * 2.4, l = .15 + (i % 3) * .03, w = .017 + (i % 2) * .004; M.srf((u, v) => { const t = u * l, q = Math.sin(Math.min(1, .12 + u) * Math.PI) * w * (v * 2 - 1) * (u < .25 ? .3 : 1); return [Math.cos(a) * .012 + Math.cos(a) * t * .35 + q, .02 + (i % 4) * .008 + Math.abs(v - .5) * .008, Math.sin(a) * .01 + t - .08]; }, 8, 3, c, 26, { fl: 0 }); M.srf((u, v) => { const t = u * l, q = Math.sin(Math.min(1, .12 + u) * Math.PI) * w * (v * 2 - 1) * (u < .25 ? .3 : 1); return [Math.cos(a) * .012 + Math.cos(a) * t * .35 + q, .0195 + (i % 4) * .008 + Math.abs(v - .5) * .008, Math.sin(a) * .01 + t - .08]; }, 8, 3, c, 26, { fl: 1 }); } M.cyl([-.03, .02, -.04], [.03, .02, -.04], .013, .013, col('#b89a62'), 25, 8); };

const YEAR = {
  LEN: 18, N: ['Само', 'Осень', 'Зима', 'Весна', 'Лето'], FIX: [0, .7, 4.6, 9.1, 13], T: 0,
  // день года: осень 0–1.6, зима 1.6–7, оттепель и паводок до 10.5, лето до 15.5, потом снова осень
  x() { if (!HARD.on && OPT.sea) return this.FIX[OPT.sea]; const d = W.day - 1 + W.t / 24; return HARD.on ? Math.min(d, 4) : d % this.LEN; },
  id() { const x = this.x(); return x < 1.6 || x >= 15.8 ? 0 : x < 7.4 ? 1 : x < 10.6 ? 2 : 3; }, name() { return ['осень', 'зима', 'весна', 'лето'][this.id()]; },
  left() { const x = this.x(), e = [1.6, 7.4, 10.6, 15.8, 19.6].find(q => q > x); return Math.max(1, Math.round(e - x)); },
  warm() { const x = this.x(); return HARD.on || NORTH.on ? 0 : smooth(7.8, 11.4, x) * (1 - smooth(14.8, 17.6, x)); },
  grow() { return 1 + this.warm() * .8; },
  green() { const x = this.x(); return HARD.on ? 0 : smooth(8.1, 10, x) * (1 - smooth(15.4, 17.7, x)); },
  leaf() { const x = this.x(); return x < 7 ? 1 - .93 * smooth(1.2, 2.9, x) : HARD.on ? .07 : .07 + .93 * smooth(8, 10.2, x); },
  flood() { const x = this.x(); return HARD.on ? 0 : smooth(7.3, 8.7, x) * (1 - smooth(9.7, 10.8, x)) * 1.6; },
  floe() { const x = this.x(); return HARD.on ? 0 : smooth(6.6, 7.2, x) * (1 - smooth(8.4, 9, x)); },
  pre() {
    const u = W.uSea.value, x = this.x(), g = NORTH.on ? 0 : this.green(); u.set(g, this.leaf(), smooth(8, 9.6, x) * (1 - smooth(10.4, 12, x)), g * (.3 + .3 * smooth(10, 11.5, x) * (1 - smooth(14, 16, x)))); FLD = this.flood(); if (FLD < .01) FLD = 0;
  },
  sky() { const g = W.uSea.value.x; if (DEEP.on || g < .02) return; hemi.groundColor.lerp(_b.setRGB(.13, .2, .07).multiplyScalar(hemi.color.g * 1.6), g * .45); sun.intensity *= 1 + g * .1 * (1 - W.night); },
  /* ----- льдины, бабочки, комары ----- */
  init() {
    const R = seeded(77), M = new Mesher(), n = 11, top = [], bot = []; M.frame(0, 0, 0, 0); for (let i = 0; i < n; i++) { const a = -i / n * TAU, r = .82 + R() * .3; top.push([Math.cos(a) * r, .07, Math.sin(a) * r * .8]); bot.push([Math.cos(a) * r * 1.04, -.12, Math.sin(a) * r * .83]); }
    M.loft([bot, top], col('#a9c4cf'), 9, {}); M.lat([[0, .072], [.4, .073], [.8, .07]], col('#dfe8ee'), 23, { n: 11 }); this.F = []; this.fn = OPT.hi ? 44 : 22; this.fm = new THREE.InstancedMesh(M.geo(), MATV, this.fn); this.fm.frustumCulled = false; this.fm.visible = false; this.fm.receiveShadow = true; scene.add(this.fm); for (let i = 0; i < this.fn; i++) this.F.push({ x: R() * 200, o: (R() - .5) * 21, s: .7 + R() * R() * 2.6, a: R() * TAU, v: .85 + R() * .3 });
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.02, .045, 0, -.045, .05, 0, .005, 0, 0, .02, .034, 0, .04, .05, 0, .005], 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3)); bg.setIndex([0, 1, 2, 0, 2, 3, 3, 5, 4]);
    this.bn = OPT.hi ? 14 : 8; this.bm = new THREE.InstancedMesh(bg, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, color: 0xffffff }), this.bn * 2); this.bm.frustumCulled = false; this.bm.visible = false; scene.add(this.bm); this.B = []; const C = ['#f2efe0', '#f0c93a', '#e07a28', '#8fb4e8'].map(col); for (let i = 0; i < this.bn; i++) { this.B.push({ x: 1e9, z: 0, a: 0, s: R() * 9 }); for (const s of [0, 1]) this.bm.setColorAt(i * 2 + s, C[i % 4]); }
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, 'YXZ');
    const d = this.cr = new THREE.Mesh((() => { const K = new Mesher(); K.frame(0, 0, 0, 0); K.box(0, 0, 0, .9, .5, .6, col('#6a5636'), 1); for (const s of [-1, 1]) for (const y of [-.17, .17]) K.box(0, y, s * .31, .94, .07, .03, col('#574528'), 1); for (const s of [-1, 1]) K.box(s * .3, 0, .33, .06, .52, .03, col('#4b3b22'), 1); return K.geo(); })(), MATV); d.castShadow = true; d.visible = false; scene.add(d);
  },
  floes(dt) {
    const k = this.floe(), on = k > .02 && P.x > -700 && P.x < 700 && !DEEP.on && !ICEK; this.fm.visible = on; if (!on) return; const t = G.time * 1.15, n = this.F.length, X0 = cam.position.x - 100;
    for (let i = 0; i < n; i++) { const f = this.F[i], x = X0 + (((f.x + t * f.v - X0) % 200) + 200) % 200, z = riverZ(x) + f.o * .8, s = i / n < k && WD0(x, z) < -1 && Math.abs(x) < 640 ? f.s : 0; this.e.set(Math.sin(G.time * .8 + i) * .015, f.a + G.time * .02 * (i % 2 ? 1 : -1), Math.cos(G.time * .7 + i) * .015); this.m4.compose(_v3a.set(x, RIV() + .015, z), this.q.setFromEuler(this.e), _v3b.set(s, 1, s)); this.fm.setMatrixAt(i, this.m4); } this.fm.instanceMatrix.needsUpdate = true;
  },
  flies(dt) {
    const on = this.green() > .6 && W.night < .3 && W.rain < .15 && !P.roof && !DEEP.on && !NORTH.on && !OCEAN.un; this.bm.visible = on; if (!on) return;
    for (let i = 0; i < this.bn; i++) { const b = this.B[i]; if (Math.hypot(b.x - P.x, b.z - P.z) > 22) { const a = rnd(TAU), r = rnd(4, 20); b.x = P.x + Math.cos(a) * r; b.z = P.z + Math.sin(a) * r; b.a = rnd(TAU); b.no = waterD(b.x, b.z) < 0 || CITY.on || SEA.on; } b.a += Math.sin(G.time * 1.3 + b.s * 5) * dt * 3; b.x += Math.sin(b.a) * dt * 1.1; b.z += Math.cos(b.a) * dt * 1.1; const y = hAt(b.x, b.z) + .55 + Math.sin(G.time * 2.1 + b.s) * .25 + Math.sin(G.time * 7 + b.s) * .05, w = Math.sin(G.time * 24 + b.s * 3) * 1.1; for (const s of [0, 1]) { this.e.set(0, b.a, s ? -w : w); this.m4.compose(_v3a.set(b.x, b.no ? -99 : y, b.z), this.q.setFromEuler(this.e), _v3b.set(s ? -1 : 1, 1, 1)); this.bm.setMatrixAt(i * 2 + s, this.m4); } } this.bm.instanceMatrix.needsUpdate = true;
  },
  // комары: летом у воды на заре и ночью; дым костра, дождь и противогаз спасают
  gnat(dt) {
    const h = W.t, on = this.warm() > .55 && (h > 17.5 || h < 8.5) && W.rain < .15 && !P.roof && !P.dead && !DEEP.on && !CAR.on && !CITY.on && ZN(P.x) === 0 && waterD(P.x, P.z) < 22 && !CAMP.near(P.x, P.z, 8) && !(P.eq.head && IT[P.eq.head.id].gas); this.gk = damp(this.gk || 0, on ? P.spd > 4 ? .25 : 1 : 0, .4, dt); if (this.gk < .2) return;
    this.gt = (this.gt || 0) - dt; if (this.gt < 0) { this.gt = .16; const o = P.eye(), v = P.dir(), c = this.gc || (this.gc = col('#15130f')); for (let i = 0; i < 2; i++) FX.add(o.x + v.x * rnd(.8, 2.4) + rnd(-.9, .9), o.y + rnd(-.5, .35), o.z + v.z * rnd(.8, 2.4) + rnd(-.9, .9), rnd(-.5, .5), rnd(-.3, .3), rnd(-.5, .5), .8, .009, c, { a: .8 * this.gk }); }
    this.gb = (this.gb ?? 9) - dt * this.gk; if (this.gb < 0) { this.gb = rnd(9, 16); if (SND.c && SND.c.state === 'running') SND.o('sine', 610, 540, 1.1, .018, { at: .35 }); if (P.hp > 30) P.hp -= .8; if (!G.did.gnat) { G.did.gnat = 1; UI.toast('Комары! У воды на заре их тучи. Дым костра их отгоняет.', 'bad'); } }
  },
  /* ----- ящик, который принесло половодьем ----- */
  crate(dt) {
    const m = this.cr, c = this.cb; if (FLD < .35 || DEEP.on || P.x < -640 || P.x > 640) { m.visible = false; this.cb = null; return; }
    if (!c) { this.ct = (this.ct ?? 50) - dt; if (this.ct < 0 && Math.abs(P.z - riverZ(P.x)) < 70) { this.ct = rnd(200, 330); const s = Math.sign(P.z - riverZ(P.x)) || 1; this.cb = { x: P.x - 46, s, o: 11, a: rnd(TAU), t: 170 }; if (Math.hypot(P.x, P.z - riverZ(P.x)) < 9999 && !G.did.crat) { G.did.crat = 1; UI.toast('По реке несёт ящик. Выловите его, пока не уплыл.'); } } m.visible = false; return; }
    c.t -= dt; const X = c.x + dt * .8; let z = riverZ(X) + c.s * c.o; if (hAt(X, z) > RIV() - .25) c.o = Math.max(4, c.o - dt * 1.5); else if (c.o < 15) c.o += dt * .1; c.x = X; c.z = z; c.a += dt * .1; if (c.t < 0 || Math.abs(c.x) > 630 || c.x > P.x + 90) { this.cb = null; m.visible = false; return; } m.visible = true; m.position.set(c.x, RIV() + .06 + Math.sin(G.time * 1.6) * .04, c.z); m.rotation.set(Math.sin(G.time * 1.1) * .09, c.a, Math.cos(G.time * .9) * .07);
  },
  /* ----- звуки: птицы, сверчки, лягушки ----- */
  snd(dt) {
    this.st = (this.st || 2) - dt; if (this.st > 0 || !SND.c || SND.c.state !== 'running' || DEEP.on || P.roof || CITY.on || NORTH.on) return; const g = this.warm(), sp = W.uSea.value.z, w = waterD(P.x, P.z), v = .03 * clamp(1 - W.rain * 1.5, 0, 1); this.st = rnd(1.5, 4); if (v < .004 || g < .15) return;
    if (W.night < .4) { if (forestK(P.x, P.z) < .25 && chance(.5)) return; this.st = rnd(1, 3.2) * (sp > .3 ? .7 : 1); const f = rnd(2300, 4300), k = Math.random(); if (k < .5) { const n = 3 + (Math.random() * 6 | 0); for (let i = 0; i < n; i++) SND.o('sine', f * rnd(.85, 1.2), f * rnd(.8, 1.25), .07, v * rnd(.4, 1), { d: i * .11, at: .02 }); } else if (k < .8) for (let i = 0; i < 9; i++) SND.o('sine', f, f * 1.12, .035, v * .55, { d: i * .05, at: .01 }); else if (k < .9) { SND.o('sine', 590, 575, .22, v * .9, { at: .04 }); SND.o('sine', 470, 462, .3, v * .9, { d: .36, at: .04 }); SND.o('sine', 590, 575, .22, v * .7, { d: 1.5, at: .04 }); SND.o('sine', 470, 462, .3, v * .7, { d: 1.86, at: .04 }); } else SND.o('sine', f, f * .6, .4, v * .6, { at: .1 }); }
    else if (w < 34 && chance(.7)) { const f = rnd(420, 760); for (let i = 0; i < 3 + rnd(3); i++) SND.o('sawtooth', f, f * .82, .12, v * .3 * smooth(34, 4, w), { d: i * .2, at: .03 }); } else if (g > .5) { this.st = rnd(.7, 1.3); const f = rnd(4200, 4700); for (let i = 0; i < 6; i++) SND.o('sine', f, f, .05, v * .16, { d: i * .075, at: .015 }); }
  },
  /* ----- каждый шаг ----- */
  upd(dt) {
    if (!this.fm) return; this.floes(dt); this.flies(dt); this.gnat(dt); this.snd(dt); this.crate(dt); if (DEEP.on || P.dead) return;
    if (FLD > .15 && ZN(P.x) === 0 && !CAR.on) { const dp = RIV() - P.y, d = waterD(P.x, P.z); if (d < 0 && dp > .35 && P.y < RIV()) { const k = clamp(dp - .3, 0, 1.2) * FLD, q = { x: P.x + k * .75 * dt, z: P.z }; collide(q, .3, P.y, 1.2); if (Math.hypot(q.x - P.x, q.z - P.z) < .1) { P.x = q.x; P.z = q.z; } P.heat = Math.max(0, P.heat - dt * .35 * k); P.wetB = Math.min(1, P.wetB + dt * .06); if (!G.did.flud) { G.did.flud = 1; UI.toast('Половодье: течение сносит, вода ледяная. Долго не стойте.', 'bad'); } } }
    // жара: в тёплом бегать тяжело
    if (this.warm() > .7 && W.t > 10 && W.t < 18 && !P.roof && W.rain < .2) { const o = P.warm() - 26; if (o > 0) { P.water = Math.max(0, P.water - dt * o * .0035 * (P.running ? 2 : 1)); if (o > 12 && !G.did.hot) { G.did.hot = 1; UI.toast('Жарко. В тёплой одежде быстрее хочется пить.'); } } }
    this.T -= dt; if (this.T > 0) return; this.T = 1.5; this.tell(); this.birch(); this.duck();
  },
  tell(q) { const i = this.id(), n = G.did.ys; if (n === i) return; G.did.ys = i; this.wild(); if (q || n === undefined || HARD.on || !G.on) return; if (i === 1) return; const T = [['Осень', 'Листья желтеют. Запасайте дрова и тёплую одежду.'], 0, ['Весна', 'Снег сходит, река разливается. Из берёз пошёл сок.'], ['Лето', 'Тепло. Поспела земляника, грядки растут быстрее, а у воды проснулись комары.']][i]; UI.big(T[0], T[1]); SND.play('quest'); },
  // дикая еда меняется: старое в лесу пропадает, вырастает новое
  tab() { const i = this.id(); TAB.wild = [[['mush', 10], ['berry', 8]], [['berry', 10]], [['cher', 10], ['mush', 1]], [['zem', 11], ['mush', 5], ['cher', 2]]][i]; LOOT.forEach((l, k) => { if (l.t === 'wild') l.skip = i === 1 && k % 3 ? 1 : 0; }); },
  wild() { this.tab(); for (const o of GI.L.filter(o => o.src >= 0 && LOOT[o.src] && LOOT[o.src].t === 'wild')) if (Math.hypot(o.x - P.x, o.z - P.z) > 4) { GI.del(o); delete G.taken[o.src]; } GI.seed(); },
  birch() { this.bt = null; if (this.id() !== 2 || ZN(P.x) || !P.has('empty')) return; let b = 2.6; for (const t of W.trees) if (t.k[0] === 'b' && t.k !== 'bush') { const d = Math.hypot(t.x - P.x, t.z - P.z); if (d < b && (this.sp.get(t) || 0) !== W.day) { b = d; this.bt = t; } } }, sp: new Map(),
  use(c) {
    const t = this.bt; if (t && this.sp.get(t) !== W.day && P.has('empty')) { const d = Math.hypot(P.x - t.x, P.z - t.z) || 1; c(t.x + (P.x - t.x) / d * .45, t.y + 1.1, t.z + (P.z - t.z) / d * .45, 2.8, 'Набрать берёзового сока', () => P.doing('Собираю сок', 5, () => { if (!P.has('empty')) return; P.take('empty'); give2('sap', 1); this.sp.set(t, W.day); this.bt = null; SKILL.add('surv', 1); SND.play('drip'); UI.toast('Бутылка полная. Из этой берёзы сок пойдёт снова завтра.'); }), -.2); }
    const b = this.cb; if (b) c(b.x, RIV() + .2, b.z, 3.2, 'Выловить ящик', () => P.doing('Вылавливаю ящик', 2.5, () => { if (!this.cb) return; this.cb = null; this.cr.visible = false; SND.play('splash'); SND.play('knock'); const T = ['food', 'med', 'tool', 'mil']; for (let i = 0; i < 3; i++) { const id = roll(i === 2 && chance(.35) ? 'mil' : pick(T.slice(0, 3)), 3), m = IT[id].k === 'ammo' ? 8 + Math.floor(rnd(9)) : 1; give2(id, m); } UI.toast('Ящик ваш. Внутри почти всё сухое.'); }), .4);
  },
  /* ----- утки ----- */
  duck() {
    if (this.warm() < .1 && this.id() !== 2 || ICEK || ZN(P.x) || FAUNA.L.filter(a => a.k === 'duck').length || !chance(.12)) return; for (let i = 0; i < 40; i++) { const a = rnd(TAU), r = rnd(42, 100), x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (Math.abs(x) > 600 || Math.abs(z) > 600 || waterD(x, z) > -4) continue; const n = 2 + (Math.random() * 4 | 0); for (let k = 0; k < n; k++) { const b = new Beast('duck', x + rnd(-2.5, 2.5), z + rnd(-2, 2)); b.hen = k % 2; b.a = b.yaw; b.dk(); FAUNA.L.push(b); } return; }
  },
  step(a, dt) {
    const d = Math.hypot(P.x - a.x, P.z - a.z), wy = waterD(a.x, a.z) < 0 ? RIV(a.x) - .05 : -99, gy = Math.max(wy, groundAt(a.x, a.z, a.y + .3)); a.t -= dt;
    if (a.st === 'dead') { a.vy = (a.vy || 0) - 9.8 * dt; if (!a.dn) { a.y += a.vy * dt; if (a.y <= gy) { a.y = gy; a.dn = 1; if (wy > -9) { SND.at('splash', a.x, a.z); FX.puff(V3(a.x, gy + .1, a.z), '#b8c4c8', 5); } } } else a.y = gy; a.fall = Math.min(1, (a.fall || 0) + dt * 3); a.g.position.set(a.x, a.y + .04, a.z); a.g.rotation.set(0, a.yaw, a.fall * 2.7); a.wg.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * .25; }); return; }
    if (a.st === 'graze') { if (a.t < 0) { a.w = !a.w; a.t = a.w ? rnd(2, 6) : rnd(2, 5); a.a = rnd(TAU); if (chance(.12) && d < 60 && SND.c && SND.c.state === 'running') for (let i = 0; i < 3; i++) SND.o('sawtooth', 420, 300, .12, .05 * clamp(1 - d / 60, 0, 1), { d: i * .19, at: .015 }); } a.v = a.w ? .45 : .06; const nx = a.x + Math.sin(a.a) * 2, nz = a.z + Math.cos(a.a) * 2; if (waterD(nx, nz) > -1.5) a.a += dt * 6; a.yaw += clamp(angDiff(a.yaw, a.a), -dt * 2.5, dt * 2.5); if (d < P.noise * 1.1 + (P.cr ? 7 : 17) && !P.dead) a.scare(); }
    if (a.st === 'flee' && !a.up) { a.up = 1; a.t = rnd(6, 8); a.v = 5; a.vy = 3.4; a.lift = rnd(9, 15); a.a = Math.atan2(a.x - P.x, a.z - P.z) + rnd(-.5, .5); FX.puff(V3(a.x, RIV(a.x) + .1, a.z), '#c9d6d8', 6); SND.at('splash', a.x, a.z); if (d < 60 && SND.c && SND.c.state === 'running') for (let i = 0; i < 5; i++) SND.o('sawtooth', 470, 320, .1, .06 * clamp(1 - d / 60, 0, 1), { d: i * .16, at: .012 }); for (const q of FAUNA.L) if (q.k === 'duck' && q !== a && q.st === 'graze' && Math.hypot(q.x - a.x, q.z - a.z) < 16) setTimeout(() => q.st === 'graze' && q.scare(), rnd(60, 450)); }
    if (a.up) { a.v = damp(a.v, 14, 1, dt); a.vy = damp(a.vy, a.y - gy > a.lift ? 0 : 3.4, 1.5, dt); a.y = Math.max(a.y + a.vy * dt, gy + .3); a.yaw += clamp(angDiff(a.yaw, a.a), -dt * 4, dt * 4); if (a.t < 0 && d > 45) { a.gone = 1; a.st = 'gone'; scene.remove(a.g); } } else a.y = gy + Math.sin(G.time * 1.7 + a.x) * .012;
    a.x += Math.sin(a.yaw) * a.v * dt; a.z += Math.cos(a.yaw) * a.v * dt; a.ph += dt * (a.up ? 30 : 0); a.g.position.set(a.x, a.y, a.z); a.g.rotation.set(a.up ? -.15 : 0, a.yaw, 0); a.wg.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = a.up ? s * -Math.sin(a.ph) * 1.05 : s * 1.42; w.position.y = a.up ? .17 : .15; }); a.head.rotation.x = a.st === 'graze' && !a.w && a.t % 4 > 2.6 ? 1.5 : a.up ? .9 : 0;
  }
};
const _v3a = new THREE.Vector3(), _v3b = new THREE.Vector3();
KINDS.duck = { h: .3, r: .2, hp: 9, sp: 13, meat: 1, c: '#6d6a62', b: '#c9c4b8', L: .4, W: .1, kg: 1.2, n: 'утка', st: .2, ft: [.03, .035], pr: 5, fly: 1 };
{
  let G_ = null; const d0 = BEASTM.dress, geo = () => { const mk = f => { const M = new Mesher(); M.frame(0, 0, 0, 0); f(M); return M.geo(); }, S = [['#8d8a84', '#6a4a38', '#1d5a3c', '#d8b23a', '#3a4a86'], ['#7a6248', '#6e583f', '#6a5640', '#b07a34', '#3a4a86']].map(L => L.map(col)), wh = col('#e8e6de'), dk = col('#1a1814'); return S.map(([bd, br, hd, bl, sp], h) => ({
    body: mk(M => { M.ell(0, .08, -.01, .088, .072, .17, bd, 8); M.ell(0, .09, .09, .075, .07, .085, br, 8); M.ell(0, .1, -.16, .045, .035, .07, h ? br : dk, 8); for (const s of [-1, 1]) { M.cyl([s * .02, .11, -.18], [s * .012, .135, -.27], .02, .006, h ? br : wh, 8, 6); if (h) for (let i = 0; i < 8; i++) M.ell(s * .078, .08 + (i % 2) * .025, .06 - i * .03, .012, .01, .014, col('#4c3b2a'), 8); } }),
    head: mk(M => { M.cyl([0, -.02, -.01], [0, .1, .02], .034, .024, hd, 8, 10); if (!h) M.cyl([0, .022, .0], [0, .034, .004], .032, .031, wh, 8, 10); M.ell(0, .125, .035, .034, .036, .045, hd, 8); M.ell(0, .115, .095, .017, .009, .034, bl, 14); for (const s of [-1, 1]) M.ell(s * .029, .135, .05, .006, .007, .007, dk, 9); }),
    wing: mk(M => { M.ell(.12, 0, -.01, .14, .012, .06, bd, 8); for (let i = 0; i < 6; i++) M.cyl([.1 + i * .03, 0, -.02], [.14 + i * .045, -.004, -.11 + i * .012], .013, .005, i < 2 ? sp : bd, 8, 5); }) })); };
  BEASTM.dress = function (b, k) { if (k !== 'duck') return d0.call(this, b, k); b.legs = []; b.sz = 1; };
  Beast.prototype.dk = function () { G_ = G_ || geo(); const Q = G_[this.hen ? 1 : 0], g = this.g, add = (ge, x, y, z) => { const q = new THREE.Mesh(ge, MATV); q.castShadow = true; q.position.set(x, y, z); g.add(q); return q; }; this.body = add(Q.body, 0, 0, 0); this.head = add(Q.head, 0, .12, .14); this.wg = [1, -1].map(s => { const w = add(Q.wing, s * .06, .15, .02); w.scale.x = s; return w; }); };
  const s0 = Beast.prototype.step; Beast.prototype.step = function (dt) {
    if (this.k === 'duck') return YEAR.step(this, dt); const m = this.mom; if (m && this.st === 'graze' && m.st !== 'dead') { const d = Math.hypot(m.x - this.x, m.z - this.z); if (d > 3.2) { this.w = 1; this.t = 1; this.a = Math.atan2(m.x - this.x, m.z - this.z); } if (m.st === 'flee') this.scare(); } if (m && (this.st === 'dead' || this.hp < this.K.hp) && !m.mad) { m.mad = 1; if (m.K.bold && m.st !== 'dead') { m.st = 'hunt'; m.t = 24; } } s0.call(this, dt);
    // медведица с медвежонком бросается раньше
    if (this.kid && this.k === 'bear' && this.st === 'graze' && !P.dead && Math.hypot(P.x - this.kid.x, P.z - this.kid.z) < 13) { this.st = 'hunt'; this.t = 16; SND.at('roar', this.x, this.z); if (!G.did.cub) { G.did.cub = 1; UI.toast('Вы подошли к медвежонку, и медведица бросилась. Уходите!', 'bad'); } }
  };
  // весной и летом рядом с матерью ходит детёныш
  const u0 = FAUNA.upd; FAUNA.upd = function (dt) { const n = this.L.length; u0.call(this, dt); if (this.L.length <= n || YEAR.warm() < .08) return; for (const a of this.L.slice(n)) { if (a.cc || a.mom || a.kid) continue; a.cc = 1; if (!['deer', 'bear', 'boar', 'moose'].includes(a.k) || !chance(a.k === 'bear' ? .7 : .4)) continue; const b = new Beast(a.k, a.x + rnd(-2, 2), a.z + rnd(-2, 2)), K = a.K, s = a.k === 'bear' ? .42 : .5; b.K = Object.assign({}, K, { bold: 0, hp: K.hp * .25, h: K.h * s, r: K.r * .6, W: K.W * s, L: K.L * s, meat: 1, hide: 0, sp: K.sp * .92, n: K.n, ant: 0 }); b.hp = b.K.hp; b.g.scale.setScalar(s); b.mom = a; b.cc = 1; a.kid = b; this.L.push(b); } };
  const mix = FAUNA.mix; FAUNA.mix = (x, z) => { const i = YEAR.id(); if (i === 3 && chance(.2) && forestK(x, z) > .4 && !FAUNA.L.some(a => a.k === 'bear')) return 'bear'; if (i === 2 && chance(.25)) return 'hare'; return mix(x, z); };
}
/* ---------- подключение ---------- */
{
  const pr = SEASON.pre; SEASON.pre = function () { YEAR.pre(); pr.call(this); }; const sk = SEASON.sky; SEASON.sky = function () { sk.call(this); YEAR.sky(); }; const up = SEASON.upd; SEASON.upd = function (dt) { up.call(this, dt); if (G.on) YEAR.upd(dt); }; const it = SEASON.init; SEASON.init = function () { it.call(this); YEAR.init(); YEAR.tell(1); };
  const sd = GI.seed; GI.seed = function () { YEAR.tab(); return sd.call(this); };
  const bu = BOX.use; BOX.use = function (c) { bu.call(this, c); YEAR.use(c); };
  const m0 = UI.menu; UI.menu = function (t, R, l) {
    if (t === 'Настройки' && !HARD.on) { R = R.slice(); R.splice(1, 0, ['seg', 'Время года', YEAR.N, () => OPT.sea | 0, i => { OPT.sea = i; store.set('opt', OPT); if (G.on) { YEAR.pre(); YEAR.tell(1); } }]); }
    else if (t === 'Пауза' && !HARD.on && G.on) { R = R.slice(); const n = YEAR.left(); R.splice(1, 0, ['p', OPT.sea ? `Время года: ${YEAR.name()}, выбрано в настройках.` : `Время года: ${YEAR.name()}. До следующего ${n} ${n === 1 ? 'день' : n < 5 ? 'дня' : 'дней'}.`]); } return m0.call(this, t, R, l);
  };
  // в половодье рыбак отходит выше по берегу
  const wh = ROAM.where; ROAM.where = function (k) { const q = wh.call(this, k); if (k !== 'wa2' || FLD < .1 || hAt(q[0], q[1]) > RIV() + .1) return q; for (let d = .5; d < 16; d += .5) { const x = q[0] - Math.sin(this.fa) * d, z = q[1] - Math.cos(this.fa) * d; if (hAt(x, z) > RIV() + .12) return [x, z]; } return q; };
}
