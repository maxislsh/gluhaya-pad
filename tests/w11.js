// обновление 9: node w11.js video|vlook ...
const { open } = require('./lib.js'), K = process.argv[2], A = process.argv.slice(3); (async () => {
  const { b, p } = await open(process.env.PH ? { viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true } : {}); const E = (f, a) => p.evaluate(f, a), say = (n, v) => console.log(K, n, JSON.stringify(v)); await p.play();
  await E(() => { W.wxT = 9999; W.rain = W.rainT = 0; W.fog = W.fogT = .1; W.t = 11; G.did.weap = G.did.eat = G.did.base = 1; window.TP = (x, z, y) => { P.x = x; P.z = z; P.y = groundAt(x, z, y ?? 1e9) + .02; P.vy = P.vx = P.vz = 0; }; window.LOOKAT = (x, y, z) => { const e = P.eye(), d = Math.hypot(x - e.x, z - e.z); P.yaw = Math.atan2(-(x - e.x), -(z - e.z)); P.pitch = Math.atan2(y - e.y, d); }; window.btn = r => { const L = [...document.querySelectorAll('#menu button')], q = L.find(x => r.test(x.textContent)); if (q) { q.click(); return 'ok ' + q.textContent; } return 'НЕТ ' + r + ' / ' + L.map(x => x.textContent).join(', '); }; ENEMY.T = 1e9; UI.big = () => {}; });
  const T = {
    async video() {
      say('карта', await E(() => [VID.gpu(), VID.soft()])); for (let i = 0; i < 4; i++) say('набор ' + i, await E(i => { VID.set(i); step(1 / 30); view(1 / 30); draw(); const t = R3.info.render.triangles; return [OPT.fx, W.grass.geometry.instanceCount, sun.shadow.mapSize.x, W.sr, canvas.width, W.grass.visible]; }, i));
      await E(() => { VID.set(1); UI.pause(); btn(/^Настройки/); }); say('меню', await E(() => btn(/Графика и кадры/))); await p.shot('v_menu'); say('подбор', await E(async () => { await VID.tune(); return [OPT.q, OPT.res, document.querySelector('#mb p').textContent]; }));
      say('кадры', await E(() => { VID.set(1); OPT.fpsc = 1; const r = []; for (let i = 0; i < 1200; i++) VID.frame(45); r.push(VID.k.toFixed(2), W.grass.geometry.instanceCount); for (let i = 0; i < 4000; i++) VID.frame(16.7); r.push(VID.k.toFixed(2), W.grass.geometry.instanceCount, $('fps').textContent); return r; })); await E(() => { OPT.fov = 95; UI.close(); }); await p.sim(1); say('угол', await E(() => cam.fov)); await p.shot('v_fov');
    },
    async vlook() { const i = +A[0]; await E(i => { TP(-30.5, 300.5); LOOKAT(-92, 8, 330); VID.set(i); }, i); await p.sim(.7); for (let k = 0; k < 6; k++) await E(() => draw()); await p.shot('vl' + i); }
  };
  await T[K](); await b.close();
})();
