'use strict';
/* Свет: небо с облаками из фотопанорамы, отражения неба в мокром и металле, привыкание глаза к темноте.
   Кадр считается в линейном свете с запасом яркости (GFX.hdr), кривая плёнки накладывается в конце */
const LIT = {
  ex: 1, T: 0, k: -1, env: null,
  SKY: `varying vec3 d;uniform vec3 tc,hc,sc,sv,fg;uniform float cl,t,ng,hv,ek,bz;uniform sampler2D ck;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.07+3.1;a*=.5;}return s;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sv),0.),day=1.-ng;vec3 z=max(mix(vec3(dot(tc,vec3(.3,.6,.1))),tc,1.+.35*day),0.),c=mix(hc,z,pow(y,.42))*mix(1.,.78,y);float low=smoothstep(.5,.1,sv.y)*day;
    c+=sc*(pow(s,6.)*.12+pow(s,40.)*.22+pow(s,500.)*.9)*(1.-ng*.8);c=mix(c,sc*.95,pow(s,3.)*exp(-y*5.)*low*.4);float al=0.;
    if(y>.004){if(ng>.1){vec2 q=v.xz/(y+.6)*240.;float r=h(floor(q)),st=step(.9955,r)*smoothstep(.3,.02,length(fract(q)-.5))*(.35+2.*fract(r*917.));c+=st*ng*(1.-cl)*vec3(.8,.9,1.1)*.8;}
    float over=smoothstep(.42,.8,cl);if(hv>.5){vec2 u=vec2(atan(v.z,v.x)/6.28318+t*.0003,asin(min(y,1.))/1.5708);vec2 w=texture2DLodEXT(ck,vec2(u.x,clamp(u.y,.004,.996)),0.).rg;al=w.r*(1.-over)*smoothstep(.02,.12,y);float g=smoothstep(.0,.5,w.g);vec3 sh=mix(hc,z,.3)*mix(.6,.8,day),lt=sc*mix(.5,.9,day)+hc*.25;vec3 cc=mix(sh,lt,g*mix(.55,.9,day))+sc*pow(s,10.)*w.r*(1.-w.r)*.9;cc=mix(hc*1.05,cc,smoothstep(.0,.3,y)*.8+.2);c=mix(c,cc,al*.96);}
    if(over>.01||hv<.5){vec2 p=v.xz/(y+.12)*1.1;float f=fb(p+t*.006),g=fb(p+sv.xz*.12+t*.006),k=smoothstep(.72-cl*.5,.98-cl*.4,f)*smoothstep(.01,.16,y)*(hv>.5?over:1.);vec3 cc=mix(hc*1.08+sc*.05,mix(tc,hc,.6)*.5,smoothstep(.4,.85,g+cl*.12));cc+=sc*clamp((f-g)*1.2,0.,.4);c=mix(c,cc,k*.95);al=max(al,k);}}
    float dk=smoothstep(.99955,.99985,s);c+=sc*dk*mix(22.,3.,ng)*(1.-cl*.8)*(1.-al*.97);c=mix(c,fg,max(bz,smoothstep(.06,-.01,v.y)));\n#ifdef ENV\nc=mix(min(c,vec3(6.)),hc*vec3(.2,.18,.14)+sc*vec3(.05,.045,.03),smoothstep(.03,-.06,v.y))*ek;\n#endif\ngl_FragColor=vec4(max(c,0.),1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}`,
  init() {
    const m = sky.material, u = m.uniforms; u.hv = { value: PHOTO.ok ? 1 : 0 }; u.ck = { value: PHOTO.sky || GFX.white }; u.ek = { value: 1 }; u.bz = { value: 0 }; m.fragmentShader = this.SKY.replace(/texture2DLodEXT/g, R3.capabilities.isWebGL2 ? 'textureLod' : 'texture2DLodEXT'); m.extensions = { shaderTextureLOD: true }; m.needsUpdate = true;
    if (!OPT.hi || !R3.capabilities.isWebGL2 || VID.weak()) return; this.pm = new THREE.PMREMGenerator(R3); const e = this.es = new THREE.Scene(), q = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, defines: { ENV: 1 }, uniforms: u, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader })); q.frustumCulled = false; e.add(q); this.bake(1);
  },
  // отражение неба для металла, стекла и луж: обновляется раз в двадцать секунд и на пороге дома
  bake(k) { const u = sky.material.uniforms, o = u.ek.value; u.ek.value = k; const sh = R3.shadowMap.autoUpdate; R3.shadowMap.autoUpdate = false; const r = this.pm.fromScene(this.es, .02, .1, 50); R3.shadowMap.autoUpdate = sh; u.ek.value = o; scene.environment = r.texture; this.env?.dispose(); this.env = r; this.k = k; this.T = G.time || 0; this.h = W.t; },
  upd(dt) {
    const ins = DEEP.on || P.roof, k = DEEP.on ? .015 : P.roof ? .22 : 1; if (this.pm && (Math.abs(k - this.k) > .1 || Math.abs(W.t - this.h) > .25)) this.bake(k);
    const e = DEEP.on ? 1.12 : ins ? lerp(2.1, 1.6, W.night) : lerp(1, 1.5, W.night) * (1 + W.rain * .15) * lerp(1, .64, clamp(W.uSnow.value * 1.3, 0, 1) * (1 - W.night)); this.ex = Math.abs(e - this.ex) > .6 && dt > .04 ? e : damp(this.ex, e, 1.6, dt);
    if (!DEEP.on && !OCEAN.un) { sun.intensity *= 1.22; if (scene.fog.far > 400) scene.fog.far = Math.min(SEA.on && P.x < SX - 330 ? 850 : 1e4, scene.fog.far * 1.22); /* дальше 900 м берег обрезан, прячем его в дымке */ scene.fog.color.multiplyScalar(.9 * (1 - .24 * W.rain)); sky.material.uniforms.fg.value.copy(scene.fog.color); hemi.intensity *= lerp(.8, .95, W.night); }
  }
};
// в окружении оставляем только блики: рассеянный свет уже даёт полусфера
THREE.ShaderChunk.lights_fragment_maps = THREE.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getLightProbeIndirectIrradiance\([^;]*;/, '');
{ const us = updSky; updSky = function (dt) { us(dt); LIT.upd(dt); }; }
