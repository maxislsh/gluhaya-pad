'use strict';
/* Раны по частям тела: руки и ноги со своим здоровьем, переломы, шина, обезболивающее
   P.lm = {aL,aR,lL,lR} 0..100, P.fx = { часть: 1 сломана | 2 в шине }, P.ft = секунды до срастания, P.pk = действие обезболивающего */
Object.assign(IT, { splint: { n: 'Шина', s: 1, k: 'med', ic: 'splint', c: '#8a6a44', id: 'splint', splint: 1, max: 3, d: 'Фиксирует перелом. Можно сделать из дров и двух тряпок' } });
IT.pain.pk = 240; IT.pain.d = 'Четыре минуты не чувствуете переломов'; IT.kit.lm = 45; IT.band.lm = 12;
PRICE.splint = 9; TAB.med.push(['splint', 5]);
MODEL.splint = (M, c) => { for (const s of [-1, 1]) { M.rb(s * .038, .012, 0, .034, .012, .3, c, 5, { p: 5, w: .004 }); } for (const z of [-.095, 0, .095]) M.rb(0, .0125, z, .118, .021, .034, col('#d6cdb6'), 8, { p: 5, w: .008 }); M.box(.02, .025, .097, .05, .005, .014, col('#c4b99c'), 8); };
CRAFT.push({ n: 'Сделать шину', d: '1 дрова и 2 тряпки', ok: () => P.has('wood') && P.count('rag') >= 2, f() { P.take('wood'); P.take('rag', 2); give2('splint', 1); } });
const LN = { aL: ['Левая рука', 'левой руки'], aR: ['Правая рука', 'правой руки'], lL: ['Левая нога', 'левой ноги'], lR: ['Правая нога', 'правой ноги'] };
const LIMB = {
  fresh: () => ({ lm: { aL: 100, aR: 100, lL: 100, lR: 100 }, fx: {}, ft: {}, pk: 0 }), sway: 0, t: 0,
  // насколько плохо: 0 цела, 1 сломана без помощи
  bad(k) { const f = P.fx[k], v = f === 1 ? 1 : f === 2 ? .35 : P.lm[k] < 40 ? (40 - P.lm[k]) / 100 : 0; return P.pk > 0 ? v * .25 : v; },
  leg() { return Math.max(this.bad('lL'), this.bad('lR')); }, arm() { return Math.max(this.bad('aL'), this.bad('aR')); },
  canRun() { if (this.leg() < .7) return true; if (inp.run && (!this.said || G.time - this.said > 12)) { this.said = G.time; UI.toast('Нога сломана, бежать нельзя. Нужна шина или обезболивающее.', 'bad'); } return false; },
  sp() { return 1 - .45 * this.leg(); }, slow() { return 1 + .6 * this.arm(); }, weak() { return 1 - .4 * this.bad('aR'); },
  hit(d, o) {
    if (o.raw && !o.z) return; const w = o.why || ''; let k = o.z; if (k === 'body') k = 0; else if (!k) { const r = Math.random(); k = w === 'волки' || w === 'кабан' ? r < .7 ? pick(['lL', 'lR']) : pick(['aL', 'aR', 0]) : w === 'медведь' ? r < .7 ? pick(['aL', 'aR', 'lL', 'lR']) : 0 : r < .5 ? pick(['aL', 'aR']) : r < .68 ? pick(['lL', 'lR']) : 0; }
    for (const q of k === 'legs' ? ['lL', 'lR'] : k ? [k] : []) { const v = P.lm[q]; P.lm[q] = Math.max(0, v - d * 1.35); if (P.fx[q] !== 1 && (P.lm[q] <= 0 && v > 0 || d > 6 && chance((d - 4) * .0085 * DIF[OPT.dif].dmg) || k === 'legs' && d > 12 && q === 'lR')) this.brk(q); } this.hud();
  },
  brk(k) { P.fx[k] = 1; delete P.ft[k]; P.lm[k] = Math.min(P.lm[k], 20); SND.play('crack'); HANDS.kick.x += .2; UI.toast(`Перелом ${LN[k][1]}! ${k[0] === 'l' ? 'Бежать не выйдет' : 'Руки дрожат'}, наложите шину.`, 'bad'); G.did.fx = 1; },
  worst() { return ['lL', 'lR', 'aR', 'aL'].find(k => P.fx[k] === 1); },
  // лекарства: вызывается, когда предмет применён
  med(d) { if (d.splint) { const k = this.worst(); if (k) { P.fx[k] = 2; P.ft[k] = 420; UI.toast(LN[k][0] + ' в шине. Срастётся за день или после крепкого сна.'); SKILL.add('surv', 2); } } if (d.pk) P.pk = d.pk; if (d.lm) for (const k in P.lm) if (P.fx[k] !== 1) P.lm[k] = Math.min(100, P.lm[k] + d.lm); this.hud(); },
  heal(s) { for (const k in P.lm) { if (P.fx[k] === 2) { P.ft[k] = (P.ft[k] ?? 420) - s; if (P.ft[k] <= 0) { delete P.fx[k]; delete P.ft[k]; P.lm[k] = 60; UI.toast(LN[k][0] + ' срослась.'); } } else if (!P.fx[k] && P.food > 25 && P.water > 25) P.lm[k] = Math.min(100, P.lm[k] + s * .16); } },
  upd(dt) {
    if (P.pk > 0 && (P.pk -= dt) <= 0 && this.worst()) UI.toast('Обезболивающее отпускает.', 'bad'); this.t -= dt; if (this.t < 0) { this.t = 1; this.heal(1); this.hud(); }
    const a = this.arm(); if (P.aiming && a > .05) { const T = G.time, o = this.sw || [0, 0], n = [(Math.sin(T * 2.3) + Math.sin(T * 3.9 + 1) * .6) * .014 * a, (Math.sin(T * 1.9 + 2) + Math.sin(T * 4.6) * .5) * .012 * a]; P.yaw += n[0] - o[0]; P.pitch += n[1] - o[1]; this.sw = n; } else this.sw = null;
  },
  // хромота: просадка на больную ногу
  limp() { const l = this.bad('lL'), r = this.bad('lR'); if (l + r < .05) return 0; const s = Math.sin(P.bob * Math.PI); return Math.max(0, s) * r + Math.max(0, -s) * l; },
  /* ----- фигура ----- */
  Z: { head: 'M30 2q8 0 8 10-1 9-8 10-7-1-8-10 0-10 8-10z', body: 'M22 25q8 3 16 0l4 5-2 16 1 12q-11 5-22 0l1-12-2-16z', aL: 'M42 27q8 1 9 11l3 24q0 5-3 5-3 0-3-5l-6-20z', aR: 'M18 27q-8 1-9 11l-3 24q0 5 3 5 3 0 3-5l6-20z', lL: 'M31 61l10-1 1 22-2 24q2 4-1 4h-5q-2 0-1-5l-2-24z', lR: 'M29 61l-10-1-1 22 2 24q-2 4 1 4h5q2 0 1-5l2-24z' },
  col(v, f) { return f === 1 ? '#c2331f' : f === 2 ? '#c9a23a' : v > 85 ? '#a9b08e' : v > 55 ? '#c9a95a' : v > 25 ? '#c97a3a' : '#b04428'; },
  svg() { return `<svg viewBox="0 0 60 112" aria-hidden="true">` + Object.keys(this.Z).map(k => { const v = P.lm[k] ?? P.hp, f = P.fx[k], c = this.col(v, f); return `<path d="${this.Z[k]}" fill="${c}" stroke="#10140f" stroke-width="1.200"/>` + (f ? f === 1 ? `<path d="${{ aL: 'M42 48l12-4', aR: 'M18 48l-12-4', lL: 'M30 84l13-4', lR: 'M30 84l-13-4' }[k]}" stroke="#fff3d8" stroke-width="2.600"/>` : `<path d="${{ aL: 'M41 44h10M43 52h10', aR: 'M19 44h-10M17 52h-10', lL: 'M31 76h11M31 88h11', lR: 'M29 76h-11M29 88h-11' }[k]}" stroke="#4a3a22" stroke-width="3"/>` : ''); }).join('') + '</svg>'; },
  html() { const L = [['Тело', P.hp, 0], ...Object.keys(LN).map(k => [LN[k][0], P.lm[k], P.fx[k]])], t = P.pk > 0 ? `<p>Обезболивающее: ещё ${Math.ceil(P.pk / 60)} мин</p>` : ''; return `<div id="bodyf">${this.svg()}<div>${L.map(([n, v, f]) => `<span class="${f === 1 || !f && v < 25 ? 'bad' : ''}">${n}<b>${f === 1 ? 'перелом' : f === 2 ? 'в шине' : Math.round(v)}</b></span>`).join('')}${t}</div></div>`; },
  hud() { const e = $('s_body'), on = P.lm && (Object.keys(P.fx).length || Object.values(P.lm).some(v => v < 70)); if (!e) return; e.hidden = !on; if (on) { const k = JSON.stringify([P.lm, P.fx, P.hp].map(o => typeof o === 'number' ? Math.round(o / 10) : Object.entries(o).map(q => q[0] + Math.round(q[1] / 10) + (q[1] < 3 ? q[1] : '')))); if (k !== this.key) { this.key = k; e.innerHTML = this.svg(); } } }
};
