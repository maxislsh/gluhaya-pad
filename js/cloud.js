'use strict';
/* Объёмные облака. Небо над головой считается лучами по трёхмерному шуму в отдельную картину купола, по одной клетке
   за кадр, поэтому почти ничего не стоит. В картине лежат не цвета, а доли: R — свет солнца, G — свет неба,
   B — прозрачность. Цвет кладёт шейдер неба, так что закат красит их сразу. Две последние картины плавно сменяют друг друга */
const CLD = {
  N: 6, i: 0, n: 0, ok: false,
  // бесшовный шум: R — крупные клубы, G и B — мелкие
  noise() {
    const S = 48, D = new Uint8Array(S * S * S * 4), R = seeded(4242), pts = f => { const a = new Float32Array(f * f * f * 3); for (let i = 0; i < a.length; i++) a[i] = R(); return a; }, W3 = [4, 8, 16].map(f => [f, pts(f)]), V = [4, 8].map(f => { const a = new Float32Array(f * f * f); for (let i = 0; i < a.length; i++) a[i] = R(); return [f, a]; });
    const wor = ([f, a], x, y, z) => { x *= f; y *= f; z *= f; const X = x | 0, Y = y | 0, Z = z | 0; let m = 9; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = (((Z + k + f) % f * f + (Y + j + f) % f) * f + (X + i + f) % f) * 3, dx = X + i + a[q] - x, dy = Y + j + a[q + 1] - y, dz = Z + k + a[q + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; } return 1 - Math.min(1, Math.sqrt(m)); };
    const val = ([f, a], x, y, z) => { x *= f; y *= f; z *= f; const X = x | 0, Y = y | 0, Z = z | 0, s = t => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = s(z - Z), g = (i, j, k) => a[((Z + k) % f * f + (Y + j) % f) * f + (X + i) % f]; return lerp(lerp(lerp(g(0, 0, 0), g(1, 0, 0), u), lerp(g(0, 1, 0), g(1, 1, 0), u), v), lerp(lerp(g(0, 0, 1), g(1, 0, 1), u), lerp(g(0, 1, 1), g(1, 1, 1), u), v), w); };
    let n = 0; for (let k = 0; k < S; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = i / S, y = j / S, z = k / S, a = wor(W3[0], x, y, z), b = wor(W3[1], x, y, z), c = wor(W3[2], x, y, z), p = val(V[0], x, y, z) * .65 + val(V[1], x, y, z) * .35; D[n++] = clamp(p * .55 + (a * .6 + b * .4) * .62 - .06, 0, 1) * 255; D[n++] = clamp(b * .62 + c * .38, 0, 1) * 255; D[n++] = c * 255; D[n++] = 255; }
    const t = new THREE.DataTexture3D(D, S, S, S); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
  },
  init() {
    if (!GFX.ok || OPT.fx < 1) return; const S = this.S = VID.soft() && !window.HD ? 384 : TOUCH ? 512 : 1024, L = THREE.LinearFilter; this.R = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(S, S, { minFilter: L, magFilter: L, type: THREE.HalfFloatType, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }));
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { nz: { value: this.noise() }, sv: { value: V3() }, cv: { value: .4 }, t: { value: 0 }, st: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp sampler3D;varying vec2 u;uniform sampler3D nz;uniform vec3 sv;uniform float cv,t,st;const float R=90000.,A=1500.,B=3500.;
      float sph(vec3 v,float h){float b=v.y*R;return -b+sqrt(b*b+2.*R*h+h*h);}
      float den(vec3 p,float h,float q){vec3 w=vec3(p.x+t*9.,p.y,p.z+t*4.);float c=texture(nz,vec3(w.x,w.z,0.)*.0000385+vec3(0.,0.,.31)).r*.6+texture(nz,w.xzy*.000113).r*.4;float k=mix(.59,.3,cv),g=smoothstep(0.,.1,h)*smoothstep(1.,mix(.35,.75,cv),h);float d=smoothstep(k,k+.2,c)*g;if(d<=0.)return 0.;vec3 e=w*.00047;float n=texture(nz,e+vec3(0.,t*.0007,0.)).r;d=d-(1.-n)*.95*(1.-d*.35);if(q>.5&&d>0.){float f=texture(nz,e*4.3).g*.65+texture(nz,e*11.).b*.35;d-=(1.-f)*.34*(1.-d);}return clamp(d*1.7,0.,1.);}
      void main(){float r=dot(u,u);if(r>1.12){gl_FragColor=vec4(0.,0.,1.,0.);return;}vec3 v=normalize(vec3(2.*u.x,max(1.-r,.006),2.*u.y));float a=sph(v,A),b=min(sph(v,B),a+15000.),T=1.,S=0.,G=0.;const float N=44.;float dt=(b-a)/N,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),x=a+dt*j;
      for(float i=0.;i<N;i++){vec3 p=v*x;float h=(length(vec3(p.x,p.y+R,p.z))-R-A)/(B-A);float d=den(p,clamp(h,0.,1.),step(x,30000.));if(d>.004){float l=0.,s=70.;for(float k=1.;k<6.;k++){vec3 q=p+sv*s;float hh=(length(vec3(q.x,q.y+R,q.z))-R-A)/(B-A);if(hh<1.)l+=den(q,clamp(hh,0.,1.),0.)*s*.8;s*=1.75;}
        float e=max(exp(-l*.0062),exp(-l*.0016)*.32),pw=1.-exp(-d*5.),w=1.-exp(-d*dt*.0085);S+=T*w*e*mix(1.,pw*1.25,.55);G+=T*w*mix(.38,1.,clamp(h,0.,1.))*mix(1.,.62,d);T*=1.-w;if(T<.012){T=0.;break;}}x+=dt;}
      float f=smoothstep(60000.,24000.,a);gl_FragColor=vec4(S*f,G*f,mix(1.,T,f),1.);}` });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.q = new THREE.Mesh(g, this.m); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.c = new THREE.Camera(); const u = sky.material.uniforms; u.ca = { value: null }; u.cb = { value: null }; u.cm = { value: 1 }; this.u = u; this.ok = true;
    const all = () => { this.start(); for (let i = 0; i < this.N * this.N; i++) this.tile(i); this.swap(); }; all(); all(); this.start();
    LIT.SKY = this.paint(LIT.SKY).replace('uniform sampler2D ck;', 'uniform sampler2D ck,ca,cb;uniform float cm;');
  },
  start() { const u = this.m.uniforms; u.sv.value.copy(SUND); u.cv.value = clamp(this.u.cl.value, 0, 1); u.t.value = W.uT.value + (W.t || 0) * 90; this.i = 0; },
  tile(i) { const n = this.N, s = this.S / n, r = this.R[2], x = i % n, y = i / n | 0; r.scissorTest = true; r.scissor.set(Math.floor(x * s), Math.floor(y * s), Math.ceil(s) + 1, Math.ceil(s) + 1); r.viewport.set(0, 0, this.S, this.S); const ac = R3.autoClear, sh = R3.shadowMap.autoUpdate, nu = R3.shadowMap.needsUpdate, o = R3.getRenderTarget(); R3.autoClear = false; R3.shadowMap.autoUpdate = R3.shadowMap.needsUpdate = false; R3.setRenderTarget(r); R3.render(this.s, this.c); R3.setRenderTarget(o); R3.autoClear = ac; R3.shadowMap.autoUpdate = sh; R3.shadowMap.needsUpdate = nu; },
  swap() { const [a, b, c] = this.R; this.R = [b, c, a]; this.u.ca.value = this.R[0].texture; this.u.cb.value = this.R[1].texture; this.u.cm.value = 0; },
  upd() {
    if (!this.ok || DEEP.on) return; const n = this.N * this.N, jump = Math.abs(this.m.uniforms.cv.value - clamp(this.u.cl.value, 0, 1)) > .3 || this.m.uniforms.sv.value.angleTo(SUND) > .25; if (jump) { this.start(); for (let i = 0; i < n; i++) this.tile(i); this.swap(); this.u.cm.value = 1; this.u.ca.value = this.u.cb.value; this.start(); return; }
    if (++this.n & 1) return; this.tile(this.i++); this.u.cm.value = this.i / n; if (this.i >= n) { this.swap(); this.start(); }
  },
  paint(f) {
    const a = f.indexOf('float over=smoothstep'), b = f.indexOf('float dk=smoothstep(.99955'); if (a < 0 || b < 0) { console.warn('облака: нет места'); return f; }
    return f.slice(0, a) + `vec2 cu=v.xz/(1.+v.y)*.5+.5;vec3 k=mix(texture(ca,cu).rgb,texture(cb,cu).rgb,cm);float hg=.62/pow(1.32-1.12*s,1.5)*.55+.62,dk0=smoothstep(.7,1.05,cl);al=(1.-k.b)*smoothstep(-.005,.05,y);vec3 am=mix(hc,z,.45)*mix(.6,1.,day)*mix(1.12,1.75,dk0)+sc*.05;vec3 cc=am*k.g+sc*k.r*hg*mix(1.25,.9,dk0)*mix(.17,1.,day);cc=mix(cc,hc*(1.-k.b),smoothstep(.2,.0,y)*.6);c=mix(c,c*k.b+cc,smoothstep(-.005,.05,y));}\n` + f.slice(b).replace('*(1.-cl*.8)*(1.-al*.97)', '*pow(max(1.-al,0.),2.)');
  }
};
{ const li = LIT.init; LIT.init = function () { try { CLD.init(); } catch (e) { console.warn('облака остались прежними', e); } li.call(this); }; const us = updSky; updSky = function (dt) { us(dt); CLD.upd(); }; }
