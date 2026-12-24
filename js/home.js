'use strict';
/* Навыки и своё убежище */
const SKN = { run: ['Выносливость', 'меньше устаёте на бегу'], mel: ['Ближний бой', 'удары сильнее'], gun: ['Стрельба', 'разброс и отдача меньше'], ste: ['Скрытность', 'шаги тише'], surv: ['Выживание', 'голод и жажда медленнее'], craft: ['Мастерство', 'всё делаете быстрее'] };
const SKILL = {
  need: l => 10 + l * l * 9, lv(k) { return G.sk?.[k]?.[0] || 0; }, f(k, v) { return 1 + v * this.lv(k); },
  add(k, n) { if (!G.sk) return; const s = G.sk[k] || (G.sk[k] = [0, 0]); if (s[0] >= 5) return; s[1] += n; if (s[1] >= this.need(s[0])) { s[1] = 0; s[0]++; SND.play('quest'); UI.toast(`${SKN[k][0]}: уровень ${s[0]}, ${SKN[k][1]}.`); } },
  html() { return '<div class="skl"><h2>Навыки</h2>' + Object.keys(SKN).map(k => { const l = this.lv(k), x = l > 4 ? 1 : (G.sk[k]?.[1] || 0) / this.need(l); return `<div title="${SKN[k][1]}"><span>${SKN[k][0]}</span><i><u style="width:${(l + x) * 20}%"></u></i><b>${l}</b></div>`; }).join('') + '</div>'; },
  upd(dt) { if (P.dead || CAR.on) return; if (P.running) this.add('run', dt * .11); this.T = (this.T || 0) - dt; if (this.T < 0) { this.T = 1; if (P.cr && P.spd > .5 && ENEMY.L.some(e => e.st !== 'dead' && e.st !== 'chase' && Math.hypot(e.x - P.x, e.z - P.z) < 22)) this.add('ste', .7); } }
};
const HOME = {
  P: [],
  at() { return P.roof ? BLD.findIndex(b => { if (b.t !== 'izba' && b.t !== 'cabin') return false; const dx = P.x - b.x, dz = P.z - b.z, c = Math.cos(b.a), s = Math.sin(b.a); return Math.abs(c * dx - s * dz) < b.w / 2 && Math.abs(s * dx + c * dz) < b.d / 2; }) : -1; },
  in() { return G.home !== null && G.home !== undefined && this.at() === G.home; },
  claim() { const i = this.at(), b = BLD[i]; if (ENEMY.L.some(e => e.st !== 'dead' && Math.hypot(e.x - b.x, e.z - b.z) < 25)) return UI.toast('Сначала очистите дом и двор от сиплых.', 'bad'); P.doing('Обустраиваю дом', 6, () => { P.take('wood', 4); G.home = i; this.fix(24); const [x, z] = MEN.free(P.x, P.z, 2); if (!CAMP.L.some(c => c.k === 'stash' && Math.hypot(c.x - b.x, c.z - b.z) < 7)) CAMP.add({ k: 'stash', x, z, y: groundAt(x, z, P.y + .4), a: b.a, inv: [] }); SKILL.add('craft', 5); UI.big('Это ваш дом', 'Здесь можно спать и хранить вещи. После гибели вы очнётесь тут.'); this.sync(); SAVE.now(); }); },
  fix(hp) { for (const D of BLD[G.home].doors) { if (D.broken) { D.broken = false; D.m.visible = true; D.sol.off = false; } D.open = D.to = 0; setDoor(D); D.hp = Math.min(60, Math.max(0, D.hp) + hp); } this.sync(); },
  sync() { for (const m of this.P) m.parent && m.parent.remove(m); this.P = []; if (G.home === null || G.home === undefined || !BLD[G.home]) return; for (const D of BLD[G.home].doors) { const M = new Mesher(), n = clamp(Math.ceil(D.hp / 14), 1, 4); for (let i = 0; i < n; i++) M.box(D.w / 2, .4 + i * D.h * .22, 0, D.w * .98, .13, .11, col('#7a5a3a'), 5, { m: mx(0, 0, 0, 0, 0, (i % 2 ? .09 : -.07)) }); const m = new THREE.Mesh(M.geo(), MATV); m.castShadow = true; D.m.add(m); this.P.push(m); } },
  sleep(c) { if (this.in() && !CAMP.L.some(q => q.k === 'sleep' && Math.hypot(q.x - P.x, q.z - P.z) < 2) && P.pitch < -.5) return { n: 'Поспать дома', f: () => USE.sleep() }; return null; }
};
CRAFT.push({ n: 'Занять этот дом', d: '4 дров и топор. Крепкие двери, схрон и сон', ok: () => P.count('wood') >= 4 && P.has('axe') && HOME.at() >= 0 && HOME.at() !== G.home, f() { UI.close(); HOME.claim(); } }, { n: 'Укрепить двери', d: '2 дров. Двери станут прочнее', ok: () => HOME.in() && P.count('wood') >= 2, f() { UI.close(); P.doing('Забиваю доски', 4, () => { P.take('wood', 2); HOME.fix(16); SKILL.add('craft', 2); UI.toast('Двери укреплены: прочность ' + Math.round(BLD[G.home].doors[0].hp) + ' из 60.'); SAVE.now(); }); } });
