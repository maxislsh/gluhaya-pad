'use strict';
/* Оформление окон: вкладки, карточки торговли, номера ответов, карта с увеличением, заставка */
const SKIN = {
  byN: null,
  // «Тушёнка: 5» и «Бинт × 3: +6» превращаются в карточки с картинкой и ценой
  item(t) { if (!this.byN) { this.byN = {}; for (const id in IT) this.byN[IT[id].n] ??= id; } const m = /^(.+?)(?: × (\d+))?: (\+?)(\d+)$/.exec(t); return m && this.byN[m[1]] ? { id: this.byN[m[1]], n: m[1], k: m[2], s: m[3], c: +m[4] } : null; },
  side: ['Пауза', 'Настройки', 'Управление', 'Графика', 'Телефон', 'Начать заново?', 'Выживший', 'Закончить попытку?', 'Подбираю графику'], nav: ['Пауза'],
  menu(t) {
    const M = $('menu'), B = $('mb'), h = M.querySelector('h2'), all = [...B.children].filter(e => e.tagName === 'BUTTON'), L = all.map(b => [b, this.item(b.textContent)]).filter(q => q[1]), shop = L.length > 0;
    M.className = 'pan' + (this.side.includes(t) ? ' side' : '') + (this.nav.includes(t) ? ' nav' : '') + (/^(Вы погибли|Попытка окончена|Вы выбрались)/.test(t) ? ' end' : '') + (shop ? ' shp' : '') + (t === 'Управление' ? ' hlp' : ''); B.className = this.side.includes(t) ? '' : 'num';
    const m = /^([^,]+), (.+)$/.exec(t); if (m) h.innerHTML = `${esc(m[1])}<i hidden>, </i><em>${esc(m[2])}</em>`;
    for (const b of all) if (/^(Назад|Уйти|Не сейчас|Ничего|Спасибо)$/.test(b.textContent)) b.classList.add('bk');
    if (shop) { const S = document.createElement('div'); S.className = 'shop'; L[0][0].before(S); for (const [b, q] of L) { b.className = q.s ? 'sell' : P.count('coin') < q.c ? 'no' : ''; b.innerHTML = `${icon(q.id, 1)}<span>${esc(q.n)}${q.k ? ' × ' + q.k : ''}</span><i hidden>: </i><b>${q.s}${q.c}</b>`; S.append(b); }
      const p = [...B.querySelectorAll('p')].find(p => /[Тт]алонов: \d+\.?/.test(p.textContent)); if (p) { const n = /алонов: (\d+)/.exec(p.textContent)[1], r = p.textContent.replace(/(У вас т|Т)алонов: \d+\.?\s*/, ''), d = document.createElement('div'); d.id = 'purse'; d.innerHTML = `${n}<small>талонов у вас</small>`; p.before(d); if (r) p.textContent = r; else p.remove(); } }
    if (t === 'Управление') B.querySelectorAll('td:first-child').forEach(e => { if (!TOUCH) e.innerHTML = e.textContent.split(/( или | и |, )/).map(s => /^( или | и |, )$/.test(s) ? ` ${s.trim()} ` : /^([A-Z] )+[A-Z]$/.test(s) ? s.split(' ').map(c => `<kbd>${c}</kbd>`).join('') : /^(1–6|[A-Z]|Tab|Shift|Esc|Пробел)$/.test(s) ? `<kbd>${s}</kbd>` : esc(s)).join(''); });
    B.querySelectorAll('input[type=range]').forEach(i => { const f = () => i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100 + '%'); f(); i.addEventListener('input', f); });
  },
  tabs() { const o = UI.open, T = $('tabs'), on = o === 'inv' || o === 'mapv'; T.hidden = !on; if (on) for (const b of T.children) b.classList.toggle('on', b.dataset.t === (o === 'mapv' && this.tab === 'goal' && !RAID.on ? 'quest' : o)); },
  // «Задания» и «Карта» — один экран: слева карта, справа список заданий или мест
  open(k) { if (k === 'goal') this.tab = 'goal'; else if (this.tab === 'goal') this.tab = 'leg'; UI.map(); },
  /* ---------- карта ---------- */
  z: 1, x: 0, y: 0, tab: 'goal',
  at() { const w = $('mapw').clientWidth || 1; this.z = clamp(this.z, 1, 3.4); this.x = clamp(this.x, w * (1 - this.z), 0); this.y = clamp(this.y, w * (1 - this.z), 0); $('map').style.transform = `translate(${this.x}px,${this.y}px) scale(${this.z})`; },
  zoom(k, cx, cy) { const w = $('mapw').clientWidth; cx ??= w / 2; cy ??= w / 2; const z = clamp(this.z * k, 1, 3.4), f = z / this.z; this.x = cx - (cx - this.x) * f; this.y = cy - (cy - this.y) * f; this.z = z; this.at(); },
  go(x, y) { const w = $('mapw').clientWidth; this.z = Math.max(this.z, 2.2); this.x = w / 2 - x / 1100 * w * this.z; this.y = w / 2 - y / 1100 * w * this.z; this.at(); },
  setTab(t) { this.tab = t; $('mapv').querySelector('aside').dataset.t = t; for (const b of $('mt').children) b.classList.toggle('on', b.dataset.t === t); if (!RAID.on) $('mapv').querySelector('aside h2').textContent = t === 'goal' ? 'Задания' : t === 'leg' ? 'Карта' : 'Записки'; this.tabs(); },
  // сгибы, сетка и поля бумажной карты
  paper(g, S) {
    if (!this.pp) {
      const c = this.pp = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), r = seeded(77); for (let i = 0; i < 5200; i++) { q.fillStyle = r() < .5 ? '#3b2f220d' : '#fff6dc12'; q.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 2); }
      q.strokeStyle = '#3b2f2224'; q.lineWidth = 1.5; for (let i = 1; i < 8; i++) { const p = i * S / 8; q.beginPath(); q.moveTo(p, 0); q.lineTo(p, S); q.moveTo(0, p); q.lineTo(S, p); q.stroke(); }
      for (const p of [S / 3, S * 2 / 3]) for (const v of [0, 1]) { const w = 26, G_ = v ? q.createLinearGradient(p - w, 0, p + w, 0) : q.createLinearGradient(0, p - w, 0, p + w); G_.addColorStop(0, '#fff6dc00'); G_.addColorStop(.48, '#fff6dc38'); G_.addColorStop(.5, '#3b2f2250'); G_.addColorStop(.54, '#3b2f2224'); G_.addColorStop(1, '#3b2f2200'); q.fillStyle = G_; v ? q.fillRect(p - w, 0, w * 2, S) : q.fillRect(0, p - w, S, w * 2); }
      const v = q.createRadialGradient(S / 2, S / 2, S * .42, S / 2, S / 2, S * .74); v.addColorStop(0, '#4a341800'); v.addColorStop(1, '#4a341880'); q.fillStyle = v; q.fillRect(0, 0, S, S);
      q.fillStyle = '#efe4c4e0'; q.fillRect(0, 0, S, 24); q.fillRect(0, 0, 24, S); q.strokeStyle = '#3b2f22'; q.lineWidth = 2; q.strokeRect(24, 24, S - 25, S - 25); q.fillStyle = '#3b2f22'; q.font = '700 19px "Sofia Sans Semi Condensed", sans-serif'; q.textAlign = 'center'; for (let i = 0; i < 8; i++) { q.fillText('АБВГДЕЖЗ'[i], (i + .5) * S / 8, 19); q.fillText(i + 1, 12, (i + .5) * S / 8 + 6); }
      q.save(); q.translate(S - 62, 88); q.fillStyle = '#3b2f22'; q.beginPath(); q.moveTo(0, -36); q.lineTo(10, 14); q.lineTo(0, 7); q.closePath(); q.fill(); q.fillStyle = '#b5371f'; q.beginPath(); q.moveTo(0, -36); q.lineTo(-10, 14); q.lineTo(0, 7); q.closePath(); q.fill(); q.fillStyle = '#3b2f22'; q.font = '800 30px "Sofia Sans Extra Condensed", sans-serif'; q.fillText('С', 0, 42); q.restore();
    } g.drawImage(this.pp, 0, 0);
  },
  // подписи ищут свободное место вокруг значка
  labels(g, L, S = 1100) {
    g.font = '800 31px "Sofia Sans Extra Condensed", "PT Sans Narrow", sans-serif'; g.lineJoin = 'round'; const B = L.map(q => [q[1] - 25, q[2] - 25, q[1] + 25, q[2] + 25]), over = b => B.reduce((s, c) => s + Math.max(0, Math.min(b[2], c[2]) - Math.max(b[0], c[0])) * Math.max(0, Math.min(b[3], c[3]) - Math.max(b[1], c[1])), 0) + Math.max(0, 28 - b[0], b[2] - S + 4, 26 - b[1], b[3] - S + 4) * 900, P_ = [];
    for (const [n, x, y] of L.slice().sort((a, b) => b[3] - a[3])) { const w = g.measureText(n).width, C = [[0, 40], [w / 2 + 31, 1], [-w / 2 - 31, 1], [0, -40], [w / 2 + 14, 34], [-w / 2 - 14, 34], [w / 2 + 14, -34], [-w / 2 - 14, -34], [0, 66], [0, -66]]; let best, bs = 1e12; C.forEach(([u, v], i) => { const b = [x + u - w / 2 - 3, y + v - 14, x + u + w / 2 + 3, y + v + 14], s = over(b) + i * 6; if (s < bs) { bs = s; best = b; } }); B.push(best); P_.push([n, (best[0] + best[2]) / 2, best[1] + 24]); }
    g.textAlign = 'center'; for (const [n, x, y] of P_) { g.lineWidth = 7; g.strokeStyle = '#f3ead0e6'; g.strokeText(n, x, y); g.fillStyle = '#231b12'; g.fillText(n, x, y); } return P_;
  },
  mapEv() {
    const w = $('mapw'), T = new Map(); let d0 = 0; const loc = e => { const r = w.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    w.addEventListener('wheel', e => { e.preventDefault(); this.zoom(e.deltaY < 0 ? 1.25 : .8, ...loc(e)); }, { passive: false }); w.addEventListener('pointerdown', e => { if (e.target.closest('#zoom')) return; w.setPointerCapture(e.pointerId); T.set(e.pointerId, loc(e)); d0 = 0; });
    w.addEventListener('pointermove', e => { const a = T.get(e.pointerId); if (!a) return; const b = loc(e); if (T.size === 1) { this.x += b[0] - a[0]; this.y += b[1] - a[1]; this.at(); } T.set(e.pointerId, b); if (T.size === 2) { const [p, q] = [...T.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d0) this.zoom(d / d0, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); d0 = d; } }); for (const n of ['pointerup', 'pointercancel']) w.addEventListener(n, e => { T.delete(e.pointerId); d0 = 0; });
    $('zoom').onclick = e => { const k = e.target.dataset.z; if (k === 'me') { if (this.me) this.go(...this.me); } else if (k) this.zoom(+k); }; $('leg').addEventListener('click', e => { const l = e.target.closest('[data-x]'); if (l) { this.go(+l.dataset.x, +l.dataset.y); if (innerWidth < 761) $('mapv').scrollTop = 0; } }); $('mt').onclick = e => { if (e.target.dataset.t) this.setTab(e.target.dataset.t); };
  },
  /* ---------- заставка ---------- */
  // на заставке всегда вечер: низкое солнце и длинные тени
  dusk(f) { const t = W.t; W.t = 17.35; try { f(); } finally { W.t = t; } },
  start() { const b = $('bPlay'); if (!G.loaded) return; const p = P.inv && placeAt(P.x, P.z, 60), h = `${String(Math.floor(W.t)).padStart(2, '0')}:${String(Math.floor(W.t % 1 * 60)).padStart(2, '0')}`; b.innerHTML = `Продолжить<small>День ${W.day}, ${h}${p ? '. ' + esc(p.n) : ''}</small>`; },
  init() {
    const show = UI.show, close = UI.close, menu = UI.menu, map = UI.map, set = v => { this.last = v; };
    UI.show = function (id) { show.call(this, id); if (id !== 'menu') set(0); SKIN.tabs(); }; UI.close = function () { const o = this.open; close.call(this); if (!this.open) { set(0); $('menu').className = 'pan'; } if (o === 'mapv') SKIN.z = 1; SKIN.tabs(); };
    UI.menu = function (t, R, l) { const M = $('menu'), y = SKIN.last === t ? M.scrollTop : 0; menu.call(this, t, R, l); SKIN.menu(t); SKIN.last = t; M.scrollTop = y; };
    UI.map = function () { const o = this.open === 'mapv'; map.call(this); const r = RAID.on && RAID.c; if (r) { const l = RAID.l, k = 1100 / (l.L + 14); SKIN.me = [(P.x - l.X + 7) * k, 550 + (P.z - l.Z - 9.75) * k]; } if (!o) { SKIN.z = 1; SKIN.x = SKIN.y = 0; } $('mapv').querySelector('aside').dataset.t = r ? 'raid' : SKIN.tab; $('mnotes').dataset.n = G.notes.length; SKIN.at(); if (!r) SKIN.setTab(SKIN.tab); };
    $('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = b.dataset.t; if (UI.open === 'inv') SAVE.now(); if (t === 'inv') UI.inv(true); else if (t === 'quest') this.open('goal'); else if (t === 'mapv') this.open('map'); else if (t === 'menu') UI.pause(); else UI.close(); }; this.mapEv();
    // в меню работают цифры и Esc
    addEventListener('keydown', e => { if (e.repeat || UI.open !== 'menu' || /INPUT|TEXTAREA/.test(document.activeElement?.tagName) && e.code !== 'Escape') return; const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (n && $('mb').classList.contains('num')) { const b = [...$('mb').children].filter(b => b.tagName === 'BUTTON')[n[1] - 1]; if (b && !b.disabled) b.click(); } else if (e.code === 'Escape' && !UI.lock) UI.close(); });
  }
};
SKIN.init();
