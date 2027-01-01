'use strict';
/* Звук, вторая очередь: птицы и сверчки по сезону и часу, листва, речка и прибой, скрип дома, капли по крыше;
   шаги по листьям, асфальту и доскам; шаги врагов рядом; удар пули по металлу, дереву и стеклу; эхо леса и улицы.
   После выстрела птицы замолкают и слетают с деревьев. Всё считается на лету, файлов со звуком нет */
const TONE = {
  q: 0, L: {}, bT: 3, nT: 6, hT: 8, dT: 0, f: 0, sh: 0,
  ok: () => SND.c && SND.c.state === 'running', far: () => DEEP.on || (P.x < -900 || P.x > 900),
  v: () => OPT.amb ?? .7,
  init() {
    const c = SND.c; if (this.g || !c) return; this.g = c.createGain(); this.g.gain.value = this.v(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000; this.g.connect(this.lp); this.lp.connect(SND.out);
    const mk = (b, ty, f) => { const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; q.type = ty; q.frequency.value = f; g.gain.value = 0; s.connect(q); q.connect(g); g.connect(this.g); s.start(0, Math.random() * 2); return { g, b: q }; };
    this.L = { leaf: mk(SND.nb, 'bandpass', 3100), low: mk(SND.nb, 'lowpass', 240), riv: mk(SND.nb, 'bandpass', 950), hiss: mk(SND.nb, 'highpass', 3600), surf: mk(SND.nb, 'lowpass', 620), cr: mk(this.crick(), 'highpass', 2500) };
  },
  // хор сверчков: семь голосов с разным тоном и ритмом, петля 6 секунд
  crick() {
    const c = SND.c, R = c.sampleRate, n = R * 6, b = c.createBuffer(1, n, R), d = b.getChannelData(0); for (let k = 0; k < 7; k++) { const f = 3900 + k * 173 + Math.random() * 90, N = 5 + k % 4 * 2, v = .05 + Math.random() * .09, p0 = Math.random(); for (let j = 0; j < N; j++) { const t0 = (j + p0) / N * 6; for (let s = 0; s < 3 + k % 2; s++) { const a = Math.floor((t0 + s * .034) * R), m = Math.floor(.022 * R); for (let i = 0; i < m; i++) d[(a + i) % n] += Math.sin(i / m * Math.PI) ** 2 * Math.sin(i / R * f * TAU) * v; } } } return b;
  },
  // точка в мире: сторона, даль, глуше за стеной
  pt(x, z, r = 9) { const c = SND.c, dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz), g = c.createGain(), l = c.createBiquadFilter(), a = Math.atan2(-dx, -dz); l.type = 'lowpass'; l.frequency.value = lerp(15000, 2200, clamp(d / 110, 0, 1)) * (P.roof ? .3 : 1); g.gain.value = Math.min(1, r / (r * .4 + d)); l.connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(-Math.sin(a - P.yaw) * clamp(d / 4, 0, .9), -1, 1); g.connect(p); p.connect(this.g); if (d > 25 && !P.roof && !DEEP.on) { const e = c.createGain(); e.gain.value = .22; p.connect(e); e.connect(ECHO.bus()); } } else g.connect(this.g); return l; },
  bird(k, x, z, v = 1) {
    if (!this.ok()) return; this.init(); const to = this.pt(x, z, 14), s = (f, e, d, t, u, at) => SND.o('sine', f, e, t, u * v, { d, to, at: at || .012 }), n = (f, e, d, t, u) => SND.n('bandpass', f, e, t, u * v, { d, to, q: 3, at: .008 }), q = rnd(.94, 1.06);
    ({
      tit: () => { const N = 3 + Math.floor(rnd(4)); for (let i = 0; i < N; i++) { s(4900 * q, 4750 * q, i * .31, .11, .1); s(3700 * q, 3650 * q, i * .31 + .14, .13, .11); } },
      finch: () => { for (let i = 0; i < 13; i++) { const f = (5300 - i * 190) * q; s(f, f * .76, i * (.085 - i * .0015), .06, .05 + i * .006); } s(2600 * q, 4600 * q, 1.02, .08, .12); s(4400 * q, 2400 * q, 1.1, .16, .12); },
      war: () => { for (let i = 0; i < 9; i++) { const f = (5200 - i * 230 + Math.sin(i * 2.1) * 260) * q; s(f, f * .88, i * .16, .15, .07 * Math.sin((i + 1) / 10 * Math.PI) + .02, .04); } },
      chif: () => { const N = 5 + Math.floor(rnd(6)); for (let i = 0; i < N; i++) { const h = i % 2 ? 1 : .8; s(6100 * h * q, 4300 * h * q, i * .24, .1, .09); } },
      cuck: () => { const N = 3 + Math.floor(rnd(7)); for (let i = 0; i < N; i++) { s(668 * q, 655 * q, i * 1.25, .2, .22, .03); s(530 * q, 520 * q, i * 1.25 + .36, .32, .24, .04); } },
      peck: () => { const N = 12 + Math.floor(rnd(8)); for (let i = 0; i < N; i++) { const u = .5 * (1 - i / N * .7); n(1250 * q, 700, i * .047, .035, u); s(430 * q, 260, i * .047, .03, u * .4, .003); } },
      owl: () => { s(415 * q, 400 * q, 0, .5, .2, .08); for (let i = 0; i < 5; i++) s(405 * q, 390 * q, 1.5 + i * .13, .11, .12 + i * .012, .03); s(420 * q, 360 * q, 2.2, .8, .2, .08); },
      jay: () => { for (let i = 0; i < 2 + Math.floor(rnd(2)); i++) { n(2300 * q, 1700 * q, i * .34, .24, .5); n(3900 * q, 3100 * q, i * .34, .2, .25); } },
      gull: () => { const N = 3 + Math.floor(rnd(4)); for (let i = 0; i < N; i++) { const f = (1500 - i * 40) * q; s(f * .75, f, i * .36, .1, .13); s(f, f * .7, i * .36 + .09, .24, .15); s(f * 2, f * 1.4, i * .36 + .09, .2, .05); } },
      frog: () => { const N = 2 + Math.floor(rnd(4)); for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) SND.o('triangle', 820 * q, 560 * q, .028, .11 * v, { d: i * .46 + j * .034, to, at: .006 }); },
      wing: () => { for (let i = 0; i < 11; i++) n(1100 * q, 500, i * .062 * (1 + i * .02), .05, .55 * (1 - i / 13)); }
    })[k]();
  },
  // кто поёт сейчас: час, время года, место
  who() {
    const y = YEAR.id(), t = W.t, wet = W.rain > .35 || W.rainT > .6 || W.snow > .05 && W.rain > .2, sea = SEA.on; if (sea) return W.night > .7 ? null : 'gull'; if (this.far() || wet) return null; const w = forestK(P.x, P.z);
    if (W.night > .6) return y === 1 ? chance(.25) ? 'owl' : null : waterD(P.x, P.z) < 34 && y > 1 && chance(.7) ? 'frog' : chance(.45) ? 'owl' : null;
    const dawn = t > 4 && t < 9.5; if (y === 1) return chance(.55) ? pick(['tit', 'peck', 'jay', 'tit']) : null; if (y === 0) return chance(.75) ? pick(['tit', 'jay', 'peck', 'chif', 'tit']) : null; if (!dawn && chance(.25)) return null; return pick(w < .5 ? ['finch', 'war', 'chif', 'cuck', 'tit', 'peck'] : ['finch', 'war', 'chif', 'tit', 'war']);
  },
  scare(x, z) { this.sh = G.time + rnd(32, 55); if (this.far() || SEA.on || W.night > .7 || G.time < (this.wT || 0) || !this.ok()) return; this.wT = G.time + 14; if (forestK(x, z) < .55) { const a = rnd(TAU), d = rnd(10, 22); setTimeout(() => this.bird('wing', x + Math.cos(a) * d, z + Math.sin(a) * d, .9), 260); if (chance(.5)) setTimeout(() => this.bird('jay', x + Math.cos(a) * d * 2, z + Math.sin(a) * d * 2, .8), 900); } },
  upd(dt) {
    if (!this.ok()) return; this.init(); const c = SND.c, T = c.currentTime, set = (l, v) => l.g.gain.setTargetAtTime(v, T, .5), L = this.L, far = this.far(), rf = P.roof, out = rf ? .35 : 1, deep = DEEP.on;
    this.sT = (this.sT || 0) - dt; if (this.sT < 0) {
      this.sT = .2; this.g.gain.setTargetAtTime(CAR.on ? this.v() * .3 : this.v() * (G.time < (this.dk || 0) ? .25 : 1), T, .25); this.lp.frequency.setTargetAtTime(rf && !deep ? 3200 : 18000, T, .2);
      const gu = .5 + .5 * Math.sin(G.time * .23) * Math.sin(G.time * .117 + 1.3), fk = far ? 0 : smooth(.66, .4, forestK(P.x, P.z)), lf = W.snow > .3 ? .12 : YEAR.leaf ? .35 + .65 * YEAR.leaf() : 1;
      set(L.leaf, deep ? 0 : (.012 + .045 * gu * gu) * (.3 + fk) * lf * out * (1 + (LIVING_G() * 2))); L.leaf.b.frequency.setTargetAtTime(2500 + gu * 1300, T, .6); set(L.low, deep ? .05 : rf ? .05 + .03 * gu : .012 + .02 * gu);
      const wd = far || deep ? 99 : Math.max(0, waterD(P.x, P.z)), rv = W.snow > .5 ? .15 : 1, r = wd < 42 ? (1 - wd / 42) ** 2 * rv : 0; set(L.riv, r * .075 * out); set(L.hiss, r * r * .022 * out); L.riv.b.frequency.setTargetAtTime(820 + Math.sin(G.time * 1.7) * 130 + Math.sin(G.time * 2.9) * 70, T, .3);
      const s = SEA.on && !deep ? clamp(1 - SEA_W(P.x, P.z) / 260, .12, 1) : 0, wv = Math.max(0, Math.sin(G.time * .62)) ** 2; set(L.surf, s * (.05 + .17 * wv) * out); L.surf.b.frequency.setTargetAtTime(380 + 700 * wv, T, .4);
      const y = YEAR.id(), cr = far || deep || SEA.on || y === 1 ? 0 : (y === 3 ? 1 : y === 0 ? .55 : .3) * smooth(.35, .75, W.night) * (1 - W.rain) * (W.snow > .1 ? 0 : 1); set(L.cr, cr * .32 * out * (1 - fk * .4));
    }
    if (!G.on || P.dead) return;
    if ((this.bT -= dt) < 0) { this.bT = YEAR.id() === 1 || W.night > .6 ? rnd(7, 18) : W.t > 4 && W.t < 9.5 ? rnd(1.6, 5) : rnd(3, 9); if (G.time > this.sh && !deep) { const k = this.who(); if (k) { const a = rnd(TAU), d = k === 'cuck' || k === 'owl' ? rnd(50, 95) : k === 'frog' ? rnd(14, 30) : rnd(14, 55); this.bird(k, P.x + Math.cos(a) * d, P.z + Math.sin(a) * d, k === 'gull' ? .7 : .85); } } }
    // под крышей: доски, капли; на ветру гремит лист железа
    if (rf && !deep && !SEA.on && (this.hT -= dt) < 0) { this.hT = rnd(9, 26); const a = rnd(TAU), to = this.pt(P.x + Math.cos(a) * 4, P.z + Math.sin(a) * 4, 6), f = rnd(190, 340); if (chance(.6)) for (let i = 0; i < 6; i++) SND.o('sawtooth', f * (1 + i * .05), f * (1.06 + i * .05), .05, .022, { d: i * .055 + rnd(.02), to, at: .015 }); else { SND.n('lowpass', 420, 180, .1, .3, { to }); SND.n('lowpass', 380, 160, .1, .2, { to, d: .28 }); } }
    if (rf && !deep && W.rain > .15 && !W.dry && (this.dT -= dt) < 0) { this.dT = rnd(.03, .16) / (.4 + W.rain); const to = this.dn || (this.dn = (() => { const g = c.createGain(); g.gain.value = 1; g.connect(this.g); return g; })()); SND.n('bandpass', rnd(900, 2600), 700, .03, rnd(.02, .09) * W.rain, { to, q: 4, at: .002 }); }
    this.feet(dt);
  },
  // шаги тех, кто рядом: врага за углом слышно раньше, чем видно
  feet(dt) {
    let n = 0; const one = (e, l, m) => { if (e.st === 'dead' || !(e.v > .35)) return; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > 17 || e.y !== undefined && Math.abs(e.y - P.y) > 3.5) return; e.sd_ = (e.sd_ || rnd(l)) + Math.min(e.v, 7) * dt; if (e.sd_ > l && n++ < 3) { e.sd_ = 0; const to = this.pt(e.x, e.z, 3.4), h = P.onFloor || DEEP.on, run = e.v > 2.6 ? 1.5 : 1, q = rnd(.85, 1.15); SND.n('lowpass', (h ? 420 : 900) * q, (h ? 150 : 380) * q, .13, .5 * m * run, { to, at: .012 }); SND.n('bandpass', (h ? 900 : 2100) * q, 900, .1, .2 * m * run, { to, at: .02, d: .035 }); if (m < 1 && chance(.5)) SND.n('bandpass', 1500 * q, 800, .22, .16, { to, d: .07, at: .07 }); } };
    for (const e of ENEMY.L) one(e, e.low ? .55 : .78, e.low ? .6 : .9); for (const m of MEN.L) one(m, .8, 1);
  },
  // пуля в преграду
  imp(k, q, far) {
    if (!this.ok() || far > 70 || G.time < (this.iT || 0)) return; this.iT = G.time + .035; this.init(); const to = this.pt(q.x, q.z, 10), r = rnd(.85, 1.2), n = (t, a, z, d, v, o) => SND.n(t, a * r, z * r, d, v, Object.assign({ to, at: .002 }, o)), s = (a, z, d, v, o) => SND.o('sine', a * r, z * r, d, v, Object.assign({ to, at: .002 }, o));
    const ric = () => { const f = rnd(2300, 3400); s(f, f * .42, .5, .09, { d: .02, at: .02 }); s(f * 1.5, f * .6, .38, .04, { d: .02, at: .02 }); };
    if (k === 'met') { s(1850, 1800, .34, .2); s(2960, 2900, .22, .12); s(4700, 4650, .12, .08); n('bandpass', 3800, 2400, .05, .6); if (chance(.4)) ric(); } else if (k === 'wood') { n('bandpass', 950, 420, .07, 1); s(260, 130, .07, .45); n('highpass', 2600, 2000, .09, .12, { d: .015 }); } else if (k === 'glass') { n('highpass', 4800, 4200, .09, .5); for (let i = 0; i < 7; i++) s(rnd(3200, 6800), 3000, rnd(.05, .14), .09, { d: .03 + i * rnd(.02, .05) }); } else if (k === 'cloth') n('lowpass', 700, 240, .09, .7); else if (k === 'dirt') { n('lowpass', 650, 180, .12, .9); n('bandpass', 1900, 1100, .16, .16, { d: .04, at: .03 }); } else if (k === 'water') { n('bandpass', 900, 2400, .2, .5, { at: .03 }); n('lowpass', 500, 160, .1, .6); } else { n('bandpass', 2100, 1000, .06, .8); n('highpass', 3200, 2600, .12, .14, { d: .03 }); if (chance(.3)) ric(); }
  }
};
const LIVING_G = () => typeof LIVE !== 'undefined' && LIVE.gust || 0;
{
  const upd = SND.upd, step = SND.step, gun = SND.gun, at = SND.at, bus = ECHO.bus, init = ECHO.init, imp = FIGHT.imp;
  SND.upd = function (dt) { upd.call(this, dt); TONE.upd(dt); };
  // шаг: сначала старый мягкий перекат, сверху то, что под ногами, и редкий шорох снаряжения
  SND.step = function (s, v) {
    step.call(this, s, v); const V = v * .17 * (OPT.steps ?? .5) * 2; if (!TONE.ok() || V < .003) return; const n = (t, a, z, d, k, o) => this.n(t, a * rnd(.88, 1.14), z, d, V * k, o), y = YEAR.id();
    if (s === 'grass' || s === 'dirt') { const lit = !TONE.far() && y === 0 && forestK(P.x, P.z) < .56 && W.wet < .5; if (lit) for (let i = 0; i < 4; i++) n('bandpass', rnd(2400, 4600), 1900, .045, rnd(.2, .42), { d: .01 + i * rnd(.018, .034), q: 2, at: .006 }); if (W.wet > .45) n('bandpass', 620, 1500, .11, .4, { d: .05, q: 3, at: .03 }); if (s === 'dirt') for (let i = 0; i < 3; i++) n('highpass', 3400, 2600, .02, .12, { d: .02 + i * rnd(.02, .04) }); if (lit && v > .3 && chance(.035)) { n('bandpass', 1900, 900, .035, 1.5); n('highpass', 3000, 2000, .02, .7, { d: .012 }); } }
    else if (s === 'stone') { n('bandpass', 1750, 1100, .028, .5, { q: 1.5, at: .003 }); for (let i = 0; i < 2; i++) n('highpass', 4200, 3600, .025, .09, { d: .03 + i * .03 }); }
    else if (s === 'wood') { n('lowpass', 210, 90, .13, 1.1, { at: .006 }); if (chance(.13)) { const f = rnd(230, 420); for (let i = 0; i < 4; i++) this.o('sawtooth', f * (1 + i * .04), f * (1.05 + i * .04), .045, V * .16, { d: .05 + i * .045, at: .014 }); } }
    else if (s === 'snow') for (let i = 0; i < 5; i++) n('bandpass', rnd(1500, 2900), 1200, .035, .3, { d: .015 + i * .021, q: 4, at: .01 });
    if (P.running && chance(.6)) n('bandpass', 1300, 800, .12, .16, { d: .06, at: .04 }); if (P.running && P.slots && P.slots() && chance(.25)) n('bandpass', rnd(2600, 3800), 2400, .03, .1, { d: .09, q: 8 });
  };
  // эхо зависит от места: лес рассыпает звук, улица щёлкает от стен
  ECHO.init = function () { init.call(this); if (this.f || !this.v) return; const c = SND.c, mk = (b, g) => { const q = c.createGain(); q.gain.value = g; b.connect(q); q.connect(SND.out); return b; }; this.f = mk(this.mk(2.3, 1.7, [[.09, .35, .3], [.34, .4, .45], [.8, .28, .6]], .11), 1.5); this.s = mk(this.mk(1.5, 2.8, [[.06, .9, .025], [.15, .75, .03], [.27, .5, .05], [.46, .3, .1]], .34), 1.1); };
  ECHO.bus = function () { const b = bus.call(this); if (P.roof || DEEP.on || !this.f) return b; if (CITY.on || TONE.twn()) return this.s; return !TONE.far() && forestK(P.x, P.z) < .5 ? this.f : b; };
  TONE.twn = () => { if (G.time > (TONE.wt || 0)) { TONE.wt = G.time + 1; let n = 0; for (const b of BLD) if (Math.abs(b.x - P.x) < 42 && Math.abs(b.z - P.z) < 42) n++; TONE.tn = n > 4; } return TONE.tn; };
  // выстрел глушит округу на пару секунд и пугает птиц; в комнате бьёт по ушам
  SND.gun = function (k, sil) { gun.call(this, k, sil); if (!TONE.ok()) return; TONE.init(); if (!sil) { TONE.scare(P.x, P.z); TONE.dk = G.time + (P.roof ? 3.4 : 1.6); if (P.roof && !(TONE.eT > G.time)) { TONE.eT = G.time + 1.2; this.o('sine', 3950, 3900, 2.2, .018, { at: .05, d: .08 }); } } };
  SND.at = function (k, x, z) { if (k === 'whiz' && TONE.ok()) { TONE.init(); const to = TONE.pt(x, z, 7); this.n('highpass', 5200, 3000, .018, .8, { to, at: .001 }); this.n('bandpass', 4200, 900, .2, .4, { to, d: .008, q: 5 }); return; } if (/^g_|boom/.test(k) && Math.hypot(x - P.x, z - P.z) < 120) TONE.scare(x, z); return at.call(this, k, x, z); };
  FIGHT.imp = function (o, v, w, pel) { imp.call(this, o, v, w, pel); if (pel && chance(.65)) return; const p = V3(o.x + v.x * w.d, 0, o.z + v.z * w.d); TONE.imp(w.o === 'ground' ? waterD(p.x, p.z) < 0 ? 'water' : 'dirt' : this.last && this.last.k, p, w.d); };
}
