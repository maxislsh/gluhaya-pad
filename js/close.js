'use strict';
/* Люди вблизи, вторая очередь: вязка шапок и шарфов, мех из волосков, мягкий край тени на коже,
   мутные глаза сиплых. Мелочи кожи гаснут по размеру пикселя, поэтому вдалеке лица не рябят */
{
  const init = HUM.init; HUM.init = function () {
    init.call(this); const m = this.M, old = m.onBeforeCompile; m.onBeforeCompile = s => {
      old(s); const v = (a, b) => { if (!s.fragmentShader.includes(a)) console.warn('close: нет места', a.slice(0, 50)); s.fragmentShader = s.fragmentShader.replace(a, b); };
      v('float gHd,gGl,gLp,fH;', 'float gHd,gGl,gLp,fH,gKn,gPx;');
      v('gHd=step(vFx.y,-.5)', 'gPx=length(fwidth(vBp));gKn=step(vFx.y,-3.5);gHd=step(vFx.y,-.5)');
      // лицевая петля: косые дольки рядами
      v('fH=0.;gLp=0.;', `fH=0.;gLp=0.;if(gKn>.5){float kf=1.-smoothstep(.0022,.006,gPx),a=atan(vBp.x,vBp.z)*23.;vec2 q=vec2(a,vBp.y*170.);float e=abs(fract(q.x)-.5)*2.,w=.5+.5*cos((q.y+e*.9)*6.2832),l=smoothstep(.0,.3,e)*smoothstep(1.,.75,e),h=mix(.5,w*l,kf);diffuseColor.rgb*=.66+.62*h;diffuseColor.rgb*=.9+.2*hvn(vBp*420.)*kf;fH+=h*.0005*kf;}`);
      v('nr=(1.-smoothstep(3.5,7.,ds0));', 'nr=(1.-smoothstep(3.5,7.,ds0))*(1.-smoothstep(.0022,.0058,gPx)),pf=1.-smoothstep(.0007,.002,gPx);');
      v('fH+=po*.00022;diffuseColor.rgb*=1.+(po-.5)*.12*nr;', 'fH+=po*.00022*pf;diffuseColor.rgb*=1.+(po-.5)*.12*nr*pf;');
      v('if(hSk>.5){diffuseColor.rgb*=.93+.14*hvn(vBp*240.);', 'if(hSk>.5){diffuseColor.rgb*=1.+(.14*hvn(vBp*240.)-.07)*(1.-smoothstep(.002,.005,gPx));');
      v('vec3(.62,.4,.34),w*.65)', 'diffuseColor.rgb*vec3(1.18,.92,.88)+.02,w*.6)');
      if (OPT.hi) v('if(hSk>.5&&ds0<3.5&&vFa.w>1.){vec3 a', 'if((hSk>.5&&vFa.w>1.||gKn>.5)&&ds0<3.5){vec3 a'), v('normal=normalize(abs(e)*normal-g*(1.-smoothstep(1.8,3.5,ds0)));', 'vec3 nn=abs(e)*normal-g*(1.-smoothstep(1.8,3.5,ds0));if(dot(nn,nn)>1e-14)normal=normalize(nn);');
      v('fH-=li*.0011;', 'fH-=li*.0005;'); v('clamp(li,0.,1.)*.34', 'clamp(li,0.,1.)*.4');
      // глаза сиплых: бельмо, узкий зрачок, лопнувшие сосуды
      v('vec3(.42,.38,.27),.62);', 'vec3(.46,.42,.31),.62);if(hEy>.5&&dt+vFx.z>.5){float ey=length(vec2(abs(vBp.x)-.0305,vBp.y-vFa.w)),vn=1.-smoothstep(.0,.05,abs(hvn(vBp*260.)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.03,.02),vn*.5*smoothstep(.005,.011,ey));diffuseColor.rgb*=mix(1.,.45,smoothstep(.0013,.0,abs(ey-.0056))*.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03),smoothstep(.0021,.0013,ey)*.85);}');
      // край тени на коже тёплый: свет проходит сквозь неё
      v('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(hSk>.5&&vFx.z<.7){float dl=dot(reflectedLight.directDiffuse,vec3(.33))/max(.02,dot(diffuseColor.rgb,vec3(.33)));reflectedLight.directDiffuse*=mix(vec3(1.32,.9,.8),vec3(1.),smoothstep(.0,.55,dl));}');
      v('#include <dithering_fragment>', '#include <dithering_fragment>\nif(!(gl_FragColor.r>=0.&&gl_FragColor.g>=0.&&gl_FragColor.b>=0.))gl_FragColor.rgb=diffuseColor.rgb*.3;');
    };
  };
}
