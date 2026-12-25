'use strict';
/* Люди вблизи: оружие держат двумя руками (локти считаются), борода и ёжик из слоёв волосков,
   ткань с плетением, грязью и кровью. Метки fx в сетке HUM.geo: x — слой волос, y — кровь, z — грязь и болезнь */
const HOLD = {
  v: [...Array(12)].map(() => V3()), q: [...Array(5)].map(() => new THREE.Quaternion()), m4: new THREE.Matrix4(), L2: Math.hypot(.315, .025),
  // стойки: где кисть (от груди, влево +x, вперёд +z) и куда смотрит ствол
  S: { rdy: [[-.125, .115, .215], [.66, -.44, .5]], run: [[-.12, .17, .23], [.62, .6, .3]], aim: [[-.1, .455, .235], [0, 0, 1]], pr: [[-.215, -.075, .1], [.05, -1, .25]], pa: [[-.035, .43, .43], [0, 0, 1]] },
  // плечо a, локоть f; T — цель кисти, pole — куда смотрит локоть
  ik(a, f, T, pole, hd) {
    const [S, d, u, e, z, x, y, w] = this.v, l1 = f.position.length(), l2 = this.L2; S.copy(a.position); d.copy(T).sub(S); let D = d.length(); const M = (l1 + l2) * .995; if (D > M) { d.multiplyScalar(M / D); D = M; } if (D < .1) D = .1; u.copy(d).normalize(); const k = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(1e-5, l1 * l1 - k * k));
    w.copy(pole).addScaledVector(u, -pole.dot(u)).normalize(); e.copy(u).multiplyScalar(k).addScaledVector(w, h); y.copy(e).normalize(); z.copy(d).sub(e).normalize(); const cs = clamp(y.dot(z), -1, 1); z.addScaledVector(y, -cs); if (z.lengthSq() < 1e-6) z.set(0, 0, 1); z.normalize(); y.negate(); x.crossVectors(y, z); this.m4.makeBasis(x, y, z); a.quaternion.setFromRotationMatrix(this.m4); f.rotation.set(-Math.acos(cs) + (hd ? Math.atan2(.025, .315) : 0), 0, 0);
  },
  arms(m, dt) {
    const b = m.m.b, g = m.gm, G_ = GRIP[m.gun] || GRIP.auto, lng = !IT[m.gun].sh, am = m.am || 0, rn = smooth(2.4, 4.2, m.v) * (1 - am), A = this.S, st = m.hs || (m.hs = { p: V3(...(lng ? A.rdy : A.pr)[0]), d: V3(...(lng ? A.rdy : A.pr)[1]) }), [, , , , , , , , p, d, R, L] = this.v, [qT, Q, H, q1] = this.q;
    const r = lng ? A.rdy : A.pr, a = lng ? A.aim : A.pa; p.set(...r[0]); d.set(...r[1]); if (lng && rn > 0) { p.lerp(R.set(...A.run[0]), rn); d.lerp(R.set(...A.run[1]), rn); } qT.copy(b.torso.quaternion).invert();
    if (am > .01) { const t = m.T, D = t ? Math.hypot(t.x - m.x, t.z - m.z) : 9; R.set(0, t ? clamp((t.y - m.y) / Math.max(2, D), -.5, .5) : 0, 1).normalize().applyQuaternion(qT); p.lerp(L.set(...a[0]), am); d.lerp(R, am); }
    p.y += Math.sin(m.ph * 2) * .008 * clamp(m.v, 0, 1); d.normalize(); if (st.d.dot(d) < -.7) st.d.x += .3; st.p.lerp(p, 1 - Math.exp(-14 * dt)); st.d.lerp(d, 1 - Math.exp(-13 * dt)).normalize(); p.copy(st.p); d.copy(st.d); const kk = m.kick || 0; p.addScaledVector(d, -kk * .035); d.y += kk * .05; d.normalize();
    // ствол смотрит по −z предмета
    const [, , X, , Z, , Y] = this.v; Z.copy(d).negate(); Y.set(0, 1, 0); if (Math.abs(d.y) > .9) Y.set(0, 0, 1); X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X); this.m4.makeBasis(X, Y, Z); Q.setFromRotationMatrix(this.m4);
    const gp = R.set(...G_.R.p).applyQuaternion(Q).negate().add(p), lt = L.set(...(G_.L || G_.R).p); lt.y -= .02; lt.applyQuaternion(Q).add(gp); const GP = this.gp || (this.gp = V3()); GP.copy(gp); const LT = this.lt || (this.lt = V3()); LT.copy(lt); if (m.rl > 0) LT.lerp(this.pc || (this.pc = V3(.1, .02, .17)), .5 + .5 * Math.sin(G.time * 5.5));
    const P0 = this.p0 || (this.p0 = V3()); P0.copy(p); this.ik(b.aR, b.fR, P0, this.po || (this.po = V3(-.62, -.75, -.35)), 1); const wl = lng ? 1 : am; if (wl > .5 || lng) this.ik(b.aL, b.fL, LT, this.pl || (this.pl = V3(.55, -.8, -.1)), 1);
    H.copy(b.aR.quaternion).multiply(b.fR.quaternion).multiply(b.hand_ ? b.hand_.quaternion : q1.identity()); H.invert(); g.quaternion.copy(H).multiply(Q); // место: предмет минус кисть
    const hp = this.hp || (this.hp = V3()); hp.set(0, -.315, .025).applyQuaternion(q1.copy(b.aR.quaternion).multiply(b.fR.quaternion)).add(this.t2 ? this.t2.copy(b.fR.position).applyQuaternion(b.aR.quaternion) : (this.t2 = b.fR.position.clone().applyQuaternion(b.aR.quaternion))).add(b.aR.position); g.position.copy(GP).sub(hp).applyQuaternion(H);
  },
  // руки сложены перед собой
  fold(m, k) { const b = m.m.b, a = [b.aL.quaternion.clone(), b.fL.rotation.x, b.aR.quaternion.clone(), b.fR.rotation.x], p = this.v[8], br = Math.sin(G.time * 1.5 + m.seed) * .004; this.ik(b.aL, b.fL, p.set(-.035, .075 + br, .205), this.v[9].set(.8, -.5, -.35), 1); this.ik(b.aR, b.fR, p.set(.03, .055 + br, .175), this.v[9].set(-.8, -.5, -.35), 1); if (k < 1) { b.aL.quaternion.slerp(a[0], 1 - k); b.aR.quaternion.slerp(a[2], 1 - k); b.fL.rotation.x = lerp(a[1], b.fL.rotation.x, k); b.fR.rotation.x = lerp(a[3], b.fR.rotation.x, k); } }
};
{
  const pose = Man.prototype.pose; Man.prototype.pose = function (dt) {
    pose.call(this, dt); if (this.st === 'dead' || this.st === 'down' || this.held || this.vault || !this.m.root.visible || !FACE.near(this.x, this.y, this.z, 60)) return; const g = this.gm;
    if (this.gun && g && g.visible && g.parent === this.m.hand && !this.m.hand.rotation.x && !this.m.hand.rotation.z) HOLD.arms(this, Math.max(dt, .001)); else if (this.id === 'vera' && !this.mv && !this.sit) HOLD.fold(this, 1);
  };
  // мёртвому оружие возвращается в кисть, как было
  const die = Man.prototype.die; Man.prototype.die = function (...a) { if (this.gm) { this.gm.position.set(0, 0, 0); this.gm.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI))); } return die.apply(this, a); };
}
/* ---------- шейдер ---------- */
{
  const init = HUM.init; HUM.init = function () {
    init.call(this); const m = this.M, old = m.onBeforeCompile, key = m.customProgramCacheKey; m.customProgramCacheKey = () => key() + (PHOTO.ok ? 'p' : ''); m.onBeforeCompile = s => {
      old(s); const ph = PHOTO.ok, l = PHOTO.L; if (ph) { s.uniforms.pc = PHOTO.uC; s.uniforms.pn = PHOTO.uN; }
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 fx;varying vec3 vFx,vBp,vBn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFx=fx;vBp=position;vBn=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFx,vBp,vBn;float hBl,hCl;vec3 hN;vec2 hU;float hh3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float hvn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(hh3(i),hh3(i+vec3(1.,0.,0.)),f.x),mix(hh3(i+vec3(0.,1.,0.)),hh3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hh3(i+vec3(0.,0.,1.)),hh3(i+vec3(1.,0.,1.)),f.x),mix(hh3(i+vec3(0.,1.,1.)),hh3(i+1.),f.x),f.y),f.z);}' + (ph ? PGL : ''))
        .replace('#include <color_fragment>', `#include <color_fragment>
        hBl=0.;hN=vec3(0.,0.,1.);hU=vec2(0.);hCl=(1.-hSk)*(1.-hEy)*(1.-hHr);float ds0=length(vViewPosition);
        if(vFx.x>0.){float t=vBp.y*150.;vec3 c0=floor(vec3(vBp.x*1050.+sin(t)*1.6,vBp.y*110.+hh3(floor(vBp.xxz*1050.))*2.,vBp.z*1050.+cos(t*.8)*1.6));float r=hh3(c0);if(r<vFx.x*.93)discard;diffuseColor.a=1.;diffuseColor.rgb*=(.5+.75*vFx.x)*(.7+.6*hh3(c0+7.));hCl=0.;}
        else{vec3 an=abs(vBn);hU=an.x>an.z*1.25?vBp.zy:vBp.xy;float n=hvn(vBp*13.)*.6+hvn(vBp*31.)*.4,n2=hvn(vBp*90.);
        ${ph ? `if(hCl>.5){vec2 q=hU*3.4,a=dFdx(q),b=dFdy(q);vec3 d=pD(${l.cloth}.,q,a,b);hN=pN(${l.cloth}.,q,a,b);diffuseColor.rgb*=mix(1.,dot(d,vec3(.33)),.85)*(.86+.28*n);}` : ''}
        float dt=vFx.z*(1.-hEy);if(hCl>.5){float w=smoothstep(.25,.95,dt+(n-.5)*.9+(n2-.5)*.25*step(.01,dt));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.056,.038)*(.6+n2*.8),w*.8);}
        if(hSk>.5){diffuseColor.rgb*=.93+.14*hvn(vBp*240.);float sk=smoothstep(.45,.6,dt);if(sk>0.){float g=dot(diffuseColor.rgb,vec3(.3,.6,.1)),v=1.-smoothstep(0.,.055,abs(hvn(vBp*24.+3.)-.5+(n2-.5)*.09));vec3 k=mix(vec3(g),diffuseColor.rgb,.5)*vec3(.6,.63,.54);k=mix(k,k*vec3(.95,.42,.36),smoothstep(.52,.72,n)*.7);k=mix(k,vec3(.055,.04,.06),v*.42*smoothstep(.35,.6,hvn(vBp*7.)));k*=.7+.5*n2;diffuseColor.rgb=mix(diffuseColor.rgb,k,sk);}}
        if(hEy>.5&&dt+vFx.z>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.38,.27),.62);
        if(vFx.y>0.){float b=vFx.y+(n-.5)*.95+(n2-.5)*.3+(hvn(vec3(vBp.x*85.,vBp.y*9.,vBp.z*85.))-.5)*.55;hBl=smoothstep(.5,.58,b)*(1.-hEy);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.0045,.003)*(.3+.9*smoothstep(.95,.55,b)),hBl*.94);}}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${ph && OPT.hi ? `if(hCl>.5&&ds0<9.){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec2 ua=dFdx(hU),ub=dFdy(hU);vec3 S=a*ub.y-b*ua.y,T=-a*ub.x+b*ua.x;float d=max(dot(S,S),dot(T,T));if(d>0.){d=inversesqrt(d);normal=normalize(normal+(S*hN.x+T*hN.y)*d*.75*(1.-smoothstep(3.,9.,ds0)));}}` : ''}`)
        .replace('#include <metalnessmap_fragment>', 'roughnessFactor=mix(roughnessFactor,.24,hBl);if(hCl>.5)roughnessFactor=max(roughnessFactor,.86)*(1.-wet*.35)*(1.-hBl*.6);if(vFx.x>0.)roughnessFactor=.75;\n#include <metalnessmap_fragment>');
    };
  };
}
