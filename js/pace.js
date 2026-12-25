'use strict';
/* Ритм игры: первые дни мягче, после тяжёлого боя передышка, после частых смертей поблажка.
   На «Сурово» и в режиме «Выживший» мягкости нет, остаются только передышки между нападениями. */
const PACE = {
  heat: 0, T: 0, men: 0, gap: 0,
  soft: () => OPT.dif < 2 && !HARD.on,
  // доля урона от врагов долины: день и число быстрых смертей подряд
  k() { if (!this.soft()) return 1; const d = W.day + W.t / 24 - 1; return (.68 + .32 * clamp(d / 3.2, 0, 1)) * Math.pow(.86, Math.min(4, G.ev.mc || 0)); },
  // событие-нападение началось: остальным ждать
  hold(s) { const e = G.ev, n = G.lw && G.lw.nx, t = G.time + s; if (e.men) e.men = Math.max(e.men, t); if (e.next && !e.crate) e.next = Math.max(e.next, G.time + s * .5); if (n) { n.fg = Math.max(n.fg, t); n.sos = Math.max(n.sos, G.time + s * .4); } },
  upd(dt) {
    this.heat = Math.max(0, this.heat - dt * .55); this.T -= dt; if (this.T > 0) return; this.T = 1; const e = G.ev; if (!e || P.dead) return;
    if (e.mc && G.time - (P.born || 0) > 720) e.mc = 0; const on = MEN.L.some(m => m.side === 'raid' && m.st === 'fight' && Math.hypot(m.x - P.x, m.z - P.z) < 70); if (this.men && e.men > this.men + 200) this.hold(230); this.men = e.men; if (on) this.hold(110); else if (this.heat > 45 || P.hp < 30) this.hold(80);
  }
};
{ const hurt = P.hurt, die = P.die, W_ = { 'пуля мародёра': .84, 'сиплые': 1, 'волки': 1, 'кабан': 1, 'медведь': 1, 'взрыв': 1, 'звон колокола': 1, 'топор Пильщика': 1, 'кислота': .72, 'ядовитый газ': .72 };
  P.hurt = function (d, o = {}) { const w = W_[o.why], h = this.hp; if (w) d *= w * PACE.k(); hurt.call(this, d, o); if (w) PACE.heat = Math.min(140, PACE.heat + Math.max(0, h - this.hp)); };
  P.die = function (why) { if (!this.dead && G.ev) G.ev.mc = G.time - (this.born || 0) < 600 ? Math.min(4, (G.ev.mc || 0) + 1) : 0; PACE.heat = 60; die.call(this, why); };
}
