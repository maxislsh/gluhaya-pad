'use strict';
/* Настройка картинки под компьютер: наборы, отдельные ползунки, счётчик кадров, подбор и удержание кадров */
const VQ = [ // hi: подробный мир, fx: проходы картинки, res: чёткость, gr: трава [травинок, радиус], sh: тени, nr: до скольких метров деревья настоящие
  { n: 'Быстрая', hi: false, fx: 0, res: .85, gr: 0, sh: 0, nr: 0 }, { n: 'Средняя', hi: false, fx: 1, res: 1, gr: 1, sh: 1, nr: 0 }, { n: 'Красивая', hi: true, fx: 2, res: 1, gr: 2, sh: 2, nr: 1 }, { n: 'Ультра', hi: true, fx: 2, res: 1.15, gr: 3, sh: 3, nr: 2 }
];
OPT.fov = OPT.fov ?? 70; OPT.bob = OPT.bob ?? 1; OPT.shp = OPT.shp ?? .16; OPT.keep = OPT.keep ?? 2; OPT.fpsc = OPT.fpsc ?? 0; if (OPT.q === undefined) { OPT.q = OPT.fx > 1 ? 2 : OPT.fx; const q = VQ[OPT.q]; Object.assign(OPT, { res: q.fx ? 1 : .85, gr: q.hi ? 2 : 1, sh: q.hi ? 2 : 1, nr: q.hi ? 1 : 0 }); }
const VID = {
  GR: [[3000, 34], [7000, 44], [26000, 72], [42000, 86]], SH: [[512, 26], [1024, 32], [2048, 48], [4096, 62]], NR: [TOUCH ? 30 : 36, 62, 88], KEEP: [1e9, 36, 25, 18.5], k: 1, slow: 16, n: 0, up: 0, ups: 0, low: 0,
  grass() { return this.GR[OPT.gr] || this.GR[1]; }, nr() { return this.NR[OPT.nr] || 62; }, save() { store.set('opt', OPT); },
  px() { return Math.max(.4, Math.min(devicePixelRatio || 1, OPT.q > 2 ? 2 : OPT.hi ? 1.75 : TOUCH ? 1.4 : 1) * (OPT.res || 1) * this.k); },
  gpu() { if (this.g !== undefined) return this.g; let s = ''; try { const c = R3.getContext(), e = c.getExtension('WEBGL_debug_renderer_info'); s = String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER) || ''); } catch { } const m = s.match(/ANGLE \([^,]*, (.*?)(?: Direct3D| OpenGL| Vulkan|, |\))/); return this.g = (m ? m[1] : s).replace(/\(R\)|\(TM\)|\(0x[0-9a-f]+\)|ANGLE Metal Renderer: /gi, '').replace(/\s+/g, ' ').trim(); },
  soft() { return /swiftshader|llvmpipe|basic render|software/i.test(this.gpu()); }, weak() { return /intel/i.test(this.gpu()) && !/arc/i.test(this.gpu()); },
  // применить всё сразу, без перезагрузки страницы
  apply(w) {
    this.k = 1; this.ups = 0; this.slow = 16; const S = this.SH[OPT.sh] || this.SH[1], s = sun.shadow; if (s.mapSize.x !== S[0] || W.sr !== S[1]) { s.map?.dispose(); s.map = null; s.mapSize.set(S[0], S[0]); W.sr = S[1]; const c = s.camera; c.left = c.bottom = -W.sr; c.right = c.top = W.sr; c.updateProjectionMatrix(); }
    const key = OPT.gr + '|' + OPT.hi; if (this.gk !== key && w !== 0) { for (const [n, f] of [['grass', makeGrass], ['leaves', makeLeaves]]) { const o = W[n], v = o.visible; scene.remove(o); o.geometry.dispose(); o.material.dispose(); f(); W[n].visible = v; } } this.gk = key; W.grass.geometry.instanceCount = this.grass()[0]; if (TREES.far) TREES.upd(true); GFX.mSh && (GFX.mSh.uniforms.k.value = OPT.shp); resize();
  },
  set(i) { const q = VQ[i]; Object.assign(OPT, { q: i, hi: q.hi, fx: q.fx, res: q.res, gr: q.gr, sh: q.sh, nr: q.nr }); this.apply(); },
  // держит кадры: сначала реже трава, потом ниже чёткость; возвращает обратно, когда стало легко
  frame(raw) {
    if (raw < 200) this.slow = lerp(this.slow, raw, .03); this.ft = (this.ft || 0) + raw; this.fn = (this.fn || 0) + 1; if (raw < 400) this.worst = Math.max(this.worst || 0, raw); if (this.ft > 500) { this.fps = 1000 * this.fn / this.ft; if (OPT.fpsc) this.show(); this.ft = this.fn = this.worst = 0; }
    if (++this.n % 90) return; const T = this.KEEP[OPT.keep] || 25, g = W.grass.geometry, N = this.grass()[0]; if (this.slow > T) { this.up = 0; if (g.instanceCount > N * .3) g.instanceCount = Math.floor(g.instanceCount * .7); else if (this.k > .7) { this.k -= .1; resize(); } else if (!DEEP.on && ++this.low === 12 && this.slow > 36 && OPT.q) UI.toast('Игра идёт рывками. Откройте «Настройки», «Графика» и нажмите «Подобрать под мой компьютер».'); }
    else if (this.slow < Math.min(17.4, T * .75) && this.ups < 2) { if (++this.up > 12) { this.up = 0; if (this.k < 1) { this.ups++; this.k = Math.min(1, this.k + .1); resize(); } else if (g.instanceCount < N) { this.ups++; g.instanceCount = N; } } } else this.up = 0;
  },
  show() { let e = $('fps'); if (!e) { e = document.createElement('div'); e.id = 'fps'; document.body.append(e); } e.hidden = !OPT.fpsc; if (OPT.fpsc && this.fps) { const f = Math.round(this.fps); e.className = f < 30 ? 'bad' : f < 50 ? 'mid' : ''; e.textContent = `${f} к/с, худший кадр ${Math.round(this.worst || 0)} мс, чёткость ${Math.round(R3.getPixelRatio() / Math.min(devicePixelRatio || 1, 9) * 100)}%`; } },
  // сколько миллисекунд видеокарта рисует кадр: чтение точки заставляет её закончить
  ms(n = 7) { const c = R3.getContext(), a = new Uint8Array(4), L = []; for (let i = 0; i < n; i++) { const t = performance.now(); draw(); R3.setRenderTarget(null); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, a); L.push(performance.now() - t); if (i === 1 && L[1] > 90) return L[1]; } L.splice(0, 2); L.sort((a, b) => a - b); return L[L.length >> 1]; },
  async tune() {
    if (this.busy) return; this.busy = 1; const wait = t => new Promise(r => setTimeout(r, t)), say = t => UI.menu('Подбираю графику', [['p', t]], 1), old = OPT.q; let i = TOUCH ? 2 : 3, m = 0; const ov = $('menu');
    try { for (; i >= 0; i--) { say(`Пробую: ${VQ[i].n.toLowerCase()}. Экран может мигнуть.`); await wait(60); this.set(i); await wait(30); m = this.ms(); if (m < (i ? 11.5 : 1e9)) break; } if (i < 0) i = 0; if (!i && m > 22) { OPT.res = .7; resize(); } } catch (e) { console.error(e); this.set(old); }
    this.save(); this.busy = 0; ov.scrollTop = 0; this.menu(`Готово. Подошёл набор «${VQ[OPT.q].n}»: видеокарта рисует кадр за ${m < 10 ? m.toFixed(1).replace('.', ',') : Math.round(m)} мс.`);
  },
  menu(t) {
    const A = (n, k, L) => ['seg', n, L, () => OPT[k], i => { OPT[k] = i; this.save(); this.apply(); }], again = () => { const s = $('menu').scrollTop; this.menu(); $('menu').scrollTop = s; }, hint = this.soft() ? 'Браузер рисует без видеокарты, поэтому игра будет тормозить. Включите в настройках браузера «Использовать аппаратное ускорение» и перезапустите его.' : this.weak() ? 'Сейчас работает встроенная видеокарта. Если в компьютере есть вторая, мощная, откройте в Windows «Параметры», «Дисплей», «Графика», добавьте браузер и выберите «Высокая производительность».' : '';
    UI.menu('Графика', [...(t ? [['p', t]] : []), ['p', 'Видеокарта: ' + (this.gpu() || 'браузер не говорит') + '.'], ...(hint ? [['p', hint]] : []), ['b', 'Подобрать под мой компьютер', () => this.tune(), 1], ['seg', 'Набор', VQ.map(q => q.n), () => OPT.q, i => { this.set(i); this.save(); again(); }], ['seg', 'Счётчик кадров', ['Выкл', 'Вкл'], () => OPT.fpsc, i => { OPT.fpsc = i; this.save(); this.show(); }], ['seg', 'Держать кадров', ['Не следить', '30', '40', '60'], () => OPT.keep, i => { OPT.keep = i; this.save(); this.apply(); }], ['rng', 'Чёткость', .5, 1.5, OPT.res, v => { OPT.res = v; this.save(); this.k = 1; resize(); }], ['seg', 'Сглаживание', ['Обычное', 'Против ряби'], () => OPT.taa === 0 ? 0 : 1, i => { OPT.taa = i; this.save(); }], ['rng', 'Резкость', 0, .45, OPT.shp, v => { OPT.shp = v; this.save(); GFX.mSh && (GFX.mSh.uniforms.k.value = v); }],
      A('Трава', 'gr', ['Редкая', 'Средняя', 'Густая', 'Луг']), A('Тени', 'sh', ['Грубые', 'Средние', 'Чёткие', 'Лучшие']), A('Живые деревья', 'nr', ['Рядом', 'Дальше', 'Далеко']), ['rng', 'Угол обзора', 60, 100, OPT.fov, v => { OPT.fov = Math.round(v); this.save(); }], ['rng', 'Качка при ходьбе', 0, 1, OPT.bob, v => { OPT.bob = v; this.save(); }], ['b', 'Назад к настройкам', () => UI.set(), 1]]);
  }
};
