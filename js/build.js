'use strict';
/* Строитель: всё рукотворное собирается из брусков и цилиндров в одну сетку.
   Вид поверхности (доски, брёвна, кирпич, шифер…) рисует шейдер по номеру K и координатам в метрах */
const K = { plaster: 0, plank: 1, log: 2, brick: 3, slate: 4, wood: 5, metal: 6, conc: 7, cloth: 8 };
class Mesher {
  constructor() { this.P = []; this.N = []; this.C = []; this.U = []; this.I = []; this.frame(0, 0, 0, 0); }
  frame(x, y, z, a) { this.f = { x, y, z, c: Math.cos(a), s: Math.sin(a), a }; return this; }
  // сетки собраны: списки вершин больше не нужны
  free() { this.P = []; this.N = []; this.C = []; this.U = []; this.I = []; }
  vert(x, y, z, nx, ny, nz, c, u, v, k) { const f = this.f; this.P.push(f.x + f.c * x + f.s * z, f.y + y, f.z - f.s * x + f.c * z); this.N.push(f.c * nx + f.s * nz, ny, -f.s * nx + f.c * nz); this.C.push(c.r, c.g, c.b); this.U.push(u, v, k); }
  // o: m — матрица до поворота дома, inn — номер внутренней грани, ic/ik — её цвет и вид, gb — темнее у земли, sh — общий множитель
  box(x, y, z, w, h, d, c, k = 0, o = {}) {
    const hx = w / 2, hy = h / 2, hz = d / 2, v = new THREE.Vector3(), n = new THREE.Vector3(), F = Mesher.F;
    for (let f = 0; f < 6; f++) {
      if (o.skip && o.skip.includes(f)) continue; const q = F[f], s = this.P.length / 3, inn = o.inn === f || o.inn === 9; let cc = inn && o.ic ? o.ic : c; const kk = inn && o.ik !== undefined ? o.ik : k, mul = (o.sh || 1) * (inn ? .6 : 1);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const px = q[0][0] * hx + q[1][0] * a * hx + q[2][0] * b * hx, py = q[0][1] * hy + q[1][1] * a * hy + q[2][1] * b * hy, pz = q[0][2] * hz + q[1][2] * a * hz + q[2][2] * b * hz; let u, w2;
        const lx = o.m ? px : px + x, ly = o.m ? py : py + y, lz = o.m ? pz : pz + z; if (f < 2) { u = lz; w2 = ly; } else if (f < 4) { u = lx; w2 = lz; } else { u = lx; w2 = ly; } if (o.up) [u, w2] = [w2, u];
        v.set(px, py, pz); n.set(...q[0]); if (o.m) { v.applyMatrix4(o.m); n.transformDirection(o.m); } const g = mul * (o.gb && b < 0 && f !== 2 && !inn ? .62 : 1); this.vert(v.x + x, v.y + y, v.z + z, n.x, n.y, n.z, { r: cc.r * g, g: cc.g * g, b: cc.b * g }, u, w2, kk);
      }
      this.I.push(s, s + 1, s + 2, s, s + 2, s + 3);
    } return this;
  }
  cyl(a, b, r0, r1, c, k = 5, n = 8, cap = true) {
    const A = V3(...a), B = V3(...b), d = B.clone().sub(A), L = d.length(); d.normalize(); const t = Math.abs(d.y) > .9 ? V3(1, 0, 0) : V3(0, 1, 0), u = t.cross(d).normalize(), w = d.clone().cross(u), s = this.P.length / 3;
    for (let i = 0; i <= n; i++) { const q = i / n * TAU, x = u.x * Math.cos(q) + w.x * Math.sin(q), y = u.y * Math.cos(q) + w.y * Math.sin(q), z = u.z * Math.cos(q) + w.z * Math.sin(q); this.vert(A.x + x * r0, A.y + y * r0, A.z + z * r0, x, y, z, c, 0, q * r0, k); this.vert(B.x + x * r1, B.y + y * r1, B.z + z * r1, x, y, z, c, L, q * r0, k); if (i < n) { const e = s + i * 2; this.I.push(e, e + 2, e + 1, e + 1, e + 2, e + 3); } }
    if (cap) for (const [p, r, g] of [[A, r0, -1], [B, r1, 1]]) { const e = this.P.length / 3; for (let i = 0; i < n; i++) { const q = i / n * TAU * g, x = u.x * Math.cos(q) + w.x * Math.sin(q), y = u.y * Math.cos(q) + w.y * Math.sin(q), z = u.z * Math.cos(q) + w.z * Math.sin(q); this.vert(p.x + x * r, p.y + y * r, p.z + z * r, d.x * g, d.y * g, d.z * g, c, x * r, y * r + z * r, k); if (i > 1) this.I.push(e, e + i - 1, e + i); } } return this;
  }
  // гладкая оболочка по сечениям: rings — массив колец одинаковой длины
  loft(R, c, k = 6, o = {}) {
    const n = R[0].length, s = this.P.length / 3, S = o.scale || 1, at = (i, j) => R[clamp(i, 0, R.length - 1)][(j + n) % n], a = V3(), b = V3();
    for (let i = 0; i < R.length; i++) for (let j = 0; j <= n; j++) { const p = at(i, j), q0 = at(i, j - 1), q1 = at(i, j + 1), r0 = at(i - 1, j), r1 = at(i + 1, j); a.set(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]); b.set(r1[0] - r0[0], r1[1] - r0[1], r1[2] - r0[2]); a.cross(b).normalize(); const cc = o.color ? o.color(p, i, j) : c; this.vert(p[0] * S, p[1] * S, p[2] * S, a.x, a.y, a.z, cc, p[0] + p[2], p[1], k); if (i < R.length - 1 && j < n) { const e = s + i * (n + 1) + j; this.I.push(e, e + 1, e + n + 1, e + 1, e + n + 2, e + n + 1); } } return this;
  }
  ell(x, y, z, rx, ry, rz, c, k = 8, m) { const g = new THREE.SphereGeometry(1, 12, 8), p = g.attributes.position, s = this.P.length / 3, v = V3(), n = V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); n.set(v.x / rx, v.y / ry, v.z / rz).normalize(); v.set(v.x * rx, v.y * ry, v.z * rz); if (m) { v.applyMatrix4(m); n.transformDirection(m); } this.vert(v.x + x, v.y + y, v.z + z, n.x, n.y, n.z, c, v.x, v.y, k); } for (let i = 0; i < g.index.count; i++) this.I.push(s + g.index.getX(i)); return this; }
  geo() { const g = new THREE.BufferGeometry(), A = (n, a) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); A('position', this.P); PACK(g, this.N, this.C); A('ku', this.U); g.setIndex(this.I); g.computeBoundingSphere(); return g; }
}
// нормали в байтах, цвет в шестнадцати битах: вершина весит 36 байт вместо 48; у больших сеток память процессора освобождается после отправки на видеокарту
const NILA = new Uint8Array(0), PACK = (g, N, C) => { const n = N.length / 3, nb = new Int8Array(n * 4), cb = new Uint16Array(n * 4), pk = a => { const b = new THREE.InterleavedBuffer(a, 4); if (n > 1500) b.onUpload(function () { this.array = NILA; }); return new THREE.InterleavedBufferAttribute(b, 3, 0, true); }; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { nb[i * 4 + k] = Math.round(N[i * 3 + k] * 127); cb[i * 4 + k] = Math.round(Math.min(1, Math.max(0, C[i * 3 + k])) * 65535); } g.setAttribute('normal', pk(nb)); g.setAttribute('color', pk(cb)); };
// издалека кусок дома рисуется без мелочей: треугольники лежат в порядке размера, g.cut — сколько рисовать на двух дальностях
const LODS = { L: [], T: 0, upd(dt) { this.T -= dt; if (this.T > 0) return; this.T = .23; const c = cam.position, z = (70 / cam.fov) * (OPT.hi ? 1.7 : 1); for (const m of this.L) { const s = m.geometry.boundingSphere, d = (s.center.distanceTo(c) - s.radius), g = m.geometry, q = g.cut; g.drawRange.count = d > 230 * z ? q[0] : d > 95 * z ? q[1] : q[2]; } } };
// большая сетка делится на квадраты, чтобы видеокарта рисовала только то, что в кадре
// мебель и утварь в домах лежат отдельно и рисуются только вблизи
const NEAR = { L: [], T: 0, upd(dt) { this.T -= dt; if (this.T > 0) return; this.T = .2; const R = cam.fov < 40 ? 70 : OPT.hi ? 30 : 20, c = cam.position; for (const m of this.L) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(c) - s.radius < R; } } };
const nearCut = (M, mat, f) => { const I = M.I, a = [], b = [], N = M.near; let j = 0; for (let i = 0; i < I.length; i += 3) { while (j < N.length && i >= N[j][1]) j++; (j < N.length && i >= N[j][0] ? b : a).push(I[i], I[i + 1], I[i + 2]); } M.near = null; M.I = b; if (b.length) for (const m of chunks(M, 16, mat, f)) NEAR.L.push(m); return a; };
function chunks(M, size, mat, f) {
  if (M.near && M.near.length) M.I = nearCut(M, mat, f);
  const B = new Map(), P_ = M.P, I = M.I, out = []; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, x = Math.floor(P_[a] / size), z = Math.floor(P_[a + 2] / size), k = x * 4096 + z; let c = B.get(k); if (!c) B.set(k, c = []); c.push(I[i], I[i + 1], I[i + 2]); }
  for (const L of B.values()) { const map = new Map(), id = []; for (const i of L) { let n = map.get(i); if (n === undefined) map.set(i, n = map.size); id.push(n); } const n = map.size, g = new THREE.BufferGeometry(), S = [['position', M.P], ['normal', M.N], ['color', M.C], ['ku', M.U]].map(([k, A]) => [k, A, new Float32Array(n * 3)]); for (const [o, j] of map) for (const [, A, T] of S) { T[j * 3] = A[o * 3]; T[j * 3 + 1] = A[o * 3 + 1]; T[j * 3 + 2] = A[o * 3 + 2]; } g.setAttribute('position', new THREE.BufferAttribute(S[0][2], 3)); PACK(g, S[1][2], S[2][2]); g.setAttribute('ku', new THREE.BufferAttribute(S[3][2], 3)); { const Q = S[0][2], bk = [[], [], []], e = (a, b) => (Q[a * 3] - Q[b * 3]) ** 2 + (Q[a * 3 + 1] - Q[b * 3 + 1]) ** 2 + (Q[a * 3 + 2] - Q[b * 3 + 2]) ** 2; for (let i = 0; i < id.length; i += 3) { const l = Math.max(e(id[i], id[i + 1]), e(id[i + 1], id[i + 2]), e(id[i], id[i + 2])); bk[l > .8 ? 0 : l > .07 ? 1 : 2].push(id[i], id[i + 1], id[i + 2]); } g.setIndex(bk[0].concat(bk[1], bk[2])); g.cut = [bk[0].length, bk[0].length + bk[1].length, id.length]; } g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); LODS.L.push(m); m.castShadow = m.receiveShadow = true; f && f(m); scene.add(m); out.push(m); }
  return out;
}
Mesher.F = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];

