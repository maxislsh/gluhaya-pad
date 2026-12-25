'use strict';
/* Режим «Выживший»: одна жизнь, зима со второго дня и до конца, своё сохранение (pad-one), таблица попыток (pad-best).
   Режим хранится в pad-mode и меняется только через перезагрузку страницы. G.hd = { d: о каком дне уже сказано, fz: день предупреждения о морозе, dr: день посылки, gl: день метели } */
const HARD = {
  on: store.get('mode', 0) === 1, over: 0, T: 0, get key() { return this.on ? 'one' : 'save'; }, get loot() { return this.on ? .72 : 1; }, get back() { return this.on ? 7 : 3; },
  RK: [[30, 'Легенда пади'], [14, 'Зимовщик'], [7, 'Старожил'], [3, 'Ходок'], [0, 'Новичок']], rank(h) { return this.RK.find(r => h / 24 >= r[0])[1]; },
  hours: () => Math.max(0, G.now() - 32), fmt(h) { const d = Math.floor(h / 24); return d ? `${d} дн. ${Math.floor(h % 24)} ч` : dur(h); },
  best: () => store.get('best', []), top() { const b = this.best()[0]; return b ? b.h : 0; },
  // мороз крепчает с каждым днём, а каждую третью ночь приходит лютый
  deep: () => clamp((W.day - 1 + W.t / 24 - 1) / 12, 0, 1), wave() { const n = W.t < 9 ? W.day - 1 : W.day; if (n < 3 || n % 3) return 0; return W.t >= 12 ? smooth(18, 20.5, W.t) : 1 - smooth(6.5, 9, W.t); },
  cold() { return this.on ? (W.snow || 0) * (3 + this.deep() * 11) + this.wave() * 9 : 0; }, temp() { return Math.round(7 + YEAR.warm() * 16 - W.snow * 11 - this.deep() * 14 * W.snow - W.night * 6 - this.wave() * 12); },
  clk() { return this.on && !DEEP.on ? `, ${this.temp() < 0 ? '−' : ''}${Math.abs(this.temp())}°` : ''; },
  /* ----- таблица ----- */
  add(why, ok) { const r = { h: +this.hours().toFixed(1), k: G.kills, w: why, ok: ok ? 1 : 0, t: Date.now() }, L = this.best(); L.push(r); L.sort((a, b) => b.h - a.h); store.set('best', L.slice(0, 10)); store.del('one'); this.over = 1; this.last = r; return L.indexOf(r); },
  tab() { const L = this.best(); if (!L.length) return ['p', 'Попыток пока не было. Первая и станет рекордом.']; return ['tab', L.map((r, i) => { const d = new Date(r.t), me = this.last && r.t === this.last.t; return [`${me ? '<b>' : ''}${i + 1}. ${this.fmt(r.h)}${me ? '</b>' : ''}`, `${me ? '<b>Эта попытка.</b> ' : ''}${esc(this.rank(r.h))}, ${r.ok ? 'улетел живым' : 'причина: ' + esc(r.w)}, убито сиплых: ${+r.k || 0}, ${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`]; })]; },
  go(m) { store.set('mode', m); G.on = false; location.reload(); },
  menu() {
    const R = [], back = () => G.on ? UI.pause() : UI.close(); if (!this.on) { const s = store.get('one', null); R.push(['p', 'Одна жизнь. Снег ложится на второй день и больше не тает, мороз крепнет, еды меньше, сиплых с каждым днём больше. Погибли, и попытка закончена.'], ['p', 'Обычная игра останется как есть: у режима своё сохранение.'], ['b', s ? `Продолжить попытку: день ${s.w && s.w.day || 1}` : 'Начать попытку', () => { if (G.on) SAVE.now(); this.go(1); }, 1]); } else R.push(['p', G.on ? `Вы держитесь ${this.fmt(this.hours())}. Звание: ${this.rank(this.hours())}.` : 'Сейчас выбран режим «Выживший». У него своё сохранение.']);
    R.push(this.tab()); if (this.on) R.push(['b', 'Вернуться в обычную игру', () => { if (G.on) SAVE.now(); this.go(0); }]); R.push(['b', 'Назад', back, this.on ? 1 : 0]); UI.menu('Выживший', R);
  },
  quit() { UI.menu('Закончить попытку?', [['p', `Она попадёт в таблицу: ${this.fmt(this.hours())}. Продолжить её потом нельзя.`], ['b', 'Закончить', () => { const n = this.add('сдался', 0); this.show('Попытка окончена', n); }], ['b', 'Назад', () => G.on ? UI.pause() : UI.close(), 1]]); },
  show(t, n, why) { const h = this.last.h; UI.menu(t, [['p', `${why ? `Причина: ${why}. ` : ''}Вы продержались ${this.fmt(h)}. Звание: ${this.rank(h)}. ${n === 0 ? 'Это новый рекорд!' : 'Место в таблице: ' + (n + 1) + '.'}`], ...(why && GUIDE.tip[why] ? [['p', GUIDE.tip[why]]] : []), this.tab(), ['b', 'Новая попытка', () => this.go(1), 1], ['b', 'В обычную игру', () => this.go(0)]], true); },
  /* ----- каждый кадр ----- */
  upd(dt) {
    this.fr = damp(this.fr || 0, P.dead || DEEP.on ? 0 : clamp((38 - P.heat) / 34, 0, 1), 1.5, dt); const f = $('frost'); if (f) { const o = this.fr < .02 || UI.open ? 0 : this.fr.toFixed(2); if (o !== this.fo) f.style.opacity = this.fo = o; } if (!this.on) return; this.T -= dt; if (this.T > 0 || P.dead || G.won) return; this.T = .7; const g = G.hd, d = W.day;
    if (d > (g.d || 1) && W.t > 6.5 && !UI.open) { g.d = d; const t = this.top(), h = this.hours(), n = this.RK.find(r => d - 1 === r[0] && r[0]); SND.play('quest'); UI.big('День ' + d, n ? 'Новое звание: ' + n[1] : !t ? 'Вы ещё живы. Это уже немало.' : h > t ? 'Это ваш лучший результат.' : 'До рекорда осталось ' + this.fmt(t - h)); SAVE.now(); }
    if (d >= 3 && d % 3 === 0 && W.t > 15.5 && W.t < 21 && g.fz !== d) { g.fz = d; UI.big('Идёт лютый мороз', 'К ночи нужны крыша, костёр и запас дров.'); SND.play('alarm'); }
    if (ZN(P.x) || DEEP.on) return; if (d >= 4 && d % 4 === 0 && W.t > 10 && W.t < 16 && g.dr !== d && !G.ev.crate) { g.dr = d; EV.drop(0); UI.toast('Груз для тех, кто ещё держится.'); } if (d >= 2 && d % 2 === 0 && W.t > 12 && g.gl !== d && !LIVE.wx && LIVE.start) { g.gl = d; if (chance(.7)) LIVE.start('gale'); }
  }
};
if (HARD.on) {
  // сложность одна для всех попыток, выбранная в настройках не портится
  const real = { v: OPT.dif }; Object.defineProperty(OPT, 'dif', { get: () => 1, set: v => { real.v = v; }, enumerable: true }); Object.defineProperty(OPT, 'toJSON', { value() { const o = {}; for (const k of Object.keys(this)) o[k] = this[k]; o.dif = real.v; return o; }, enumerable: false });
  DIF[1] = { n: 'Выживший', dmg: 1.25, need: 1.2, get z() { return 1 + clamp((W.day - 1) * .06, 0, .9); } };
  SEASON.raw = () => smooth(1.1, 1.75, W.day - 1 + W.t / 24); SEASON.coming = () => { const x = W.day - 1 + W.t / 24; return x > 1.02 && x < 2; }; SEASON.name = () => W.snow > .5 ? 'зима' : W.snow > .08 ? 'первый снег' : 'последний день осени';
  const menu = UI.menu;
  UI.dead = why => { $('touch').hidden = true; const n = HARD.add(why, 0); setTimeout(() => HARD.show('Вы погибли', n, why), 1800); };
  UI.win = function () { $('fade').classList.add('on'); setTimeout(() => { $('fade').classList.remove('on'); this.menu('Вертолёт над долиной', [['p', `Вы продержались ${HARD.fmt(HARD.hours())}. Можно улететь живым и закончить попытку, а можно остаться и бить рекорд.`], ['b', 'Улететь', () => { const n = HARD.add('', 1); HARD.show('Вы выбрались', n); }, 1], ['b', 'Остаться в долине', () => { this.lock = 0; this.close(); G.won = false; G.q.call = 0; SAVE.now(); }]], true); }, 1400); };
  UI.menu = function (t, R, l) { if (t === 'Настройки') R = R.filter(r => r[1] !== 'Сложность'); if (t === 'Пауза') { R = R.slice(); R[0] = ['p', `Выживший. День ${W.day}, вы держитесь ${HARD.fmt(HARD.hours())}. Рекорд: ${HARD.top() ? HARD.fmt(HARD.top()) : 'пока нет'}. Убито сиплых: ${G.kills}.`]; R.push(['b', 'Таблица попыток', () => HARD.menu()], ['b', 'Закончить попытку', () => HARD.quit()]); } return menu.call(this, t, R, l); };
}
