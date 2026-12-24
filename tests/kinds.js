// виды заражённых и позы: node kinds.js
const {open}=require('./lib.js');(async()=>{const {b,p}=await open();await p.play();
await p.evaluate(()=>{$('hud').hidden=true;W.t=11;W.fog=W.fogT=.1;W.wxT=999;ENEMY.upd=()=>{};FAUNA.upd=()=>{};HANDS.step=()=>{};HANDS.root.visible=false;BODY.m.visible=false;P.hurt=()=>{};
window.mk=(k,x,z)=>{const e=new Sick(x,z,null,k);ENEMY.L.push(e);return e};window.clr=()=>{ENEMY.L.forEach(e=>e.kill());ENEMY.L=[]};window.cam3=(x,z,yaw,pit,h)=>{P.x=x;P.z=z;P.y=groundAt(x,z)+(h||0);P.yaw=yaw;P.pitch=pit;view(.01)};
window.anim=(e,n,f)=>{for(let i=0;i<n;i++){f&&f(e);e.spring(1/30);if(e.st==='dead'){e.t+=1/30;e.tumble(1/30)}e.lk=damp(e.lk,e.low,5,1/30);e.pose(1/30)}}});
const S=async(n,f)=>{await p.evaluate(f);await p.shot('k_'+n)};
await S('line',`clr();Object.keys(SKIND).forEach((k,i)=>{const e=mk(k,-60+i*1.5,424);e.yaw=.1;e.ph=1;e.v=.7;anim(e,20)});cam3(-57,428.6,0,-.12)`);
await S('chase',`clr();Object.keys(SKIND).forEach((k,i)=>{const e=mk(k,-60.4+i*1.7,424);e.yaw=.7;e.st='chase';e.ph=1.2+i;e.v=k==='brute'?2.7:k==='crawl'?1.7:4.8;anim(e,14)});cam3(-57,428.8,0,-.12)`);
await S('acts',`clr();[['run',e=>{e.leap=.3}],['brute',e=>{e.wind=.5}],['brute',e=>{e.charge=1;e.v=7}],['scream',e=>{e.scr=.9}],['walk',e=>{e.at=.45}]].forEach(([k,f],i)=>{const e=mk(k,-60.6+i*1.8,424);e.yaw=.6;e.st='chase';anim(e,14,f)});cam3(-57,428.8,0,-.12)`);
await S('react',`clr();[[{head:1},40],[{arm:1,side:1},40],[{arm:1,side:-1},40],[{leg:1},30],[{leg:1},60]].forEach(([h,d],i)=>{const e=mk('walk',-60.6+i*1.8,424);e.yaw=.3;e.st='chase';e.hp=500;anim(e,12);e.hit(d,V3(0,0,-1),h);anim(e,h.leg&&d>50?24:4)});cam3(-57,428.8,0,-.12)`);
for(const [n,fr] of [['d1',6],['d2',14],['d3',45]])await S(n,`clr();[[{head:1},V3(0,0,-1),'walk'],[{},V3(0,0,-1),'walk'],[{},V3(0,0,1),'run'],[{},V3(.8,0,-.6),'brute'],[{leg:1},V3(0,0,-1),'walk']].forEach(([h,v,k],i)=>{const e=mk(k,-60.8+i*1.9,424);e.yaw=.3;e.st='chase';anim(e,12);e.crum=0;e.hit(999,v,h);e.crum=i===0||i===4?1:0;anim(e,${fr})});cam3(-57,429,0,-.2,.2)`);
await b.close()})();