// ветки с отдельными листьями рисуются поверх старой розетки: две ветки, основание слева
function leafAtlas(img) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), R = seeded(41); q.drawImage(img, 0, 0, S, S); q.clearRect(16, 540, 490, 476);
  const leaf = (x, y, a, l) => { const k = .62 + R() * .75, g = R(); q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = `rgb(${(66 + g * 30) * k | 0},${(94 + g * 6) * k | 0},${(36 + g * 10) * k | 0})`; q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(l * .22, -l * .5, l * .72, -l * .36, l, 0); q.bezierCurveTo(l * .72, l * .36, l * .22, l * .5, 0, 0); q.fill(); q.strokeStyle = `rgba(150,160,90,.35)`; q.lineWidth = 1.2; q.beginPath(); q.moveTo(0, 0); q.lineTo(l * .9, 0); q.stroke(); q.restore(); };
  for (const y0 of [660, 895]) {
    const twig = (x, y, a, len, w, d) => { const n = Math.ceil(len / 13); let px = x, py = y; for (let i = 1; i <= n; i++) { a += (R() - .5) * .16; const nx = px + Math.cos(a) * 13, ny = py + Math.sin(a) * 13; if (nx > 470 || Math.abs(ny - y0) > 84) break; q.strokeStyle = '#4a3c28'; q.lineWidth = Math.max(1.4, w * (1 - i / n)); q.beginPath(); q.moveTo(px, py); q.lineTo(nx, ny); q.stroke(); px = nx; py = ny; if (d && i > 2 && i % 3 === 0) for (const s of [-1, 1]) if (R() < .88) twig(px, py, a + s * (.55 + R() * .4), 60 + R() * 60, 2.6, 0); if (!d || i > n * .4) for (const s of [-1, 1]) if (R() < .72) leaf(px, py, a + s * (.5 + R() * .7), 21 + R() * 13); } if (px < 470) leaf(px, py, a, 27); };
    twig(26, y0, 0, 430, 7, 1);
  }
  // у прозрачных точек цвет соседей, иначе вдали вокруг листьев тёмная кайма
  const D = q.getImageData(0, 0, S, S), d = D.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { const x = i / 4 % S, y = i / 4 / S | 0, l = x < 512 && y > 520; d[i] = l ? 72 : 50; d[i + 1] = l ? 88 : 66; d[i + 2] = l ? 38 : 42; }
  return { data: new Uint8Array(d.buffer), width: S, height: S };
}
const TEX = {
  T: {}, wait: [],
  get(n, srgb) { if (this.T[n]) return this.T[n]; const t = this.T[n] = new THREE.Texture(), i = new Image(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.encoding = THREE.sRGBEncoding; this.wait.push(new Promise(r => { i.onload = () => { if (n === 'leaf') { t.image = leafAtlas(i); t.isDataTexture = true; } else t.image = i; t.needsUpdate = true; r(); }; i.onerror = r; })); i.src = TEXD[n]; return t; }
};
const BUMP = `vec3 bmg(vec3 N,vec3 p,float hx,float hy){vec3 dx=dFdx(p),dy=dFdy(p);vec3 a=cross(dy,N),b=cross(N,dx);float d=dot(dx,a);vec3 q=abs(d)*N-sign(d)*(hx*a+hy*b);float l=dot(q,q);return l>1e-22?q*inversesqrt(l):N;}
vec3 bmp(vec3 N,vec3 p,float h){float a=length(dFdx(p))*.55,b=length(dFdy(p))*.55;return bmg(N,p,clamp(dFdx(h),-a,a),clamp(dFdy(h),-b,b));}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n`;
// высота бревна, доски и дерева в точке: наклон считается по соседним точкам, а не по квадратам 2×2, иначе рябит
const HGT = `float hgt(float k,vec2 u){if(k==1.){float f=fract(u.y/.17),b=floor(u.y/.17);return smoothstep(0.,.09,f)*smoothstep(1.,.95,f)*.012+(texture2D(tb,vec2(u.x*.6+b*.37,u.y*2.6)).b-.5)*.01;}
if(k==2.){float f=2.*fract(u.y/.27)-1.,b=floor(u.y/.27);return sqrt(max(0.,1.-f*f))*.07+(texture2D(tb,vec2(u.x*.35+b*.41,u.y*1.7)).b-.5)*.012;}
return (texture2D(tb,vec2(u.x*.7,u.y*3.1)).b-.5)*.006;}\n`;
let MAT, MATV;
function initMat() {
  const mk = sm => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0 });
    m.onBeforeCompile = s => {
      s.uniforms.tp = { value: TEX.get('plaster') }; s.uniforms.tb = { value: TEX.get('bark') }; s.uniforms.wet = W.uWet; s.uniforms.snow = W.uSnow;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 ku;varying vec3 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=ku;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;uniform sampler2D tp,tb;uniform float wet,snow;float KH,KR,KF;vec2 KG;' + BUMP + HGT)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 u=vK.xy*${sm ? '3.' : '1.'};float k=floor(vK.z+.5);float n=texture2D(tp,u*.37).b-.5,n2=texture2D(tp,u*.053+.3).b-.5,A=1.;KH=n*.0035;KR=.9;KF=0.;KG=vec2(0.);vec3 c=diffuseColor.rgb;if(k==1.||k==2.||k==5.){vec2 ux=dFdx(u),uy=dFdy(u);float h0=hgt(k,u);KG=vec2(hgt(k,u+ux)-h0,hgt(k,u+uy)-h0);KF=1.;}
        if(k==1.){float f=fract(u.y/.17),b=floor(u.y/.17),g=texture2D(tb,vec2(u.x*.6+b*.37,u.y*2.6)).b-.5;float e=mix(smoothstep(0.,.09,f)*smoothstep(1.,.95,f),.9,smoothstep(.3,.8,fwidth(u.y/.17)));A=(.72+.4*h21(vec2(b,3.))+g*1.5)*mix(.35,1.,e);KH=e*.012+g*.01;c=mix(c,vec3(dot(c,vec3(.33)))*.9,smoothstep(.0,.12,n2+g*.4)*.6);}
        else if(k==2.){float f=fract(u.y/.27),b=floor(u.y/.27),r=sqrt(max(0.,1.-(2.*f-1.)*(2.*f-1.))),g=texture2D(tb,vec2(u.x*.35+b*.41,u.y*1.7)).b-.5;A=(.4+.65*r)*(.85+.3*h21(vec2(b,7.)))*(1.+g*1.8);KH=r*.07+g*.012;}
        else if(k==3.){vec2 q=u/vec2(.26,.085);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),b=floor(q);float e=smoothstep(0.,.05,f.x)*smoothstep(1.,.95,f.x)*smoothstep(0.,.13,f.y)*smoothstep(1.,.87,f.y);float fr=max(smoothstep(10.,32.,length(vViewPosition)),smoothstep(.25,.6,max(fwidth(u.y/.085),fwidth(u.x/.26))));e=mix(e,.86,fr);A=mix(.75+.45*h21(b),.97,fr)*(1.+n*2.);c=mix(vec3(.34,.32,.29),c*mix(vec3(1.),vec3(1.1,.9,.85),h21(b+5.)),e);KH=e*.01+n*.006;}
        else if(k==4.){float w=sin(u.x*42.)*(1.-smoothstep(.7,2.2,fwidth(u.x*42.)));A=(.78+.2*w)*(1.+n*2.6)*(1.-.35*smoothstep(.06,.0,fract(u.y/1.1)));KH=w*.016;c=mix(c,vec3(.13,.17,.06),smoothstep(.02,.16,n2+n*.6)*.7);}
        else if(k==5.){float g=texture2D(tb,vec2(u.x*.7,u.y*3.1)).b-.5;A=1.+g*1.7;KH=g*.006;KR=.75;}
        else if(k==6.){float r=smoothstep(.02,.13,n2+n*.55);c=mix(c*(1.+n*.7),vec3(.21,.085,.032)*(1.+n*3.),r*${sm ? '.12' : '.85'});KR=mix(.42,.95,r);KH=r*n*.012;}
        else if(k==7.){vec2 f=fract(u/vec2(3.,2.8));float e=smoothstep(0.,.008,f.x)*smoothstep(0.,.008,f.y);A=(1.+n*1.5+n2*2.)*mix(.55,1.,e);}
        else if(k==8.){A=1.+n*.9;KH=n*.003;KR=1.;}
        else if(k==9.){float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5);c=c*(1.+n2*1.5)+vec3(.2,.235,.25)*fr*.6;c=mix(c,vec3(.17,.15,.12),smoothstep(.0,.16,n2+n*.4)*.35);KR=.1;KH=0.;}
        else if(k==10.){float w=abs(fract(u.x/.36)-.5),q=length(vec2(fract(u.x/.18)-.5,fract(u.y/.22+floor(u.x/.18)*.5)-.5));float m=smoothstep(.235,.25,w)*.16+smoothstep(.2,.16,q)*.2;A=(1.+n*.5)*(1.+n2*1.6)*(1.08-m);float cr=smoothstep(.1,.17,texture2D(tp,u*.16+.5).b-.5+n2*.8);c=mix(c,vec3(.27,.22,.17),cr*.7);KH=0.;}
        else {A=(1.+n*1.2)*(1.+n2*2.);float cr=smoothstep(.09,.16,texture2D(tp,u*.21+.5).b-.5+n2*.7);c=mix(c,vec3(.3,.24,.19),cr*.75);KH-=cr*.0025;}
        ${sm ? '' : 'if(snow>0.&&k!=8.&&k!=9.){float ny=dot(normalize(vNormal),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),m=smoothstep(.5,.62,ny)*(1.-smoothstep(.975,.99,ny))*smoothstep(.15,.5,snow*1.3-.2+n2*1.2);c=mix(c,vec3(.52,.57,.65),m);A=mix(A,1.+n*.4,m);KH*=1.-m*.6;KG*=1.-m*.6;KR=mix(KR,.85,m);}'}if(snow<0.){KH*=.22;KG*=.22;}diffuseColor.rgb=c*clamp(A,.15,1.9); }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(KR,KR*.72,wet);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{float fd=smoothstep(45.,8.,length(vViewPosition));if(fd>0.){if(KF>.5)normal=bmg(normal,-vViewPosition,KG.x*fd${sm ? '*.12' : ''},KG.y*fd${sm ? '*.12' : ''});else normal=bmp(normal,-vViewPosition,KH*fd${sm ? '*.12' : ''});}}`);
    }; m.customProgramCacheKey = () => 'mesher' + sm; m.extensions = { derivatives: true }; return m;
  }; MAT = mk(false); MATV = mk(true);
}
/* Земля города у плотины, порта и перевала: цвет задают вершины, а трава, песок, камень и снег ложатся по текстурам и уклону.
   Номер вида 8 обычная земля, 5 протоптанная тропа (снега меньше) */
let GMAT_ = null; const GMAT = () => GMAT_ || (GMAT_ = (() => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }); m.extensions = { derivatives: true }; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tg: { value: TEX.get('grass') }, ts: { value: TEX.get('sand') }, tr: { value: TEX.get('rock') }, wet: W.uWet, snow: W.uSnow }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 ku;varying vec3 vW,vG;varying float vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vG=normal;vT=clamp((8.-ku.z)/3.,0.,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vG;varying float vT;uniform sampler2D tg,ts,tr;uniform float wet,snow;float KH,KR;' + BUMP).replace('#include <color_fragment>', `#include <color_fragment>
      {vec2 p=vW.xz,p2=vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8);float up=normalize(vG).y,n=texture2D(ts,p*.017).b+texture2D(tr,p*.006).b-1.,n1=texture2D(tr,p*.09).b-.5,bl=smoothstep(-.08,.08,texture2D(tr,p*.031).b-.5+n*.3),g=mix(texture2D(tg,p*.55).b,texture2D(tg,p2*.4).b,bl)-.5,d=mix(texture2D(ts,p*.31).b,texture2D(ts,p2*.23).b,bl)-.5,r=texture2D(tr,vW.xy*.11).b+texture2D(tr,vW.zy*.11).b-1.,r2=texture2D(tr,vW.xy*.027+.3).b+texture2D(tr,vW.zy*.027+.3).b-1.;
      vec3 c=diffuseColor.rgb;float gr=smoothstep(.0,.03,c.g-c.r*.93)*(1.-vT),st=smoothstep(.84,.66,up+n1*.16);vec3 e=mix(c*(1.+d*2.+n1*1.5+n*.5),mix(c,c*vec3(1.35,1.06,.7),smoothstep(-.1,.14,n))*(1.+g*2.3+n1*.9),gr),k=vec3(.105,.1,.092)*(1.+r*2.2+r2*2.2);c=mix(e,k,st);
      KH=mix(mix(d*.012+n1*.03,g*.016,gr),r*.22+r2*.3,st);KR=mix(1.,.62,wet*.7);c=max(c,0.)*mix(1.,.62,wet*.8);if(snow>0.){float q=smoothstep(.1,.45,snow*1.45-.35-n1*.9-g*.35-vT*.42)*smoothstep(.5,.76,up+n1*.22+r2*.12);c=mix(c,vec3(.33,.375,.45)*(1.+n*.5+g*.2+n1*.45),clamp(q*mix(1.,.6+n1,vT),0.,1.));KH=mix(KH,n1*.03+n*.05,q);KR=mix(KR,.8,q);}diffuseColor.rgb=c;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=KR;').replace('#include <normal_fragment_maps>', 'float vd=length(vViewPosition),fd=smoothstep(40.,6.,vd)*mix(.22,1.,smoothstep(1.4,6.,vd));if(fd>0.)normal=bmp(normal,-vViewPosition,KH*fd);');
  }; return m;
})());
