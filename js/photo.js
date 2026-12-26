'use strict';
/* Поверхности из фотосканов: земля, дороги, стены, листва, трава и облака. Данные собирает tools/photo.py.
   Если набор не загрузился или нет WebGL2, остаются прежние рисованные материалы */
const PHOTO = {
  ok: false, L: {}, uO: { value: null }, uC: { value: null }, uN: { value: null },
  async load() {
    if (!R3.capabilities.isWebGL2) return; try { await this.get('data/photo-s.js'); await this.unpack(PHOTOD); this.ok = true; } catch (e) { console.warn('фотоповерхности не загрузились', e); }
  },
  get: u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.body.append(s); }),
  // чёткий набор приходит, когда меню уже на экране, и подменяет маленький
  async big() {
    if (!this.ok || this.hd || TOUCH || !OPT.hi || VID.soft() && !window.HD) return; this.hd = 1; try {
      await this.get('data/photo.js'); const D = PHOTOB, S = D.s, n = D.n.length, c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d', { willReadFrequently: true }), nap = t => new Promise(r => setTimeout(r, t));
      for (const [k, u, s] of [['c', this.uC, 1], ['b', this.uN, 0]]) { const d = new Uint8Array(S * S * 4 * n); for (let i = 0; i < n; i++) { const im = await this.img(D[k][i]); q.drawImage(im, 0, 0, S, S); d.set(q.getImageData(0, 0, S, S).data, i * S * S * 4); D[k][i] = null; await nap(6); } const o = u.value; u.value = this.arr(d, S, n, s); await nap(60); o.dispose(); }
      const [lf, gr, sk] = await Promise.all([this.img(D.leaf), this.img(D.grass), this.img(D.sky)]); this.leaf = lf; for (const [t, i] of [[this.grass, gr], [this.sky, sk]]) { t.dispose(); t.image = i; t.needsUpdate = true; await nap(30); } const l = TEX.T.leaf, e = new Image(); await new Promise(r => { e.onload = e.onerror = r; e.src = TEXD.leaf; }); const a = leafAtlas(e); l.dispose(); l.image = a; l.needsUpdate = true; D.leaf = D.grass = D.sky = null;
    } catch (e) { console.warn('чёткие фотографии не загрузились', e); }
  },
  img: b => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/webp;base64,' + b; }),
  arr(d, S, n, srgb) { const t = new THREE.DataTexture2DArray(d, S, S, n); t.onUpdate = () => { t.image.data = null; }; t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = VID.soft() ? 1 : srgb ? OPT.hi ? 8 : 2 : OPT.hi ? 4 : 1; t.needsUpdate = true; return t; },
  async unpack(D) {
    const S = D.s, n = D.n.length, img = this.img; D.n.forEach((k, i) => this.L[k] = i); this.m = D.m;
    const c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d', { willReadFrequently: true });
    const arr = async (B, srgb) => { const d = new Uint8Array(S * S * 4 * n), I = await Promise.all(B.map(img)); I.forEach((im, i) => { q.drawImage(im, 0, 0, S, S); d.set(q.getImageData(0, 0, S, S).data, i * S * S * 4); }); return this.arr(d, S, n, srgb); };
    this.uC.value = await arr(D.c, 1); this.uN.value = await arr(D.b); const [lf, gr, sk] = await Promise.all([img(D.leaf), img(D.grass), img(D.sky)]); this.leaf = lf;
    const tx = (i, s) => { const t = new THREE.Texture(i); if (s) t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; return t; }; this.grass = tx(gr, 1); this.grass.anisotropy = 4; this.sky = tx(sk); this.sky.wrapS = THREE.RepeatWrapping; this.sky.generateMipmaps = false; this.sky.minFilter = THREE.LinearFilter; D.c = D.b = D.leaf = D.grass = D.sky = null;
    // тень под кронами и у стен: пятна рисуются после посадки леса
    const o = document.createElement('canvas'); o.width = o.height = small2(); const g = o.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, o.width, o.width); this.oc = o; this.uO.value = new THREE.CanvasTexture(o); this.uO.value.flipY = false;
  },
  shade() {
    if (!this.ok) return; const o = this.oc, S = o.width, k = S / WS, g = o.getContext('2d'), R = { spruce: 2.6, pine: 2.4, larch: 2.6, birch: 2.5, aspen: 3, rowan: 1.8, bush: 1.2, fir: 1.2 }; g.setTransform(k, 0, 0, k, S / 2, S / 2);
    const b = document.createElement('canvas'); b.width = b.height = 32; const q = b.getContext('2d'), gr = q.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(.45, 'rgba(0,0,0,.34)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32);
    for (const t of W.trees) { if (t.x < -900) continue; const r = (R[t.k] || R[t.k.replace('2', '')] || 0) * t.s * 1.35; if (r) g.drawImage(b, t.x - r, t.z - r, r * 2, r * 2); }
{ const t = document.createElement('canvas'); t.width = t.height = S; const h = t.getContext('2d'); h.setTransform(k, 0, 0, k, S / 2, S / 2); h.fillStyle = 'rgba(0,0,0,.6)'; for (const e of BLD) { if (Math.abs(e.x) > WS || Math.abs(e.z) > WS) continue; h.save(); h.translate(e.x, e.z); h.rotate(-e.a); h.fillRect(-e.w / 2 - .5, -e.d / 2 - .5, e.w + 1, e.d + 1); h.restore(); } g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${Math.max(1, k * .9)}px)`; g.drawImage(t, 0, 0); g.filter = 'none'; } this.uO.value.needsUpdate = true;
  }
};
const small2 = () => OPT.hi ? 2048 : 1024;
const v3s = (m, k = 1) => `vec3(${m.map(v => (v * k).toFixed(4)).join(',')})`;
// выборка: цвет в линейном виде, рельеф (наклон x, наклон y, высота)
const PGL = `uniform highp sampler2DArray pc,pn;
vec3 pC(float l,vec2 u,vec2 a,vec2 b){vec3 c=textureGrad(pc,vec3(u,l),a,b).rgb;return pow(c,vec3(2.2));}
vec3 pD(float l,vec2 u,vec2 a,vec2 b){vec3 c=textureGrad(pc,vec3(u,l),a,b).rgb;return c*c*4.;}
vec3 pN(float l,vec2 u,vec2 a,vec2 b){vec3 c=textureGrad(pn,vec3(u,l),a,b).rgb;return vec3(c.xy*2.-1.,c.z);}\n`;
/* ---------- земля: слои с двойной выборкой, чтобы повтор не читался; границы идут по высоте камешков и травинок ---------- */
const GPH = () => { const l = PHOTO.L; return PGL + `uniform sampler2D po;vec3 aC;vec3 aN;float aW;vec2 dA,dB,eA,eB;float bL;
void gA(float l,vec2 p,vec2 q,float k,vec3 t,float w){if(w<.012)return;vec3 c,n;
#ifdef LITE
c=bL<.5?pC(l,p*k,dA*k,dB*k):pC(l,q*k*.73,eA*k*.73,eB*k*.73);n=vec3(0.,0.,.5);w*=w;aC+=c*t*w;aN+=n*w;aW+=w;return;
#endif
if(bL<.99){c=pC(l,p*k,dA*k,dB*k);n=pN(l,p*k,dA*k,dB*k);}if(bL>.01){float j=k*.73;vec3 c2=pC(l,q*j,eA*j,eB*j),m=pN(l,q*j,eA*j,eB*j);vec2 r=vec2(m.x,-m.y);m.xy=vec2(.8*r.x+.6*r.y,.6*r.x-.8*r.y);if(bL<.99){c=mix(c,c2,bL);n=mix(n,m,bL);}else{c=c2;n=m;}}w*=w*(.12+n.z*n.z*1.6);aC+=c*t*w;aN+=n*w;aW+=w;}
float cracks(vec2 q){vec2 ci=floor(q),cf=fract(q);float c1=9.,c2=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 o=vec2(float(i),float(j)),h=fract(sin(vec2(dot(ci+o,vec2(127.1,311.7)),dot(ci+o,vec2(269.5,183.3))))*43758.5);float e=length(o+h-cf);if(e<c1){c2=c1;c1=e;}else if(e<c2)c2=e;}return c2-c1;}
void gRock(vec3 w,vec3 g,float k){if(k<.012)return;vec3 a=abs(g);vec2 u=a.x>a.z?vec2(w.z,-w.y):vec2(w.x,-w.y);vec2 x=dFdx(w.xz),y=dFdy(w.xz);vec2 da=a.x>a.z?vec2(dFdx(w.z),-dFdx(w.y)):vec2(dFdx(w.x),-dFdx(w.y)),db=a.x>a.z?vec2(dFdy(w.z),-dFdy(w.y)):vec2(dFdy(w.x),-dFdy(w.y));vec3 c=pC(${l.rock}.,u*.21,da*.21,db*.21)*.6+pC(${l.rock}.,u*.047+.3,da*.047,db*.047)*.4,n=pN(${l.rock}.,u*.21,da*.21,db*.21)+pN(${l.rock}.,u*.047+.3,da*.047,db*.047)*1.3;float f=k*k*(.3+n.z);aC+=c*.85*f;aN+=vec3(n.xy*1.4,n.z)*f;aW+=f;}
void gBegin(vec2 p,vec2 q,float b){aC=vec3(0.);aN=vec3(0.);aW=0.;dA=dFdx(p);dB=dFdy(p);eA=dFdx(q);eB=dFdy(q);bL=length(vViewPosition)>34.?step(.5,b):b;}\n`; };
const GNORM = `{float vd=length(vViewPosition),fd=mix(.35,1.,smoothstep(70.,8.,vd));vec3 b=(viewMatrix*vec4(gNn.x*fd*KB,0.,-gNn.y*fd*KB,0.)).xyz;normal=normalize(normal+b);}`;
PHOTO.ground = function (m) {
  const l = this.L, mA = (c => (c[0] * .3 + c[1] * .6 + c[2] * .1).toFixed(4))(this.m[this.L.asphalt]); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tr: { value: TEX.get('rock') }, ts: { value: TEX.get('sand') }, sp: { value: SPL }, wet: W.uWet, snow: W.uSnow, yr: W.uSea, pc: this.uC, pn: this.uN, po: this.uO }, SNOWT.U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fo;varying vec3 vW,vG;varying float vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vG=normal;vF=fo;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vG;varying float vF;uniform sampler2D ts,tr,sp;uniform float wet,snow;uniform vec4 yr;uniform sampler2D tk;uniform vec2 tc;float KR,KB;vec3 gNn;' + GPH())
      .replace('#include <color_fragment>', `{vec2 p=vW.xz;vec3 s=texture2D(sp,p/${WS}.+.5).rgb;float n=texture2D(ts,p*.017).b-.5+texture2D(tr,p*.006).b-.5,n1=texture2D(tr,p*.09).b-.5,vz=length(vViewPosition),up=vG.y;vec2 p2=vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8);gBegin(p,p2,smoothstep(-.08,.08,texture2D(tr,p*.031).b-.5+n*.3));
      float st=smoothstep(.8,.62,up+n1*.1),mud=smoothstep(3.,.9,vW.y+n1),dk=smoothstep(.12,.55,s.g+n1*1.1),ak=smoothstep(.36,.64,s.r+n1*.9),fd=smoothstep(.3,.7,s.b)*(1.-vF*.4),r=1.;
      float wa=ak,wd=dk*(1.-ak);r=(1.-ak)*(1.-dk);float wm=mud*r;r*=1.-mud;float wr=st*r;r*=1.-st;float wf=fd*r;r*=1.-fd;float wl=vF*r;r*=1.-vF;float gn=smoothstep(-.16,.12,n+n1*.3);
      float fr=.5+.5*sin((p.x*.9+p.y*.3)*2.1+n1*2.4+n*2.);
      gA(${l.asphalt}.,p,p2,.36,mix(vec3(1.05,1.02,.98),vec3(1.7,1.62,1.5),smoothstep(-.14,.14,n+n1*.2)),wa);
      gA(${l.gravel}.,p,p2,.42,vec3(.56,.58,.62),max(wd*(.55+.45*smoothstep(-.05,.1,n1)),ak*(1.-ak)*1.4));gA(${l.sand}.,p,p2,.33,vec3(.58,.58,.58),max(wd*(.55-.45*smoothstep(-.05,.1,n1)),wm));
      gRock(vW,vG,wr);
      gA(${l.grass}.,p,p2,.4,mix(vec3(.42,.5,.4),vec3(.62,.6,.44),gn),max(r*(1.-gn*.55),wf*.35));gA(${l.green}.,p,p2,.36,vec3(.48,.52,.42),r*(.3+gn*.4));
      gA(${l.needle}.,p,p2,.38,vec3(.5,.45,.4),max(wl*(.5+n1),wf*.8));gA(${l.mud}.,p,p2,.34,vec3(.56,.48,.4),wl*(.62-n1*1.2));
      aW=max(aW,1e-4);vec3 c=aC/aW;vec3 nn=aN/aW;gNn=nn;KB=1.;c*=1.+(n*.55+n1*.5)*(1.-ak*.6);c=mix(c,c*mix(.62,1.25,fr),wf*smoothstep(110.,20.,vz)*.8);
      #ifndef LITE
      if(ak>.25&&vz<70.){float nr=smoothstep(70.,8.,vz),e=cracks(p2*.33+vec2(n1,-n1)*.5+(nn.xy)*.05),q=smoothstep(.035,.004,e)*smoothstep(-.03,.08,n)*nr*ak;c*=1.-q*.72;float e2=cracks(p*1.9+n1),z=smoothstep(.06,.14,n-n1*.4)*ak*nr;c*=1.-smoothstep(.09,.02,e2)*z*.6;c=mix(c,c*.72,step(.63,fract(sin(dot(floor(p/vec2(5.,7.)),vec2(12.9,78.2)))*437.5))*step(.2,fract(p.x/5.))*step(.3,fract(p.y/7.))*nr);}
#endif
      c*=mix(vec3(1.),mix(vec3(.62,.74,.5),vec3(1.12,1.,.72),smoothstep(-.12,.1,n+n1*.5)),smoothstep(25.,90.,vz)*r*(1.-ak));if(yr.x>0.){float gq=clamp(r+wl*(.72+n1)+wm*.45+wf*.75,0.,1.)*yr.x*(.86+n*.6);c=mix(c,dot(c,vec3(.3,.6,.1))*mix(vec3(.44,.86,.2),vec3(.6,1.02,.25),yr.z),clamp(gq,0.,1.)*.82);}float oc=texture2D(po,p/${WS}.+.5).r;c*=mix(1.,oc,.72);
      float pud=wet*smoothstep(.0,.05,texture2D(ts,p*.027).b-.5)*max(dk,ak);KR=mix(mix(mix(.96,.86,ak),.55,wet*.7),.06,pud);gNn.xy*=1.-pud*.95;c=max(c,0.)*mix(1.,.6,wet*.8)*mix(1.,.6,pud);
      if(snow>0.){float rd=max(dk*.45,ak),m=smoothstep(.1,.45,snow*1.45-.35-n1*.9-(nn.z-.5)*.7-rd*.35)*smoothstep(.5,.74,up)*(1.-mud*.9*smoothstep(1.,.75,snow));m*=mix(1.,.62+n1*.9,rd);if(m>.01){vec3 sc=pC(${l.snow}.,p*.22,dA*.22,dB*.22),sn=pN(${l.snow}.,p*.22,dA*.22,dB*.22);c=mix(c,(.5+.85*sc)*vec3(.5,.545,.62)*(1.+n*.2)*mix(1.,oc,.35),clamp(m,0.,1.));gNn.xy=mix(gNn.xy,sn.xy*1.2,m);KR=mix(KR,.7,m);${SNOWT.glsl('m')}}}
      c*=1.-vF*.25*smoothstep(60.,220.,vz);diffuseColor.rgb=c;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=KR;').replace('#include <normal_fragment_maps>', GNORM);
  }; m.customProgramCacheKey = () => 'phG' + PHOTO.L.rust; m.needsUpdate = true;
};
// земля у плотины, порта и перевала: основной цвет в вершинах
PHOTO.plain = function (m) {
  const l = this.L, rel = k => { const c = PHOTO.m[l[k]], q = c[0] * .3 + c[1] * .6 + c[2] * .1; return `/${q.toFixed(4)}`; }; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { ts: { value: TEX.get('sand') }, tr: { value: TEX.get('rock') }, wet: W.uWet, snow: W.uSnow, yr: W.uSea, pc: this.uC, pn: this.uN, po: this.uO }, SNOWT.U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 ku;varying vec3 vW,vG;varying float vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vG=normal;vT=clamp((8.-ku.z)/3.,0.,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vG;varying float vT;uniform sampler2D ts,tr;uniform float wet,snow;uniform vec4 yr;uniform sampler2D tk;uniform vec2 tc;float KR,KB;vec3 gNn;' + GPH()).replace('#include <color_fragment>', `#include <color_fragment>
      {vec2 p=vW.xz,p2=vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8);vec3 g=normalize(vG);float up=g.y,n=texture2D(ts,p*.017).b+texture2D(tr,p*.006).b-1.,n1=texture2D(tr,p*.09).b-.5;gBegin(p,p2,smoothstep(-.08,.08,texture2D(tr,p*.031).b-.5+n*.3));
      vec3 v=diffuseColor.rgb;float vl=dot(v,vec3(.3,.6,.1)),gr=smoothstep(.0,.03,v.g-v.r*.93)*(1.-vT),st=smoothstep(.84,.64,up+n1*.16),r=1.-st;vec3 t=mix(vec3(vl),v,.7);
      gRock(vW,g,st);gA(${l.grass}.,p,p2,.4,mix(vec3(.45,.52,.42),vec3(.64,.61,.45),smoothstep(-.1,.14,n)),r*gr);gA(${l.gravel}.,p,p2,.4,t${rel('gravel')}*.8,r*(1.-gr)*(.55+n1));gA(${l.sand}.,p,p2,.33,t${rel('sand')}*.85,r*(1.-gr)*(.45-n1));
      aW=max(aW,1e-4);vec3 c=aC/aW;gNn=aN/aW;KB=1.;c*=1.+n*.5+n1*.5;if(yr.x>0.)c=mix(c,dot(c,vec3(.3,.6,.1))*mix(vec3(.44,.86,.2),vec3(.6,1.02,.25),yr.z),clamp(r*gr*yr.x*(.86+n*.4),0.,1.)*.8);KR=mix(.96,.6,wet*.7);c=max(c,0.)*mix(1.,.6,wet*.8);
      if(snow>0.){float q=clamp(smoothstep(.1,.45,snow*1.45-.35-n1*.9-(gNn.z-.5)*.6-vT*.42)*smoothstep(.5,.76,up+n1*.22)*mix(1.,.6+n1,vT),0.,1.);if(q>.01){vec3 sc=pC(${l.snow}.,p*.22,dA*.22,dB*.22),sn=pN(${l.snow}.,p*.22,dA*.22,dB*.22);c=mix(c,(.5+.85*sc)*vec3(.49,.54,.62)*(1.+n*.35),q);gNn.xy=mix(gNn.xy,sn.xy*1.2,q);KR=mix(KR,.7,q);${SNOWT.glsl('q')}}}diffuseColor.rgb=c;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=KR;').replace('#include <normal_fragment_maps>', GNORM);
  }; m.customProgramCacheKey = () => 'phP'; m.needsUpdate = true;
};
/* ---------- постройки ---------- */
PHOTO.wall = function (m, sm) {
  const l = this.L, mA = (c => (c[0] * .3 + c[1] * .6 + c[2] * .1).toFixed(4))(this.m[this.L.asphalt]); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tp: { value: TEX.get('plaster') }, wet: W.uWet, snow: W.uSnow, yr: W.uSea, pc: this.uC, pn: this.uN, fc: FURN.uC, fn: FURN.uN, uF: FURN.uF });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 ku;varying vec3 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=ku;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;uniform sampler2D tp;uniform float wet,snow;float KR,KB,KM;vec3 KN;vec2 KG;uniform highp sampler2DArray fc,fn;uniform float uF;' + BUMP + PGL + `vec2 pa,pb;void S(float l,vec2 u,float k,inout vec3 c,float t){vec2 q=vec2(u.x,-u.y)*k;vec2 x=vec2(pa.x,-pa.y)*k,y=vec2(pb.x,-pb.y)*k;vec3 d=pD(l,q,x,y);KN=pN(l,q,x,y);c*=mix(vec3(dot(d,vec3(.3,.6,.1))),d,t);}
      float lg(vec2 u){float f=2.*fract(u.y/.27)-1.;return sqrt(max(0.,1.-f*f))*.07;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {vec2 u=vK.xy;pa=dFdx(u);pb=dFdy(u);float k=floor(vK.z+.5),n=texture2D(tp,u*.37).b-.5,n2=texture2D(tp,u*.053+.3).b-.5,fw=length(vViewPosition);vec3 c=diffuseColor.rgb;KR=.88;KB=.9;KM=0.;KG=vec2(0.);KN=vec3(0.,0.,.5);float ny=dot(normalize(vNormal),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),ao=1.;
      if(k==1.){if(ny>.7){S(${l.floor}.,u.yx,.55,c,.8);KR=.62-KN.z*.12;}else{S(${l.siding}.,u,${sm ? '1.1' : '.98'},c,.6);vec3 b=vec3(.2,.17,.14)*clamp(dot(c,vec3(4.)),.35,1.)*pD(${l.siding}.,vec2(u.x,-u.y)*.98,vec2(pa.x,-pa.y),vec2(pb.x,-pb.y)).g;c=mix(c,b,smoothstep(.02,.13,n2+n*.5+(KN.z-.5)*.35)*${sm ? '.25' : '.7'});ao=.72+.28*smoothstep(.0,.35,KN.z);}}
      else if(k==2.){float b=floor(u.y/.27),f=2.*fract(u.y/.27)-1.,r=sqrt(max(0.,1.-f*f));KG=vec2(lg(u+pa)-lg(u),lg(u+pb)-lg(u));S(${l.wood}.,vec2(u.x*.8+b*1.37,u.y*.8+b*.31),.5,c,.9);c*=.9+.25*h21(vec2(b,7.));ao=.25+.75*smoothstep(0.,.6,r);KB=.7;}
      else if(k==3.){S(${l.brick}.,u,.98,c,1.);c*=1.+n*.6;c=mix(c,c*vec3(.6,.62,.6),smoothstep(.03,.15,n2)*.6);KR=.92;}
      else if(k==4.){float w=sin(u.x*42.),fl=1.-smoothstep(.7,2.2,fwidth(u.x*42.));KG=.016*fl*vec2(sin((u.x+pa.x)*42.)-w,sin((u.x+pb.x)*42.)-w);S(${l.conc}.,u,.6,c,.5);c*=1.+n2*1.4;ao=(.8+.2*w*fl)*(1.-.4*smoothstep(.06,.0,fract(u.y/1.1)));c=mix(c,vec3(.1,.125,.04)*(.6+KN.z),smoothstep(.0,.14,n2+n*.6+(KN.z-.5)*.2)*.75);KB=.6;}
      else if(k==5.){S(${l.wood}.,u,${sm ? '.9' : '.62'},c,.8);KR=.72;KB=.7;}
      else if(k==6.){S(${l.metal}.,u,.7,c,.4);vec2 q=vec2(u.x,-u.y);vec3 ru=pC(${l.rust}.,q*.6,vec2(pa.x,-pa.y)*.6,vec2(pb.x,-pb.y)*.6),rn=pN(${l.rust}.,q*.6,vec2(pa.x,-pa.y)*.6,vec2(pb.x,-pb.y)*.6);float r=smoothstep(.03,.1,n2*.8+n*.45+(rn.z-.5)*.14)*${sm ? '.14' : '.92'};c*=1.+n*.4;c=mix(c,ru*vec3(.62,.42,.34),r);KN=mix(KN*vec3(.4,.4,1.),rn,r);KR=mix(.38+n*.2,.93,r);KM=(1.-r)*.25;}
      else if(k==7.){if(ny>.7){vec2 q=vec2(u.x,-u.y);vec4 g=vec4(pa.x,-pa.y,pb.x,-pb.y)*.36;c*=mix(vec3(1.),pC(${l.asphalt}.,q*.36,g.xy,g.zw)/${mA},.75);KN=pN(${l.asphalt}.,q*.36,g.xy,g.zw);}else S(${l.conc}.,u,.31,c,.6);vec2 f=fract(u/vec2(3.,2.8));float e=smoothstep(0.,.008,f.x)*smoothstep(0.,.008,f.y);c*=(1.+n2*1.8+n*.7);ao=mix(.5,1.,e);float dr=texture2D(tp,vec2(u.x*.31,u.y*.02)).b-.5;c*=1.-smoothstep(.0,.16,dr+n2*.4)*.35*step(ny,.7);KB=.75;}
      else if(k==8.){S(${l.cloth}.,u,${sm ? '3.' : '1.7'},c,.6);KR=1.;}
      else if(k==20.){S(${l.plaster}.,u,.5,c,.5);c*=1.+n2*.7+n*.12;c=mix(c,c*vec3(.7,.55,.36),smoothstep(.1,.2,n2+n*.3)*.75);KB=.35;}
      else if(k>20.){float i=k-21.,sc=i<.5?.5:i<1.5?.55:i<2.5?.62:i<3.5?1.:i<4.5?.8:i<5.5?1.5:i<6.5?1.3:i<7.5?1.9:1.3;vec2 q=vec2(u.x,-u.y)*sc,x=vec2(pa.x,-pa.y)*sc,y=vec2(pb.x,-pb.y)*sc;vec3 d=textureGrad(fc,vec3(q,uF+i),x,y).rgb,z=textureGrad(fn,vec3(q,uF+i),x,y).rgb;c*=pow(d,vec3(2.2))*1.15;KN=vec3(z.xy*2.-1.,.5);KR=clamp(fract(z.z*1.99)*1.0,.2,1.);KB=.9;if(i<3.5&&ny>.7){c*=1.+n*.5+n2*.8;KR=clamp(KR+n*.6,.25,1.);}if(i>4.5)KR=1.;}
      else if(k==9.){c=c*(1.+n2);c=mix(c,vec3(.17,.15,.12),smoothstep(.0,.16,n2+n*.4)*.3);KR=.07;KB=0.;}
      else if(k==10.){float w=abs(fract(u.x/.3)-.5);vec2 q=vec2(fract(u.x/.15)-.5,fract(u.y/.19+floor(u.x/.15)*.5)-.5);float m=smoothstep(.2,.22,w)*.1+smoothstep(.17,.13,abs(q.x)+abs(q.y)*.7)*.1*step(.055,length(q));S(${l.plaster}.,u,.5,c,.6);c*=1.22-m*1.6;c=mix(c,c*vec3(.8,.68,.5),smoothstep(-.04,.14,n2+n*.3)*.7);float cr=smoothstep(.13,.19,texture2D(tp,u*.16+.5).b-.5+n2*.8);c=mix(c,vec3(.24,.205,.165)*(.7+KN.z*.6),cr*.85);KB=.5;}
      else {S(${l.plaster}.,u,.42,c,.7);c*=1.+n*.35+n2*1.1;float cr=smoothstep(.115,.15,texture2D(tp,u*.21+.5).b-.5+n2*.7),ed=cr*(1.-cr)*4.;if(cr>.01${sm ? '&&false' : ''}){vec3 b=vec3(.26,.105,.065),z=KN;S(${l.brick}.,u,.98,b,1.);c=mix(c,b,cr);KN=mix(z,KN,cr);}c*=1.-ed*.45;}
      ${sm ? '' : `if(snow>0.&&k!=8.&&k<8.5){float m=smoothstep(.5,.62,ny)*(1.-smoothstep(.975,.99,ny))*smoothstep(.15,.5,snow*1.3-.2+n2*1.2);c=mix(c,vec3(.56,.61,.69)*(1.+n*.3),m);ao=mix(ao,1.,m);KN.xy*=1.-m*.7;KG*=1.-m*.6;KR=mix(KR,.8,m);}`}if(snow<0.)KG*=.3;diffuseColor.rgb=clamp(c*ao,0.,1.);}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(KR,KR*.6,wet);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=KM;')
      .replace('#include <normal_fragment_maps>', `{float fd=smoothstep(60.,6.,length(vViewPosition));if(fd>0.){vec3 N0=normal;if(KG.x!=0.||KG.y!=0.)normal=bmg(normal,-vViewPosition,KG.x*fd,KG.y*fd);vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec3 X=q0*pb.y-q1*pa.y,Y=q1*pa.x-q0*pb.x;float d=pa.x*pb.y-pb.x*pa.y,lx=dot(X,X),ly=dot(Y,Y);if(lx>1e-18&&ly>1e-18){vec2 t=KN.xy*KB*fd*${sm ? '.55' : '1.'}*(d<0.?-1.:1.);normal=normalize(normal+X*inversesqrt(lx)*t.x+Y*inversesqrt(ly)*t.y);}}}`);
  }; m.customProgramCacheKey = () => 'phW' + sm; m.needsUpdate = true;
};
{
  const im = initMat; initMat = function () { im(); if (PHOTO.ok) { PHOTO.wall(MAT, false); PHOTO.wall(MATV, true); PHOTO.plain(GMAT()); } };
  const mt = makeTerrain; makeTerrain = function () { const add = scene.add; let g = null; scene.add = function (...a) { for (const o of a) if (o.isMesh && o.geometry.attributes.fo && !g) g = o.material; return add.apply(this, a); }; mt(); delete scene.add; if (PHOTO.ok && g) { PHOTO.ground(g); PHOTO.gm = g; } };
}
/* ---------- листва: клетки с фотографиями веток поверх нарисованных ---------- */
{
  const la = leafAtlas; leafAtlas = function (img) {
    const r = la(img); if (!PHOTO.ok) return r; const S = r.width, C = S / 4, c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(PHOTO.leaf, 0, 0, S, S); const N = q.getImageData(0, 0, S, S).data, O = r.data;
    for (const i of [0, 1, 2, 3, 4, 5, 6, 11, 12, 13, 14, 15]) {
      const X = i % 4 * C, Y = (i >> 2) * C, a = [0, 0, 0, 0], b = [0, 0, 0, 0]; for (let y = 0; y < C; y += 3) for (let x = 0; x < C; x += 3) { const k = ((Y + y) * S + X + x) * 4; for (const [D, m] of [[O, a], [N, b]]) if (D[k + 3] > 128) { m[3]++; for (let e = 0; e < 3; e++) m[e] += (D[k + e] / 255) ** 2.2; } }
      const bark = i > 11, la_ = (a[0] * .3 + a[1] * .6 + a[2] * .1) / a[3], lb = (b[0] * .3 + b[1] * .6 + b[2] * .1) / b[3], t = [0, 1, 2].map(e => bark ? la_ / lb : a[e] / a[3] / (b[e] / b[3])), T = t.map(v => Uint8Array.from({ length: 256 }, (_, j) => clamp(Math.pow(Math.pow(j / 255, 2.2) * v, 1 / 2.2) * 255, 0, 255))), M = [0, 1, 2].map(e => clamp(Math.pow(a[e] / a[3] * (bark ? 1 : .8), 1 / 2.2) * 255, 0, 255));
      for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const k = ((Y + y) * S + X + x) * 4, al = N[k + 3]; for (let e = 0; e < 3; e++) O[k + e] = al > 6 ? T[e][N[k + e]] : M[e]; O[k + 3] = al; }
    } PHOTO.leaf = null; return r;
  };
  const ti = TREES.impostors; TREES.impostors = function () { ti.call(this); PHOTO.shade(); };
}
/* ---------- трава: пучки с фотографии, рядом низкие и частые, дальше широкие ---------- */
function tuftMesh(N, L, planes, w, f, R, far) {
  const g = new THREE.InstancedBufferGeometry(), P_ = [], Q = [], I_ = []; for (let c = 0; c < planes; c++) { const a = c * Math.PI / planes + .3, x = Math.cos(a) * .5, z = Math.sin(a) * .5, s = P_.length / 3, ox = far ? 0 : -z * .5 * (c - .5), oz = far ? 0 : x * .5 * (c - .5); P_.push(-x + ox, 0, -z + oz, x + ox, 0, z + oz, x + ox, 1, z + oz, -x + ox, 1, -z + oz); Q.push(0, 0, 1, 0, 1, 1, 0, 1); I_.push(s, s + 1, s + 2, s, s + 2, s + 3); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P_, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P_.map((v, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I_); const o = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) o[i] = R(); g.setAttribute('o', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = N; W.grassU = W.grassU || { value: V3() };
  const m = new THREE.MeshLambertMaterial({ map: PHOTO.grass, alphaTest: .1, alphaToCoverage: OPT.fx > 0, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { ht: { value: HT }, sp: { value: SPL }, cp: W.grassU, clr: W.clrU, wt: W.uT, snow: W.uSnow, yr: W.uSea });
    s.vertexShader = UNDS + s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 o;uniform vec4 yr;uniform vec3 cp,clr[4];uniform float wt,snow;varying vec4 vGc;varying vec2 vFl;' + HGET).replace('#include <uv_vertex>', GRASSV(L, ...f) + `gk*=step(max(sv.r,sv.g)*1.6,o.z*.8+.1)*step(hh.y*.8,o.w);float dry=clamp(fract(o.z*7.)*.7+pb*.5+.15+snow*.6+sv.b-yr.x*.55,0.,1.),ta=step(${far ? '.965' : '.98'}-sv.b*.3-max(pa,0.)*.05,fract(o.z*23.)),cl=ta>.5?floor(fract(o.w*37.)*4.):floor(min(dry*4.,3.99));gk*=1.-smoothstep(.3,.8,snow)*(1.-ta*.7);vUv=vec2((mix(uv.x,1.-uv.x,step(.5,fract(o.w*31.)))*.984+.008+cl)*.25,(uv.y*.984+.006+ta)*.5);`)
      .replace('#include <begin_vertex>', `float ang=o.z*60.,h=(${w.toFixed(2)}+o.w*.45)*(1.+pa*.28)*mix(1.,.7,hh.y)*(1.+ta*.45)*(1.-snow*.35)*(.82+.18*step(yr.w,.01)+yr.x*.34),wd=h*(1.15-ta*.3);vec3 t0=vec3(position.x*wd,position.y*h,position.z*wd)*gk;t0.xz=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*t0.xz;float gu=sin(gp.x*.09-wt*.9+sin(gp.y*.06)*2.)*.5+.5,wv=(sin(wt*1.6+gp.x*.35+gp.y*.2)*.6+sin(wt*3.7+gp.x*1.3)*.25)*(.5+gu);t0.xz+=vec2(.8,.4)*(wv+gu*.7)*uv.y*uv.y*.17*h;vec3 transformed=vec3(gp.x+t0.x,gk>.02?HY(gp)+t0.y-.03-max(snow,0.)*.13:-99.,gp.y+t0.z);
      vGc.rgb=mix(mix(vec3(1.15,1.08,1.),vec3(1.55,1.3,1.05),fract(o.w*5.)),vec3(1.55,1.32,1.1),clamp(dry-.3,0.,1.));vGc.rgb=mix(vGc.rgb,vec3(1.08,.98,.82),sv.b);vGc.rgb*=mix(vec3(1.),vec3(.62,.84,.42)*mix(1.,1.2,yr.z),yr.x*(1.-sv.b*.45));vFl=vec2(ta*step(fract(o.x*61.),yr.w)*uv.y,fract(o.y*37.));vGc.rgb*=(.3+.7*smoothstep(0.,.42,uv.y))*(.8+.4*fract(o.w*17.));if(ta>.5)vGc.rgb*=mix(vec3(1.),mix(vec3(.5,.42,.3),vec3(.5,.41,.27),sv.b),smoothstep(.55,.8,uv.y));vGc.a=snow*(.15+.85*uv.y)*step(.2,fract(o.w*9.));`)
      .replace('#include <lights_lambert_vertex>', '#include <lights_lambert_vertex>\n#if NUM_DIR_LIGHTS>0\n{float tl=max(dot(normalize(mvPosition.xyz),directionalLights[0].direction),0.);vLightFront+=directionalLights[0].color*uv.y*(.1+.9*tl*tl*tl);}\n#endif');
    s.fragmentShader = UNDS + s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 yr;varying vec4 vGc;varying vec2 vFl;').replace('#include <map_fragment>', '#include <map_fragment>\n{float lv=max(0.,.5*log2(max(dot(dFdx(vUv),dFdx(vUv))*4.,dot(dFdy(vUv),dFdy(vUv)))*1048576.));diffuseColor.a*=1.+lv*.34;}diffuseColor.a=clamp((diffuseColor.a-.36)/clamp(fwidth(diffuseColor.a),.0001,.7)+.5,0.,1.);').replace('#include <color_fragment>', 'float vFl_=0.;{float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));{float pl=smoothstep(.72,.8,vUv.y)*smoothstep(.02,.1,diffuseColor.r-diffuseColor.g*.86);if(pl>0.){vec2 pq=vUv*vec2(1400.,1100.);float gn=fract(sin(dot(floor(pq),vec2(12.9898,78.233)))*43758.5453);diffuseColor.rgb*=mix(vec3(1.),vec3(.5,.43,.36)*(.55+gn*.9),pl);diffuseColor.a*=1.-pl*step(.62,gn)*.75;l=dot(diffuseColor.rgb,vec3(.3,.6,.1));}}diffuseColor.rgb=mix(vec3(l)*mix(vec3(1.1,1.,.76),vec3(.82,1.14,.54),yr.x),diffuseColor.rgb,.42);if(vFl.x>.5&&fract(sin(dot(floor(vUv*vec2(150.,84.)),vec2(12.9898,78.233)))*43758.5453)<vFl.x-.42){vec3 fq=vFl.y<.3?vec3(1.,.98,.9):vFl.y<.55?vec3(1.,.72,.06):vFl.y<.78?vec3(.42,.3,.95):vec3(.95,.32,.5);diffuseColor.rgb=mix(diffuseColor.rgb,fq*(.4+l*1.2),.95);vFl_=1.;}}diffuseColor.rgb=mix(diffuseColor.rgb*mix(vGc.rgb,vec3(1.),vFl_),vec3(.62,.66,.73),vGc.a*.8);'); };
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.receiveShadow = true; return q;
}
{
  const mg = makeGrass; makeGrass = function () {
    if (!PHOTO.ok) return mg(); const i = clamp(OPT.gr, 0, 3), [N, L] = [[3200, 32], [6500, 40], [13000, 52], [21000, 64]][i], F = [0, [5200, 76], [17000, 110], [30000, 150]][i], U = UNDER[OPT.gr], R = seeded(5); VID.GR[i] = [N, L];
    const q = W.grass = tuftMesh(N, L, 2, .62, [-2, -1, L * .32, L * .49], R); scene.add(q); q.sub = []; if (F) { const f = tuftMesh(F[0], F[1], 2, .85, [L * .26, L * .44, F[1] * .36, F[1] * .49], R, 1); f.receiveShadow = OPT.gr > 1; q.add(f); q.sub.push([f, F[0]]); } if (U) { const f = underMesh(U[0], U[1], R); q.add(f); q.sub.push([f, U[0]]); }
    q.onBeforeRender = () => { const k = q.geometry.instanceCount / N; for (const [m, n] of q.sub) m.geometry.instanceCount = Math.floor(n * k); }; const d = q.geometry.dispose; q.geometry.dispose = function () { for (const [m] of q.sub) { m.geometry.dispose(); m.material.dispose(); } d.call(this); };
  };
}
