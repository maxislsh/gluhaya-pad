'use strict';
/* Телефон: помощь в прицеливании (ASST), свои места и размер кнопок (LAY), вибрация (HAP), касания (THUMB) */
Object.assign(OPT, { asst: 1, auto: 0, ahold: 0, lf: 0, tsz: 1, tal: 1, hap: 1, asens: 1, ...OPT });

/* ---------- вибрация: Android умеет сам, на айфоне щёлкает только системный переключатель ---------- */
const HAP = {
  t: 0, ios: null,
  init() { if (!TOUCH || navigator.vibrate) return; const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; l.append(i); l.setAttribute('aria-hidden', 'true'); l.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;pointer-events:none'; document.body.append(l); this.ios = l; },
  go(ms) { if (!TOUCH || !OPT.hap || performance.now() < this.t) return; this.t = performance.now() + Math.max(45, ms * 1.4); this.n = (this.n || 0) + 1; try { if (navigator.vibrate) navigator.vibrate(Math.round(ms)); else this.ios?.click(); } catch { } }
};

/* ---------- помощь в прицеливании ---------- */
const ASST = {
  z: null, T: 0, on: false, af: false,
  // все, в кого стоит целиться: сиплые, бандиты, звери
  list() { const L = []; for (const e of ENEMY.L) if (e.st !== 'dead') L.push([e, e.low ? .15 : .75, e.low ? .55 : 1.62]); for (const m of MEN.L) if (m.side === 'raid' && !m.peace && !m.cap && !['dead', 'down', 'gone'].includes(m.st)) L.push([m, .75, m.cr ? 1.1 : 1.62]); if (!DEEP.on) for (const a of FAUNA.L) if (a.st !== 'dead' && a.st !== 'gone' && !a.gone) { const h = KINDS[a.k]?.h || .8; L.push([a, h * .45, h * .85]); } return L; },
  // угол до ближайшей точки тела: по высоте не мешаем целить в голову
  off(q, o) { const e = q[0], dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz) || .01, lo = Math.atan2(e.y + q[1] - o.y, d), hi = Math.atan2(e.y + q[2] - o.y, d); return { d, x: angDiff(P.yaw, Math.atan2(-dx, -dz)), y: clamp(P.pitch, lo, hi) - P.pitch, w: Math.atan(.3 / d) }; },
  pick(cone, max) { const o = P.eye(); let b = null, bs = 1e9; for (const q of this.list()) { const a = this.off(q, o); if (a.d > max || a.d < .3) continue; const r = Math.hypot(a.x, a.y); if (r > cone + a.w) continue; const s = r + a.d * .0012; if (s < bs) { bs = s; b = q; } } if (!b) return null; const e = b[0], v = V3(e.x - o.x, e.y + (b[1] + b[2]) / 2 - o.y, e.z - o.z), l = v.length(), w = rayWorld(o, v.divideScalar(l), l, 1); return w.d < l - .7 ? null : b; },
  step(dt) {
    if (this.af) { this.af = false; if (!THUMB.f) inp.fire = false; } const k = OPT.asst | 0, gun = CAR.on ? CAR.cur === window.BPZ : !!(P.hand && IT[P.hand.id].k === 'gun'), aim = P.aiming || CAR.on, z = cam.fov / OPT.fov, st = aim && !this.on; this.on = aim; if (st) this.sn = .22; this.sn = (this.sn || 0) - dt; if (!G.on || UI.open || P.dead || CAR.on && !gun || P.climb || P.act) { this.z = null; return; }
    if (P.aiming && OPT.asens !== 1) { inp.dx *= OPT.asens; inp.dy *= OPT.asens; } if (!k && !OPT.auto) { this.z = null; return; }
    const snap = this.sn > 0, cone = gun ? (snap ? [0, .13, .27][k] : [0, .065, .13][k]) * Math.max(.35, z) + (OPT.auto ? .02 : 0) : [0, .5, .8][k], max = gun ? 110 : 3.4; if (!gun && !inp.fire) { this.z = null; return; } this.T -= dt; if (this.T < 0 || st || this.z && this.z[0].st === 'dead') { this.T = .1; this.z = this.pick(cone, max); } if (!this.z) return;
    const a = this.off(this.z, P.eye()), r = Math.hypot(a.x, a.y); if (r > cone * 1.4 + a.w) { this.z = null; return; }
    // рядом с целью палец двигает прицел медленнее, но увести его всегда можно
    if (k && r < a.w * 1.6 + .02) { const f = [1, .68, .5][k]; if (inp.dx * a.x <= 0) inp.dx *= f; inp.dy *= f; } const away = -inp.dx * a.x < -.0004 && Math.abs(inp.dx) > .012;
    if (k && (P.aiming || inp.fire || !gun) && !away) { const s = 1 - Math.exp(-dt * (gun ? snap ? 15 : [0, 3.2, 7][k] : 11)), ex = Math.abs(a.x) < a.w * .35 ? 0 : a.x - Math.sign(a.x) * a.w * .35; P.yaw += ex * s; P.pitch = clamp(P.pitch + a.y * s * (gun ? 1 : .5), -1.5, 1.5); }
    if (OPT.auto && gun && (P.aiming || CAR.on) && !snap && Math.abs(a.x) < a.w * .8 && Math.abs(a.y) < .01 + a.w * .3 && a.d < 90 && !(this.z[0] instanceof Object && FAUNA.L.includes(this.z[0]))) { const d = CAR.on ? { auto: 1 } : GST(P.hand); if (d.auto || !P.held) { inp.fire = true; this.af = true; } }
  }
};

