'use strict';
/* Бой: виды патронов и пробитие, бронежилеты, выглядывание из-за угла, дыхание и прицелы, заклинивание, оружейный стол */
/* pen: какую броню и доски берёт, dm: множитель урона, sl: одна пуля вместо дроби */
const AMD = { a9: { pen: .3, dm: 1, n: 'обычные' }, a12: { pen: .1, dm: 1, n: 'картечь' }, a7: { pen: .75, dm: 1, n: 'обычные' }, a5: { pen: .5, dm: 1, n: 'обычные' }, a9p: { pen: .6, dm: .88, n: 'бронебойные' }, a9x: { pen: .1, dm: 1.4, n: 'экспансивные' }, a5p: { pen: .85, dm: .9, n: 'бронебойные' }, a5x: { pen: .2, dm: 1.4, n: 'экспансивные' }, a7p: { pen: 1, dm: .95, n: 'бронебойные' }, a7x: { pen: .4, dm: 1.35, n: 'экспансивные' }, a12s: { pen: .5, dm: 1, sl: 1, n: 'пули' } };
Object.assign(IT, {
  a9p: { n: 'Бронебойные 9 мм', cal: 'a9', s: 1, k: 'ammo', ic: 'ammo2', c: '#2d2f33', max: 40, d: 'Пробивают лёгкий бронежилет, но ранят слабее' }, a9x: { n: 'Экспансивные 9 мм', cal: 'a9', s: 1, k: 'ammo', ic: 'ammo2', c: '#c8402c', max: 40, d: 'Раскрываются в теле: урон выше на 40%. Броня их держит' },
  a5p: { n: 'Бронебойные 5,45', cal: 'a5', s: 1, k: 'ammo', ic: 'ammo2', c: '#2d2f33', max: 60, d: 'Берут и тяжёлый бронежилет, и двери' }, a5x: { n: 'Экспансивные 5,45', cal: 'a5', s: 1, k: 'ammo', ic: 'ammo2', c: '#c8402c', max: 60, d: 'Для тех, кто без брони: урон выше на 40%' },
  a7p: { n: 'Бронебойные 7,62', cal: 'a7', s: 1, k: 'ammo', ic: 'ammo2', c: '#2d2f33', max: 25, d: 'Проходят любую броню, доски и человека за ними' }, a7x: { n: 'Охотничьи 7,62', cal: 'a7', s: 1, k: 'ammo', ic: 'ammo2', c: '#c8402c', max: 25, d: 'Мягкая пуля на крупного зверя: урон выше на треть' }, a12s: { n: 'Пули 12 калибра', cal: 'a12', s: 1, k: 'ammo', ic: 'ammo2', c: '#3f6f9a', max: 24, d: 'Одна тяжёлая пуля вместо картечи: бьёт точно и далеко' },
  vest1: { n: 'Лёгкий бронежилет', s: 3, k: 'wear', slot: 'vest', ic: 'vestm', c: '#2f3530', warm: 2, pr: .6, dur: 60, d: 'Держит пистолетные пули и картечь. Изнашивается от попаданий' }, vest2: { n: 'Тяжёлый бронежилет', s: 5, k: 'wear', slot: 'vest', ic: 'vestm', c: '#4d5638', warm: 3, pr: .78, dur: 110, cap: 4, d: 'Плиты спереди и сзади, четыре подсумка' },
  plate: { n: 'Броневая плита', s: 2, k: 'misc', ic: 'platem', c: '#5a605c', d: 'Возвращает бронежилету защиту. Наденьте жилет и примените' }, gpart: { n: 'Детали оружия', s: 1, k: 'misc', ic: 'gpartm', c: '#5b6266', max: 5, d: 'Нужны на верстаке: полный ремонт и бронебойные патроны. Получаются, если разобрать лишний ствол' }, opt9: { n: 'Дальний прицел 3–10×', s: 1, k: 'att', ic: 'opt9m', c: '#1d2022', slot: 'top', d: 'Для карабина. Кратность меняется колесом мыши' }
});
for (const k in IT) IT[k].id = k; ATT.at.rifle.top = [0, .088, -.19]; ATT.only.opt9 = ['rifle']; ATT.only.dot = ['pistol', 'shot', 'auto'];
Object.assign(PRICE, { a9p: 14, a9x: 11, a5p: 20, a5x: 14, a7p: 20, a7x: 14, a12s: 12, vest1: 45, vest2: 110, plate: 24, gpart: 14, opt9: 60 });
TAB.gun.push(['a9p', 2, 2], ['a9x', 2.5], ['a5p', 2, 3], ['a12s', 3], ['vest1', 1.6, 2], ['gpart', 2]); TAB.mil.push(['a5p', 2.5], ['a7p', 2, 2], ['a5x', 2], ['vest1', 1.6], ['vest2', .7, 3], ['plate', 1.6], ['gpart', 1.5], ['opt9', .5, 2]); TAB.hunt.push(['a7x', 4], ['a12s', 5], ['opt9', .6]); TAB.tool.push(['gpart', 1.5]);
const RV = [{ shirt: '#7a745e', pants: '#3f4238', hair: '#2a2018', stubble: 1, vest: '#22261f', hat: 'cap', hatc: '#2c3028' }, { shirt: '#6b6a5c', pants: '#33372e', hair: '#1f1814', beard: 1, vest: '#39422a', hvy: 1, hat: 'bandana', hatc: '#20241c' }].map(o => Object.assign({ skin: '#bd8d70', shoe: '#231f1c', sleeve: 1, eye: 1 }, o));

