'use strict';
/* Обыск: шкафы, столы, ящики, прилавки, багажники и тела. Вещи открываются по одной, на это уходит время */
const BOX = {
  L: [], cur: null, // place: {x, y, z, n — имя, t — таблица добычи, c — сколько вещей, g — клеток, id}
  K: { ward: ['Шкаф', 'cloth', [1, 4], 12, 1.1], desk: ['Стол с ящиками', 'office', [1, 3], 6, .8], crate: ['Ящик', 'tool', [1, 3], 9, .9], counter: ['Прилавок', 'food', [1, 4], 9, .9], trunk: ['Багажник', 'tool', [0, 3], 9, 1], night: ['Тумбочка', 'home', [0, 2], 4, .7], fridge: ['Холодильник', 'food', [0, 3], 8, .9] },
  add(k, x, y, z, t, l, o = {}) { const K_ = this.K[k], b = Object.assign({ k, x, y, z, n: K_[0], t: t || K_[1], l, id: [k[0], Math.round(x * 2), Math.round(z * 2), Math.round(y)].join('_') }, o); this.L.push(b); return b; },
  // содержимое решает зерно игры, поэтому перезагрузка его не меняет
  fill(b) {
    const s = G.box[b.id]; if (s && (W.day - s.d < 3 || !s.done)) return s; const K_ = this.K[b.k], R = seeded(G.seed + W.day * (s ? 31 : 0) + b.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 1e6), n = K_[2][0] + Math.floor(R() * (K_[2][1] - K_[2][0] + 1)), inv = []; for (let i = 0; i < n; i++) { const it = mkItem(roll(R() < .75 ? b.t : 'home', b.l || 1, R)); it.q = 1; inv.push(it); } if (R() < .16) inv.push({ id: 'coin', n: 1 + Math.floor(R() * 5), q: 1 }); return G.box[b.id] = { d: W.day, inv };
  },
  open(b) { const s = b.inv ? b : this.fill(b); this.cur = { b, s, n: b.n, inv: s.inv, g: b.inv ? 6 : this.K[b.k][3], t: 0, T: b.inv ? .6 : this.K[b.k][4] }; b.op = 1; SND.play('rummage'); P.noise = Math.max(P.noise, 5); G.did.box = 1; UI.inv(true); },
  hid() { return this.cur && this.cur.inv.find(i => i.q); },
  upd(dt) {
    const c = this.cur; if (c) { if (UI.open !== 'inv') { c.s.done = this.hid() ? 0 : 1; c.b.op = 0; this.cur = null; UI.hud(); } else { const h = this.hid(); if (h) { c.t += dt * (1 + .14 * SKILL.lv('surv')); const D = c.T * (.75 + IT[h.id].s * .16), e = $('near').querySelector('.hid.now u'); if (e) e.style.transform = `rotate(${c.t / D * 720}deg)`; if (c.t >= D) { c.t = 0; delete h.q; SKILL.add('surv', .25); SND.play(this.hid() ? 'rummage' : 'got'); if (['gun'].includes(IT[h.id].k) || IT[h.id].s > 3) SND.play('click'); UI.inv(); } } else if (!c.s.done) { c.s.done = 1; UI.inv(); } } }
    this.T = (this.T || 0) - dt; if (this.T < 0) { this.T = .5; for (const w of this.L) if (w.k === 'ward') { const n = Math.hypot(w.x - P.x, w.z - P.z) < 38; if (n && !w.m) { w.m = [-1, 1].map(s => { const m = new THREE.Mesh(this.geo(s), MAT); m.position.set(w.dx[0] + Math.cos(w.a) * s * .54, w.fy, w.dx[1] - Math.sin(w.a) * s * .54); m.receiveShadow = m.castShadow = true; scene.add(m); return m; }); } else if (!n && w.m) { w.m.forEach(m => scene.remove(m)); w.m = null; } } }
    for (const w of this.L) if (w.m) { const o = w.op ? 1 : G.box[w.id] && G.box[w.id].done ? .22 : 0; w.o = damp(w.o || 0, o, 5, dt); w.m[0].rotation.y = w.a - w.o * 1.75; w.m[1].rotation.y = w.a + w.o * 1.75; }
  },
  G_: {}, geo(s) { if (this.G_[s]) return this.G_[s]; const M = new Mesher(), c = PC.wood; M.box(-s * .265, .92, .012, .525, 1.78, .024, c, 5, { sh: .72, up: 1 }); for (const y of [.5, 1.36]) M.box(-s * .265, y, .028, .37, .66, .012, c, 5, { sh: .6, up: 1 }); M.cyl([-s * .47, .95, .024], [-s * .47, .95, .055], .012, .016, PC.metal, 6, 8); return this.G_[s] = M.geo(); },
  use(c) {
    for (const b of this.L) if (Math.abs(b.x - P.x) < 3 && Math.abs(b.z - P.z) < 3 && Math.abs(b.y - P.y - .8) < 1.7) { const s = G.box[b.id], d = s && s.done && W.day - s.d < 3; c(b.x, b.y, b.z, 2.5, d ? (s.inv.length ? 'Открыть: ' + b.n : b.n + ': пусто') : 'Обыскать: ' + b.n, () => this.open(b), d && !s.inv.length ? 2.2 : .25); }
    for (const e of [...ENEMY.L, ...MEN.L]) if (e.st === 'dead' && e.t > 1.2 && e.inv && e.inv.length) c(e.x + Math.sin(e.yaw) * .6 * (e.fd || 1), e.y + .25, e.z + Math.cos(e.yaw) * .6 * (e.fd || 1), 3.2, 'Обыскать тело', () => { e.n = e.side ? 'Тело мародёра' : 'Тело сиплого'; this.open(e); }, .1);
  },
  // что было в карманах
  body(e) { const a = [], p = (id, n) => { const it = mkItem(id, n); it.q = 1; a.push(it); }; if (typeof e.side === 'string') { p(IT[e.gun].am); if (e.vst && chance(.6)) { const v = mkItem(e.vst); v.q = 1; v.d = Math.max(5, Math.min(v.d, Math.round(e.av))); a.push(v); } if (e.vst && chance(.4)) p(AMMO.kinds(IT[e.gun].am)[1]); p('coin', 4 + Math.floor(rnd(7))); p(roll(chance(.5) ? 'food' : 'med', 2)); if (chance(.4)) p(roll('mil', 2)); } else { const t = e.pl ? e.pl.t : 1; if (chance(.3)) p('coin', 1 + Math.floor(rnd(e.K.push ? 9 : 4))); if (chance(.2)) p(roll(e.o.mil ? 'mil' : chance(.6) ? 'home' : 'food', t)); } e.inv = a; },
  all() { const c = this.cur || UI.stash; if (!c) return; let n = 0, k = 0; for (const it of [...c.inv]) if (!it.q) { if (P.give(it)) { c.inv.splice(c.inv.indexOf(it), 1); n++; } else k++; } if (n) SND.play('got'); if (k) UI.toast('Не всё влезло в рюкзак.', 'bad'); UI.inv(); UI.hud(); }
};
