'use strict';
/* Первый день: шесть понятных дел с наградами и первая живая встреча. Настя сидит на крыше машины в Заречье,
   вокруг трое сиплых. Кто поможет, получит обрез, спички и дорогу к людям. Состояние лежит в G.ev.f1, старые сохранения без него */
Object.assign(FOLK, { fnas: { n: 'Настя', r: 'почтальон', o: { skin: '#d2a88a', hair: '#8a4a24', shirt: '#3f5f7a', pants: '#4a4640', shoe: '#2a221c', sleeve: 1, fem: 1, tail: 1, top: 'jacket', scf: '#b8862a', pack: 1, packc: '#4a5f7a', belt: 1, gk: 1 }, at: [6, -3], gun: 0 } });
const FIRST = {
  T: 0, Z: null, C: [-58, 402], s: () => G.ev.f1,
  N: { eat: ['поешьте или попейте', 'Откройте рюкзак: ', 1], box: ['соберите припасы', 'Осмотрите дома в Заречье, открывайте шкафы и ящики.', 1], help: ['помогите женщине на машине', 'Её окружили сиплые. Бейте по одному и отходите.', 1], fire: ['разведите костёр', 'Нужны дрова и спички. Костёр складывают в рюкзаке, вкладка «Создать».', 1], hut: ['найдите живых людей', 'Хутор «Тихий» за частоколом. Поговорите там с Верой.', 1], slp: ['доживите до утра', 'Ночью сиплых больше. Закройтесь в доме, у огня теплее.', 1] },
  P: { eat: [['band', 1]], box: [['rag', 2], ['can', 1]], help: [], fire: [['tea', 1]], hut: [['coin', 8]], slp: [['kit', 1], ['coin', 15]] },
  left() { const f = this.s(); return f ? Object.keys(this.N).filter(k => !f[k]) : []; },
  begin() { G.ev.f1 = { n: 0, d: W.day, h: 0 }; },
  done(k) { const f = this.s(); if (!f || f[k]) return; f[k] = 1; const L = this.left(), n = 6 - L.length; for (const [id, c] of this.P[k]) give2(id, c); SKILL.add('surv', 3); SND.play('quest'); const r = this.P[k].map(([id, c]) => IT[id].n + (c > 1 ? ' × ' + c : '')).join(', '); UI.toast(`Первый день, сделано ${n} из 6.` + (r ? ' Награда: ' + r + '.' : '')); if (!L.length) { UI.big('Первый день позади', 'Вы живы, сыты и знаете, где люди. Дальше долина ваша.'); give2('bag2', 1); } SAVE.now(); },
  goals() {
    const f = this.s(), L = []; if (!f || DEEP.on) return L; const a = (k, p, w, h) => { if (!f[k]) { const q = this.N[k]; L.push([p, ['Первый день: ' + q[0], h || q[1], w]]); } };
    const c = { x: this.C[0], z: this.C[1], r: 4 }; if (!f.help && f.h === 2) a('help', 2.2, this.w || c, 'Сиплые убиты. Подойдите к ней и поговорите.'); else if (Math.hypot(P.x - c.x, P.z - c.z) < 170) a('help', 2.4, c);
    a('box', 5.1, 'zar', `Осмотрите дома в Заречье, открывайте шкафы и ящики. Вещей: ${Math.min(10, f.n)} из 10.`); a('eat', 5.2, 'zar', TOUCH ? 'Откройте рюкзак и выберите еду или воду.' : 'Откройте рюкзак клавишей Tab и выберите еду или воду.'); a('hut', f.help ? 5 : 5.4, 'base'); a('fire', 5.5); if (W.t > 17 || W.t < 6 || L.length < 2) a('slp', 5.05); else a('slp', 5.9); return L;
  },
  // кто ходит вокруг машины
  siege() { const [x, z] = this.C; this.Z = []; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .6, [X, Z] = MEN.free(x + Math.sin(a) * 3, z + Math.cos(a) * 3, 2), e = ENEMY.spawn(X, Z, null, 'walk'); if (!e) continue; e.hp = e.hp0 = 75; e.fast = 0; e.limp = .4 + i * .15; e.f1 = 1; this.Z.push(e); } },
  put() { const [x, z] = this.C, m = this.w = MEN.add(FOLK.fnas.o, x, z, 'camp', 0, 'fnas'); m.y = m.sy = hAt(x, z) + 1.44; m.still = 1; m.hx = x; m.hz = z; m.yaw = Math.PI; return m; },
  upd(dt) {
    const f = this.s(); if (!f) return; this.T -= dt; const m = this.w, c = this.C; if (m && m.hop > 0) { m.hop -= dt; const k = 1 - Math.max(0, m.hop) / .7; m.x = lerp(c[0], c[0] + 2.3, k); m.z = lerp(c[1], c[1] + .4, k); m.sy = Math.max(hAt(m.x, m.z), hAt(...c) + 1.44 + Math.sin(k * Math.PI) * .25 - k * k * 1.5); if (m.hop <= 0) delete m.sy; }
    if (this.T > 0) return; this.T = .4; const d = Math.hypot(P.x - c[0], P.z - c[1]);
    if (!f.eat) { if (this.pf !== undefined && (P.food > this.pf + 1.5 || P.water > this.pw + 1.5) && !P.dead) this.done('eat'); this.pf = P.food; this.pw = P.water; } if (!f.box && f.n >= 10) this.done('box'); if (!f.fire && CAMP.L && CAMP.L.length > (this.c0 ?? (this.c0 = CAMP.L.length))) this.done('fire'); if (!f.hut && (G.jobs.food || G.jobs.med || G.jobs.car)) this.done('hut'); if (!f.slp && W.day > f.d && W.t >= 6 && !P.dead) this.done('slp');
    if (f.help || (G.ev.gd || 0) < 4 && f.h < 1 && d > 60) { if (f.h === 3 && !m) f.h = 9; if (m && f.h === 3) { m.push = 1; m.go_ = [m.hx, m.hz]; m.t = 5; } if (m && f.h === 3 && (MEN.L.indexOf(m) < 0 || d > 120)) { if (MEN.L.includes(m)) { m.kill(); MEN.L = MEN.L.filter(q => q !== m); } this.w = null; f.h = 9; } return; }
    if (d > 150 || DEEP.on) { if (m) { if (MEN.L.includes(m)) m.kill(); MEN.L = MEN.L.filter(q => q !== m); this.w = null; } return; }
    if (!m || !MEN.L.includes(m)) { this.put(); if (f.h === 2) this.w.hop = .7; } const w = this.w; w.hp = 260; if (w.st === 'down' || w.st === 'dead') w.st = 'idle';
    if (f.h < 2) { if (!this.Z || !f.h) { f.h = 1; this.siege(); } const A = this.Z.filter(e => e.st !== 'dead' && ENEMY.L.includes(e)); for (const e of A) if (e.st !== 'chase' && Math.hypot(e.x - c[0], e.z - c[1]) > 2.4) e.alert(c[0] + rnd(-1, 1), c[1] + rnd(-1, 1)); w.still = 1; w.yaw += clamp(angDiff(w.yaw, Math.atan2(P.x - w.x, P.z - w.z)), -.6, .6); this.sT = (this.sT || 0) - .4; if (d < 75 && this.sT < 0 && A.length) { this.sT = rnd(8, 13); SAY('Женщина на машине', pick(['Эй! Сюда! Помогите!', 'Я на машине! Они меня окружили!', 'Бейте по одному, они медленные!', 'Только не уходите!']), 3.5); } if (!A.length && this.Z.length) { f.h = 2; w.hop = .7; SND.play('quest'); SAY('Настя', 'Всё? Больше нет? Слезаю!', 3); SAVE.now(); } }
  },
  talk() {
    const f = this.s(); if (f && f.help && f.h === 9) { UI.menu('Настя, почтальон', [['p', f.g ? 'Письма разношу по хутору. Двадцать метров в одну сторону, но кому-то надо.' : 'Дошла! А я тебя ждала. Вот, перебрала сумку: бинты чьей-то бабушке, но бабушка поймёт.'], ...(f.g ? [] : [['b', 'Взять', () => { f.g = 1; give2('band', 2); give2('pain', 1); SND.play('got'); UI.close(); SAVE.now(); }, 1]]), ['b', 'Уйти', () => UI.close()]]); return; }
    UI.menu('Настя, почтальон', [['p', 'Три часа на этой крыше. Я Настя, письма возила. Теперь возить некому.'], ['p', 'На северо-восток отсюда, за частоколом, хутор «Тихий». Там люди, и старшая у них Вера. Возьми обрез из-под сиденья, мне с ним страшнее, чем без него. И спички.'], ['b', 'Взять обрез и отметить хутор', () => { f.h = 3; give2('obr', 1); give2('a12', 6); give2('match', 1); give2('wood', 2); const m = this.w, b = PL('base'); if (m) { m.still = 0; m.hx = b.x; m.hz = b.z; m.rw = 2.6; m.t = 0; } this.done('help'); UI.close(); SAY('Настя', 'Догоняй! Я пойду вдоль забора, тихо.', 3); }, 1], ['b', 'Подожди', () => UI.close()]]);
  }
};
{
  const bg = GUIDE.begin; GUIDE.begin = function () { bg.call(this); FIRST.begin(); };
  const gv = P.give; P.give = function (...a) { const r = gv.apply(this, a), f = FIRST.s(); if (r && f && f.n < 10 && G.on) f.n++; return r; };
  const tk = TALK.open; TALK.open = function (id) { if (id === 'fnas') { FACE.open(id); return FIRST.talk(); } return tk.call(this, id); };
  const aw = CREW.away; CREW.away = function (k) { return k === 'fnas' ? !(G.ev.f1 && G.ev.f1.h === 9) : aw.call(this, k); };
  QUEST.more.push(() => FIRST.goals()); window.FIRST = FIRST;
}