/* ---------- свои места кнопок ---------- */
const LAY = {
  F: ['stick', 'tFire', 'tFi2', 'tAim', 'tUse', 'tJump', 'tCr', 'tRel', 'tBash', 'tLl', 'tLr', 'tZm', 'tPal', 'tLt', 'tInv', 'tMap', 'tMenu'], on: false, sel: null, d: null,
  key: () => innerWidth > innerHeight ? 'l' : 'p', get(id) { return OPT.lay?.[this.key()]?.[id] || [0, 0, 1]; },
  apply() { if (!TOUCH) return; for (const id of this.F) { const e = $(id), q = this.get(id), s = q[2] * (id === 'stick' ? 1 : OPT.tsz); e.style.translate = q[0] || q[1] ? `${q[0] * innerWidth}px ${q[1] * innerHeight}px` : ''; e.style.scale = s !== 1 ? s.toFixed(3) : ''; e.style.left = e.style.bottom = ''; } $('touch').style.opacity = this.on || OPT.tal > .98 ? '' : OPT.tal; document.body.classList.toggle('lf', !!OPT.lf); },
  put(id, x, y, s) { const L = OPT.lay = Object.assign({}, OPT.lay), k = this.key(); L[k] = Object.assign({}, L[k], { [id]: [x, y, s] }); this.apply(); },
  open(back) {
    this.back = back; this.on = true; if (!this.e) this.build(); this.cl = ['aimg', 'drive', 'gunr'].filter(c => document.body.classList.contains(c)); document.body.classList.remove('drive', 'gunr'); document.body.classList.add('lay', 'aimg'); $('menu').hidden = true; this.e.hidden = false; $('touch').hidden = false; this.z0 = $('tZm').hidden; $('tZm').hidden = false; this.pick(null); this.apply();
    this.h = v => { if (this.e.contains(v.target)) return; v.preventDefault(); v.stopPropagation(); this.drag(v); }; for (const n of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) document.addEventListener(n, this.h, true);
  },
  build() {
    const e = this.e = document.createElement('div'); e.id = 'layed'; e.innerHTML = '<p>Ведите кнопку пальцем. Коснитесь, чтобы изменить размер.</p><label hidden><span>Размер</span><input type="range" min=".6" max="1.7" step=".05"></label><div><button class="z">Как было</button><button class="m">Зеркально</button><button class="ok pri">Готово</button></div>'; document.body.append(e);
    e.querySelector('.z').onclick = () => { const L = Object.assign({}, OPT.lay); delete L[this.key()]; OPT.lay = L; this.pick(null); this.apply(); }; e.querySelector('.m').onclick = () => this.mirror(); e.querySelector('.ok').onclick = () => this.close(); e.querySelector('input').oninput = v => { if (!this.sel) return; const q = this.get(this.sel); this.put(this.sel, q[0], q[1], +v.target.value); this.keep(this.sel); };
  },
  // для левши: стик справа, огонь слева
  mirror() { for (const id of this.F) { const r = $(id).getBoundingClientRect(); if (!r.width) continue; const q = this.get(id), c = r.left + r.width / 2; this.put(id, q[0] + (innerWidth - 2 * c) / innerWidth, q[1], q[2]); } this.pick(null); },
  pick(id) { if (this.sel) $(this.sel).classList.remove('sel'); this.sel = id; const l = this.e.querySelector('label'); l.hidden = !id; if (id) { $(id).classList.add('sel'); l.lastChild.value = this.get(id)[2]; } },
  // кнопка не уходит за край экрана
  keep(id) { const r = $(id).getBoundingClientRect(), q = this.get(id), m = 4; let x = 0, y = 0; if (r.left < m) x = m - r.left; else if (r.right > innerWidth - m) x = innerWidth - m - r.right; if (r.top < m) y = m - r.top; else if (r.bottom > innerHeight - m) y = innerHeight - m - r.bottom; if (x || y) this.put(id, q[0] + x / innerWidth, q[1] + y / innerHeight, q[2]); },
  drag(v) {
    if (v.type === 'pointerdown') { if (this.d) return; let b = null, bd = 1e9; for (const id of this.F) { const e = $(id); if (!e.offsetWidth) continue; const r = e.getBoundingClientRect(), d = Math.hypot(v.clientX - r.left - r.width / 2, v.clientY - r.top - r.height / 2); if (d < Math.max(30, r.width * .6) && d < bd) { bd = d; b = id; } } this.pick(b); if (b) { HAP.go(8); this.d = { id: v.pointerId, b, x: v.clientX, y: v.clientY, q: this.get(b) }; } return; }
    const d = this.d; if (!d || v.pointerId !== d.id) return; if (v.type === 'pointermove') this.put(d.b, d.q[0] + (v.clientX - d.x) / innerWidth, d.q[1] + (v.clientY - d.y) / innerHeight, d.q[2]); else { this.keep(d.b); this.d = null; }
  },
  close() { for (const n of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) document.removeEventListener(n, this.h, true); this.pick(null); this.on = false; this.d = null; document.body.classList.remove('lay', 'aimg'); document.body.classList.add(...this.cl); $('tZm').hidden = this.z0; this.e.hidden = true; $('touch').hidden = true; this.apply(); store.set('opt', OPT); $('menu').hidden = false; this.back(); }
};

