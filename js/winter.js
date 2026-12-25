'use strict';
/* Живая зима: продавленные следы на снегу (SNOWT), лёд на реке и озере (ICE), метель и иней на экране (BLIZ),
   пар изо рта, холодные пальцы, лыжи и тёплые вещи (COLD) */
/* ---------- снег помнит следы: карта глубины 40×40 м вокруг игрока, повторяется по кругу ---------- */
const SNOWT = {
  W: 40, U: { tk: { value: null }, tc: { value: new THREE.Vector2() } }, P: new Map(), Q: [], n: 0, max: 5000,
  init() { const S = this.S = TOUCH || !OPT.hi ? 1024 : 2048; this.D = new Uint8Array(S * S).fill(128); const t = this.t = new THREE.DataTexture(this.D, S, S, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; this.U.tk.value = t; this.m = S / this.W; this.cx = this.cz = null; },
  // вставка в шейдер земли: s — сколько здесь снега
  glsl(s) { return `{vec2 tq=abs(p-tc);float ti=${s}*smoothstep(19.3,17.,max(tq.x,tq.y));if(ti>.01){vec2 tu=p/${this.W}.;float te=1./${(this.S || 2048)}.,t0=texture2D(tk,tu).r,tx=texture2D(tk,tu+vec2(te,0.)).r-texture2D(tk,tu-vec2(te,0.)).r,ty=texture2D(tk,tu+vec2(0.,te)).r-texture2D(tk,tu-vec2(0.,te)).r;float td=clamp((.5-t0)*2.,0.,1.);gNn.xy+=vec2(-tx,ty)*3.4*ti;c*=mix(vec3(1.),vec3(.42,.5,.66),td*ti);c*=1.+clamp((t0-.51)*1.2,0.,.2)*ti;}}`; },
  key: (x, z) => Math.floor(x) * 65536 + Math.floor(z),
  // k: 0 подошва, 1 лапа или ком, 2 лыжа и колесо; d — глубина
  add(x, z, yaw, w, l, k = 0, d = 1) {
    if (!this.t) return; const p = { x, z, yaw, w, l, k, d }, q = this.key(x, z); let a = this.P.get(q); if (!a) this.P.set(q, a = []); a.push(p); this.Q.push([q, p]); if (this.Q.length > this.max) { const [k0, p0] = this.Q.shift(), b = this.P.get(k0); if (b) { const i = b.indexOf(p0); if (i >= 0) b.splice(i, 1); if (!b.length) this.P.delete(k0); } }
    if (this.cx !== null && Math.abs(x - this.cx) < 20 && Math.abs(z - this.cz) < 20) { this.stamp(p); const r = Math.hypot(w, l) + .08; this.up(x - r, z - r, x + r, z + r); }
  },
  stamp(p) {
    const S = this.S, m = this.m, D = this.D, r = Math.hypot(p.w, p.l) + .06, c = Math.cos(p.yaw), s = Math.sin(p.yaw), M = S - 1; for (let j = Math.floor((p.z - r) * m); j <= (p.z + r) * m; j++) for (let i = Math.floor((p.x - r) * m); i <= (p.x + r) * m; i++) {
      const dx = (i + .5) / m - p.x, dz = (j + .5) / m - p.z, u = c * dx - s * dz, v = s * dx + c * dz; let e; // e: меньше нуля внутри следа, в метрах
      if (p.k === 0) { const t = v / p.l, w = p.w * (t > .1 ? 1 : t > -.35 ? .74 : .88); e = Math.max(Math.abs(u) - w, Math.abs(v) - p.l); const h = Math.hypot(Math.max(0, Math.abs(u) - w * .35), Math.max(0, Math.abs(v) - p.l + w * .65)) - w * .65; e = Math.max(e, h); if (t > -.42 && t < -.3) e = Math.max(e, -.004); } else if (p.k === 1) e = (Math.hypot(u / p.w, v / p.l) - 1) * Math.min(p.w, p.l); else e = Math.max(Math.abs(u) - p.w, Math.abs(v) - p.l);
      const q = (j & M) * S + (i & M), o = D[q]; if (e < .012) { const V = 128 - 118 * p.d * clamp((.012 - e) / .024, 0, 1); if (V < o) D[q] = V; } else if (e < .05 && p.k !== 2 && o >= 126) { const V = 128 + 46 * p.d * Math.sin((e - .012) / .038 * Math.PI); if (V > o) D[q] = V; }
    }
  },
  // отправить прямоугольник на видеокарту; карта замкнута, поэтому режем по краю
  up(x0, z0, x1, z1) {
    const S = this.S, m = this.m, i0 = Math.floor(x0 * m), i1 = Math.ceil(x1 * m), j0 = Math.floor(z0 * m), j1 = Math.ceil(z1 * m); if (i1 - i0 >= S || j1 - j0 >= S) { this.t.needsUpdate = true; return; }
    for (let j = j0; j <= j1;) { const a = ((j % S) + S) % S, h = Math.min(j1 - j + 1, S - a); for (let i = i0; i <= i1;) { const b = ((i % S) + S) % S, w = Math.min(i1 - i + 1, S - b), R = new Uint8Array(w * h); for (let y = 0; y < h; y++) R.set(this.D.subarray((a + y) * S + b, (a + y) * S + b + w), y * w); const t = new THREE.DataTexture(R, w, h, THREE.RedFormat); t.unpackAlignment = 1; R3.copyTextureToTexture(new THREE.Vector2(b, a), t, this.t); i += w; } j += h; }
  },
  // очистить клетки и нарисовать то, что в них было
  redo(x0, z0, x1, z1) { const S = this.S, m = this.m, M = S - 1; for (let j = Math.round(z0 * m); j < Math.round(z1 * m); j++) for (let i = Math.round(x0 * m); i < Math.round(x1 * m); i++) this.D[(j & M) * S + (i & M)] = 128; for (let x = x0 - 1; x <= x1; x++) for (let z = z0 - 1; z <= z1; z++) { const a = this.P.get(this.key(x, z)); if (a) for (const p of a) this.stamp(p); } this.up(x0, z0, x1, z1); },
  upd(dt) {
    if (!this.t) { if (W.snow < .3 || !PHOTO.ok) return; this.init(); } const x = Math.round(P.x), z = Math.round(P.z), H = 20; this.U.tc.value.set(P.x, P.z);
    if (this.cx === null || Math.abs(x - this.cx) > 12 || Math.abs(z - this.cz) > 12) { this.cx = x; this.cz = z; this.D.fill(128); for (const [, p] of this.Q) if (Math.abs(p.x - x) < H && Math.abs(p.z - z) < H) this.stamp(p); this.t.needsUpdate = true; return; }
    if (x !== this.cx) { const a = this.cx, s = Math.sign(x - a); this.cx = a + s; s > 0 ? this.redo(a + H, this.cz - H, a + H + 1, this.cz + H) : this.redo(a - H - 1, this.cz - H, a - H, this.cz + H); } if (z !== this.cz) { const a = this.cz, s = Math.sign(z - a); this.cz = a + s; s > 0 ? this.redo(this.cx - H, a + H, this.cx + H, a + H + 1) : this.redo(this.cx - H, a - H - 1, this.cx + H, a - H); }
    if (W.snow < .2 && this.Q.length) { this.P.clear(); this.Q = []; this.cx = null; }
    // метель заметает
    if (LIVE.gust > .4 && W.dry) { this.sT = (this.sT || 0) - dt; if (this.sT < 0) { this.sT = .03; const S = this.S, M = S - 1, m = this.m, X = this.cx - H + Math.floor(rnd(20)) * 2, Z = this.cz - H + Math.floor(rnd(20)) * 2; for (let j = Math.round(Z * m); j < (Z + 2) * m; j++) for (let i = Math.round(X * m); i < (X + 2) * m; i++) { const q = (j & M) * S + (i & M); this.D[q] = 128 + (this.D[q] - 128) * .6; } for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const k = this.key(X + a, Z + b), L = this.P.get(k); if (L) for (const p of L) p.d *= .6; } this.up(X, Z, X + 2, Z + 2); } }
  },
  step(o, dt, v, s, f) { o.fd_ = (o.fd_ || 0) + v * dt; if (o.fd_ > s) { o.fd_ = 0; o.fs_ = -(o.fs_ || 1); f(o.fs_); } }
};
/* ---------- лёд ---------- */
const ICE = {
  k: 0, H: [], L: [],
  want() { const d = W.day - 1 + W.t / 24; if (HARD.on) return smooth(1.75, 2.7, d); const x = YEAR.x(); return smooth(2.35, 3.3, x) * (1 - smooth(6.5, 7.1, x)); },
  init() {
    const g = W.wmesh.geometry, q = new THREE.BufferGeometry(), n = g.attributes.position.count, N = new Float32Array(n * 3); for (let i = 0; i < n; i++) N[i * 3 + 1] = 1; q.setAttribute('position', g.attributes.position); q.setAttribute('normal', new THREE.BufferAttribute(N, 3)); q.setIndex(g.index); q.computeBoundingSphere();
    const m = this.mt = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .2, metalness: 0, transparent: true }), u = this.u = { ik: { value: 0 }, tn: { value: TEX.get('rock') } }; m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, SNOWT.U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform float ik;uniform sampler2D tn,tk;uniform vec2 tc;float iR;vec3 gNn;
        vec2 iv(vec2 q){vec2 ci=floor(q),cf=fract(q);float c1=9.,c2=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 o=vec2(float(i),float(j)),h=fract(sin(vec2(dot(ci+o,vec2(127.1,311.7)),dot(ci+o,vec2(269.5,183.3))))*43758.5);float e=length(o+h-cf);if(e<c1){c2=c1;c1=e;}else if(e<c2)c2=e;}return vec2(c1,c2-c1);}`)
        .replace('#include <color_fragment>', `{vec2 p=vW.xz;float vz=length(vViewPosition),n=texture2D(tn,p*.013).b-.5+texture2D(tn,p*.041).b-.5,n1=texture2D(tn,p*.13).b-.5,n2=texture2D(tn,p*.7).b-.5;gNn=vec3(0.);
          vec3 c=mix(vec3(.03,.062,.075),vec3(.12,.18,.2),smoothstep(-.25,.25,n+n1*.5))*(1.+n2*.25);float nr=smoothstep(60.,8.,vz);vec2 a=iv(p*.23+n1*.7),b=iv(p*.95+n1*1.4+7.);float w1=smoothstep(.035,.0,a.y),w2=smoothstep(.03,.0,b.y)*smoothstep(.0,.12,n1+n*.4);c+=vec3(.42,.5,.52)*(w1*.75+w2*.35)*nr;c+=vec3(.25,.3,.31)*smoothstep(.1,.02,length(fract(p*3.3+n1*2.)-.5)-.02)*step(.72,fract(sin(dot(floor(p*3.3+n1*2.),vec2(12.9,78.2)))*437.5))*nr*.5;
          float sm=smoothstep(-.05,.11,n*1.7+n1*.22+n2*.06+(texture2D(tn,p*.0043).b-.5)*1.2+(ik-1.)*.5+.02);c=mix(c,vec3(.5,.55,.63)*(1.+n2*.25+n1*.25),sm*.95);iR=mix(.13+max(w1,w2)*.3,.85,sm);gNn.xy=vec2(n2,n1)*.12*sm;
          ${PHOTO.ok ? SNOWT.glsl('sm') : ''}diffuseColor.rgb=c;diffuseColor.a=ik>.99?1.:smoothstep(0.,.25,ik*1.35-.1-(n+.5)*.35-w1*.1);if(diffuseColor.a<.02)discard;}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=iR;').replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(gNn.x,0.,-gNn.y,0.)).xyz);');
    }; const q_ = this.m = new THREE.Mesh(q, m); q_.position.y = ICEY - .35 - .004; q_.receiveShadow = true; q_.visible = false; scene.add(q_);
    this.hg = new THREE.CircleGeometry(1, 20); this.hg.rotateX(-Math.PI / 2); this.hm = new THREE.MeshStandardMaterial({ color: 0x030a0c, roughness: .04, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); this.rg = new THREE.TorusGeometry(1, .13, 6, 22); this.rg.rotateX(Math.PI / 2); this.rm = new THREE.MeshStandardMaterial({ color: 0xaebfca, roughness: .5 });
  },
  zone: () => ZN(P.x) === 0 && !DEEP.on,
  upd(dt) {
    const k = this.want(); this.k = k; ICEK = k > .3 ? 1 : 0; if (!this.m) { if (k < .02 || !W.wmesh) return; this.init(); } const on = k > .02 && P.x > -900 && !DEEP.on; this.m.visible = on; this.u.ik.value = k > .97 ? 1 : k; if ((k > .97) === this.mt.transparent) { this.mt.transparent = k <= .97; this.mt.needsUpdate = true; } W.wmesh.visible = !(on && k > .97); if (!ICEK && this.H.length) { for (const h of this.H) scene.remove(h.g); this.H = []; } if (!on || !ICEK || !G.on) return;
    const wd = WD0(P.x, P.z), at = wd < -.5 && Math.abs(P.y - ICEY) < .3 && !CAR.on && !P.dead; if (at && !G.did.ice) { G.did.ice = 1; UI.toast('Река встала. По льду можно ходить, но пока он тонкий, не бегайте: треснет.'); }
    // тонкий лёд трещит под бегущим
    if (at && k < .86) { const load = (P.running ? 1 : P.spd > 2 ? .22 : P.cr ? 0 : .05) * (P.air ? 2 : 1) * smooth(.9, .4, k) * smooth(0, -5, wd) * (P.eq.legs && P.eq.legs.id === 'ski' ? .3 : 1); this.s = clamp((this.s || 0) + (load - .12) * dt * .38, 0, 1); const st = Math.floor(this.s * 4); if (st > (this.st || 0)) { SND.play('crack'); FIGHT.shake(.12); DEC.put(V3(P.x, ICEY + .004, P.z), V3(0, 1, 0), 6, .9 + st * .5); if (st === 1) UI.toast('Лёд трещит! Идите шагом или пригнитесь.', 'bad'); } this.st = st; if (this.s >= 1) this.fall(); } else { this.s = Math.max(0, (this.s || 0) - dt * .2); this.st = 0; }
  },
  hole(x, z, r) { const g = new THREE.Group(), a = new THREE.Mesh(this.hg, this.hm), b = new THREE.Mesh(this.rg, this.rm); a.scale.setScalar(r); b.scale.set(r * 1.04, r * .5, r * 1.04); g.add(a, b); g.position.set(x, ICEY + .006, z); g.rotation.y = rnd(6); scene.add(g); const h = { x, z, r, g }; this.H.push(h); if (this.H.length > 8) scene.remove(this.H.shift().g); return h; },
  fall() { this.s = 0; this.st = 0; const x = P.x, z = P.z; this.hole(x, z, .95); SND.play('splash'); SND.play('crack'); P.wetB = 1; P.heat = Math.max(4, P.heat - 34); P.st = 0; P.hurt(9 * DIF[OPT.dif].dmg, { raw: 1, why: 'ледяная вода' }); FIGHT.shake(1); for (let i = 0; i < 30; i++) FX.add(x + rnd(-.6, .6), ICEY + .1, z + rnd(-.6, .6), rnd(-1.4, 1.4), rnd(2, 5), rnd(-1.4, 1.4), rnd(.5, 1), rnd(.05, .14), this.fc || (this.fc = col('#b9cbd2')), { g: 9 }); UI.big('Лёд проломился', 'Вы выбрались, но промокли насквозь. Скорее к огню.');
    for (let r = 2; r < 5; r += .5) for (let i = 0; i < 12; i++) { const a = P.yaw + Math.PI + i * .5236 * (i % 2 ? 1 : -1), X = x - Math.sin(a) * r, Z = z - Math.cos(a) * r; if (!collide({ x: X, z: Z }, .35, groundAt(X, Z, ICEY + 1), 1.7)) { P.x = X; P.z = Z; P.y = groundAt(X, Z, ICEY + 1); P.vx = P.vz = P.vy = 0; return; } } },
  near(r = 3.2) { let b = null, d = r; for (const h of this.H) { const q = Math.hypot(h.x - P.x, h.z - P.z); if (q < d) { d = q; b = h; } } return b; },
  use(c) {
    if (!ICEK || !this.zone() || !this.m) return; const h = this.near(), wd = WD0(P.x, P.z); if (h) c(h.x, ICEY, h.z, 3, P.has('empty') ? 'Набрать речной воды' : 'Попить из проруби (опасно)', () => USE.well(1), P.hand && P.hand.id === 'rod' ? 3 : .5);
    else if (wd < -2.5 && P.y < ICEY + .3 && P.pitch < -.45) { const t = P.has('axe') || P.has('bar'); c(P.x - Math.sin(P.yaw) * 1.3, ICEY, P.z - Math.cos(P.yaw) * 1.3, 2.8, t ? 'Прорубить лунку' : 'Для лунки нужен топор или лом', () => { if (!t) return; const x = P.x - Math.sin(P.yaw) * 1.3, z = P.z - Math.cos(P.yaw) * 1.3; let n = 0; P.doing('Рублю лёд', 5, () => { this.hole(x, z, .24); SND.play('splash'); SKILL.add('surv', 1); UI.toast('Лунка готова. Можно рыбачить удочкой и брать воду.'); }); }, .6); }
  }
};
/* ---------- метель ---------- */
const BLIZ = {
  k: 0,
  init() {
    const n = OPT.hi && !TOUCH ? 4200 : 1300, a = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = Math.random() * 26, y = Math.random() * 12, z = Math.random() * 26; a.set([x, y, z, x, y, z], i * 6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); this.t = { value: 0 };
    this.m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: this.t, c: W.uR, k: { value: 0 }, lc: { value: new THREE.Color() } }, vertexShader: 'uniform float t,k;uniform vec3 c;varying float a;void main(){vec3 p=position;float b=float(gl_VertexID%2),s=fract(p.x*7.31+p.z*3.7);vec3 v=vec3(11.+s*6.,-2.2-s*1.5,4.6+s*3.);v.y+=sin(t*1.7+p.x)*.8;p+=v*t;p.y=mod(p.y-c.y,12.)-5.;p.xz=mod(p.xz-c.xz,26.)-13.;float d=length(p);a=(1.-b*.8)*smoothstep(.8,2.2,d)*smoothstep(13.,8.,length(p.xz));p-=v*b*.03;gl_Position=projectionMatrix*viewMatrix*vec4(p+c,1.);}', fragmentShader: 'uniform float k;uniform vec3 lc;varying float a;void main(){gl_FragColor=vec4(lc,min(1.,a*k*.85));\n#include <encodings_fragment>\n}' })); this.m.frustumCulled = false; this.m.visible = false; scene.add(this.m);
    // иней по краям экрана
    const c = document.createElement('canvas'), w = c.width = 960, h = c.height = 540, q = c.getContext('2d'), R = seeded(31); q.lineCap = 'round'; const fern = (x, y, A, l, d) => { if (l < 3) return; const X = x + Math.cos(A) * l, Y = y + Math.sin(A) * l; q.strokeStyle = `rgba(226,240,250,${.13 + d * .1})`; q.lineWidth = .5 + d * .6; q.beginPath(); q.moveTo(x, y); q.lineTo(X, Y); q.stroke(); const n = 5; if (d > 0) for (let i = 1; i <= n; i++) for (const s of [-1, 1]) if (R() < .85) fern(lerp(x, X, i / n), lerp(y, Y, i / n), A + s * (.75 + R() * .3), l * (.42 - i * .045), d - 1); if (d > 1) fern(X, Y, A + (R() - .5) * .5, l * .7, d); };
    for (let i = 0; i < 95; i++) { const s = R() * 2 * (w + h), [x, y] = s < w ? [s, 0] : s < w + h ? [w, s - w] : s < 2 * w + h ? [s - w - h, h] : [0, s - 2 * w - h], cn = 1 - Math.min(Math.hypot(Math.min(x, w - x), Math.min(y, h - y)) / 330, 1); fern(x, y, Math.atan2(h / 2 - y, w / 2 - x) + (R() - .5) * 1.1, 22 + R() * 26 + cn * 46, 2); } const d = this.fr = document.createElement('div'); d.style.cssText = `position:fixed;inset:0;pointer-events:none;opacity:0;z-index:1;background:url(${c.toDataURL('image/webp', .8)}) center/100% 100%,radial-gradient(ellipse at center,#dcebf500 58%,#dcebf53a 100%)`; document.body.insertBefore(d, document.body.firstChild); const cv = document.getElementById('hud'); if (cv && cv.parentNode) cv.parentNode.insertBefore(d, cv);
  },
  upd(dt) {
    const on = W.dry && W.snow > .3 && !DEEP.on ? LIVE.gust : 0; this.k = damp(this.k, on, 1.2, dt); const out = !P.roof && !DEEP.on, f = G.on && !P.dead ? clamp(smooth(52, 18, P.heat) * (W.snow > .25 || NORTH.on ? 1 : .35) + (out ? this.k * .55 : 0), 0, 1) : 0; if (!this.m) { if (this.k < .02 && f < .02) return; this.init(); }
    this.t.value += dt; this.m.visible = this.k > .03 && out; if (this.m.visible) { this.m.material.uniforms.k.value = this.k; this.m.material.uniforms.lc.value.copy(sky.material.uniforms.hc.value).multiplyScalar(1.5).addScalar(.2); } this.f = damp(this.f || 0, f, f > (this.f || 0) ? .5 : .9, dt); const o = Math.round(this.f * 50) / 50; if (o !== this.o) { this.o = o; this.fr.style.opacity = o; }
    // позёмка стелется по земле
    if (this.k > .15 && out) { this.dT = (this.dT || 0) - dt; if (this.dT < 0) { this.dT = TOUCH ? .14 : .05; const a = rnd(TAU), r = rnd(3, 16), x = P.x - 6 + Math.cos(a) * r, z = P.z - 3 + Math.sin(a) * r, c = this.c || (this.c = new THREE.Color()); c.copy(scene.fog.color).multiplyScalar(1.12).addScalar(.03); FX.add(x, groundAt(x, z, P.y + 1) + rnd(.05, .5), z, rnd(6, 10) * this.k, rnd(-.1, .5), rnd(2.4, 4.4) * this.k, rnd(1, 1.9), rnd(.7, 1.5), c, { gr: .9, a: .11 }); } }
  }
};
/* ---------- одежда, пальцы, лыжи, дыхание ---------- */
Object.assign(IT, {
  glov: { n: 'Шерстяные перчатки', s: 1, k: 'wear', slot: 'hands', ic: 'glovm', c: '#5b5348', warm: 5, gl: 1, d: 'Пальцы не мёрзнут, стрелять и перезаряжать не мешают' }, mitt: { n: 'Меховые рукавицы', s: 1, k: 'wear', slot: 'hands', ic: 'mittm', c: '#7a5a3c', warm: 11, gl: 1, qr: 1.12, d: 'Самые тёплые, но перезарядка в них медленнее' },
  puh: { n: 'Пуховик', s: 3, k: 'wear', slot: 'body', ic: 'coat', c: '#7d3b2c', warm: 27, cap: 4, d: 'Лёгкий и тёплый. От ветра и мороза лучше ватника' }, bala: { n: 'Балаклава', s: 1, k: 'wear', slot: 'head', ic: 'hat', c: '#22262a', warm: 9, arm: .02, d: 'Закрывает лицо от ветра' },
  val: { n: 'Валенки', s: 2, k: 'wear', slot: 'legs', ic: 'boots', c: '#6d675f', warm: 15, cap: 1, d: 'Ноги в тепле, шаг по снегу тише' }, ski: { n: 'Лыжи', s: 4, k: 'wear', slot: 'legs', ic: 'skim', c: '#8a5a32', warm: 7, d: 'По снегу быстрее в полтора раза и лёд держит лучше' }
});
Object.assign(PRICE, { glov: 14, mitt: 26, puh: 38, bala: 16, val: 24, ski: 40 }); TAB.cloth.push(['glov', 5], ['puh', 2.5], ['bala', 3], ['val', 4]); TAB.home.push(['glov', 1.6], ['val', 1.2]); TAB.hunt.push(['mitt', 2], ['ski', 1.6], ['bala', 2]); TAB.mil.push(['glov', 2.5], ['bala', 2.5]); TAB.farm.push(['val', 3], ['glov', 2]);
CRAFT.push({ n: 'Сшить рукавицы', d: 'шкура и верёвка, нужен нож', ok: () => P.has('hide') && P.has('rope') && P.has('knife') && !P.has('mitt'), f() { P.take('hide'); P.take('rope'); give2('mitt', 1); SKILL.add('craft', 1); } }, { n: 'Вырезать лыжи', d: '3 дров и верёвка, нужен топор', ok: () => P.count('wood') >= 3 && P.has('rope') && P.has('axe') && !P.has('ski'), f() { P.take('wood', 3); P.take('rope'); give2('ski', 1); SKILL.add('craft', 2); } });
Object.assign(MODEL, {
  glovm(M, c) { for (const s of [-1, 1]) { const x = s * .06, z = s * .015, t = s * .12; M.rb(x, .018, z, .078, .03, .1, c, 8, { w: .05, s: 3 + s }); M.rb(x, .02, z + .072, .07, .034, .05, c, 8, { w: .07, s: 5 + s }); for (let i = 0; i < 4; i++) M.tube([[x + (i - 1.5) * .019, .02, z - .04], [x + (i - 1.5) * .0215 + t * .02, .021, z - .085], [x + (i - 1.5) * .024 + t * .04, .017, z - .118 + Math.abs(i - 1.6) * .011]], .0105, c, 8, 8); M.tube([[x - s * .03, .02, z + .01], [x - s * .056, .021, z - .022], [x - s * .064, .017, z - .05]], .0115, c, 8, 8); } },
  mittm(M, c) { for (const s of [-1, 1]) { const x = s * .068, z = s * .016; M.rb(x, .03, z - .02, .095, .052, .16, c, 8, { w: .06, s: 4 + s, p: 3.2 }); M.rb(x, .032, z + .085, .108, .062, .05, col('#cbbb9f'), 8, { w: .22, s: 9 + s, p: 3 }); M.rb(x - s * .058, .028, z - .005, .036, .036, .078, c, 8, { w: .05, s: 6 + s, p: 3 }); } },
  skim(M, c) { for (const s of [-1, 1]) { const x = s * .055; M.ext([[-.78, .012], [.62, .012], [.72, .024], [.79, .062], [.785, .068], [.71, .034], [.61, .022], [-.78, .022]], x, .07, c, 5, { b: .002 }); M.rb(x, .034, -.02, .066, .022, .1, col('#2a2622'), 8, { p: 4 }); M.tube([[x - .034, .024, .02], [x - .03, .066, .022], [x + .03, .066, .022], [x + .034, .024, .02]], .006, col('#3a2a1c'), 8, 6); } }
});
const COLD = {
  f: 0, sk: () => P.eq && P.eq.legs && P.eq.legs.id === 'ski' && W.snow > .35 && !P.roof && !P.onFloor && !DEEP.on && !P.swim,
  upd(dt) {
    if (!G.on || P.dead) return; const g = P.eq.hands && IT[P.eq.hands.id].gl, t = HARD.temp() - (BLIZ.k || 0) * 8, out = !P.roof && !DEEP.on && !CAR.on, fire = CAMP.near(P.x, P.z, 5); this.f = clamp(this.f + (out && t < 0 && !fire ? g ? -dt / 30 : dt / 130 * clamp(-t / 8, .4, 1.8) : -dt / (fire ? 6 : 18)), 0, 1); if (this.f > .5 && !this.w) { this.w = 1; UI.toast('Пальцы немеют от холода: стрелять и перезаряжать труднее. Нужны перчатки, рукавицы или костёр.', 'bad'); } if (this.f < .1) this.w = 0; if (this.f > .3 && P.hand) { HANDS.kick.x += rnd(-1, 1) * this.f * .0016; HANDS.kick.r += rnd(-1, 1) * this.f * .003; }
    if (W.snow > .3 && LIVE.gust > .3 || t < -4 || W.snow > .3) { this.bT = (this.bT || 0) - dt; if (this.bT < 0) { this.bT = .35; const c = this.bc || (this.bc = new THREE.Color()); c.copy(scene.fog.color).multiplyScalar(1.3).addScalar(.08); const puff = (e, y, r, v) => { if ((e.brT = (e.brT ?? rnd(3)) - .35) > 0 || Math.hypot(e.x - P.x, e.z - P.z) > 16) return; e.brT = v > 3 ? 1 : rnd(2.2, 3.4); const s = Math.sin(e.yaw), k = Math.cos(e.yaw); for (let i = 0; i < 6; i++) FX.add(e.x + s * r + rnd(-.02, .02), y, e.z + k * r + rnd(-.02, .02), s * rnd(.3, .7), rnd(.05, .2), k * rnd(.3, .7), rnd(.7, 1.3), rnd(.04, .08), c, { gr: .22, a: .16 }); }; for (const m of MEN.L) if (m.st !== 'dead' && m.m.root.visible) puff(m, m.y + (m.ck > .5 || m.sit ? 1.05 : 1.58), .17, m.v); for (const e of ENEMY.L) if (e.st !== 'dead' && !e.low) puff(e, e.y + 1.5 * e.s, .22, e.v); for (const a of FAUNA.L) if (a.st !== 'dead' && a.K.L > .4) puff(a, a.y + a.K.L * .8, a.K.L * .75, a.v); } }
  }
};
{
  // следы: вместо плоских пятен теперь продавленный снег
  const ft = SEASON.foot; SEASON.foot = function (x, z, yaw, s, w = .06, l = .15) { if (!PHOTO.ok) return ft.call(this, x, z, yaw, s, w, l); const cs = Math.cos(yaw), sn = Math.sin(yaw), pw = w !== .06; SNOWT.add(x + cs * s * .11, z - sn * s * .11, yaw, pw ? w : .052, pw ? l : .145, pw ? 1 : 0, w > .15 ? .6 : 1); };
  const sk = SEASON.sky; SEASON.sky = function () { sk.call(this); if (PHOTO.ok) this.tr.visible = false; const k = BLIZ.k; if (k > .02 && !DEEP.on) { const u = sky.material.uniforms, f = scene.fog; f.far = lerp(f.far, 46, smooth(0, .9, k)); f.near = lerp(f.near, 1, k); u.tc.value.lerp(f.color, k * .92); u.hc.value.lerp(f.color, k * .92); u.sc.value.multiplyScalar(1 - k * .9); } if (sky.material.uniforms.bz) sky.material.uniforms.bz.value = DEEP.on ? 0 : smooth(.05, .9, k); if (RIDGE.m && k > .02) RIDGE.m.uniforms.hz.value = Math.max(RIDGE.m.uniforms.hz.value, smooth(0, .8, k)); };
  const pr = SEASON.pre; SEASON.pre = function () { pr.call(this); ICE.upd(1 / 60); };
  const up = SEASON.upd; SEASON.upd = function (dt) {
    const ski = COLD.sk(), b = this.pb; if (ski) this.pb = Math.floor(P.bob * 2); up.call(this, dt); SNOWT.upd(dt); BLIZ.upd(dt); COLD.upd(dt); if (DEEP.on || !G.on || W.snow < .35) return;
    if (ski && P.spd > .3) { this.sd = (this.sd || 0) + P.spd * dt; if (this.sd > .3) { this.sd = 0; const a = Math.atan2(P.vx || 0, P.vz || 0), c = Math.cos(a), s = Math.sin(a); for (const q of [-.11, .11]) SNOWT.add(P.x + c * q, P.z - s * q, a, .034, .24, 2, .6); } }
    for (const m of MEN.L) if (m.st !== 'dead' && m.v > .3 && Math.hypot(m.x - P.x, m.z - P.z) < 45 && Math.abs(m.y - hAt(m.x, m.z)) < .1) SNOWT.step(m, dt, m.v, .75, s => this.foot(m.x, m.z, m.mw ?? m.yaw, s));
    if (CAR.on && CAR.cur && CAR.cur.c && (ICEK || WD0(CAR.cur.c.x, CAR.cur.c.z) > 0) && Math.abs(CAR.cur.v || CAR.v || 0) > .4) { const c = CAR.cur.c, v = Math.abs(CAR.cur.v || CAR.v || 0); this.cd = (this.cd || 0) + v * dt; if (this.cd > .5) { this.cd = 0; const y = (c.a || 0), C = Math.cos(y), S = Math.sin(y); if (Math.abs((c.y ?? hAt(c.x, c.z)) - hAt(c.x, c.z)) < .5) for (const q of [-.72, .72]) SNOWT.add(c.x + C * q, c.z - S * q, y, .09, .34, 2, .85); } }
    for (const g of RAG.L) if (!g.zz && g.p[0].y - g.e.y < .3) { const c = g.p[0], l = g.tl || (g.tl = { x: c.x, z: c.z }); if (Math.hypot(c.x - l.x, c.z - l.z) > .16) { l.x = c.x; l.z = c.z; SNOWT.add(c.x, c.z, 0, .2, .2, 1, .75); const t = g.p[2]; SNOWT.add(t.x, t.z, 0, .19, .19, 1, .7); } } else if (g.zz && !g.tz) { g.tz = 1; for (const i of [0, 2, 3, 4, 9, 10, 12]) SNOWT.add(g.p[i].x, g.p[i].z, 0, .13, .13, 1, .6); }
  };
  const sp = LIMB.sp; LIMB.sp = function () { return sp.call(this) * (COLD.sk() ? 1.45 : 1); }; const sl = LIMB.slow; LIMB.slow = function () { return sl.call(this) * (1 + .4 * COLD.f) * (P.eq.hands && IT[P.eq.hands.id].qr || 1); };
  const sh = WEAP.shoot; WEAP.shoot = function (d) { return sh.call(this, COLD.f > .3 ? Object.assign({}, d, { sp: d.sp * (1 + COLD.f * .8) + COLD.f * .003 }) : d); };
  const cl = HARD.clk; HARD.clk = function () { if (this.on || DEEP.on || W.snow < .15 && YEAR.warm() < .1) return cl.call(this); const t = Math.round(this.temp() - (BLIZ.k || 0) * 8); return `, ${t < 0 ? '−' : ''}${Math.abs(t)}°`; };
  const lk = BODY.look; BODY.look = function () { const o = lk.call(this), h = P.eq && P.eq.hands; if (h) { o.skin = IT[h.id].c; o.gl = h.id; } return o; };
  // рыбалка из лунки
  const spt = FISH.spot; FISH.spot = function () { if (ICEK && ICE.zone() && !P.swim) { const h = ICE.near(3); return h ? { x: h.x, z: h.z, d: Math.max(1.9, Math.hypot(h.x - P.x, h.z - P.z)) } : null; } return spt.call(this); };
  const eu = BOX.use; BOX.use = function (c) { eu.call(this, c); ICE.use(c); };
  const sf = P.surf; P.surf = function () { if (ICEK && this.y < ICEY + .1 && WD0(this.x, this.z) < 0 && ICE.zone()) return Math.random() < .5 ? 'snow' : 'stone'; return sf.call(this); };
}
