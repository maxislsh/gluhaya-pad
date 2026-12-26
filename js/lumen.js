'use strict';
/* Свет вдали и вблизи. FAR: карта теней на триста метров вокруг, в неё попадают дома и силуэты деревьев, рисуется
   только когда игрок отошёл или солнце сдвинулось. Проход mSun в gfx.js читает её по глубине кадра и сам дорисовывает
   короткие тени от травы, камней и ступеней (их нет в обычной карте). Отскок света считается вместе с тенями в углах */
const FAR = {
  R: 290, m: new THREE.Matrix4(), nm: new THREE.Matrix4(), on: false, T: 0, hx: 1e9, hz: 0, sd: V3(0, 9, 0), at: V3(),
  init() {
    if (!GFX.ok || this.rt || !TREES.far) return; const S = TOUCH ? 1024 : 2048, N = THREE.NearestFilter; this.rt = new THREE.WebGLRenderTarget(S, S, { minFilter: N, magFilter: N, stencilBuffer: false, generateMipmaps: false }); const d = this.rt.depthTexture = new THREE.DepthTexture(S, S); d.type = THREE.UnsignedIntType; d.minFilter = d.magFilter = N; this.S = S;
    const c = this.c = new THREE.OrthographicCamera(-this.R, this.R, this.R, -this.R, 1, 900); c.layers.set(5); this.om = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); this.om.colorWrite = false;
    // силуэты деревьев: карточка повёрнута к солнцу, рисунок тот же, что у дальнего леса
    const g = new THREE.InstancedBufferGeometry(), n = this.N = Math.min(W.trees.length, 14000); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('ip', this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('it', this.b = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2)); g.instanceCount = 0;
    this.tm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: TREES.far.material.map }, L: { value: V3() }, yr: W.uSea }, vertexShader: `attribute vec4 ip;attribute vec2 it;uniform vec3 L;varying vec3 q;void main(){vec3 r=normalize(vec3(L.z,0.,-L.x)),u=normalize(cross(L,r));if(u.y<0.)u=-u;float ce=sqrt(max(0.,1.-L.y*L.y)),h=ip.w*ce+it.y*.75*L.y;q=vec3((position.x+.5+it.x)/${TREES.list.length}.,position.y+.5,it.x);gl_Position=projectionMatrix*viewMatrix*vec4(ip.xyz+vec3(0.,ip.w*.5,0.)+r*position.x*it.y+u*position.y*h,1.);}`,
      fragmentShader: `uniform sampler2D map;uniform vec4 yr;varying vec3 q;void main(){float a=texture2D(map,q.xy).a,k=q.z;bool d=(k>1.5&&k<3.5)||(k>4.5&&k<6.5)||(k>7.5&&k<9.5);if(a<.3||d&&fract(sin(dot(floor(q.xy*vec2(330.,60.)),vec2(12.9898,78.233)))*43758.5453)>yr.y+.25)discard;gl_FragColor=vec4(1.);}` });
    this.t = new THREE.Mesh(g, this.tm); this.t.frustumCulled = false; this.t.layers.set(5); this.sc = new THREE.Scene(); this.sc.autoUpdate = false; this.sc.add(this.t);
  },
  mark(c) { // дома и всё крупное, что стоит на месте
    const p = this.pt || (this.pt = V3()), L = this.L || (this.L = []); for (const o of L) o.layers.disable(5); L.length = 0; const R = this.R * 1.2;
    scene.traverseVisible(o => { if (!o.isMesh || !o.castShadow || o.isSkinnedMesh || o.isInstancedMesh || o.material.transparent) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere; if (s.radius < 1.6 || !(s.radius < 400)) return; p.copy(s.center).applyMatrix4(o.matrixWorld); if (Math.abs(p.x - c.x) > R + s.radius || Math.abs(p.z - c.z) > R + s.radius) return; o.layers.enable(5); L.push(o); });
  },
  trees(c) { const A = this.a.array, B = this.b.array, R = this.R * 1.15; let n = 0; for (const t of W.trees) { if (Math.abs(t.x - c.x) > R || Math.abs(t.z - c.z) > R || t.k === 'bush' || t.k === 'fir') continue; const T = TREES[t.k]; A[n * 4] = t.x; A[n * 4 + 1] = t.y - .1; A[n * 4 + 2] = t.z; A[n * 4 + 3] = T.H * t.s; B[n * 2] = t.i; B[n * 2 + 1] = T.w * t.s; if (++n >= this.N) break; } this.t.geometry.instanceCount = n; this.a.needsUpdate = this.b.needsUpdate = true; },
  upd() {
    if (!this.rt) this.init(); const c = cam.position, L = W.sd; this.on = !!this.rt && !DEEP.on && c.y > -30 && sun.intensity > .12; if (!this.on) return; const mv = Math.hypot(c.x - this.hx, c.z - this.hz), t = G.time || performance.now() / 1000;
    if (mv > 34 || L.angleTo(this.sd) > .011 || Math.abs(t - this.T) > 25) {
      this.T = t; this.sd.copy(L); if (mv > 34) { this.hx = c.x; this.hz = c.z; this.trees(c); this.mk = 0; } if (!this.mk || mv > 34) { this.mark(c); this.mk = 1; } else if (Math.random() < .3) this.mk = 0;
      const q = this.c, T = this.at.set(this.hx, hAt(this.hx, this.hz), this.hz); q.position.copy(L).multiplyScalar(430).add(T); q.up.set(0, 1, 0); q.lookAt(T); q.updateMatrixWorld(); q.updateProjectionMatrix(); this.tm.uniforms.L.value.copy(L);
      const ac = R3.autoClear, sh = R3.shadowMap.autoUpdate, nu = R3.shadowMap.needsUpdate, bg = scene.background, env = scene.environment; R3.shadowMap.autoUpdate = false; R3.shadowMap.needsUpdate = false; R3.autoClear = false; R3.setRenderTarget(this.rt); R3.clear(); scene.overrideMaterial = this.om; R3.render(scene, q); scene.overrideMaterial = null; R3.render(this.sc, q); R3.setRenderTarget(null); R3.autoClear = ac; R3.shadowMap.autoUpdate = sh; R3.shadowMap.needsUpdate = nu; this.vp = (this.vp || new THREE.Matrix4()).multiplyMatrices(q.projectionMatrix, q.matrixWorldInverse);
    }
    const tr = this.tr || (this.tr = new THREE.Matrix4()); tr.makeTranslation(c.x, c.y, c.z); this.m.copy(this.vp).multiply(tr); const s = sun.shadow.camera; this.nm.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse).multiply(tr);
  }
};

