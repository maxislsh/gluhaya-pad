'use strict';
/* Лица и движения: кости лица, мимика, крупный план в разговоре, шаг без скольжения,
   удар прикладом, добивание и перелезание через заборы и подоконники */
/* ---------- походка: φ от 0 до 1, ноль — пятка коснулась земли ---------- */
const GAIT = {
  bump: (f, a, w) => { let d = Math.abs(f - a); if (d > .5) d = 1 - d; return Math.exp(-(d / w) * (d / w)); },
  cyc: v => lerp(1.12, 2.5, smooth(.9, 4.6, v)), // сколько метров проходит полный шаг двух ног
  // [бедро, колено] одной ноги; rn — доля бега
  leg(f, amp, rn) { f = (f % 1 + 1) % 1; const st = lerp(.6, .4, rn), sw = f < st ? 1 - 2 * f / st : -Math.cos((f - st) / (1 - st) * Math.PI); const la = rn * .42 * this.bump(f, .02, .16); return [-la * .55 - (sw * amp + lerp(.07, .16, rn) + (f > st ? Math.sin((f - st) / (1 - st) * Math.PI) * lerp(.16, .42, rn) : 0)), .06 + la + (.2 * this.bump(f, .13, .1) + lerp(.95, 1.75, rn) * this.bump(f, lerp(.73, .68, rn), .14)) * clamp(amp / .3, 0, 1)]; },
  amp(v, rn) { return Math.asin(clamp(this.cyc(v) * lerp(.6, .4, rn) / 1.78, 0, .85)) * clamp(v / .5, 0, 1); },
  // высота таза: опорная нога всегда достаёт до земли
  hip: (a, b, L = .45) => Math.max(Math.cos(a[0]) + Math.cos(a[0] + a[1]), Math.cos(b[0]) + Math.cos(b[0] + b[1])) * L - 2 * L
};
/* ---------- мимика ---------- */
const FACE = {
  tk: null, k: 0,
  // o хранит состояние лица, w: jaw рот, sm улыбка, br брови (+ хмурые, − подняты), lid веки, tw частота моргания
  pose(o, b, dt, w) {
    const f = o.fc || (o.fc = { bt: rnd(1, 4), b: 0, j: 0, s: 0, r: 0, l: 0, n: rnd(9) }), T = f.T = (f.T || 0) + dt; f.bt -= dt; if (f.bt < 0) { f.bt = w.lid > .6 ? 9 : rnd(1.6, 5.5) * (chance(.18) ? .08 : 1); f.b = 1; } f.b = Math.max(0, f.b - dt * 6.2); const bl = w.nob ? 0 : Math.sin(Math.min(1, f.b) * Math.PI);
    let jaw = w.jaw || 0, sm = w.sm || 0; if (w.talk) { const e = clamp(Math.sin(T * 3.1 + f.n) * 2 + 1.4, 0, 1), s = Math.abs(Math.sin(T * 10.7 + Math.sin(T * 4.3) * 1.7)) * (.55 + .45 * Math.sin(T * 6.1 + 1)); jaw = Math.max(jaw, .05 + s * e * .36); sm += Math.sin(T * 5.3) * .18 * e; }
    f.j = damp(f.j, jaw, w.talk ? 24 : 12, dt); f.s = damp(f.s, sm, 7, dt); f.r = damp(f.r, (w.br || 0) + Math.sin(T * .7 + f.n) * .08 + (w.talk ? Math.max(0, Math.sin(T * 1.9)) * -.35 : 0), 7, dt); f.l = damp(f.l, w.lid || 0, 8, dt);
    b.jaw.rotation.x = f.j * .42; b.lid.rotation.x = clamp(Math.max(bl, f.l), -.25, 1) * b.lid.k; const S = .006 * f.s; b.smL.position.x = b.smL.x0 + S - f.j * .0035; b.smR.position.x = b.smR.x0 - S + f.j * .0035; b.smL.position.y = b.smR.position.y = b.smL.y0 + S * 1.05 - Math.max(0, f.j) * .004;
    const q = Math.max(0, f.r), u = Math.max(0, -f.r); b.brL.rotation.z = q * .3 - u * .1; b.brR.rotation.z = -b.brL.rotation.z; b.brL.position.y = b.brR.position.y = b.brL.y0 - q * .0035 + u * .006;
  },
  near(x, y, z, r = 17) { const c = cam.position; return Math.abs(c.x - x) < r && Math.abs(c.z - z) < r; },
  man(m, dt) {
    if (!this.near(m.x, m.y, m.z) || !m.m.b.jaw) return; const b = m.m.b, d = Math.hypot(P.x - m.x, P.z - m.z), talk = m.tkT > G.time || m.tk1 > 0; if (m.tk1 > 0) m.tk1 -= dt;
    if (m.st === 'dead') return this.pose(m, b, dt, { jaw: .32, lid: clamp(m.t * .5, .1, .72), nob: 1, br: -.2 }); if (m.stag > 0) return this.pose(m, b, dt, { jaw: .55, br: 1, lid: .55, sm: -.6 }); if (m.st === 'down') return this.pose(m, b, dt, { jaw: .2 + Math.sin(G.time * 2) * .12, br: -.8, lid: .3, sm: -.7 }); if (m.st === 'fight') return this.pose(m, b, dt, { jaw: m.kick > .4 ? .3 : .05, br: .95, lid: .16, sm: -.5, talk });
    const kind = m.side === 'raid' ? 0 : (d < 5 ? .75 : .15); this.pose(m, b, dt, { sm: kind, br: m.side === 'raid' ? .5 : -kind * .25, talk, lid: m.side === 'raid' ? .15 : kind * .14 });
  },
  sick(e, dt) {
    if (!this.near(e.x, e.y, e.z, 14) || !e.m.b.jaw) return; const T = G.time + e.seed * 3, b = e.m.b; if (e.st === 'dead') return this.pose(e, b, dt, { jaw: .5, lid: .38, nob: 1, br: -.3 }); const a = e.at > 0 ? 1 : 0, s = e.scr > 0 ? 1.5 : 0;
    this.pose(e, b, dt, e.st === 'chase' ? { jaw: Math.max(s, a * 1.15, .42 + Math.sin(T * 7) * .16 + Math.sin(T * 2.3) * .14), br: 1.1, lid: -.2, sm: -.9 } : { jaw: .3 + Math.sin(T * 1.3) * .14 + (e.stag > 0 ? .5 : 0), br: Math.sin(T * .6) * .5, lid: .32 + Math.sin(T * .43) * .14, sm: -.35 });
  },
  say(n, sec) { const m = MEN.L.find(m => m.id && FOLK[m.id] && FOLK[m.id].n === n && m.st !== 'dead'); if (m) m.tkT = G.time + sec; },
  /* крупный план: собеседник слева (на узком экране сверху), меню рядом */
  open(id) { const m = MEN.L.find(m => m.id === id && m.st !== 'dead'); if (!m || Math.hypot(m.x - P.x, m.z - P.z) > 6 || STORY.def) return this.shut(); const o = this.tk; this.tk = m; if (o !== m) { this.k = 0; this.yw = Math.atan2(P.x - m.x, P.z - m.z); this.fov = cam.fov; } document.body.classList.add('talk'); },
  words(t) { if (this.tk) this.tk.tk1 = clamp((t || '').length * .055, .8, 9); },
  shut() { if (!this.tk) return; this.tk.tk1 = 0; this.tk = null; document.body.classList.remove('talk'); cam.fov = this.fov || 70; cam.updateProjectionMatrix(); },
  view(dt) {
    const m = this.tk; if (!m) return; if (UI.open !== 'menu') return this.shut(); this.k = Math.min(1, this.k + dt * 3.2); const b = m.m.b, T = this.t = (this.t || 0) + dt, a = this.yw; if (!m.sit && !m.still) m.yaw += angDiff(m.yaw, a) * Math.min(1, dt * 7); m.m.root.rotation.y = m.yaw; const tl = m.tk1 > 0; b.head.rotation.set(-.03 + Math.sin(T * 1.7) * .025 + (tl ? Math.sin(T * 4.1) * .035 : 0), clamp(angDiff(m.yaw, a), -1, 1) + Math.sin(T * .6) * .06, Math.sin(T * .9) * .035); b.torso.rotation.x = .02 + Math.sin(T * 1.5) * .012; this.man(m, dt);
    m.m.root.updateMatrixWorld(true); const h = V3(0, .11, .06).applyMatrix4(b.head.matrixWorld), n = innerWidth < 760 && innerHeight > innerWidth, f = n ? 40 : 30, D = 1.18, c = V3(h.x + Math.sin(a) * D, h.y + .02, h.z + Math.cos(a) * D), q = smooth(0, 1, this.k), e = P.eye(), th = Math.tan(f / 2 * Math.PI / 180) * D, rx = Math.cos(a), rz = -Math.sin(a), sh = n ? 0 : th * cam.aspect * .46; // собеседник не по центру: меню занимает другую половину
    cam.position.copy(e).lerp(c, q); cam.fov = lerp(this.fov, f, q); cam.updateProjectionMatrix(); cam.lookAt(h.x + rx * sh, h.y - (n ? th * .5 : .02), h.z + rz * sh); HANDS.root.visible = false; if (BODY.m) BODY.m.visible = false; const l = LGT.l; l.position.set(h.x + Math.sin(a + .7) * 1.1, h.y + .45, h.z + Math.cos(a + .7) * 1.1); l.color.setHex(0xffe2bd); l.distance = 5; l.intensity = (P.roof ? .75 : .2 + W.night * .75) * q;
  }
};
/* ---------- приклад, толчок, добивание ---------- */
const BASH = {
  t: 0, fin: null,
  go() {
    if (P.act || UI.open || P.cd > 0 || P.climb || P.rel > 0 || P.swim || CAR.on || BASE.mode || this.fin) return; if (P.st < 10) return UI.toast('Нет сил на удар.', 'bad'); const w = P.hand && IT[P.hand.id], gun = w && w.k === 'gun', long = gun && P.hand.id !== 'pistol'; P.st -= 10; P.cd = .75; this.t = 1; this.gun = gun; SND.play('swing'); P.noise = Math.max(P.noise, 7);
    setTimeout(() => { if (P.dead) return; const o = P.eye(), v = P.dir(), r = rayWorld(o, v, 2.2), e = ENEMY.ray(o, v, Math.min(1.95, r.d), .4); if (e) { const z = e.z, d = (gun ? long ? 26 : 17 : 7) * LIMB.weak() * SKILL.f('mel', .1); SKILL.add('mel', .6); z.hit(d, v, { head: e.head && gun, side: e.side }); if (z.st !== 'dead' && z.kind !== 1) { const big = z.K && z.K.push; z.stag = Math.max(z.stag || 0, big ? .3 : gun ? 1.25 : .9); if (!big) { z.vx = v.x * 3.4; z.vz = v.z * 3.4; z.charge = z.leap = 0; z.low || (z.kn = .8); } if (z.kind === 2) { z.cd = Math.max(z.cd || 0, 1.1); z.acc = .2; } } if (gun) FX.blood(o.clone().addScaledVector(v, e.d), v); SND.play('hitb'); HANDS.bump(1.4); } else if (r.o && r.d < 1.5) { SND.play('hitw'); HANDS.bump(1.4); if (r.o.door) hitDoor(r.o.door, long ? 1.4 : .5); } }, 170);
  },
  // кого можно добить: спящий врасплох со спины, сбитый с ног или еле живой
  who() {
    if (P.climb || this.fin || CAR.on || P.st < 8) return null; let b = null, bd = 1.95; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), T = (e, ok) => { const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if (d < bd && Math.abs(e.y - P.y) < .9 && (dx * fx + dz * fz) / (d || 1) > .6 && ok) { bd = d; b = e; } };
    for (const e of ENEMY.L) if (e.st !== 'dead' && e.sk_ !== 'boss' && !e.K.push) { const back = Math.cos(angDiff(e.yaw, Math.atan2(e.x - P.x, e.z - P.z))) > .25; T(e, e.st !== 'chase' && back || e.stag > .12 || e.low && e.legD > 0 || e.hp < e.hp0 * .3); }
    for (const m of MEN.L) if (m.side === 'raid' && !m.peace && !m.cap && m.st !== 'dead' && m.st !== 'down' && m.gi !== 9) { const back = Math.cos(angDiff(m.yaw, Math.atan2(m.x - P.x, m.z - P.z))) > .25; T(m, m.st === 'idle' && back || m.stag > .12 && m.hp < 60 || m.hp < 24); } return b;
  },
  use(c) { const e = this.who(); if (e) c(e.x, e.y + (e.low ? .4 : 1.2), e.z, 2.6, e.st === 'chase' || e.st === 'fight' ? 'Добить' : 'Снять тихо', () => this.start(e), -4); },
  start(e) { const w = P.hand && IT[P.hand.id], k = w && w.k === 'melee' ? (w.id === 'knife' ? 'knife' : 'axe') : w && w.k === 'gun' ? 'gun' : 'arm'; this.fin = { e, t: 0, k, T: k === 'knife' ? .85 : k === 'arm' ? 1.15 : .95, q: e.st !== 'chase' && e.st !== 'fight' }; e.held = 1.4; e.stag = .1; P.aiming = false; P.cr = P.cr && !e.low ? false : P.cr; if (e.side) e.st = 'idle'; HANDS.swing = 0; SND.play('cloth'); },
  step(dt) {
    this.t = Math.max(0, this.t - dt * 2.1); if (hit('KeyV')) this.go(); const f = this.fin; if (!f) return; const e = f.e; f.t += dt; if (P.dead || e.st === 'dead' && !f.done) { this.fin = null; return; } inp.x = inp.y = 0; inp.fire = false; P.vx = P.vz = 0;
    const a = Math.atan2(P.x - e.x, P.z - e.z), d = Math.hypot(P.x - e.x, P.z - e.z), y = e.y + (e.low ? .35 : 1.45 * (e.s || 1)); P.yaw += angDiff(P.yaw, a) * Math.min(1, dt * 13); P.pitch = damp(P.pitch, Math.atan2(y - P.y - P.h, Math.max(d, .6)) - (f.done ? .5 : 0), f.done ? 5 : 12, dt); if (d > 1 && !f.done) { const q = { x: P.x - Math.sin(a) * dt * 3.4, z: P.z - Math.cos(a) * dt * 3.4 }; collide(q, .3, P.y, 1.6); P.x = q.x; P.z = q.z; }
    if (!f.done) { e.held = .4; if (f.t > .22 && !f.sw) { f.sw = 1; if (f.k === 'gun') { this.t = 1; this.gun = 1; } else HANDS.swing = 1; SND.play('swing'); } if (f.t > f.T * .55) { f.done = 1; e.held = 0; P.st = Math.max(0, P.st - 6); const v = P.dir(); v.y = 0; v.normalize(); const o = V3(e.x, y, e.z); FX.blood(o, v); FX.blood(o, V3(v.z, .3, -v.x)); SND.play('hitb'); if (!f.q) SND.at('crack', e.x, e.z); else P.noise = Math.max(P.noise, 3); HANDS.bump(1.8); e.hp = Math.min(e.hp, 1); if (e.K) e.K = Object.assign({}, e.K, { arm: 0 }); e.hit(260, v, { head: 1, side: chance(.5) ? 1 : -1 }); SKILL.add('mel', f.q ? 1.2 : 2); if (f.q) SKILL.add('ste', 2); P.st = Math.min(100, P.st + 14); G.did.fin = (G.did.fin || 0) + 1; } }
    if (f.t > f.T) this.fin = null;
  },
  // поза рук: ствол разворачивается прикладом вперёд
  hands(g) { if (this.t <= 0 || !this.gun) return; const t = 1 - this.t, a = t < .22 ? -smooth(0, .22, t) * .5 : t < .42 ? lerp(-.5, 1, smooth(.22, .42, t)) : 1 - smooth(.5, 1, t), k = smooth(0, .15, t) * (1 - smooth(.7, 1, t)); g.position.x += -.1 * k - Math.max(0, a) * .08; g.position.y += .07 * k; g.position.z += a < 0 ? -a * .16 : -a * .2; g.rotation.y += 1.45 * k + a * .4; g.rotation.x += .5 * k; g.rotation.z += -.5 * k; }
};
/* ---------- перелезание ---------- */
const CLIMB = {
  // ищет низкую преграду впереди и место за ней: { x, z, y, top }
  find(x, z, y, fx, fz, max = 1.72) {
    const free = (X, Z, Y, h) => { const q = { x: X, z: Z }; collide(q, .27, Y, h); return Math.hypot(q.x - X, q.z - Z) < .012; }; let o = null, d0 = 0; for (let d = .35; d < 1.05 && !o; d += .1) { const q = { x: x + fx * d, z: z + fz * d }, h = collide(q, .22, y, 1.7); if (h) { o = h; d0 = d; } } if (!o || o.t === 1 || o.nc || o.y1 === undefined) return null; const top = o.y1 - y; if (top < .5 || top > max) return null;
    if (!free(x + fx * (d0 + .15), z + fz * (d0 + .15), o.y1 - .44, .95) && !free(x + fx * (d0 + .3), z + fz * (d0 + .3), o.y1 - .44, .95)) return null; for (let d = d0 + .45; d < d0 + 2.1; d += .12) { const X = x + fx * d, Z = z + fz * d, Y = groundAt(X, Z, o.y1); if (Y > y + 1.2 || Y < y - 2.6 || waterD(X, Z) < 0 && Y < -.5) continue; if (free(X, Z, Y, 1.7)) return { x: X, z: Z, y: Y, top: o.y1, o }; if (!free(X, Z, o.y1 - .44, .8)) return null; } return null;
  },
  ok() { if (P.climb || P.act || P.swim || CAR.on || P.st < 14 || BASH.fin || LIMB.leg() > .6 || LIMB.arm() > .6) return null; return this.find(P.x, P.z, P.y, -Math.sin(P.yaw), -Math.cos(P.yaw)); },
  start(c) { P.climb = { ...c, x0: P.x, z0: P.z, y0: P.y, t: 0, T: lerp(.62, 1.05, clamp((c.top - P.y - .5) / 1.2, 0, 1)) }; P.st -= 12; P.vx = P.vz = P.vy = 0; P.cr = false; P.noise = Math.max(P.noise, 8); SND.play('cloth'); SKILL.add('run', .8); },
  step(dt) {
    const c = P.climb; c.t += dt / c.T; const t = Math.min(1, c.t), up = smooth(0, .5, t), fw = smooth(.3, .95, t), top = c.top - .5; P.x = lerp(c.x0, c.x, fw); P.z = lerp(c.z0, c.z, fw); P.y = t < .55 ? lerp(c.y0, top, up) : lerp(top, c.y, smooth(.55, 1, t)); P.h = damp(P.h, t < .85 ? 1.15 : 1.5, 10, dt); P.spd = 0; P.vy = 0; P.sw = 0; if (t > .5 && !c.s) { c.s = 1; SND.play('cloth'); } if (t >= 1) { P.climb = null; P.y = c.y; SND.step(P.surf(), .9); HANDS.kick.x += rnd(-.03, .03); P.noise = Math.max(P.noise, 11); }
  },
  // бегуны и мародёры тоже перелезают
  npc(e, dt) {
    if (e.vault) { const c = e.vault; c.t += dt / .8; const t = Math.min(1, c.t); e.x = lerp(c.x0, c.x, smooth(.2, .95, t)); e.z = lerp(c.z0, c.z, smooth(.2, .95, t)); e.y = t < .5 ? lerp(c.y0, c.top - .3, smooth(0, .5, t)) : lerp(c.top - .3, c.y, smooth(.5, 1, t)); if (t >= 1) e.vault = null; return true; }
    e.vT = (e.vT || 0) - dt; if (e.bl && e.vT < 0 && !DEEP.on) { e.vT = .45; const a = Math.atan2((e.tx ?? P.x) - e.x, (e.tz ?? P.z) - e.z), c = this.find(e.x, e.z, e.y, Math.sin(a), Math.cos(a), 1.65); if (c && !c.o.door) { e.vault = { ...c, x0: e.x, z0: e.z, y0: e.y, t: 0 }; e.yaw = a; e.bl = 0; if (e.kind === 0) e.side = 0; return true; } } return false;
  }
};