/* ---------- касания ---------- */
const THUMB = {
  f: 0, lk: false,
  IC: { gun: '<circle cx="12" cy="12" r="6.500"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/>', melee: '<path d="M4 20l4-4M6.500 13.500l4 4M9 15L19.500 4.500 20 4l-1 5L11 17"/>', thr: '<circle cx="11" cy="14" r="7"/><path d="M13 7V4h4M17 4q3 0 3 3"/>', fist: '<path d="M6 11V8a2 2 0 014 0V7a2 2 0 014 0v1a2 2 0 014 0v6q0 6-6 6t-7-5l-1-3q0-2 2-1l3 2"/>' },
  unlock() { if (!this.lk) return; this.lk = false; inp.tx = inp.ty = 0; $('stick').classList.remove('lock'); $('stick').firstElementChild.style.transform = ''; LAY.apply(); },
  ev() {
    HAP.init(); LAY.apply(); addEventListener('resize', () => LAY.apply()); const st = $('stick'), kn = st.firstElementChild; let sid = null, lid = null, lx, ly;
    const mv = e => { const r = st.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), l = Math.max(1, Math.hypot(x, y)); inp.tx = x / l; inp.ty = -y / l; kn.style.transform = `translate(${inp.tx * 40}px,${-inp.ty * 40}px)`; const k = y < -1.75 && Math.abs(x) < 1.1; if (k !== this.pre) { this.pre = k; st.classList.toggle('lock', k); if (k) HAP.go(10); } };
    // стик всплывает под пальцем на своей половине экрана
    canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || !G.on || UI.open) return; const h = (st.offsetLeft + st.offsetWidth / 2) / innerWidth + LAY.get('stick')[0], side = h > .5 ? e.clientX > innerWidth * .58 : e.clientX < innerWidth * .42; if (side && sid === null && e.clientY > innerHeight * .3) { this.unlock(); sid = e.pointerId; const w = st.offsetWidth, W_ = w * LAY.get('stick')[2]; st.style.translate = ''; st.style.left = clamp(e.clientX, W_ / 2 + 4, innerWidth - W_ / 2 - 4) - w / 2 + 'px'; st.style.bottom = clamp(innerHeight - e.clientY, W_ / 2 + 4, innerHeight) - w / 2 + 'px'; mv(e); } else if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY; } });
    addEventListener('pointermove', e => { if (e.pointerId === sid) mv(e); else if (e.pointerId === lid) { const k = .0052 * OPT.sens * cam.fov / OPT.fov; inp.dx += (e.clientX - lx) * k; inp.dy += (e.clientY - ly) * k; lx = e.clientX; ly = e.clientY; } });
    const up = e => { if (e.pointerId === sid) { sid = null; if (this.pre && G.on && !UI.open) { this.lk = true; inp.tx = 0; inp.ty = 1; kn.style.transform = 'translate(0,-40px)'; if (!G.did.lkr) { G.did.lkr = 1; UI.toast('Бег держится сам. Коснитесь стика, чтобы остановиться.'); } } else { inp.tx = inp.ty = 0; kn.style.transform = ''; st.classList.remove('lock'); LAY.apply(); } this.pre = false; } if (e.pointerId === lid) lid = null; if (this.ids.delete(e.pointerId) && !this.ids.size) { this.f = 0; inp.fire = false; } if (e.pointerId === this.aid) { this.aid = null; inp.aim = false; } };
    this.ids = new Set(); addEventListener('pointerup', up); addEventListener('pointercancel', up); const B = (id, f) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); $(id).releasePointerCapture?.(e.pointerId); HAP.go(8); f(e); }), look = e => { if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY; } };
    for (const id of ['tFire', 'tFi2']) B(id, e => { this.ids.add(e.pointerId); this.f = 1; inp.fire = true; look(e); });
    B('tAim', e => { if (OPT.ahold && !CAR.on) { inp.aim = true; this.aid = e.pointerId; } else inp.aim = !inp.aim; if (inp.aim) this.unlock(); look(e); });
    for (const [b, k] of [['tUse', 'KeyF'], ['tJump', 'Space'], ['tBash', 'KeyV'], ['tCr', 'KeyC'], ['tRel', 'KeyR'], ['tLt', 'KeyL'], ['tInv', 'KeyI'], ['tMap', 'KeyM'], ['tMenu', 'KeyP'], ['tPal', 'KeyH']]) B(b, () => { inp.hits[k] = true; }); for (const [b, s] of [['tLl', -1], ['tLr', 1]]) B(b, () => { TAC.tch = TAC.tch === s ? 0 : s; }); B('tZm', () => TAC.zcyc()); $('prompt').addEventListener('pointerdown', () => { HAP.go(8); inp.hits.KeyF = true; });
  },
  // вид кнопок по обстановке: что в руке, пуст ли магазин, есть ли что взять
  tick() {
    if (this.lk && (UI.open || P.dead || P.swim)) this.unlock(); const it = P.hand, k = CAR.on ? 'gun' : it ? IT[it.id].k : 'fist', q = this.IC[k] ? k : 'fist'; if (q !== this.q) { this.q = q; for (const id of ['tFire', 'tFi2']) $(id).firstElementChild.innerHTML = this.IC[q]; }
    const g = k === 'gun' && !CAR.on, w = g && GST(it), low = g && P.rel <= 0 && (it.j || it.a <= Math.floor(w.mag * .2) && it.a < w.mag); if (low !== this.lo) { this.lo = low; $('tRel').classList.toggle('hot', !!low); } const u = !$('prompt').hidden; if (u !== this.u) { this.u = u; $('tUse').classList.toggle('hot', u); } const a = inp.aim && g; if (a !== this.a) { this.a = a; $('tAim').classList.toggle('hot', !!a); }
  },
  menu(back) {
    const s = () => { store.set('opt', OPT); LAY.apply(); }, re = () => this.menu(back), seg = (n, L, k) => ['seg', n, L, () => OPT[k] | 0, i => { OPT[k] = i; s(); if (k === 'hap' && i) HAP.go(30); }];
    UI.menu('Телефон', [['b', 'Расставить кнопки', () => LAY.open(re), 1], seg('Помощь в прицеливании', ['Выкл', 'Обычная', 'Сильная'], 'asst'), seg('Стрелять самому', ['Нет', 'В прицеле'], 'auto'), seg('Кнопка прицела', ['Нажать', 'Держать'], 'ahold'), seg('Второй огонь слева', ['Нет', 'Есть'], 'lf'), ['rng', 'Скорость взгляда', .3, 2.5, OPT.sens, v => { OPT.sens = v; s(); }], ['rng', 'Скорость в прицеле', .3, 2, OPT.asens, v => { OPT.asens = v; s(); }], ['rng', 'Размер кнопок', .75, 1.35, OPT.tsz, v => { OPT.tsz = v; s(); }], ['rng', 'Яркость кнопок', .25, 1, OPT.tal, v => { OPT.tal = v; s(); }], seg('Вибрация', ['Выкл', 'Вкл'], 'hap'), ['b', 'Готово', back, 1]]);
  }
};
if (TOUCH) {
  const s0 = P.step; P.step = function (dt) { ASST.step(dt); THUMB.tick(); return s0.call(this, dt); };
  const h0 = P.hurt; P.hurt = function (d, o) { const a = this.hp; const r = h0.call(this, d, o); if (this.hp < a - 2) HAP.go(clamp(20 + d, 25, 70)); return r; };
  const k0 = FIGHT.shake; FIGHT.shake = function (k) { HAP.go(clamp(k * 60, 12, 90)); return k0.call(this, k); };
  const g0 = WEAP.shoot; WEAP.shoot = function (d) { HAP.go(clamp(8 + d.kick * 160, 10, 32)); return g0.call(this, d); };
  const m0 = UI.menu; UI.menu = function (t, R, l) { if (t === 'Настройки') { R = R.map(r => r[1] === 'Графика и кадры' ? [r, ['b', 'Телефон: кнопки и прицел', () => THUMB.menu(() => UI.set())]] : r[1] === 'Чувствительность мыши' ? [] : [r]).flat(); } else if (t === 'Пауза') { R = R.slice(); R.splice(R.findIndex(r => r[1] === 'Настройки') + 1, 0, ['b', 'Телефон', () => THUMB.menu(() => UI.pause())]); } return m0.call(this, t, R, l); };
}
