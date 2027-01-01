'use strict';
/* Перестрелка. SQ: мародёры в бою ищут укрытие и выглядывают из него, заходят сбоку, прижимаются под огнём,
   раненые отходят перевязаться или бегут, и всё это слышно по их выкрикам. HITF: отметка попадания и откуда бьют */
const SQ = {
  sT: -9,
  W: { cov: ['В укрытие!', 'За стену, живо!', 'Не стой столбом!'], fl: ['Обхожу сбоку!', 'Держи его, я кругом!', 'Прикрой, захожу слева!'], sup: ['Прижал, гад!', 'Головы не поднять!', 'Ложись!'], hurt: ['Зацепило меня!', 'Ранен! Прикрой!'], run: ['Я пас, уходим!', 'Да пропади оно всё!'], rel: ['Пустой, заряжаю!', 'Перезаряжаюсь!'] },
  say(m, k, p = 1) { if (G.time - this.sT < 6 || !chance(p) || Math.hypot(m.x - P.x, m.z - P.z) > 32) return; this.sT = G.time; SAY(m.gi !== undefined && window.GNAMES && GNAMES[m.gi] || 'Мародёр', pick(this.W[k]), 2.2); },
  eyeT: () => P.eye(),
  // укрытие: сидя не видно. low — выглядывают стоя, иначе шагом вбок
  find(m, far) {
    const e = P.eye(), D = Math.hypot(m.x - P.x, m.z - P.z), a0 = Math.atan2(m.x - P.x, m.z - P.z); let b = null, bs = 1e9; for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU + m.seed, r = [1.2, 3.5, 6, 9, 12][i % 5] + (far ? 4 : 0), x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r, y = groundAt(x, z, m.y + 1); if (Math.abs(y - m.y) > 2.5 || waterD(x, z) < 1) continue; const d = Math.hypot(x - P.x, z - P.z); if (d < 7 || far && d < D - 1 || collide({ x, z }, .36, y, 1.6) || clearLine(V3(x, y + .85, z), e)) continue;
      let q = null, low = clearLine(V3(x, y + 1.55, z), e); if (!low) { const c = Math.atan2(x - P.x, z - P.z); for (const s of chance(.5) ? [1, -1] : [-1, 1]) for (const l of [.9, 1.5]) { const X = x + Math.cos(c) * s * l, Z = z - Math.sin(c) * s * l; if (!q && !collide({ x: X, z: Z }, .33, y, 1.6) && clearLine(V3(X, y + 1.5, Z), e)) q = [X, Z]; } if (!q && !far) continue; }
      const s = r + Math.abs(d - GUNN[m.gun].R * .45) * .35 + (far ? -d * .5 : 0) + Math.abs(angDiff(a0, Math.atan2(x - P.x, z - P.z))) * 2 + MEN.L.reduce((t, o) => t + (o !== m && o.pl && o.pl.p && Math.hypot(o.pl.p[0] - x, o.pl.p[1] - z) < 2 ? 12 : 0), 0); if (s < bs) { bs = s; b = { p: [x, z], q, low }; }
    } return b;
  },
  plan(m, d) {
    m.h0 = Math.max(m.h0 || 0, m.hp, 60); const A = MEN.L.filter(o => o !== m && o.side === m.side && !o.peace && o.st === 'fight' && Math.hypot(o.x - m.x, o.z - m.z) < 45);
    if (m.hp < m.h0 * .42 && !m.fled) { m.fled = 1; if (!A.length && chance(.45) && !m.keep) { this.say(m, 'run'); return { k: 'run', t: 13 }; } const c = this.find(m, 1); this.say(m, 'hurt', .8); if (c) return { k: 'cov', ...c, ph: 'go', t: 14, heal: 1, h: 4 }; }
    if (A.length && m.hp > m.h0 * .5 && d > 9 && d < 48 && !A.some(o => o.pl && o.pl.k === 'fl') && chance(.55) && !m.post_) { const a = Math.atan2(m.x - P.x, m.z - P.z), s = chance(.5) ? 1 : -1; this.say(m, 'fl', .7); return { k: 'fl', a, s, to: rnd(1.1, 1.7), r: clamp(d * .75, 8, 20), t: 10 }; }
    const c = this.find(m); if (!c) return null; this.say(m, 'cov', .3); return { k: 'cov', ...c, ph: 'go', t: rnd(11, 18), h: 0 };
  },
  fire(m, T, d, a) { const K = GUNN[m.gun]; if (m.cd > 0 || m.stag > 0 || Math.abs(angDiff(m.yaw, a)) > .25) return; m.bn = (m.bn || 0) + 1; m.cd = m.bn % K.burst ? K.rate : rnd(.7, 1.5) + K.rate; m.shoot(T, d); if (m.mag <= 0) this.say(m, 'rel', .5); },
  // true: всё решено здесь
  run(m, T, guard, dt) {
    m.sup = Math.max(0, (m.sup || 0) - dt * .35); if (guard || m.side !== 'raid' || m.peace || m.cap || m.nosq || DEEP.on || P.dead || T && T !== P) { m.pl = null; return false; } if (!m.pl && (!T || (m.pW = (m.pW || 0) - dt) > 0)) return false;
    const d = Math.hypot(P.x - m.x, P.z - m.z), a = Math.atan2((T ? P.x : m.lx) - m.x, (T ? P.z : m.lz) - m.z); if (!m.pl) { m.pl = this.plan(m, d); m.pW = rnd(1.5, 3); if (!m.pl) return false; } const q = m.pl; q.t -= dt; if (q.t <= 0 || d < 5 && q.k !== 'run') { m.pl = null; m.pW = rnd(1, 3); return false; } if (m.stag > 0) return true; m.lost = Math.max(m.lost, 3);
    const go = (x, z, sp) => { m.move(x, z, sp, dt); m.turn(m.mw, 8, dt); m.cd = Math.max(m.cd, .25); q.st = (q.st || 0) + (m.v < sp * .3 || m.sideT > 0 ? dt : -dt * .3); if (q.st > 1.6) { m.pl = null; m.pW = 2; } };
    if (q.k === 'run') { const w = Math.atan2(m.x - P.x, m.z - P.z); go(m.x + Math.sin(w) * 6, m.z + Math.cos(w) * 6, 5); if (d > 75) { m.pl = null; m.st = 'idle'; m.T = null; m.hx = m.x; m.hz = m.z; m.lost = 0; } return true; }
    if (q.k === 'fl') { const w = Math.atan2(m.x - P.x, m.z - P.z), dn = angDiff(q.a, w) * q.s; if (dn > q.to) { m.pl = null; m.pW = 0; return false; } const n = w + q.s * .45; go(P.x + Math.sin(n) * q.r, P.z + Math.cos(n) * q.r, 4.5); return true; }
    // укрытие: добежать, сесть, выглянуть, дать очередь, спрятаться
    const at = p => Math.hypot(p[0] - m.x, p[1] - m.z); if (q.ph === 'go') { if (at(q.p) > .35) { go(...q.p, 4.5); return true; } q.ph = 'hide'; q.h = Math.max(q.h, rnd(.4, .9)); q.st = 0; }
    if (q.ph === 'hide') { m.wc = 1; m.turn(a, 6, dt); q.h -= dt; if (q.heal && q.h < 1) { q.heal = 0; m.hp = Math.min(m.h0, m.hp + m.h0 * .35); SND.at('cloth', m.x, m.z); } if (m.mag < GUNN[m.gun].mag * .35) { m.mag = GUNN[m.gun].mag; q.h += rnd(1.6, 2.4); SND.at('reload', m.x, m.z); this.say(m, 'rel', .6); } if (q.h <= 0 && m.sup < .55) { q.ph = 'peek'; q.h = rnd(2.4, 4.2); m.sup = 0; q.st = 0; } return true; }
    m.wc = 0; if (q.q && at(q.q) > .3) { m.move(...q.q, 2.2, dt); q.st += dt; if (q.st > 2.5) { m.pl = null; return false; } } m.turn(a, 8, dt); q.h -= dt; if (T) { if (q.seen !== 1) m.acc = Math.max(m.acc || 0, .55); this.fire(m, P, d, a); } else if (q.h < .6 && q.seen !== 1) { m.pl = null; m.pW = rnd(2, 4); return false; } if (T) q.seen = 1;
    if (q.h <= 0 || m.sup > .8) { q.seen = 0; if (m.sup > .8) this.say(m, 'sup', .5); if (q.q) { q.ph = 'go'; q.h = 0; } else { q.ph = 'hide'; q.h = rnd(.6, 1.4); } } return true;
  }
};
window.SQ = SQ;
/* ---------- отметка попадания и направление удара ---------- */
const HITF = {
  init() { const a = document.createElement('div'); a.id = 'hitm'; a.innerHTML = '<i></i><i></i><i></i><i></i>'; const b = document.createElement('div'); b.id = 'hdir'; $('hud').append(a, b); this.a = a; this.b = b; this.B = []; },
  mark(head, dead) { if (OPT.hm === 0) return; const a = this.a; a.className = ''; void a.offsetWidth; a.className = 'on' + (dead ? ' kill' : head ? ' head' : ''); if (SND.c && SND.c.state === 'running') { SND.n('bandpass', head ? 2600 : 1100, head ? 1900 : 500, .05, .16, { q: head ? 6 : 2 }); if (dead) SND.n('lowpass', 260, 90, .16, .3); } },
  from(x, z) { if (Math.hypot(x - P.x, z - P.z) < .1) return; const i = document.createElement('i'); this.b.append(i); const o = { i, x, z, t: 1.3 }; this.B.push(o); if (this.B.length > 4) { const q = this.B.shift(); q.i.remove(); } this.put(o); },
  put(o) { o.i.style.transform = `rotate(${(-angDiff(P.yaw + Math.PI, Math.atan2(o.x - P.x, o.z - P.z))).toFixed(3)}rad)`; o.i.style.opacity = clamp(o.t, 0, .9).toFixed(2); },
  upd(dt) { if (!this.B.length) return; for (const o of this.B) { o.t -= dt; if (o.t <= 0) o.i.remove(); else this.put(o); } this.B = this.B.filter(o => o.t > 0); }
};
{
  HITF.init();
  // свои пули: попадания и свист рядом с врагом
  const f = BALL.fire; BALL.fire = function (d, o, sp) { HITF.my = 1; try { f.call(this, d, o, sp); } finally { HITF.my = 0; } const v = P.dir(); for (const m of MEN.L) { if (m.side !== 'raid' || m.peace || m.st === 'dead') continue; const dx = m.x - o.x, dy = m.y + 1.2 - o.y, dz = m.z - o.z, t = dx * v.x + dy * v.y + dz * v.z; if (t < 2 || t > 110) continue; if (Math.hypot(dx - v.x * t, dy - v.y * t, dz - v.z * t) < 1.5 + t * .008) { m.sup = Math.min(1.3, (m.sup || 0) + (d.sil ? .2 : .36)); m.acc = Math.max(.12, (m.acc || .22) - .22); } } };
  for (const C of [Sick, Man]) { const h = C.prototype.hit; C.prototype.hit = function (d, v, q) { const a = this.st, r = h.call(this, d, v, q); if (HITF.my && a !== 'dead' && !(this.side && this.side !== 'raid')) { const k = this.st === 'dead', w = q === true || q && q.head; if (k || w || !(HITF.lt > G.time - .04)) { HITF.lt = G.time; HITF.mark(w, k); } } return r; }; }
  const sh = Man.prototype.shoot; Man.prototype.shoot = function (T, d) { HITF.src = T === P ? this : null; try { return sh.call(this, T, d); } finally { HITF.src = null; } };
  const st = Sick.prototype.strike; Sick.prototype.strike = function (d) { HITF.src = this; try { return st.call(this, d); } finally { HITF.src = null; } };
  const hu = P.hurt; P.hurt = function (d, o) { const a = this.hp, r = hu.call(this, d, o); if (HITF.src && this.hp < a && !this.dead) HITF.from(HITF.src.x, HITF.src.z); return r; };
  const up = FX.upd; FX.upd = function (dt) { HITF.upd(dt); up.call(this, dt); };
}