Object.assign(MODEL, {
  ammo2(M, c, m, w, s, id) { this.ammo(M, c, m, w, s, IT[id].cal); M.box(-.02, .03, 0, .05, .0605, .0795, c, 26, { up: 1 }); M.box(-.02, .0305, 0, .034, .0615, .0801, col('#e6dcc0'), 26, { up: 1 }); M.box(-.02, .031, 0, .024, .062, .0806, c, 26, { up: 1 }); },
  vestm(M, c, m, w, s, id) { const d = c.clone().multiplyScalar(.72), h = id === 'vest2'; M.rb(0, .045, .02, .33, .085, .36, c, 8, { w: .02, p: 6 }); for (const q of [-1, 1]) { M.rb(q * .1, .04, -.2, .065, .06, .14, c, 8, { w: .02, p: 5 }); M.rb(q * .172, .04, .08, .03, .06, .2, d, 8, { w: .02, p: 5 }); } for (let i = 0; i < (h ? 3 : 2); i++) { const x = (i - (h ? 1 : .5)) * .105; M.rb(x, .1, .105, .088, .042, .12, d, 8, { w: .02, p: 6 }); M.rb(x, .122, .06, .09, .012, .045, c, 8, { p: 8 }); M.lat([[0, .003], [.006, .002], [.007, 0]], GM.bk, 11, { n: 10, x, y: .129, z: .066 }); } for (let i = 0; i < 3; i++) M.box(0, .089, -.03 - i * .03, .27, .006, .013, d, 8); if (h) M.rb(0, .092, -.1, .2, .02, .05, col('#3a4030'), 8, { p: 7 }); },
  platem(M, c) { M.ext([[-.14, 0], [.11, 0], [.14, .012], [.14, .02], [.11, .022], [-.14, .022]], 0, .23, c, 6, { b: .004 }); M.box(0, .0235, .02, .12, .002, .05, col('#c9b888'), 26); for (const s of [-1, 1]) M.box(s * .085, .0232, 0, .008, .002, .25, col('#2a2d2b'), 14); },
  gpartm(M, c) { M.box(0, .006, 0, .17, .012, .12, col('#4a4d3a'), 8); M.cyl([-.05, .022, -.05], [-.05, .022, .05], .011, .011, GM.st, 11, 14); M.cyl([-.05, .022, .02], [-.026, .022, .03], .004, .004, GM.st, 11, 8); M.tube(Array.from({ length: 40 }, (_, i) => { const a = i / 39 * TAU * 7; return [.0 + Math.cos(a) * .008, .021 + Math.sin(a) * .008, -.045 + i * .0024]; }), .0014, GM.st, 11, 5); M.ext([[.0, .012], [.05, .012], [.05, .024], [.03, .028], [.0, .024]], .045, .02, c, 6, { b: .001 }); M.cyl([.05, .018, -.04], [.05, .018, -.01], .005, .005, GM.bl, 6, 10); },
  opt9m(M, c) { const r = .027; M.cyl([0, 0, .03], [0, 0, 0], .0222, r, c, 6, 20, false); M.cyl([0, 0, 0], [0, 0, -.075], r, r, c, 6, 20, false); M.cyl([0, 0, -.075], [0, 0, -.07], r, .023, GM.bk, 14, 20, false); M.cyl([0, 0, -.068], [0, 0, -.069], .0235, .0235, col('#2a1d38'), 9, 20); M.cyl([0, 0, .16], [0, 0, .195], .0195, .0215, c, 6, 20, false); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; M.box(Math.cos(a) * .0212, Math.sin(a) * .0212, .178, .003, .003, .03, GM.bk, 14); } M.cyl([0, .022, .16], [0, .04, .16], .012, .012, c, 6, 14); }
});
/* ---------- патроны ---------- */
const AMMO = {
  kinds: c => Object.keys(AMD).filter(k => (IT[k].cal || k) === c), of: it => it.t || IT[it.id].am, sum(c) { return this.kinds(c).reduce((s, k) => s + P.count(k), 0); },
  want(it) { const c = IT[it.id].am, t = this.of(it); return it.pt && P.count(it.pt) ? it.pt : P.count(t) ? t : this.kinds(c).find(k => P.count(k)) || null; },
  // перезарядка закончилась
  done(it, d) { if (it.j) { it.j = 0; UI.hud(); return; } const t = this.of(it), w = this.wt && P.count(this.wt) ? this.wt : this.want(it); if (!w) return UI.hud(); if (w !== t) { if (it.a > 0) give2(t, it.a); it.a = 0; if (w === IT[it.id].am) delete it.t; else it.t = w; } const n = Math.min(d.mag - it.a, P.count(w)); if (n > 0) { P.take(w, n); it.a += n; } UI.hud(); },
  load(it, k) { it.pt = k; if (P.hand !== it) P.equip(it); UI.close(); P.rel = 0; setTimeout(() => WEAP.reload(), 60); },
  next() { const it = P.hand, d = it && IT[it.id]; if (!d || d.k !== 'gun' || P.rel > 0) return; const L = this.kinds(d.am).filter(k => P.count(k) || k === this.of(it)), i = L.indexOf(this.of(it)); if (L.length < 2) return UI.toast('Других патронов к этому стволу с собой нет.'); it.pt = L[(i + 1) % L.length]; UI.toast('Заряжаю: ' + IT[it.pt].n.toLowerCase() + '.'); WEAP.reload(); },
  look() { const it = P.hand, d = it && IT[it.id]; if (!d || d.k !== 'gun') return; const w = Math.round(ATT.wear(it)); SND.play('click'); HANDS.kick.r += .12; UI.toast(`${d.n}: состояние ${w}%${w < 50 ? ', может заклинить' : ''}. Заряжены ${AMD[this.of(it)].n}, ${it.a} из ${GST(it).mag}.`); }
};
{ const st = GST0 => it => { const d = IT[it.id]; if (d.k !== 'gun') return GST0(it); const k = (it.t || '') + (it.m ? 'm' : ''), b = GST0(it), C = b.vr || (b.vr = {}); if (C[k]) return C[k]; const o = C[k] = Object.assign({}, b), A = AMD[it.t || d.am]; o.pen = A.pen; o.dmg *= A.dm; o.zr = ATT.has(it, 'opt9') ? [3, 10] : ATT.has(it, 'pso') ? [2, 6] : d.zoom ? [2, 5] : null; if (ATT.has(it, 'opt9')) { o.zoom = 6; o.sp *= .7; } if (A.sl) { o.pel = 0; o.dmg = 150; o.sp = .011; } if (it.m && o.auto) { o.auto = 0; o.sp *= .75; } return o; }; GST = st(GST); }
WEAP.reload = function () {
  const it = P.hand, d = it && GST(it); if (!d || d.k !== 'gun' || P.rel > 0) return; if (it.j) { P.rel = it.j === 2 ? 1.9 : .75; SND.play('reload'); HANDS.kick.r += .1; return; } const w = AMMO.want(it); if (it.a >= d.mag && (!w || w === AMMO.of(it) || !it.pt)) return; if (!w) return UI.toast('Нет подходящих патронов: ' + IT[d.am].n.toLowerCase() + '.', 'bad'); AMMO.wt = w; P.rel = d.rel * LIMB.slow(); SND.play('reload');
};
/* ---------- полёт пули: броня, двери, тонкие доски, человек за человеком ---------- */
const BALL = {
  fire(d, o, sp) {
    for (let i = 0; i < (d.pel || 1); i++) {
      const v = P.dir(); v.x += rnd(-1, 1) * sp; v.y += rnd(-1, 1) * sp; v.z += rnd(-1, 1) * sp; v.normalize(); const p = o.clone(); let left = 260, k = 1, was = null;
      for (let n = 0; n < 5 && left > 0; n++) {
        const w = rayWorld(p, v, left), e = ENEMY.ray(p, v, w.d); let adv;
        if (e) { if (e.z === was) break; was = e.z; const f = d.pel ? smooth(38, 8, e.d) : 1, q = p.clone().addScaledVector(v, e.d); e.z.hit(this.plate(e, d.dmg * f * k * (e.head ? 2.8 : e.leg ? .6 : 1), d.pen, q), v, e); SKILL.add('gun', d.pel ? .15 : e.head ? 1.2 : .7); FX.blood(q, v); if (d.pel || d.pen < .7) break; adv = e.d + .5; k *= .55; }
        else if (w.o) { FX.puff(p.clone().addScaledVector(v, w.d), w.o === 'ground' ? '#6b5a42' : '#a89b80'); if (w.o === 'ground') break; if (w.o.door && !w.o.door.lk && chance(.4)) hitDoor(w.o.door, .5); const th = w.o.t === 0 ? 2 * Math.min(w.o.hw, w.o.hd, (w.o.y1 - w.o.y0) / 2) : 9, need = w.o.door && !w.o.door.lk ? .25 : th < .1 ? .45 : th < .17 ? .8 : 9; if (d.pel || d.pen < need) break; adv = w.d + th + .12; k *= need < .3 ? .8 : .6; } else break;
        p.addScaledVector(v, adv); left -= adv;
      }
    }
  },
  // бронежилет врага: пробит или нет
  plate(e, D, pen) {
    const z = e.z; if (e.head || e.leg) return D; if (!z.kind && z.K && z.K.arm) return D * lerp(1, 1 / z.K.arm, smooth(.45, .9, pen)); if (!(z.av > 0) || e.arm) return D; if (pen >= z.ac) { z.av -= D * .25; return D * .92; } z.av -= D * .45; SND.at('click', z.x, z.z); if (!G.did.vst) { G.did.vst = 1; UI.toast('Бронежилет удержал пулю. Цельтесь в голову и ноги или заряжайте бронебойные' + (TOUCH ? '.' : ': клавиша B.')); } return D * .28;
  }
};
/* ---------- свой бронежилет ---------- */
const VEST = {
  pr(v) { const K = IT[v.id]; return v.d > 0 ? K.pr * (.4 + .6 * v.d / K.dur) : 0; }, full: v => Math.round(100 * v.d / IT[v.id].dur),
  take(d, o) {
    if (o.raw) return d; const v = P.eq && P.eq.vest, gun = /пуля/.test(o.why || ''); if (gun && !o.z && chance(.62)) o.z = 'body'; if (!v || !(v.d > 0) || o.z && o.z !== 'body') return d; if (!gun) { if (o.z !== 'body' && !chance(.4)) return d; v.d = Math.max(0, v.d - d * .25); return d * (o.why === 'взрыв' ? .5 : .65); }
    const e = this.pr(v); v.d = Math.max(0, v.d - d * .7); SND.play('hitw'); if (o.bl) o.bl *= .3; if (v.d <= 0) UI.toast('Бронежилет разбит и больше не держит. Нужна плита.', 'bad'); return d * (1 - e);
  },
  fix(it) { const v = P.eq.vest; if (!v) return UI.toast('Сначала наденьте бронежилет.', 'bad'); if (v.d >= IT[v.id].dur * .97) return UI.toast('Бронежилет и так цел.'); P.doing('Меняю плиту', 4, () => { v.d = Math.min(IT[v.id].dur, v.d + 60); P.take1(it); UI.toast('Бронежилет цел на ' + this.full(v) + '%.'); }); }
};
/* ---------- корпус: наклон, дыхание, кратность ---------- */
const TAC = {
  l: 0, x: 0, y: 0, z: 0, tch: 0, br: 0,
  /* E и действие, и наклон вправо: в прицеле или когда рядом нечего трогать, наклон сразу; иначе короткое нажатие действует, удержание наклоняет */
  ln: 0, e0: 0, tap(h) {
    const k = inp.keys.KeyE, free = !CAR.on && !P.swim && !P.climb && !P.act && !BASE.mode; if (h) { if (!k || !free) return !P.aiming || !free; this.e0 = 0; if (P.aiming || !USE.find()) this.ln = 1; else { this.ln = 0; this.e0 = performance.now(); } return false; }
    if (!k) { const a = this.e0; this.e0 = 0; this.ln = 0; return a > 0; } if (this.e0 && performance.now() - this.e0 > 220) { this.e0 = 0; this.ln = 1; } return false;
  },
  step(dt) {
    const k = inp.keys, aim = P.aiming, ok = G.on && !UI.open && !P.running && !P.climb && !CAR.on && !P.swim && !P.act && !BASH.fin && !BASE.mode; if (!aim) this.tch = 0; if (UI.open) this.e0 = 0; let w = ok ? (k.KeyX || this.ln && k.KeyE ? 1 : 0) - (k.KeyQ ? 1 : 0) || this.tch : 0;
    const c = Math.cos(P.yaw), s = Math.sin(P.yaw); if (w) { const d = rayWorld(V3(P.x, P.y + P.h, P.z), V3(c * w, 0, -s * w), .8).d; w *= clamp((d - .24) / .46, 0, 1); } P.lean = this.l = Math.abs(w - this.l) < .003 ? w : damp(this.l, w, 11, dt); this.x = c * this.l * .46; this.z = -s * this.l * .46; this.y = Math.abs(this.l) * .09;
    if (!UI.open) { if (hit('KeyB')) AMMO.next(); if (hit('KeyN')) AMMO.look(); if (hit('KeyZ')) this.mode(); }
    this.sway(dt, aim);
  },
  mode() { const it = P.hand; if (!it || !IT[it.id].auto) return; it.m = it.m ? 0 : 1; SND.play('click'); UI.toast(it.m ? 'Огонь одиночными: точнее на четверть.' : 'Огонь очередями.'); UI.hud(); },
  zm(it, w) { return w.zr ? clamp(it.z || w.zoom, w.zr[0], w.zr[1]) : w.zoom; },
  wheel(dy) { const it = P.hand, w = it && GST(it); if (!P.aiming || !w || !w.zr) return false; const z = this.zm(it, w); it.z = clamp(z * (dy < 0 ? 1.18 : 1 / 1.18), w.zr[0], w.zr[1]); SND.play('click'); return true; },
  zcyc() { const it = P.hand, w = it && GST(it); if (!w || !w.zr) return; const z = this.zm(it, w); it.z = z > w.zr[1] * .9 ? w.zr[0] : Math.min(w.zr[1], z * 1.6); SND.play('click'); },
  // ствол слегка гуляет; задержка дыхания почти останавливает его, но тратит силы
  sway(dt, aim) {
    if (!aim) { this.sw = null; this.hold = 0; this.br = Math.max(0, this.br - dt); return; } const w = GST(P.hand); if (this.br > 0) this.br -= dt; this.hold = !TOUCH && inp.run && this.br <= 0 && P.st > 2 ? 1 : 0; if (this.hold) { P.st = Math.max(0, P.st - dt * 25); if (P.st <= 2) { this.br = 3; this.hold = 0; } if (!G.did.brt) G.did.brt = 1; }
    this.q = damp(this.q ?? 1, this.hold ? .06 : (P.cr ? .6 : 1) * (P.st < 25 || this.br > 0 ? 1.8 : 1) * (P.spd > .6 ? 1.6 : 1) * (1 - .1 * SKILL.lv('gun')) * (TOUCH ? .5 : 1), this.hold ? 6 : 3, dt); const T = G.time, a = (w.zoom ? .0042 : .0026) * this.q, o = this.sw || [0, 0], n = [(Math.sin(T * 1.13) + Math.sin(T * 2.37 + 1) * .45) * a, (Math.sin(T * 1.61 + 2) * .8 + Math.sin(T * 3.1) * .3) * a]; if (this.sw) { P.yaw += n[0] - o[0]; P.pitch = clamp(P.pitch + n[1] - o[1], -1.5, 1.5); } this.sw = n;
  },
  hud(sc) { const e = $('scope'); if (!e.firstChild) e.innerHTML = '<i></i><b></b><span></span>'; if (sc) { const w = GST(P.hand), z = this.zm(P.hand, w); e.children[1].textContent = z.toFixed(1).replace('.', ',') + '×'; e.children[2].textContent = TOUCH || (G.did.brt || 0) > 5 ? '' : this.br > 0 ? 'Отдышитесь' : 'Shift: задержать дыхание. Колесо: кратность'; } const a = P.aiming, q = document.body.classList; if (TOUCH && this.ta !== a) { this.ta = a; q.toggle('aimg', !!a); } if (TOUCH) $('tZm').hidden = !(a && GST(P.hand).zr); }
};
/* ---------- оружейный стол ---------- */
const TABLE = {
  y: .5, S: [760, 300],
  snap(it) {
    if (!this.sc) { const s = this.sc = new THREE.Scene(), h = new THREE.HemisphereLight(0xdfe6ea, 0x5a5044, .95), k = new THREE.DirectionalLight(0xfff0d8, 1.7), r = new THREE.DirectionalLight(0x9fb8cc, .7); k.position.set(-2, 4, 3); r.position.set(3, 1, -2); this.g = new THREE.Group(); s.add(h, k, r, this.g); this.c = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 20); this.rt = new THREE.WebGLRenderTarget(...this.S); this.rt.texture.encoding = THREE.sRGBEncoding; this.px = new Uint8Array(this.S[0] * this.S[1] * 4); }
    const [w, h] = this.S, m = ATT.mesh(it), g = this.g; g.clear(); g.add(m); const b = new THREE.Box3().setFromObject(m), c = b.getCenter(V3()); m.position.sub(c); if (m.red) m.red.visible = false; g.rotation.set(.12, Math.PI / 2 + this.y - .5, 0, 'YXZ'); const L = (b.max.z - b.min.z) / 2 * 1.12, a = Math.max(L, .24); this.c.left = -a; this.c.right = a; this.c.top = a * h / w; this.c.bottom = -a * h / w; this.c.position.set(0, 0, 5); this.c.updateProjectionMatrix(); this.c.updateMatrixWorld();
    const oc = R3.getClearColor(new THREE.Color()), oa = R3.getClearAlpha(), sh = R3.shadowMap.autoUpdate, ui = W.uIn.value; W.uIn.value = 1; R3.shadowMap.autoUpdate = false; R3.setClearColor(0, 0); R3.setRenderTarget(this.rt); R3.clear(); R3.render(this.sc, this.c); R3.readRenderTargetPixels(this.rt, 0, 0, w, h, this.px); R3.setRenderTarget(null); R3.setClearColor(oc, oa); R3.shadowMap.autoUpdate = sh; W.uIn.value = ui;
    const e = $('tbl_c'); if (!e) return; const q = e.getContext('2d'), D = q.createImageData(w, h); for (let y = 0; y < h; y++) D.data.set(this.px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); q.putImageData(D, 0, 0);
  },
  st(it) { const d = GST(it); return [['Урон', d.dmg * (d.pel || 1) / 220, Math.round(d.dmg) + (d.pel ? ' × ' + d.pel : '')], ['Пробитие', d.pen, Math.round(d.pen * 100)], ['Точность', 1 - Math.min(1, d.sp / .045), Math.round(100 - Math.min(1, d.sp / .045) * 100)], ['Отдача', d.kick / .065, Math.round(d.kick / .065 * 100)], ['Громкость', d.v / 135, d.v + ' м'], ['Магазин', d.mag / 45, d.mag], ['Состояние', ATT.wear(it) / 100, Math.round(ATT.wear(it)) + '%']]; },
  open(it, back) {
    const L = P.inv.filter(i => IT[i.id].k === 'gun'); it = it && L.includes(it) ? it : L.includes(P.hand) ? P.hand : L[0]; if (!it) return UI.toast('Положите в рюкзак оружие, с которым будете работать.', 'bad'); this.it = it; if (back) this.back = back; UI.menu('Оружейный стол', []); const d = IT[it.id], A = ATT.at[it.id], again = () => this.open(this.it), B = $('mb'), S = this.st(it);
    B.innerHTML = `<div id="tbl">${L.length > 1 ? `<div class="seg">${L.map((g, i) => `<button data-g="${i}" class="${g === it ? 'on' : ''}">${IT[g.id].n}</button>`).join('')}</div>` : ''}<canvas id="tbl_c" width="${this.S[0]}" height="${this.S[1]}"></canvas><div class="bars">${S.map(([n, v, t]) => `<div><span>${n}</span><i><u style="width:${clamp(v, 0, 1) * 100}%"></u></i><b>${t}</b></div>`).join('')}</div><div class="slots">${Object.keys(A).map(s => { const on = (it.at || []).find(a => IT[a].slot === s), have = [...new Set(P.inv.filter(a => IT[a.id].slot === s && ATT.fits(a.id, it.id)).map(a => a.id))]; return `<div><em>${ATT.sn[s]}</em>${on ? `<button data-x="${on}" class="on">${IT[on].n}<small>снять</small></button>` : ''}${have.filter(a => a !== on).map(a => `<button data-p="${a}">${IT[a].n}<small>поставить</small></button>`).join('')}${!on && !have.length ? '<span>пусто</span>' : ''}</div>`; }).join('')}</div></div>`;
    const add = (n, f, c) => { const b = document.createElement('button'); b.textContent = n; b.onclick = f; if (c) b.className = 'pri'; B.append(b); }, w = ATT.wear(it), work = (n, t, f) => { UI.close(); P.doing(n, t, () => { f(); UI.hud(); if (!P.dead) this.open(P.inv.includes(it) ? it : null); }); };
    if (w < 98) add(`Полный ремонт: деталь оружия${P.has('gpart') ? '' : ' (не хватает)'}`, () => P.has('gpart') ? work('Чиню: ' + d.n, 6, () => { P.take('gpart'); it.w = 100; it.j = 0; SKILL.add('craft', 3); }) : UI.toast('Разберите лишний ствол: получите детали.', 'bad')); if (w < 95 && P.has('gkit')) add('Почистить: набор для чистки', () => work('Чищу: ' + d.n, 5, () => { P.take('gkit'); it.w = Math.min(100, w + 45); it.j = 0; SKILL.add('craft', 1.5); }));
    if (L.length > 1) add('Разобрать на детали', () => UI.menu('Разобрать: ' + d.n + '?', [['p', 'Ствол исчезнет. Останутся детали, патроны и обвесы.'], ['b', 'Разобрать', () => work('Разбираю: ' + d.n, 5, () => { for (const a of (it.at || []).slice()) ATT.off(it, a); if (it.a) give2(AMMO.of(it), it.a); P.rem(it); give2('gpart', w > 60 ? 3 : w > 30 ? 2 : 1); SKILL.add('craft', 3); })], ['b', 'Оставить', again, 1]])); add('Назад', () => { UI.close(); this.back && this.back(); }, 1);
    B.querySelectorAll('[data-g]').forEach(b => b.onclick = () => this.open(L[+b.dataset.g])); B.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { ATT.off(it, b.dataset.x); again(); }); B.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { ATT.put(it, P.inv.find(a => a.id === b.dataset.p)); again(); });
    // что изменится, видно до установки
    const bars = B.querySelectorAll('.bars>div'); B.querySelectorAll('[data-x],[data-p]').forEach(b => { b.onpointerenter = () => { const t = Object.assign({}, it, { at: (it.at || []).filter(a => a !== b.dataset.x && !(b.dataset.p && IT[a].slot === IT[b.dataset.p].slot)) }); if (b.dataset.p) t.at.push(b.dataset.p); this.st(t).forEach(([n, v, x], i) => { const up = v - S[i][1]; if (Math.abs(up) < .004) return; const good = (n === 'Отдача' || n === 'Громкость') ? up < 0 : up > 0; bars[i].className = good ? 'up' : 'dn'; bars[i].querySelector('b').textContent = x; bars[i].querySelector('u').style.width = clamp(v, 0, 1) * 100 + '%'; }); }; b.onpointerleave = () => bars.forEach((e, i) => { e.className = ''; e.querySelector('b').textContent = S[i][2]; e.querySelector('u').style.width = clamp(S[i][1], 0, 1) * 100 + '%'; }); });
    const c = $('tbl_c'); let px = null; c.onpointerdown = e => { px = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (px === null) return; this.y += (e.clientX - px) * .012; px = e.clientX; this.snap(it); }; c.onpointerup = c.onpointercancel = () => px = null; this.snap(it);
  }
};
BASE.R.push(['Бронебойные 5,45', '20 обычных и деталь оружия', { a5: 20, gpart: 1 }, 'a5p', 20], ['Бронебойные 7,62', '10 обычных и деталь оружия', { a7: 10, gpart: 1 }, 'a7p', 10], ['Бронебойные 9 мм', '20 обычных и деталь оружия', { a9: 20, gpart: 1 }, 'a9p', 20], ['Броневая плита', 'лом и 2 тряпки', { bar: 1, rag: 2 }, 'plate']);
{ const b0 = BASE.bench; BASE.bench = function (b) { b0.call(this, b); const e = document.createElement('button'); e.textContent = 'Оружейный стол: обвесы, ремонт, разборка'; e.className = 'pri'; e.onclick = () => TABLE.open(null, () => BASE.bench(b)); $('mb').prepend(e); }; }
